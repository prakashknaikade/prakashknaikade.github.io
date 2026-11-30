/**
 * Hero typewriter — types out the role line under the name.
 *
 * The text is always present in the HTML (visible without JavaScript and to
 * screen readers). This script only animates it: the visual copy is typed into
 * an aria-hidden overlay, then the original text is shown again unchanged.
 */
(function () {
  'use strict';

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var CHAR_DELAY = 38;   // ms per character
  var START_DELAY = 350; // ms before typing starts

  function run() {
    var el = document.querySelector('[data-typewriter]');
    if (!el) return;
    var text = el.textContent.replace(/\s+/g, ' ').trim();
    if (!text) return;

    // Keep layout stable: the real text stays in place (transparent) while the overlay types over it.
    el.classList.add('tw-running');
    var overlay = document.createElement('span');
    overlay.className = 'tw-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    var typed = document.createElement('span');
    var cursor = document.createElement('span');
    cursor.className = 'tw-cursor';
    overlay.appendChild(typed);
    overlay.appendChild(cursor);
    el.appendChild(overlay);

    var i = 0;
    function step() {
      i++;
      typed.textContent = text.slice(0, i);
      if (i < text.length) {
        setTimeout(step, CHAR_DELAY);
      } else {
        setTimeout(function () {
          el.classList.remove('tw-running');
          overlay.remove();
        }, 900);
      }
    }
    setTimeout(step, START_DELAY);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
