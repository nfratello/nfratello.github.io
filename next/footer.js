/* FH177: copy-link button in the shared site footer (mirrors the live pages). */
(function () {
  'use strict';
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.sitefoot button.aka');
    if (!b || !navigator.clipboard) return;
    var label = b.querySelector('.akl'), orig = label.textContent;
    navigator.clipboard.writeText(b.getAttribute('data-url')).then(function () {
      b.classList.add('done'); label.textContent = 'Link copied';
      setTimeout(function () { b.classList.remove('done'); label.textContent = orig; }, 1500);
    });
  });
})();
