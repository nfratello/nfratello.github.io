/* Frontier with Microsoft — page analytics (FH111, design standards rule 47)
   One shared config + helper, loaded on every page of every Becoming Frontier
   site (the front door, The Hub, Demo, The Brief, The Coach). The Brief and
   The Coach load this same file from the microsoft-brief repo (kept in sync
   by hand — same CLARITY_ID, same event names, same mini-preview skip).

   What this file does:
   - Loads the standard Microsoft Clarity tag, async, once per page — unless
     the page is a ?mini=1 preview (an iframe embedded in another page), in
     which case the tag is never requested, so one visit is never counted
     twice.
   - Reads page tags (site / industry / page_type) from data- attributes on
     <html>, set once per page, and sends them with clarity("set", ...).
   - Exposes window.FHAnalytics.track(name, props) for the fixed vocabulary
     of custom events in rule 47, and wires the generic ones itself via
     event delegation so no per-page script has to repeat this logic.

   Privacy: no personal data (no names, emails or free text) is ever sent —
   only short fixed-vocabulary ids (site names, industry folder names, event
   names, outcome/moment ids). Masking stays at Clarity's Balanced default. */
(function () {
  'use strict';

  var CLARITY_ID = "zpb7gdmksp"; // Becoming Frontier project ("Becoming Frontier").
  // Defensive placeholder check: if this is ever cleared back to "" or left
  // as the literal word PROJECT_ID, Clarity must not load at all.
  function hasRealId(id) {
    return !!id && id !== 'PROJECT_ID';
  }

  function isMiniPreview() {
    try {
      return new URLSearchParams(window.location.search).get('mini') === '1';
    } catch (e) {
      return /[?&]mini=1(&|$)/.test(window.location.search);
    }
  }

  var MINI = isMiniPreview();

  function loadClarityTag(id) {
    /* Standard Microsoft Clarity tag (async, one script element). */
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', id);
  }

  var canTrack = hasRealId(CLARITY_ID) && !MINI;
  if (canTrack) loadClarityTag(CLARITY_ID);

  function clarityCall() {
    if (!canTrack) return;
    if (window.clarity) window.clarity.apply(window.clarity, arguments);
  }

  function setTag(key, value) {
    if (!key || value === undefined || value === null || value === '') return;
    clarityCall('set', key, value);
  }

  /* Short de-dupe window so two listeners on the same real action (e.g. a
     click and a synthetic keyup on the same control) never double-count a
     single action. Does not block a genuinely repeated action (opening a
     second outcome, a second moment, and so on). */
  var recent = Object.create(null);
  function track(name, props, dedupeKey) {
    if (!canTrack || !name) return;
    var key = dedupeKey || (name + ':' + JSON.stringify(props || {}));
    var now = Date.now();
    if (recent[key] && now - recent[key] < 400) return;
    recent[key] = now;
    if (props) {
      Object.keys(props).forEach(function (k) { setTag(k, props[k]); });
    }
    clarityCall('event', name);
  }

  window.FHAnalytics = { track: track, set: setTag, isMiniPreview: isMiniPreview };

  function sendPageTags() {
    var html = document.documentElement;
    setTag('site', html.getAttribute('data-site') || 'other');
    setTag('industry', html.getAttribute('data-industry') || 'none');
    setTag('page_type', html.getAttribute('data-page-type') || 'other');
  }

  /* ---- Generic event wiring shared by every page (do not repeat per page) ---- */

  function closest(el, selector) {
    return el && el.closest ? el.closest(selector) : null;
  }

  function outcomeIdFromLink(a) {
    var href = a.getAttribute('href') || '';
    var hash = href.split('#')[1];
    return hash || 'none';
  }

  function companyFromStoryLink(a) {
    var card = closest(a, '.ss-htx, .ss-dtx, .ss-him, .ss-dt, .ss-hero, .ss-two');
    var kk = card && card.querySelector ? card.querySelector('.ss-kk') : null;
    var text = kk ? kk.textContent : '';
    var first = text.split(/[·•]/)[0] || '';
    var slug = first.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    return slug || 'none';
  }

  function industryFromDemoHref(href) {
    var m = /\/Demo\/([A-Za-z_]+)\/?/.exec(href || '');
    return m ? m[1] : null;
  }

  document.addEventListener('click', function (e) {
    var t = e.target;

    // Demo open / switch: any link into a Demo/<Industry>/ page. Use the
    // resolved `.href` (absolute URL), not the raw attribute, because links
    // written from inside Demo/ itself (the industry picker) are page-relative
    // (e.g. href="Hospitality/index.html") and would not contain "/Demo/" as
    // literal text even though they resolve to a Demo/<Industry>/ URL.
    var demoLink = closest(t, 'a[href]');
    if (demoLink && !closest(t, '.sfs')) {
      var targetIndustry = industryFromDemoHref(demoLink.href);
      if (targetIndustry) {
        var here = document.documentElement.getAttribute('data-page-type');
        if (here === 'demo') {
          track('demo_switch_industry', { demo_industry: targetIndustry });
        } else {
          track('demo_open', { demo_industry: targetIndustry });
        }
      }
    }

    // Demo start/open buttons on an industry page (same-page scroll/open, no href match above).
    if (closest(t, '#dStart, #dOpen, .dstart, .dopen')) {
      track('demo_open', { demo_industry: document.documentElement.getAttribute('data-industry') || 'none' });
    }

    // Demo close.
    if (closest(t, '#bX')) {
      track('demo_close');
    }

    // Film play.
    if (closest(t, '.vw .play')) {
      track('film_play');
    }

    // Outcome open (outcome cards and the outcomes dropdown menu items).
    // Skip when the click is on the card's own nested share button — that is
    // a share action, not an "open the outcome" action, even though the
    // button sits inside the card's stretched link.
    var outcomeLink = closest(t, 'a.oc, a.ocx, .ddi');
    if (outcomeLink && !closest(t, '.copybtn, .sh2')) {
      track('outcome_open', { outcome: outcomeIdFromLink(outcomeLink) });
    }

    // Outcomes menu open.
    if (closest(t, '#trig-outcomes, [id^="trig-outcomes"], .lbm[data-s="outcomes"]')) {
      track('outcomes_menu_open');
    }

    // Success story click.
    var storyLink = closest(t, '#stories a, .stories a, section[id="stories"] a');
    if (storyLink) {
      track('story_click', { story_company: companyFromStoryLink(storyLink) });
    }

    // Why Microsoft "Explore ___" click.
    if (closest(t, '.why .mv a, #why .mv a')) {
      track('why_explore_click');
    }

    // Share link copy (outcome-card share + the Hub grid copy menu).
    if (closest(t, '.copybtn, .sh2')) {
      track('share_link_copy');
    }

    // Brief subscribe click: the Hub's hardcoded Brief CTA block on industry
    // pages (FH121 — Follow on LinkedIn, no email sign-up). Same event name
    // and brief_cta tag as the microsoft-brief repo's copy of this file, for
    // cross-site consistency.
    if (closest(t, 'a.li-cta, a[href*="aka.ms/MicrosoftBriefNewsletter"]')) {
      track('brief_subscribe_click');
      setTag('brief_cta', 'linkedin');
    }

    // Full story (storyboard) open — FH123: button and linked still image on
    // the Energy page's #story section both open the same Storyboard/ page,
    // so tag which one was used.
    if (closest(t, '.story .go')) {
      track('full_story_open', { source: 'button' });
    } else if (closest(t, '.story .sc')) {
      track('full_story_open', { source: 'image' });
    }

    // Full story open from the Demo home — FH125: the quiet "See the full
    // story" text link under the hero's featured-industry card.
    if (closest(t, '.sfs')) {
      track('full_story_open', { source: 'demo_home' });
    }
  }, true);

  /* Film 90%-watched: attach once per <video> found on the page. */
  function wireFilmComplete() {
    var seen = new WeakSet();
    document.querySelectorAll('video').forEach(function (video) {
      video.addEventListener('timeupdate', function () {
        if (seen.has(video)) return;
        if (video.duration && video.currentTime / video.duration >= 0.9) {
          seen.add(video);
          track('film_complete');
        }
      });
    });
  }

  function init() {
    sendPageTags();
    wireFilmComplete();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
