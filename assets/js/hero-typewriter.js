/**
 * Hero Typewriter — Character-by-character reveal animation
 * Inspired by antigravity.google's text rendering effect
 * Targets elements with [data-typewriter] attribute
 */
(function () {
  'use strict';

  // Bail out if user prefers reduced motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    // Make all typewriter elements visible immediately
    document.querySelectorAll('[data-typewriter]').forEach(function (el) {
      el.style.visibility = 'visible';
      el.style.opacity = '1';
    });
    return;
  }

  // --- Configuration ---
  var CHAR_DELAY_NAME = 55;     // ms per character for name
  var CHAR_DELAY_ROLE = 35;     // ms per character for role
  var CHAR_DELAY_ORG = 28;      // ms per character for organizations
  var LINE_GAP = 200;           // ms pause between lines
  var CURSOR_BLINK_DURATION = 600; // ms cursor stays visible after line finishes

  /**
   * Recursively walks DOM nodes to wrap characters in text nodes.
   * Skips formatting whitespace and keeps other elements intact.
   */
  function wrapCharacters(el) {
    var state = { charIndex: 0 };

    function walk(node) {
      if (node.nodeType === 3) { // Text Node
        var text = node.nodeValue;

        // Normalize whitespaces: replace multiple whitespaces with single space
        // Also trim leading/trailing newlines or spaces that are purely for formatting
        var normalized = text.replace(/[\r\n\t]+/g, ' ').replace(/ {2,}/g, ' ');

        // If the text is empty or just whitespace at boundaries, don't wrap
        if (normalized === '' || normalized === ' ') {
          node.nodeValue = normalized;
          return;
        }

        var parent = node.parentNode;
        var fragment = document.createDocumentFragment();

        for (var i = 0; i < normalized.length; i++) {
          var ch = normalized[i];
          var span = document.createElement('span');
          span.className = 'tw-char';
          span.style.setProperty('--tw-index', state.charIndex);
          state.charIndex++;

          if (ch === ' ') {
            span.innerHTML = '&nbsp;';
          } else {
            span.textContent = ch;
          }
          fragment.appendChild(span);
        }

        parent.replaceChild(fragment, node);
      } else if (node.nodeType === 1) { // Element Node
        if (node.tagName === 'SCRIPT' || node.tagName === 'STYLE') return;

        // Copy children to array to avoid mutation during replacement
        var children = Array.prototype.slice.call(node.childNodes);
        children.forEach(function (child) {
          walk(child);
        });
      }
    }

    walk(el);
    return state.charIndex; // total character count
  }

  /**
   * Animate one element: reveal characters one-by-one, then blink cursor.
   */
  function animateLine(el, charDelay) {
    return new Promise(function (resolve) {
      var totalChars = wrapCharacters(el);
      var chars = el.querySelectorAll('.tw-char');
      el.style.visibility = 'visible';

      // Create cursor element
      var cursor = document.createElement('span');
      cursor.className = 'tw-cursor';
      cursor.textContent = '|';

      // Position cursor at start or end initially
      if (chars.length > 0) {
        chars[0].parentNode.insertBefore(cursor, chars[0]);
      } else {
        el.appendChild(cursor);
      }

      var i = 0;
      function revealNext() {
        if (i < chars.length) {
          chars[i].classList.add('tw-visible');
          // Move cursor directly after the newly revealed character
          chars[i].parentNode.insertBefore(cursor, chars[i].nextSibling);
          i++;
          setTimeout(revealNext, charDelay);
        } else {
          // Cursor blink then disappear
          cursor.classList.add('tw-cursor-blink');
          setTimeout(function () {
            cursor.classList.add('tw-cursor-fade');
            setTimeout(function () {
              cursor.remove();
              resolve();
            }, 300);
          }, CURSOR_BLINK_DURATION);
        }
      }
      // Start sequence
      revealNext();
    });
  }

  /**
   * Run the full typewriter sequence on page load.
   */
  function runSequence() {
    var elements = document.querySelectorAll('[data-typewriter]');
    if (elements.length === 0) return;

    // Sort by data-typewriter order
    var sorted = Array.prototype.slice.call(elements).sort(function (a, b) {
      return parseInt(a.getAttribute('data-typewriter')) - parseInt(b.getAttribute('data-typewriter'));
    });

    // Map order to delay
    var delays = [CHAR_DELAY_NAME, CHAR_DELAY_ROLE, CHAR_DELAY_ORG, CHAR_DELAY_ORG];

    var chain = Promise.resolve();
    sorted.forEach(function (el, idx) {
      chain = chain.then(function () {
        return new Promise(function (resolve) {
          setTimeout(function () {
            animateLine(el, delays[idx] || CHAR_DELAY_ORG).then(resolve);
          }, idx === 0 ? 300 : LINE_GAP); // initial delay for first line
        });
      });
    });
  }

  // Wait for DOM
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runSequence);
  } else {
    // Small delay to ensure layout is ready
    setTimeout(runSequence, 100);
  }
})();
