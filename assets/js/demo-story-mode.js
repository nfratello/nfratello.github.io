/* FH120 — Demo phone "story mode" (<=700px portrait), phone landscape, and
 * the shared day-panel / full-screen overlay. Loaded on every
 * Demo/<Industry>/index.html (assets/js/demo-story-mode.js), after the
 * page's own "Frontier Storyboard Kit" core script, which it drives through
 * its already-public API (window.go/next/prev/overview) rather than
 * duplicating any moment data — this file only ever *reads* the DOM the core
 * engine already renders (#cap, #cnt, #list, #who, #prods, #dots, #scr .al)
 * and *reacts* to it changing (MutationObserver), so it never gets out of
 * sync with STEPS/the picker/hash deep-links/keyboard nav.
 *
 * Bypassed entirely when ?mini=1 (the industry-page iframe preview) — no
 * story mode, no extra DOM, no extra Clarity activity (design-standards
 * rule 52 / FH120 check 6). */
(function () {
  'use strict';

  var QP;
  try { QP = new URLSearchParams(location.search); } catch (e) { QP = null; }
  var MINI = !!(QP && QP.get('mini') === '1');
  if (MINI) return;

  function $(id) { return document.getElementById(id); }
  function track(name, props) { if (window.FHAnalytics) window.FHAnalytics.track(name, props); }
  function setTag(key, val) { if (window.FHAnalytics && window.FHAnalytics.set) window.FHAnalytics.set(key, val); }
  function currentMomentId() { return location.hash.replace('#', '') || 'none'; }
  function listItems() { return Array.prototype.slice.call(document.querySelectorAll('#list li')); }
  function currentIndex() {
    var items = listItems();
    for (var i = 0; i < items.length; i++) { if (items[i].classList.contains('on')) return i; }
    return 0;
  }
  function industryLabel() {
    var t = document.title || '';
    var i = t.indexOf(' demo');
    return i > -1 ? t.slice(0, i) : (document.documentElement.getAttribute('data-industry') || '');
  }
  function industrySlug() { return document.documentElement.getAttribute('data-industry') || ''; }
  /* Preserves ?src=convergence (or any other ?src=) across every link back
     to the industry page, so Clarity attribution survives the hop (spec
     part 2). */
  function srcQuery() {
    try {
      var v = QP && QP.get('src');
      return v ? ('?src=' + encodeURIComponent(v)) : '';
    } catch (e) { return ''; }
  }
  function hubUrl() { return '/Intelligent_Business_Process_Hub/' + industrySlug() + '/' + srcQuery(); }
  function goToHub(exitFrom) {
    track('demo_to_hub_click', { demo_exit_from: exitFrom });
    location.href = hubUrl();
  }
  /* The Vision film: same file + poster the industry page already uses
     (FH113/FH115). File names are "<Industry>_Industry_Film_v<N>.mp4" for
     every industry except Hospitality, which shipped as v1.1 — kept as a
     tiny exception map rather than editing all 10 industry pages. */
  var FILM_VERSION = { Hospitality: '1.1' };
  function filmAssets() {
    var ind = industrySlug();
    var v = FILM_VERSION[ind] || '1';
    var dir = '/Intelligent_Business_Process_Hub/' + ind + '/';
    return { src: dir + ind + '_Industry_Film_v' + v + '.mp4', poster: dir + ind + '_Industry_Film_poster.jpg' };
  }

  var mqPhonePortrait = window.matchMedia('(max-width:700px) and (orientation:portrait)');
  var mqPhoneLandscape = window.matchMedia('(max-width:950px) and (orientation:landscape) and (max-height:500px)');
  var mqTablet = window.matchMedia('(min-width:701px) and (max-width:1180px)');

  var state = { layout: null, phoneBuilt: false, landscapeBuilt: false, dayPanelOpen: false, fullscreenOpen: false, visionOpen: false };
  var visionHistoryActive = false;

  function currentLayout() {
    if (mqPhonePortrait.matches || mqPhoneLandscape.matches) return 'phone';
    if (mqTablet.matches) return 'tablet';
    return 'desktop';
  }
  function updateLayoutTag() {
    var layout = currentLayout();
    if (layout !== state.layout) { state.layout = layout; setTag('demo_layout', layout); }
  }

  /* ================= Phone portrait story scaffold ================= */

  function buildPhoneRoot() {
    if (state.phoneBuilt) return;
    state.phoneBuilt = true;
    var root = document.createElement('div');
    root.id = 'ps-root';
    root.innerHTML =
      '<div class="ps-topbar"><span class="ps-brand"><b>Becoming Frontier</b><small>DEMO &middot; ' + industryLabel() + '</small></span>' +
      '<a class="ps-hub-link" id="ps-topbar-hub" href="' + hubUrl() + '"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M12 3.2 3 11h2.4v9H10v-6h4v6h4.6v-9H21z"/></svg><span>Hub</span></a></div>' +
      '<div id="ps-scroll">' +
      '<div class="ps-progress"><div class="ps-dots" id="ps-dots"></div><span class="ps-count" id="ps-count"></span></div>' +
      '<div class="ps-caption" id="ps-caption"></div>' +
      '<div class="ps-card"><div class="ps-card-hd"><b id="ps-card-title"></b><button type="button" class="ps-fullscreen-btn" id="ps-fullscreen-btn">&#9974; Full screen</button></div><div class="ps-card-body" id="ps-card-body"></div></div>' +
      '<div class="ps-chips" id="ps-chips"></div>' +
      '<button type="button" class="ps-persona" id="ps-persona" aria-haspopup="dialog"></button>' +
      '</div>' +
      '<div id="ps-bottombar"><button type="button" class="ps-film" id="ps-film"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor" opacity=".2"/><path fill="currentColor" d="M9.5 7.5v9l7-4.5z"/></svg><span id="ps-film-label">Watch the Vision</span></button><button type="button" class="ps-back" id="ps-back">&#10094; Back</button><button type="button" class="ps-next" id="ps-next">Next &#10095;</button></div>';
    document.body.appendChild(root);

    var topbar = root.querySelector('.ps-topbar');
    var logo = document.querySelector('.top .ms');
    if (logo) { var logoClone = logo.cloneNode(true); logoClone.classList.add('ps-logo'); topbar.insertBefore(logoClone, topbar.firstChild); }
    var dpb = document.getElementById('dpb');
    if (dpb) topbar.insertBefore(dpb, $('ps-topbar-hub'));

    $('ps-fullscreen-btn').addEventListener('click', openFullscreen);
    $('ps-persona').addEventListener('click', openDayPanel);
    $('ps-back').addEventListener('click', function () { if (window.prev) window.prev(); });
    $('ps-next').addEventListener('click', function () {
      if (currentIndex() >= listItems().length - 1) { goToHub('moment8'); return; }
      if (window.next) window.next();
    });
    $('ps-film').addEventListener('click', openVisionFilm);
    $('ps-topbar-hub').addEventListener('click', function () { track('demo_to_hub_click', { demo_exit_from: 'topbar' }); });
    wireSwipe(root);
  }

  function buildFocusPane() {
    var body = $('ps-card-body');
    if (!body) return;
    body.innerHTML = '';
    var scr = $('scr');
    var srcAl = scr && scr.querySelector('.al');
    if (!srcAl) return;
    var clone = srcAl.cloneNode(true);
    revealAll(clone);
    var cloneFocus = clone.querySelector('[data-focus]') || clone;
    // Hide everything that is not on the ancestor chain down to the focus
    // element — the app's left rail, side list, top search bar and other
    // chrome (spec 1d). cloneNode(true) preserves the [data-focus] marker
    // tools/fh120-apply.js already injected, so we can find the same node
    // inside the clone directly (no need to separately record a path in
    // the live DOM). Hiding siblings via display:none removes them from
    // flex/grid layout, which is as close to a true "reflow" (spec 1a)
    // as these fixed-canvas screens get: the focus element's own flex:1
    // sizing expands into the space the chrome vacated instead of being
    // sized alongside it.
    (function hideChromeSiblings(node) {
      while (node && node !== clone) {
        var parent = node.parentElement;
        if (!parent) break;
        Array.prototype.forEach.call(parent.children, function (sib) {
          if (sib !== node) sib.style.display = 'none';
        });
        node = parent;
      }
    })(cloneFocus);
    // Lay the clone out at its native (fixed-canvas, un-scaled) size first
    // — reset --s to 1 so the page's own scale(var(--s,1)) rule doesn't
    // also shrink it — then measure the focus element's real rect to
    // compute zoom/crop from real numbers, not the live page's (now
    // chrome-reduced) layout.
    clone.style.position = 'absolute';
    clone.style.left = '0'; clone.style.top = '0';
    clone.style.transform = 'none';
    clone.style.setProperty('--s', '1');
    body.appendChild(clone);
    var cloneRect = clone.getBoundingClientRect();
    var foRect = cloneFocus.getBoundingClientRect();
    var natLeft = foRect.left - cloneRect.left;
    var natTop = foRect.top - cloneRect.top;
    var natW = Math.max(1, foRect.width);
    var natH = Math.max(1, foRect.height);
    var cardW = body.clientWidth || 320;
    // "Reflow, do not shrink" (spec 1a): these screens are fixed-canvas
    // desktop mockups (e.g. 1600x860, scaled as a whole via --s on the
    // normal demo page) — there is no responsive reflow to fall back on,
    // so a naive cardW/natW scale shrinks real desktop text below readable
    // size whenever the focus element is wider than the card (which is
    // most of the time, since these panes are authored for ~1200px+, even
    // after hiding the rail/search chrome above). Never shrink below
    // native size (zoom floor of 1 keeps every font-size the desktop
    // screen already uses, satisfying the 14px/15px minimum); DO still
    // scale UP when the focus element is naturally narrower than the card
    // (e.g. the mobileAgent guest-phone screen), so it fills card width
    // per spec rather than floating small, AND scale up further if the
    // smallest still-visible font in the focus content is itself under
    // 14px natively (several moments carry genuine body/caption text
    // authored at 10-13.5px for a 1600px desktop canvas — that's real
    // story content, not chrome, so the only spec-compliant fix is to
    // enlarge it, which a uniform zoom does for free). Content wider than
    // the card after this is cropped on the right/bottom by the card's own
    // overflow:hidden (same crop-not-scroll pattern already used for
    // height), not scrolled — consistent with "page never scrolls
    // sideways" (spec 1k).
    var minFont = minVisibleFontPx(clone);
    var zoom = Math.max(1, cardW / natW, 14 / minFont);
    clone.style.transformOrigin = '0 0';
    clone.style.transform = 'scale(' + zoom + ') translate(' + (-natLeft) + 'px,' + (-natTop) + 'px)';
    // Second pass: re-measure the EFFECTIVE (post-transform) min font-size
    // on the real, now-rendered clone. minVisibleFontPx() above is a
    // pre-transform estimate off the un-rendered clone and can miss a
    // handful of elements whose true rendered state only resolves once
    // attached with its final transform (e.g. state driven by the host
    // page's own layout/reveal timing) — trust what's actually on screen
    // and nudge zoom up once more if anything still landed under 14px.
    var renderedMin = minVisibleFontPx(clone) * zoom;
    if (renderedMin < 13.9) {
      zoom *= 14 / renderedMin;
      clone.style.transform = 'scale(' + zoom + ') translate(' + (-natLeft) + 'px,' + (-natTop) + 'px)';
    }
    var h = Math.max(120, Math.min(natH * zoom, Math.round(window.innerHeight * 0.62)));
    body.style.height = h + 'px';
  }

  /* Smallest EFFECTIVE (post-internal-transform) font-size among text-
     bearing, actually-rendered elements in a subtree — skips anything
     inside a display:none/visibility:hidden ancestor (the chrome
     buildFocusPane() just hid), since that text isn't shown and shouldn't
     force extra zoom. Some screens embed their own preview widgets (a
     mini map, a canvas/diagram thumbnail, a document preview) with their
     OWN internal `transform:scale(...)` independent of the outer zoom this
     function feeds into, so plain getComputedStyle().fontSize alone
     understates how small that text really renders — walk the ancestor
     chain (stopping at `root`, which has no outer transform yet when this
     runs) and fold in any such internal scale. Used to guarantee real
     story content never renders under the spec's 14px floor. */
  function minVisibleFontPx(root) {
    function internalScale(el) {
      var s = 1; var n = el;
      while (n && n !== root) {
        var t = getComputedStyle(n).transform;
        if (t && t !== 'none') { var m = new DOMMatrix(t); s *= (Math.abs(m.a) || 1); }
        n = n.parentElement;
      }
      return s;
    }
    function hiddenByAncestor(el) {
      var n = el;
      while (n && n !== root) {
        var cs = getComputedStyle(n);
        if (cs.display === 'none' || cs.visibility === 'hidden') return true;
        n = n.parentElement;
      }
      return false;
    }
    var min = Infinity;
    var all = root.querySelectorAll('*');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      var hasText = false;
      for (var c = 0; c < el.childNodes.length; c++) {
        if (el.childNodes[c].nodeType === 3 && el.childNodes[c].textContent.trim()) { hasText = true; break; }
      }
      if (!hasText || hiddenByAncestor(el)) continue;
      var fs = parseFloat(getComputedStyle(el).fontSize);
      if (!fs) continue;
      var eff = fs * internalScale(el);
      if (eff < min) min = eff;
    }
    return min === Infinity ? 14 : min;
  }

  function revealAll(clone) {
    /* The phone screen card shows the finished state of a moment, not a
       timed replay — strip the staged reveal so nothing looks half-built. */
    clone.querySelectorAll('[data-t]').forEach(function (e) { e.classList.add('on'); });
    clone.querySelectorAll('[data-done]').forEach(function (e) { e.classList.add('on'); });
  }

  function renderPhone() {
    if (!state.phoneBuilt) return;
    var items = listItems();
    var idx = currentIndex();
    var total = items.length || 1;
    var dotsHtml = '';
    for (var i = 0; i < total; i++) dotsHtml += '<i class="' + (i === idx ? 'on' : (i < idx ? 'done' : '')) + '"></i>';
    $('ps-dots').innerHTML = dotsHtml;
    var chapBtn = document.querySelectorAll('#chaps button')[idx];
    var chapLabel = chapBtn ? chapBtn.textContent : '';
    $('ps-count').textContent = (idx + 1) + ' of ' + total + (chapLabel ? (' \u00b7 ' + chapLabel) : '');
    var cap = $('cap');
    $('ps-caption').innerHTML = cap ? cap.innerHTML : '';
    // The desktop/tablet caption area grows its own "See ... on The Hub"
    // link (ensureCaptionHubLink, part 2) which must not leak into the
    // phone caption clone — the phone has its own Hub entry points already
    // (top bar + persona panel + moment 8 Next).
    var leakedHub = $('ps-caption').querySelector('#ps-cap-hub');
    if (leakedHub) leakedHub.remove();
    $('ps-film-label').textContent = 'Watch the ' + industryLabel() + ' Vision';
    $('ps-card-title').textContent = chapLabel || 'This moment';
    var prods = $('prods');
    // Reuse the moment's product list, but rename the desktop ".prod" class
    // (13px, sized for the narrow desktop sidebar) to ".ps-chip" (14px,
    // defined in demo-story-mode.css) — same technique already used for the
    // day-panel copy below. Without this rename the chips silently inherit
    // the page's own .prod{font-size:13px} rule and fail the 14px minimum.
    $('ps-chips').innerHTML = prods ? prods.innerHTML.replace(/class="prod"/g, 'class="ps-chip"') : '';
    var who = $('who');
    if (who) {
      var img = who.querySelector('img'), name = who.querySelector('.nm2'), role = who.querySelector('.r');
      $('ps-persona').innerHTML =
        (img ? '<img src="' + img.src + '" alt="">' : '') +
        '<span class="ps-p-txt"><b>' + (name ? name.textContent : '') + '</b><small>' + (role ? role.textContent : '') + '</small></span>' +
        '<span class="ps-p-day">The day &#9654;</span>';
    }
    $('ps-back').disabled = idx <= 0;
    $('ps-next').textContent = (idx >= total - 1) ? ('See ' + industryLabel() + ' on The Hub') : 'Next \u2192';
    buildFocusPane();
    if (state.dayPanelOpen) renderDayPanel();
  }

  /* ================= Full screen overlay (desktop screen, pinch-zoom) ================= */

  function buildFullscreenOnce() {
    if ($('ps-fullscreen')) return;
    var ov = document.createElement('div');
    ov.id = 'ps-fullscreen';
    ov.innerHTML = '<div class="ps-fs-bar"><span class="ps-fs-hint">Pinch to zoom &middot; tap Close to go back</span><button type="button" class="ps-fs-close" id="ps-fs-close" aria-label="Close full screen">&#10005;</button></div><div class="ps-fs-body" id="ps-fs-body"></div>';
    document.body.appendChild(ov);
    $('ps-fs-close').addEventListener('click', closeFullscreen);
  }
  function relaxViewportZoom(allow) {
    var vp = document.querySelector('meta[name="viewport"]');
    if (!vp) return;
    if (allow) {
      if (!vp.dataset.psOrig) vp.dataset.psOrig = vp.getAttribute('content');
      vp.setAttribute('content', 'width=device-width,initial-scale=1,maximum-scale=5,user-scalable=yes');
    } else if (vp.dataset.psOrig) {
      vp.setAttribute('content', vp.dataset.psOrig);
    }
  }
  function openFullscreen() {
    buildFullscreenOnce();
    var body = $('ps-fs-body'); body.innerHTML = '';
    var scr = $('scr'); var srcAl = scr && scr.querySelector('.al');
    if (srcAl) {
      var clone = srcAl.cloneNode(true);
      revealAll(clone);
      clone.style.transform = ''; clone.style.position = 'relative'; clone.style.left = ''; clone.style.top = '';
      body.appendChild(clone);
    }
    relaxViewportZoom(true);
    $('ps-fullscreen').classList.add('on');
    state.fullscreenOpen = true;
    document.body.style.overflow = 'hidden';
    track('demo_fullscreen_open', { moment: currentMomentId() });
  }
  function closeFullscreen() {
    var ov = $('ps-fullscreen'); if (ov) ov.classList.remove('on');
    relaxViewportZoom(false);
    state.fullscreenOpen = false;
    document.body.style.overflow = '';
  }

  /* ================= FH122 (2nd use): Vision film overlay ================= */
  /* Opens the industry's Vision film full-screen, inside the demo page —
     never navigates away. Starts muted, "Tap for sound" unmutes, native
     scrubber via video.controls, Close/Esc/the phone back-gesture (a
     pushed history state + popstate) all close it and leave the visitor on
     the exact same moment, since closing never touches go()/next()/prev().
     Captions: the Vision film ships with captions burned into the picture
     (confirmed in the industry page's own film-player script — "No default
     captions track (burned into the video)"), so there is no separate
     WebVTT track to toggle on; what the spec calls "captions on if the
     film has a track" is already satisfied by the film itself. */
  var visionCompleteFired = false;

  function buildVisionOnce() {
    if ($('ps-vision')) return;
    var ov = document.createElement('div');
    ov.id = 'ps-vision';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.innerHTML =
      '<video id="ps-vision-video" playsinline muted preload="none"></video>' +
      '<button type="button" class="ps-vision-sound" id="ps-vision-sound">&#128264; Tap for sound</button>' +
      '<button type="button" class="ps-vision-close" id="ps-vision-close" aria-label="Close">&#10005;</button>' +
      '<div id="ps-vision-end"><div class="ps-vision-end-inner">' +
      '<a class="ps-vision-end-btn pri" id="ps-vision-end-primary"></a>' +
      '<button type="button" class="ps-vision-end-btn sec" id="ps-vision-end-secondary">Back to the demo</button>' +
      '</div></div>';
    document.body.appendChild(ov);
    var video = $('ps-vision-video');
    $('ps-vision-close').addEventListener('click', function () { closeVisionFilm(); });
    $('ps-vision-end-secondary').addEventListener('click', function () { closeVisionFilm(); });
    $('ps-vision-end-primary').addEventListener('click', function () { track('demo_to_hub_click', { demo_exit_from: 'film_end' }); });
    $('ps-vision-sound').addEventListener('click', function () {
      video.muted = false;
      $('ps-vision-sound').classList.add('ps-hidden');
      track('demo_film_unmute', { moment: currentMomentId() });
    });
    video.addEventListener('timeupdate', function () {
      if (visionCompleteFired || !video.duration) return;
      if (video.currentTime / video.duration >= 0.9) {
        visionCompleteFired = true;
        track('demo_film_complete', { moment: currentMomentId() });
      }
    });
    video.addEventListener('ended', function () {
      $('ps-vision-end').classList.add('on');
      $('ps-vision-sound').classList.add('ps-hidden'); // avoid overlapping the end-card buttons in short viewports
    });
    window.addEventListener('popstate', function () {
      if (state.visionOpen) closeVisionFilm(true);
    });
  }

  function openVisionFilm() {
    buildVisionOnce();
    var film = filmAssets();
    var video = $('ps-vision-video');
    visionCompleteFired = false;
    $('ps-vision-end').classList.remove('on');
    $('ps-vision-sound').classList.remove('ps-hidden');
    video.poster = film.poster;
    video.src = film.src;
    video.muted = true;
    video.controls = true;
    video.currentTime = 0;
    var primary = $('ps-vision-end-primary');
    primary.href = hubUrl();
    primary.textContent = 'See ' + industryLabel() + ' on The Hub';
    $('ps-vision').classList.add('on');
    state.visionOpen = true;
    document.body.style.overflow = 'hidden';
    track('demo_film_click', { moment: currentMomentId() });
    var p = video.play();
    if (p && typeof p.catch === 'function') p.catch(function () { /* autoplay may need a user gesture; the tap that opened this already was one */ });
    if (!visionHistoryActive) {
      visionHistoryActive = true;
      history.pushState({ psVision: true }, '', location.href);
    }
  }

  function closeVisionFilm(fromPopstate) {
    var ov = $('ps-vision');
    if (!ov || !state.visionOpen) return;
    state.visionOpen = false;
    ov.classList.remove('on');
    document.body.style.overflow = '';
    var video = $('ps-vision-video');
    if (video) {
      try { video.pause(); } catch (e) { /* ignore */ }
      video.removeAttribute('src');
      video.load(); // release the decoder/playback resources (spec)
    }
    if (visionHistoryActive) {
      visionHistoryActive = false;
      if (!fromPopstate) history.back(); // consumes the state we pushed on open; the resulting popstate is a no-op since visionOpen is already false
    }
  }

  /* ================= Day panel (pull-up dialog, focus-trapped) ================= */

  var lastFocused = null, trapHandler = null;

  function buildDayPanelOnce() {
    if ($('ps-daypanel')) return;
    var dlg = document.createElement('div');
    dlg.id = 'ps-daypanel';
    dlg.innerHTML = '<div class="ps-dp-scrim" id="ps-dp-scrim"></div>' +
      '<div class="ps-dp-sheet" role="dialog" aria-modal="true" aria-label="The day, every moment"><div class="ps-dp-handle"></div>' +
      '<div class="ps-dp-hd"><img id="ps-dp-img" alt=""><div style="min-width:0;flex:1"><div class="ps-dp-eyebrow">THE DAY</div><h4 id="ps-dp-name"></h4><div class="ps-dp-role" id="ps-dp-role"></div></div><button type="button" class="ps-dp-x" id="ps-dp-x" aria-label="Close">&#10005;</button></div>' +
      '<div class="ps-dp-body" id="ps-dp-body"></div><div style="padding:0 16px calc(14px + env(safe-area-inset-bottom))"><a class="ps-dp-hub" id="ps-dp-hub"></a></div></div>';
    document.body.appendChild(dlg);
    $('ps-dp-scrim').addEventListener('click', closeDayPanel);
    $('ps-dp-x').addEventListener('click', closeDayPanel);
    $('ps-dp-hub').addEventListener('click', function () { track('demo_to_hub_click', { demo_exit_from: 'panel' }); });
    wireSwipeDown(dlg.querySelector('.ps-dp-sheet'));
  }

  function renderDayPanel() {
    var who = $('who');
    if (who) {
      var img = who.querySelector('img'), name = who.querySelector('.nm2'), role = who.querySelector('.r');
      $('ps-dp-img').src = img ? img.src : '';
      $('ps-dp-name').textContent = name ? name.textContent : '';
      $('ps-dp-role').textContent = role ? role.textContent : '';
    }
    var idx = currentIndex(); var items = listItems();
    var rows = items.map(function (li, i) {
      var time = li.querySelector('b') ? li.querySelector('b').textContent : '';
      var title = li.querySelector('span') ? li.querySelector('span').textContent : '';
      return '<li class="' + (i === idx ? 'on' : '') + '" data-i="' + i + '"><b>' + time + '</b><span>' + title + '</span>' + (i === idx ? '<em class="ps-now">Now</em>' : '') + '</li>';
    }).join('');
    var prods = $('prods');
    var prodsHtml = prods ? '<div class="ps-dp-h5">Products in this moment</div>' + prods.innerHTML.replace(/class="prod"/g, 'class="ps-dp-prod"') : '';
    $('ps-dp-body').innerHTML = prodsHtml + '<div class="ps-dp-h5">THE DAY &middot; ' + items.length + ' MOMENTS</div><ul class="ps-dp-list">' + rows + '</ul>';
    $('ps-dp-body').querySelectorAll('li[data-i]').forEach(function (li) {
      li.addEventListener('click', function () {
        var i = +li.dataset.i;
        closeDayPanel();
        if (window.go) window.go(i);
      });
    });
    var hub = $('ps-dp-hub');
    if (hub) { hub.href = hubUrl(); hub.textContent = 'See ' + industryLabel() + ' on The Hub'; }
  }

  function trapFocus(container) {
    var focusables = container.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])');
    if (!focusables.length) return;
    var first = focusables[0], last = focusables[focusables.length - 1];
    trapHandler = function (e) {
      if (e.key !== 'Tab') return;
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    container.addEventListener('keydown', trapHandler);
  }
  function releaseFocusTrap() {
    var dlg = $('ps-daypanel');
    if (dlg && trapHandler) dlg.removeEventListener('keydown', trapHandler);
    trapHandler = null;
  }

  function openDayPanel() {
    buildDayPanelOnce();
    renderDayPanel();
    var dlg = $('ps-daypanel');
    dlg.classList.remove('ps-closing');
    dlg.classList.add('on');
    state.dayPanelOpen = true;
    lastFocused = document.activeElement;
    trapFocus(dlg.querySelector('.ps-dp-sheet'));
    var x = $('ps-dp-x'); if (x) x.focus();
    track('demo_day_panel_open', { moment: currentMomentId() });
  }
  function closeDayPanel() {
    var dlg = $('ps-daypanel'); if (!dlg) return;
    dlg.classList.add('ps-closing');
    state.dayPanelOpen = false;
    releaseFocusTrap();
    setTimeout(function () { dlg.classList.remove('on', 'ps-closing'); }, 220);
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  /* ================= Swipe (next/prev, swipe-down to close the day panel) ================= */

  function wireSwipe(el) {
    if (!el) return;
    var sx = 0, sy = 0, tracking = false;
    el.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1 || state.dayPanelOpen || state.fullscreenOpen || state.visionOpen) { tracking = false; return; }
      sx = e.touches[0].clientX; sy = e.touches[0].clientY; tracking = true;
    }, { passive: true });
    el.addEventListener('touchend', function (e) {
      if (!tracking) return; tracking = false;
      var t = e.changedTouches[0]; var dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        track('demo_swipe', { moment: currentMomentId(), direction: dx < 0 ? 'next' : 'prev' });
        if (dx < 0) { if (window.next) window.next(); } else if (window.prev) window.prev();
      }
    }, { passive: true });
  }
  function wireSwipeDown(el) {
    if (!el) return;
    var sy = 0, tracking = false;
    el.addEventListener('touchstart', function (e) { if (e.touches.length !== 1) return; sy = e.touches[0].clientY; tracking = true; }, { passive: true });
    el.addEventListener('touchend', function (e) {
      if (!tracking) return; tracking = false;
      var dy = e.changedTouches[0].clientY - sy;
      if (dy > 60) closeDayPanel();
    }, { passive: true });
  }

  /* ================= Phone landscape: scaled desktop screen + caption + Back/Next ================= */

  function buildLandscapeRoot() {
    if (state.landscapeBuilt) return;
    state.landscapeBuilt = true;
    var root = document.createElement('div');
    root.id = 'ps-landscape';
    root.innerHTML = '<div class="ps-ls-stage" id="ps-ls-stage"></div><div class="ps-ls-bottom"><button type="button" class="ps-back" id="ps-ls-back">&#10094;</button><button type="button" class="ps-ls-film" id="ps-ls-film" aria-label="Watch the Vision"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor" opacity=".2"/><path fill="currentColor" d="M9.5 7.5v9l7-4.5z"/></svg></button><div class="ps-ls-cap" id="ps-ls-cap"></div><button type="button" class="ps-next" id="ps-ls-next">&#10095;</button></div>';
    document.body.appendChild(root);
    $('ps-ls-back').addEventListener('click', function () { if (window.prev) window.prev(); });
    $('ps-ls-film').addEventListener('click', openVisionFilm);
    $('ps-ls-next').addEventListener('click', function () {
      if (currentIndex() >= listItems().length - 1) { goToHub('moment8'); return; }
      if (window.next) window.next();
    });
  }
  function renderLandscape() {
    if (!state.landscapeBuilt) return;
    var stage = $('ps-ls-stage'); stage.innerHTML = '';
    var scr = $('scr'); var srcAl = scr && scr.querySelector('.al');
    if (srcAl) {
      var clone = srcAl.cloneNode(true);
      revealAll(clone);
      var boxW = srcAl.offsetWidth || 1, boxH = srcAl.offsetHeight || 1;
      var sw = stage.clientWidth, sh = stage.clientHeight;
      var sc = Math.min(sh / boxH, sw / boxW) || 1;
      clone.style.position = 'absolute';
      clone.style.transformOrigin = '0 0';
      clone.style.transform = 'scale(' + sc + ')';
      clone.style.left = Math.max(0, (sw - boxW * sc) / 2) + 'px';
      clone.style.top = Math.max(0, (sh - boxH * sc) / 2) + 'px';
      stage.appendChild(clone);
    }
    var cap = $('cap'); var idx = currentIndex(); var items = listItems();
    var chapBtn = document.querySelectorAll('#chaps button')[idx];
    var chapLabel = chapBtn ? chapBtn.textContent : '';
    var h3 = cap ? cap.querySelector('h3') : null;
    $('ps-ls-cap').innerHTML = '<b>' + (h3 ? h3.textContent : '') + '</b><small>' + (idx + 1) + ' of ' + items.length + (chapLabel ? (' \u00b7 ' + chapLabel) : '') + '</small>';
    $('ps-ls-back').disabled = idx <= 0;
    $('ps-ls-film').setAttribute('aria-label', 'Watch the ' + industryLabel() + ' Vision');
  }

  /* ================= FH122 (2nd use): desktop/tablet caption-area Hub link ================= */
  /* #cap's innerHTML is fully replaced by the page's own core script on
     every moment change (setBottom()/go()), so the link has to be
     re-appended after each change rather than appended once — the
     MutationObserver below (desktop/tablet branch) and applyLayout() both
     call this. */
  function ensureCaptionHubLink() {
    var cap = $('cap');
    if (!cap) return;
    var link = cap.querySelector('#ps-cap-hub');
    var href = hubUrl();
    var text = 'See ' + industryLabel() + ' on The Hub \u2192';
    if (link) {
      // Guard against the MutationObserver feedback loop (FH136): this
      // function is itself invoked BY a MutationObserver watching #cap
      // (among others) for childList/subtree/characterData changes. If we
      // unconditionally rewrite href/textContent on every call — even when
      // the values are already correct — each rewrite is itself a mutation
      // that re-queues the observer's callback, which calls this function
      // again, forever: an infinite microtask loop that hangs the tab with
      // no visible error (reproduced live: page never even fires `load`).
      // Only write when a value has actually changed (e.g. after an
      // industry switch), so a no-op call makes zero DOM writes and the
      // loop has nothing to feed on.
      if (link.getAttribute('href') !== href) link.href = href;
      if (link.textContent !== text) link.textContent = text;
      return;
    }
    link = document.createElement('a');
    link.id = 'ps-cap-hub';
    link.className = 'ps-cap-hub';
    link.addEventListener('click', function () { track('demo_to_hub_click', { demo_exit_from: 'caption' }); });
    link.href = href;
    link.textContent = text;
    cap.appendChild(link);
  }

  /* ================= Layout switch + reactive re-render ================= */

  function applyLayout() {
    updateLayoutTag();
    var phonePortrait = mqPhonePortrait.matches;
    var phoneLandscape = mqPhoneLandscape.matches;
    document.body.classList.toggle('story-phone', phonePortrait);
    document.body.classList.toggle('story-landscape', phoneLandscape);
    if (phonePortrait) { buildPhoneRoot(); renderPhone(); }
    if (phoneLandscape) { buildLandscapeRoot(); renderLandscape(); }
    if (!phonePortrait && !phoneLandscape) ensureCaptionHubLink();
    if (!phonePortrait) {
      if (state.fullscreenOpen) closeFullscreen();
      if (state.dayPanelOpen) closeDayPanel();
      // The Vision overlay is intentionally left alone here — rotating or
      // resizing across a layout breakpoint must never stop/restart the
      // film (spec: "rotating mid-play keeps playing from the same time").
    }
  }

  function phoneKeyHandler(e) {
    if (e.key !== 'Escape') return;
    if (state.visionOpen) { e.stopPropagation(); e.preventDefault(); closeVisionFilm(); return; }
    if (state.fullscreenOpen) { e.stopPropagation(); e.preventDefault(); closeFullscreen(); return; }
    if (state.dayPanelOpen) { e.stopPropagation(); e.preventDefault(); closeDayPanel(); return; }
  }

  function init() {
    document.addEventListener('keydown', phoneKeyHandler, true);
    var onChange = function () { applyLayout(); };
    [mqPhonePortrait, mqPhoneLandscape].forEach(function (mq) {
      if (mq.addEventListener) mq.addEventListener('change', onChange); else if (mq.addListener) mq.addListener(onChange);
    });
    if (mqTablet.addEventListener) mqTablet.addEventListener('change', updateLayoutTag); else if (mqTablet.addListener) mqTablet.addListener(updateLayoutTag);
    window.addEventListener('resize', function () {
      if (document.body.classList.contains('story-phone')) buildFocusPane();
      if (document.body.classList.contains('story-landscape')) renderLandscape();
    });
    var mo = new MutationObserver(function () {
      if (document.body.classList.contains('story-phone')) renderPhone();
      else if (document.body.classList.contains('story-landscape')) renderLandscape();
      else ensureCaptionHubLink();
    });
    ['cap', 'cnt', 'who', 'prods'].forEach(function (id) {
      var el = $(id);
      if (el) mo.observe(el, { childList: true, subtree: true, characterData: true });
    });
    applyLayout();
    initTabScroller();
  }

  // FH172: keep the active moment tab in view and show fade edges when the tab strip scrolls.
  function initTabScroller() {
    var chaps = $('chaps');
    if (!chaps || !chaps.parentNode) return;
    var top = chaps.parentNode;
    function update() {
      var max = chaps.scrollWidth - chaps.clientWidth;
      var l = max > 2 && chaps.scrollLeft > 2;
      var r = max > 2 && chaps.scrollLeft < max - 2;
      if (top.classList.contains('fade-l') !== l) top.classList.toggle('fade-l', l);
      if (top.classList.contains('fade-r') !== r) top.classList.toggle('fade-r', r);
    }
    function reveal() {
      var on = chaps.querySelector('button.on');
      if (on && chaps.scrollWidth > chaps.clientWidth) {
        var cr = chaps.getBoundingClientRect(), br = on.getBoundingClientRect();
        var target = chaps.scrollLeft + (br.left - cr.left) - (chaps.clientWidth - br.width) / 2;
        chaps.scrollLeft = Math.max(0, target);
      }
      update();
    }
    chaps.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', reveal);
    new MutationObserver(reveal).observe(chaps, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    reveal();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
