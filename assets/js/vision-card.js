/* assets/js/vision-card.js — FH115 rule 51 "Vision film card" behaviour.
 * For every `.vwframe` (Vision film card) on the page:
 *  - Shows the poster only until the card is >=50% visible (IntersectionObserver),
 *    or always, if the visitor has prefers-reduced-motion or Save-Data on.
 *  - When >=50% visible (and motion is allowed), swaps in and plays the muted
 *    preview video, loading it lazily (preload stays "none" until then).
 *  - Pauses/rewinds the preview once the card drops back below the threshold.
 *  - Drives the thin cyan progress line under the card while the preview plays.
 *  - Tap/click anywhere on the card plays the existing full film (with sound
 *    and captions) in the page's own player and fires a `vision_play` Clarity
 *    event via window.FHAnalytics, alongside the existing `film_play` event.
 */
(function () {
  'use strict';
  if (typeof document === 'undefined') return;

  var reduceMotion = false;
  try {
    reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (e) { /* ignore */ }
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  var allowAutoplay = !reduceMotion && !saveData;

  function track(name, props) {
    try {
      if (window.FHAnalytics && typeof window.FHAnalytics.track === 'function') {
        window.FHAnalytics.track(name, props);
      }
    } catch (e) { /* ignore */ }
  }

  function setupCard(card) {
    var previewSrc = card.getAttribute('data-preview');
    var video = card.querySelector('.vwpreview');
    var progress = card.querySelector('.vwprogress > i');
    var fullVideo = card.querySelector('.vw video');
    var playBtn = card.querySelector('.vwplaybtn');
    var industry = card.getAttribute('data-industry') || '';
    var loaded = false;
    var playing = false;

    function loadPreview() {
      if (loaded || !video || !previewSrc) return;
      video.setAttribute('src', previewSrc);
      video.load();
      loaded = true;
    }

    function startPreview() {
      if (!allowAutoplay || !video || !previewSrc) return;
      loadPreview();
      var p = video.play();
      if (p && typeof p.catch === 'function') p.catch(function () { /* autoplay blocked; poster stays visible */ });
      playing = true;
      card.classList.add('vwplaying');
    }

    function stopPreview() {
      if (!video) return;
      playing = false;
      card.classList.remove('vwplaying');
      try { video.pause(); video.currentTime = 0; } catch (e) { /* ignore */ }
      if (progress) progress.style.width = '0%';
    }

    if (video && progress) {
      video.addEventListener('timeupdate', function () {
        if (!video.duration) return;
        progress.style.width = ((video.currentTime / video.duration) * 100).toFixed(2) + '%';
      });
    }

    if ('IntersectionObserver' in window && video) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
            startPreview();
          } else if (playing) {
            stopPreview();
          }
        });
      }, { threshold: [0, 0.5, 1] });
      io.observe(card);
    }

    function playFullFilm() {
      stopPreview();
      track('vision_play', { industry: industry });
      // Delegate to the existing "Watch the film" pill button's own click
      // handler (per-page inline script), which removes itself, enables
      // native controls, and plays with sound — this also preserves the
      // existing analytics.js delegated 'film_play' event, since that
      // listener matches on '.vw .play' clicks.
      var realBtn = card.querySelector('.vw .play');
      if (realBtn) {
        card.classList.add('vwfullplaying');
        realBtn.click();
      } else if (fullVideo) {
        card.classList.add('vwfullplaying');
        try {
          fullVideo.muted = false;
          fullVideo.controls = true;
          fullVideo.currentTime = 0;
          var p = fullVideo.play();
          if (p && typeof p.catch === 'function') p.catch(function () { /* ignore */ });
        } catch (e) { /* ignore */ }
      }
    }

    if (playBtn) playBtn.addEventListener('click', playFullFilm);
    card.addEventListener('click', function (evt) {
      if (evt.target.closest('.vwplaybtn')) return; // already handled above
      if (evt.target.closest('.vw')) playFullFilm();
    });
  }

  function init() {
    var cards = document.querySelectorAll('.vwframe');
    for (var i = 0; i < cards.length; i++) setupCard(cards[i]);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
