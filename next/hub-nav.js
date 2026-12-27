/* FH178: shared behaviour for the /next/ preview pages (mirrors the live pages).
   - click-to-copy for the hero aka.ms line (button.akh) and per-outcome Share (.sh2)
   - Enter / Space on role="button" elements
   - mobile Menu (<details class="gmenu">) closes on outside click, Escape and link click
   - #panel-industry / #panel-function deep links on the Hub home */
(function () {
  'use strict';

  function copyText(text, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else { fallback(); }
    function fallback() {
      var t = document.createElement('textarea');
      t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); done(); } catch (err) { /* ignore */ }
      document.body.removeChild(t);
    }
  }

  document.addEventListener('click', function (e) {
    var s = e.target.closest && e.target.closest('.sh2');
    if (s) {
      e.preventDefault(); e.stopPropagation();
      var url = new URL(s.getAttribute('data-share-url') || '', location.href).href;
      var orig = s.getAttribute('aria-label');
      copyText(url, function () {
        s.classList.add('done'); s.setAttribute('aria-label', 'Link copied');
        setTimeout(function () { s.classList.remove('done'); s.setAttribute('aria-label', orig); }, 1500);
      });
      return;
    }
    var b = e.target.closest && e.target.closest('button.akh');
    if (b) {
      var label = b.querySelector('.akl'), txt = label.textContent;
      copyText(b.getAttribute('data-url'), function () {
        b.classList.add('done'); label.textContent = 'Link copied';
        setTimeout(function () { b.classList.remove('done'); label.textContent = txt; }, 1500);
      });
      return;
    }
    var m = document.querySelector('details.gmenu[open]');
    if (m && (!m.contains(e.target) || (e.target.closest && e.target.closest('.gmenu nav a')))) m.removeAttribute('open');
  }, true);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var m = document.querySelector('details.gmenu[open]');
      if (m) { m.removeAttribute('open'); var sm = m.querySelector('summary'); if (sm) sm.focus(); }
      return;
    }
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var el = e.target;
    if (el && el.getAttribute && el.getAttribute('role') === 'button' && el.hasAttribute('tabindex')) {
      e.preventDefault(); el.click();
    }
  });

  function homePanelFromHash() {
    if (typeof window.showHomePanel !== 'function') return;
    var h = location.hash;
    if (h === '#panel-function') window.showHomePanel('function');
    else if (h === '#panel-industry') window.showHomePanel('industry');
    else return;
    var p = document.getElementById(h.slice(1));
    if (p && p.scrollIntoView) p.scrollIntoView();
  }
  window.addEventListener('hashchange', homePanelFromHash);
  document.addEventListener('DOMContentLoaded', homePanelFromHash);
})();
