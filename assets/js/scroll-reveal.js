/**
 * Scroll Reveal — IntersectionObserver-based fade-in animations
 * Adds reveal animations to sections as they scroll into view
 */
(function () {
  'use strict';

  // Bail out if user prefers reduced motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function init() {
    // Target all major section containers
    var sections = document.querySelectorAll(
      '.hb-section, article, .prose, .collection'
    );

    if (sections.length === 0) return;

    // Mark all sections as hidden initially
    sections.forEach(function (section) {
      // Don't add to the hero/biography section (it has its own animation)
      if (section.closest('[data-typewriter]') || section.querySelector('#hero-particles-canvas')) {
        return;
      }
      section.classList.add('scroll-reveal-hidden');
    });

    // Create observer
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('scroll-reveal-visible');
            entry.target.classList.remove('scroll-reveal-hidden');
            observer.unobserve(entry.target); // Only animate once
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    // Observe all marked sections
    document.querySelectorAll('.scroll-reveal-hidden').forEach(function (el) {
      observer.observe(el);
    });
  }

  // Wait for DOM
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    // Small delay to ensure layout
    setTimeout(init, 200);
  }
})();
