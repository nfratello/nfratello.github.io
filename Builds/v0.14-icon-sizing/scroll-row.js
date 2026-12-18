/* scroll-row.js — FH106, rule 46d: any chapter with more than three cards
 * scrolls sideways in a single row with arrows instead of wrapping to a
 * second row. Shared, site-wide behavior for every element with class
 * "scrollrow" — add the class to a card row's container and this script
 * wraps it with a prev/next arrow pair automatically. No markup needed
 * per page beyond the class. Arrows disable at each end; respects
 * reduced motion. */
(function () {
  'use strict';
  function init(row) {
    if (row.dataset.scrollrowReady) return;
    row.dataset.scrollrowReady = '1';
    var wrap = document.createElement('div');
    wrap.className = 'scrollrow-wrap';
    row.parentNode.insertBefore(wrap, row);
    wrap.appendChild(row);
    var prev = document.createElement('button');
    prev.type = 'button';
    prev.className = 'scrollrow-arrow scrollrow-prev';
    prev.setAttribute('aria-label', 'Scroll back');
    prev.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M15 4l-8 8 8 8"/></svg>';
    var next = document.createElement('button');
    next.type = 'button';
    next.className = 'scrollrow-arrow scrollrow-next';
    next.setAttribute('aria-label', 'Scroll forward');
    next.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M9 4l8 8-8 8"/></svg>';
    wrap.appendChild(prev);
    wrap.appendChild(next);
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function step() { return Math.max(row.clientWidth * 0.9, 240); }
    prev.addEventListener('click', function () { row.scrollBy({ left: -step(), behavior: reduceMotion ? 'auto' : 'smooth' }); });
    next.addEventListener('click', function () { row.scrollBy({ left: step(), behavior: reduceMotion ? 'auto' : 'smooth' }); });
    function update() {
      var max = row.scrollWidth - row.clientWidth - 2;
      prev.disabled = row.scrollLeft <= 0;
      next.disabled = max <= 0 || row.scrollLeft >= max;
      wrap.classList.toggle('no-scroll', max <= 0);
    }
    row.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }
  function run() { document.querySelectorAll('.scrollrow').forEach(init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
