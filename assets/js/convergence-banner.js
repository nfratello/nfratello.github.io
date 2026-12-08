/* Frontier with Microsoft — Convergence 2026 banner (FH117).
   One shared component, included with a single plain <script> tag as the
   FIRST node inside <body> on every Hub page (Hub home, industry pages,
   Outcomes pages, Day pages, department pages) and on the Demo home/picker
   page. It is deliberately NOT included on the individual Demo/<Industry>
   pages — those pages ARE the demo's own full-screen fixed-viewport app
   (html,body{height:100%;overflow:hidden}), which this banner must never
   show inside, per spec ("never shown ... in the demo's full-screen view").

   How it avoids layout shift: this script tag is a normal (non-async,
   non-defer) <script src> placed as the first thing in <body>, so the
   browser executes it synchronously while still parsing the initial HTML
   stream, before anything below it has painted. The script uses
   document.write() to emit its own <style> and markup at that exact point
   in the stream, so the banner is part of the page's first paint, not an
   after-the-fact insertion — there is nothing to shift once it loads. It
   does not use document.write to load any further scripts.

   Clarity events (same pattern/queueing as assets/js/analytics.js, FH111):
   cv26_banner_view (once per session), cv26_banner_click, cv26_banner_close
   — each carries variant (A/B/C) and the current page (location.pathname). */
(function () {
  'use strict';

  /* ---- Hard cutoff, coded directly here (no follow-up commit needed) ----
     Visible now through 2026-12-11 23:59:59 ET. December is Eastern
     Standard Time (UTC-5, no DST in effect), so 2026-12-11 23:59:59 ET is
     exactly 2026-12-12 04:59:59 UTC. From that instant on, never renders. */
  var CUTOFF_UTC_MS = Date.UTC(2026, 11, 12, 4, 59, 59, 999);

  /* Test-only override: a page can force "now" via window.__CV26_TEST_NOW__
     (a Date or epoch ms) set by a scratch test harness BEFORE this script
     runs. Never set in production pages — absent, `now()` is the real
     clock, so the cutoff is exactly as hard-coded above. */
  function now() {
    var override = window.__CV26_TEST_NOW__;
    if (override !== undefined && override !== null) {
      return (override instanceof Date) ? override.getTime() : Number(override);
    }
    return Date.now();
  }

  function pastCutoff() {
    return now() > CUTOFF_UTC_MS;
  }

  function isMiniPreview() {
    try {
      return new URLSearchParams(window.location.search).get('mini') === '1';
    } catch (e) {
      return /[?&]mini=1(&|$)/.test(window.location.search);
    }
  }

  function isIframe() {
    try {
      return window.self !== window.top;
    } catch (e) {
      return true; // cross-origin frame access throws — treat as framed
    }
  }

  function isDismissed() {
    try {
      return window.localStorage.getItem('cv26_dismissed') === '1';
    } catch (e) {
      return false;
    }
  }

  function setDismissed() {
    try {
      window.localStorage.setItem('cv26_dismissed', '1');
    } catch (e) { /* storage unavailable — still hide for this view */ }
  }

  function hasConvergenceSrc() {
    try {
      return new URLSearchParams(window.location.search).get('src') === 'convergence';
    } catch (e) {
      return /[?&]src=convergence(&|$)/.test(window.location.search);
    }
  }

  function sessionHasConvergence() {
    try {
      if (hasConvergenceSrc()) {
        window.sessionStorage.setItem('cv26_src', '1');
        return true;
      }
      return window.sessionStorage.getItem('cv26_src') === '1';
    } catch (e) {
      return hasConvergenceSrc();
    }
  }

  if (isMiniPreview() || isIframe() || isDismissed() || pastCutoff()) {
    return;
  }

  var html = document.documentElement;
  var site = html.getAttribute('data-site') || 'other';
  var variant = sessionHasConvergence() ? 'A' : (site === 'demo' ? 'B' : 'C');

  var HOSPITALITY_DEMO = '/Intelligent_Business_Process_Hub/Demo/Hospitality/';
  var DEMO_HOME = '/Intelligent_Business_Process_Hub/Demo/';

  function withSrcKept(url) {
    return variant === 'A' ? (url + '?src=convergence') : url;
  }

  var COPY = {
    A: {
      msg: '<b>Thanks for scanning at Convergence 2026.</b> See how Copilot and Dynamics\u00a0365 run a whole business day, live.',
      btnText: 'Start with Hospitality',
      btnHref: withSrcKept(HOSPITALITY_DEMO)
    },
    B: {
      msg: '<b>Live at Convergence 2026 in Miami.</b> Pick an industry and watch Copilot and Dynamics\u00a0365 run its day.',
      btnText: 'Start with Hospitality',
      btnHref: HOSPITALITY_DEMO
    },
    C: {
      msg: '<b>Welcome, Convergence 2026 attendees.</b> Films, outcomes and customer results by industry.',
      btnText: 'Try the demo',
      btnHref: DEMO_HOME
    }
  };

  var copy = COPY[variant];

  var CSS = ''
    + '#cv26{background:#fff;border-bottom:1px solid #e2e8f0}'
    + '#cv26 .cv26-in{max-width:1240px;margin:0 auto;display:flex;flex-wrap:wrap;align-items:center;'
    + 'gap:8px 12px;padding:6px 28px;min-height:46px;box-sizing:border-box}'
    + '#cv26 .cv26-logo{height:20px;width:auto;display:block;flex:none}'
    + '#cv26 .cv26-div{width:1px;height:20px;background:#e2e8f0;flex:none}'
    + '#cv26 .cv26-msg{order:1;flex:1 1 auto;min-width:0;font-size:15px;line-height:1.3;color:#242424;margin:0}'
    + '#cv26 .cv26-msg b{font-weight:700}'
    + '#cv26 .cv26-btn{order:2;flex:none;margin-inline-start:auto;background:#0f6cbd;color:#fff;'
    + 'font-weight:700;font-size:14px;line-height:1;text-decoration:none;padding:9px 18px;'
    + 'border-radius:999px;white-space:nowrap;border:0;font-family:inherit}'
    + '#cv26 .cv26-btn:hover,#cv26 .cv26-btn:focus-visible{background:#0b5394;outline:2px solid #0b5394;outline-offset:2px}'
    + '#cv26 .cv26-x{order:2;flex:none;background:none;border:0;padding:4px 6px;margin:0;'
    + 'font-size:18px;line-height:1;color:#6b7280;cursor:pointer;border-radius:6px;font-family:inherit}'
    + '#cv26 .cv26-x:hover{color:#242424;background:#f1f5f9}'
    + '#cv26 .cv26-x:focus-visible{outline:2px solid #0f6cbd;outline-offset:1px}'
    + '@media (max-width:760px){#cv26 .cv26-in{padding-inline:16px}}'
    + '@media (max-width:699px){'
    + '#cv26 .cv26-in{min-height:0}'
    + '#cv26 .cv26-msg{order:3;flex:1 1 100%;font-size:13px}'
    + '}';

  var MARKUP = ''
    + '<div id="cv26" role="region" aria-label="Convergence 2026">'
    + '<div class="cv26-in">'
    + '<img class="cv26-logo" src="/Intelligent_Business_Process_Hub/assets/conv26.png" alt="Convergence 2026">'
    + '<span class="cv26-div" aria-hidden="true"></span>'
    + '<p class="cv26-msg">' + copy.msg + '</p>'
    + '<a class="cv26-btn" id="cv26Btn" href="' + copy.btnHref + '">' + copy.btnText + '</a>'
    + '<button type="button" class="cv26-x" id="cv26X" aria-label="Close">\u00d7</button>'
    + '</div></div>';

  document.write('<style id="cv26-css">' + CSS + '</style>' + MARKUP);

  /* The nodes above are now in the DOM (document.write parses synchronously
     while the enclosing script is still executing) — wire them up. */
  var bar = document.getElementById('cv26');
  var btn = document.getElementById('cv26Btn');
  var xBtn = document.getElementById('cv26X');

  function track(name) {
    var props = { variant: variant, page: window.location.pathname };
    if (window.FHAnalytics && typeof window.FHAnalytics.track === 'function') {
      window.FHAnalytics.track(name, props);
    }
  }

  /* View fires once per browser session (not once per page), matching the
     "once per session" spec — gated with sessionStorage so navigating
     between pages in the same session does not re-fire it. */
  try {
    if (!window.sessionStorage.getItem('cv26_viewed')) {
      window.sessionStorage.setItem('cv26_viewed', '1');
      track('cv26_banner_view');
    }
  } catch (e) {
    track('cv26_banner_view');
  }

  if (btn) {
    btn.addEventListener('click', function () {
      track('cv26_banner_click');
    });
  }

  if (xBtn) {
    xBtn.addEventListener('click', function () {
      setDismissed();
      track('cv26_banner_close');
      if (bar && bar.parentNode) bar.parentNode.removeChild(bar);
      var style = document.getElementById('cv26-css');
      if (style && style.parentNode) style.parentNode.removeChild(style);
    });
  }
})();
