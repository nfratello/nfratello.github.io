/* next/next.js — FH145 preview: shared, tiny interactive layer for the
 * Hub preview pages. Does nothing on load (so static screenshots exactly
 * match the reference mockups); only acts on click.
 * - playFilm(key): opens a full-screen lightbox and plays the named film
 *   in place (no page navigation). Closes on Escape, backdrop click, or
 *   the close button. Respects prefers-reduced-motion (no autoplay in
 *   that case — the visitor presses play themselves).
 */
(function () {
  'use strict';

  var FILMS = {
    vision: {
      src: '/Intelligent_Business_Process_Hub/Hospitality/Hospitality_Industry_Film_v1.1.mp4',
      track: '/Intelligent_Business_Process_Hub/Hospitality/Hospitality_Industry_Film_v1.1.vtt',
      label: "Hospitality and travel: the 90-second story",
    },
    outcome1: {
      src: '/Intelligent_Business_Process_Hub/Hospitality/Outcomes/Hospitality_1_Disruption_Recovery.mp4',
      track: '/Intelligent_Business_Process_Hub/Hospitality/Outcomes/Hospitality_1_Disruption_Recovery.vtt',
      label: 'Disruption recovery: 1:00',
    },
    outcome2: {
      src: '/Intelligent_Business_Process_Hub/Hospitality/Outcomes/Hospitality_2_Group_and_Events_Sales.mp4',
      track: '/Intelligent_Business_Process_Hub/Hospitality/Outcomes/Hospitality_2_Group_and_Events_Sales.vtt',
      label: 'Group and events sales: 1:00',
    },
    outcome3: {
      src: '/Intelligent_Business_Process_Hub/Hospitality/Outcomes/Hospitality_3_Procure_to_Pay.mp4',
      track: '/Intelligent_Business_Process_Hub/Hospitality/Outcomes/Hospitality_3_Procure_to_Pay.vtt',
      label: 'Procure to pay and prime cost: 1:00',
    },
  };

  var REDUCE = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var overlay = null;

  function closeFilm() {
    if (!overlay) return;
    var v = overlay.querySelector('video');
    if (v) v.pause();
    overlay.remove();
    overlay = null;
    document.removeEventListener('keydown', onKey);
  }

  function onKey(e) {
    if (e.key === 'Escape') closeFilm();
  }

  window.playFilm = function (key) {
    var film = FILMS[key];
    if (!film) return;
    closeFilm();
    overlay = document.createElement('div');
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-label', film.label);
    overlay.style.cssText =
      'position:fixed;inset:0;z-index:999;background:rgba(2,8,23,.86);' +
      'display:flex;align-items:center;justify-content:center;padding:32px';
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeFilm();
    });
    var box = document.createElement('div');
    box.style.cssText = 'position:relative;max-width:1100px;width:100%';
    var closeBtn = document.createElement('button');
    closeBtn.setAttribute('aria-label', 'Close video');
    closeBtn.textContent = '\u2715';
    closeBtn.style.cssText =
      'position:absolute;top:-40px;right:0;background:none;border:0;' +
      'color:#fff;font-size:22px;cursor:pointer;line-height:1';
    closeBtn.addEventListener('click', closeFilm);
    var video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.style.cssText = 'width:100%;border-radius:12px;display:block;background:#000';
    var source = document.createElement('source');
    source.src = film.src;
    source.type = 'video/mp4';
    video.appendChild(source);
    if (film.track) {
      var track = document.createElement('track');
      track.default = true;
      track.kind = 'captions';
      track.label = 'English';
      track.src = film.track;
      track.srclang = 'en';
      video.appendChild(track);
    }
    box.appendChild(closeBtn);
    box.appendChild(video);
    overlay.appendChild(box);
    document.body.appendChild(overlay);
    document.addEventListener('keydown', onKey);
    if (!REDUCE) {
      video.play().catch(function () {});
    }
  };
})();
