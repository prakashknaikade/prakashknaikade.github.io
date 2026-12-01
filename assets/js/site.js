/**
 * Site behaviours shared by every page.
 * - Accessible mobile menu (keyboard, Escape, closes after navigation)
 * - Search panel: Escape closes, "/" opens, focus is returned
 * - Scroll-spy for homepage sections and in-page sub-navigation
 * - Back-to-top button
 * - Click-to-load embeds (YouTube, iframes, chatbot) so third-party code only loads on request
 * - "Show all" toggles for long lists
 * - Subtle reveal of homepage sections
 */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  var isDark = function () { return root.classList.contains('dark'); };

  // True when the event started inside `el`. The event path is fixed when the event is dispatched, so this still
  // answers correctly after an earlier handler removed the clicked node (Pagefind does that with "Load more results").
  function startedIn(e, el) {
    if (!el) return false;
    var path = e.composedPath ? e.composedPath() : [];
    return path.length ? path.indexOf(el) > -1 : el.contains(e.target);
  }

  /* ---------------- Mobile menu ---------------- */
  function initMenu() {
    var toggle = document.getElementById('nav-toggle');
    var label = document.getElementById('nav-toggle-label');
    var menu = document.getElementById('nav-menu');
    var header = document.querySelector('.page-header');
    if (!toggle || !label || !menu) return;

    // Docs pages: the theme's sidebar script owns the hamburger. It cancels the checkbox click and slides the
    // sidebar in instead, so the checkbox never changes and `change` never fires.
    var sidebar = document.querySelector('.hb-sidebar-mobile-menu') ? document.querySelector('.hb-sidebar-container') : null;
    if (sidebar) { initSidebarMenu(label, sidebar); return; }

    function sync() {
      var open = toggle.checked;
      label.setAttribute('aria-expanded', open ? 'true' : 'false');
      label.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      document.body.classList.toggle('nav-open', open);
    }
    function setOpen(open) { toggle.checked = open; sync(); }

    toggle.addEventListener('change', sync);
    label.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setOpen(!toggle.checked);
        if (toggle.checked) {
          var first = menu.querySelector('a');
          if (first) first.focus();
        }
      }
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.checked) { setOpen(false); label.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (toggle.checked && !startedIn(e, header)) setOpen(false);
    });
    sync();
  }

  // Hamburger on docs pages: it opens the theme's sidebar, so report that sidebar's real state and let the
  // keyboard take the same path as a tap.
  function initSidebarMenu(label, sidebar) {
    var OPEN = 'max-lg:[transform:translate3d(0,0,0)]'; // class the theme puts on the sidebar while it is open
    if (!sidebar.id) sidebar.id = 'site-sidebar';
    label.setAttribute('aria-controls', sidebar.id);

    function isOpen() { return sidebar.classList.contains(OPEN); }
    function sync() {
      label.setAttribute('aria-expanded', isOpen() ? 'true' : 'false');
      label.setAttribute('aria-label', isOpen() ? 'Close menu' : 'Open menu');
    }
    new MutationObserver(sync).observe(sidebar, { attributes: true, attributeFilter: ['class'] });

    label.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      label.click();
      if (isOpen()) {
        var first = sidebar.querySelector('a');
        if (first) first.focus();
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen()) { label.click(); label.focus(); }
    });
    sync();
  }

  /* ---------------- Search ---------------- */
  function initSearch() {
    var panel = document.getElementById('search');
    var trigger = document.getElementById('search_toggle');
    if (!panel || !trigger) return;

    function isOpen() { return !panel.classList.contains('hidden'); }
    function syncAria() { trigger.setAttribute('aria-expanded', isOpen() ? 'true' : 'false'); }
    function close(returnFocus) {
      if (!isOpen()) return;
      panel.classList.add('hidden');
      if (returnFocus) trigger.focus();
    }
    // The theme's own handlers also show and hide the panel (the toggle button, and Pagefind's "Clear" button),
    // so mirror the panel's real state instead of inferring it from clicks.
    new MutationObserver(syncAria).observe(panel, { attributes: true, attributeFilter: ['class'] });
    syncAria();

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen()) { close(true); return; }
      var tag = (e.target.tagName || '').toLowerCase();
      var typing = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable;
      if (e.key === '/' && !typing && !isOpen() && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        trigger.click();
      }
    });
    document.addEventListener('click', function (e) {
      if (isOpen() && !startedIn(e, panel) && !startedIn(e, trigger)) close(false);
    });
    // Following a result closes the panel (matters for same-page anchors).
    panel.addEventListener('click', function (e) {
      if (e.target.closest('a')) close(false);
    });
    // Elements that open search (e.g. on the 404 page).
    document.querySelectorAll('[data-open-search]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation(); // keep the document-level "click outside closes search" handler from undoing this
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        if (!isOpen()) trigger.click();
      });
    });
  }

  /* ---------------- Scroll-spy ---------------- */
  function spy(links, getTarget, extraOffsetEl) {
    var pairs = [];
    links.forEach(function (link) {
      var target = getTarget(link);
      if (target) pairs.push({ link: link, target: target });
    });
    if (!pairs.length) return;
    var current = null;
    function update() {
      var offset = (parseInt(getComputedStyle(root).getPropertyValue('--navbar-height'), 10) || 72) + 24;
      if (extraOffsetEl) offset += extraOffsetEl.getBoundingClientRect().height + 16;
      var active = pairs[0];
      for (var i = 0; i < pairs.length; i++) {
        if (pairs[i].target.getBoundingClientRect().top - offset <= 0) active = pairs[i];
      }
      // At the very bottom of the page, the last section wins.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) active = pairs[pairs.length - 1];
      if (active === current) return;
      current = active;
      pairs.forEach(function (p) {
        var on = p === active;
        p.link.classList.toggle('active', on);
        if (on) p.link.setAttribute('aria-current', 'location'); else p.link.removeAttribute('aria-current');
      });
    }
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { update(); ticking = false; });
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  function initScrollSpy() {
    if (document.body.classList.contains('is-home')) {
      spy(Array.prototype.slice.call(document.querySelectorAll('#nav-menu a[data-section]')), function (link) {
        var id = link.getAttribute('data-section');
        if (id === 'top') return document.querySelector('.page-body > section');
        return document.getElementById(id);
      });
    }
    var sub = document.querySelectorAll('.page-subnav a[href^="#"]');
    if (sub.length) {
      spy(Array.prototype.slice.call(sub), function (link) {
        return document.getElementById(link.getAttribute('href').slice(1));
      }, document.querySelector('.page-subnav'));
    }
  }

  /* ---------------- Back to top ---------------- */
  function initBackToTop() {
    var btn = document.querySelector('.back-to-top');
    if (!btn) return;
    var shown = false;
    function update() {
      var show = window.scrollY > window.innerHeight * 1.2;
      if (show !== shown) { shown = show; btn.classList.toggle('is-visible', show); }
    }
    window.addEventListener('scroll', update, { passive: true });
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      var main = document.getElementById('main-content');
      if (main) main.focus({ preventScroll: true });
    });
    update();
  }

  /* ---------------- Click-to-load embeds ---------------- */
  function makeIframe(src, title, extraAllow) {
    var f = document.createElement('iframe');
    f.src = src;
    f.title = title || 'Embedded content';
    f.loading = 'lazy';
    f.setAttribute('allowfullscreen', '');
    f.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share' + (extraAllow ? '; ' + extraAllow : ''));
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    return f;
  }

  // Chromium and Firefox pass the click's user activation on to the iframe that the click creates, so `autoplay=1`
  // starts the video. WebKit (Safari, and every browser on iOS) does not: the player loads paused and looks just like
  // the thumbnail it replaced, as if the click had done nothing. There the real player takes the thumbnail's place
  // shortly before the embed scrolls into view, so the visitor's first click lands on YouTube's own play button.
  var ytNeedsOwnClick = /Apple/.test(navigator.vendor || '');

  function loadYouTube(box, autoplay) {
    var params = box.getAttribute('data-params') || '';
    var src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(box.getAttribute('data-id')) +
      '?rel=0&playsinline=1' + (autoplay ? '&autoplay=1' : '') + (params ? '&' + params : '');
    var f = makeIframe(src, box.getAttribute('data-title') || 'YouTube video');
    if (!autoplay) f.loading = 'eager'; // it was put here ahead of time on purpose
    box.innerHTML = '';
    box.appendChild(f);
    box.classList.add('is-loaded');
    return f;
  }

  function initEmbeds() {
    // YouTube (rendered by layouts/shortcodes/youtube.html)
    var ytAhead = ytNeedsOwnClick && 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        ytAhead.unobserve(e.target);
        loadYouTube(e.target, false);
      });
    }, { rootMargin: '600px 0px' }) : null;

    document.querySelectorAll('.yt-lite').forEach(function (box) {
      var btn = box.querySelector('button');
      if (!btn) return;
      btn.addEventListener('click', function () { loadYouTube(box, true).focus(); });
      if (!ytNeedsOwnClick) return;
      if (ytAhead) ytAhead.observe(box); else loadYouTube(box, false);
    });

    // Generic iframes, including the "Ask me anything" chatbot.
    document.querySelectorAll('.embed-lazy').forEach(function (box) {
      var btn = box.querySelector('[data-embed-load]');
      if (!btn) return;
      btn.addEventListener('click', function () {
        var src = box.getAttribute('data-src');
        if (box.hasAttribute('data-theme-param')) {
          src += (src.indexOf('?') > -1 ? '&' : '?') + box.getAttribute('data-theme-param') + '=' + (isDark() ? 'dark' : 'light');
        }
        var f = makeIframe(src, box.getAttribute('data-title'), box.getAttribute('data-allow'));
        var stage = box.querySelector('.embed-stage') || box;
        stage.innerHTML = '';
        stage.appendChild(f);
        box.classList.add('is-loaded');
        f.focus();
        // Keep a theme-aware embed (the chatbot) in step when the visitor toggles light/dark after it loaded.
        if (box.hasAttribute('data-theme-param')) {
          var origin = new URL(src, location.href).origin;
          new MutationObserver(function () {
            if (f.contentWindow) f.contentWindow.postMessage({ type: 'aam-theme', theme: isDark() ? 'dark' : 'light' }, origin);
          }).observe(root, { attributes: true, attributeFilter: ['class'] });
        }
      });
    });
  }

  /* ---------------- Teaser videos ---------------- */
  // Publication cards: the poster image shows by default and the looping video plays while the card is
  // hovered or focused (jonbarron.info style). Touch devices have no hover, so there it plays while on screen.
  // Page teasers (`teaser-video` shortcode) play while visible and carry native controls.
  // Reduced motion: nothing starts by itself; page teasers can still be played with their controls.
  function initVideos() {
    if (reduceMotion) return;
    var canHover = window.matchMedia('(hover: hover)').matches;
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target.matches('video') ? e.target : e.target.querySelector('video');
        if (!v) return;
        if (e.isIntersecting) {
          if (v.dataset.userPaused !== '1') { play(v, e.target); v.dataset.started = '1'; }
        } else {
          // A video found paused here was paused by the visitor (with its controls): leave it paused when it
          // scrolls back into view. Playing it again clears this the next time it leaves the screen.
          if (v.dataset.started === '1') v.dataset.userPaused = v.paused ? '1' : '0';
          pause(v, e.target);
        }
      });
    }, { threshold: 0.6 }) : null;

    function play(v, owner) {
      if (!v.src && v.dataset.src) v.src = v.dataset.src;
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
      (owner || v).classList.add('is-playing');
    }
    function pause(v, owner) {
      v.pause();
      (owner || v).classList.remove('is-playing');
    }

    document.querySelectorAll('.pub-card.has-video').forEach(function (card) {
      var v = card.querySelector('.pub-video');
      if (!v) return;
      if (canHover) {
        card.addEventListener('mouseenter', function () { play(v, card); });
        card.addEventListener('mouseleave', function () { pause(v, card); });
        card.addEventListener('focusin', function () { play(v, card); });
        card.addEventListener('focusout', function (e) { if (!card.contains(e.relatedTarget)) pause(v, card); });
      } else if (io) {
        io.observe(card);
      }
    });
    document.querySelectorAll('.autoplay-video').forEach(function (v) {
      if (io) io.observe(v); else play(v);
    });
  }

  /* ---------------- "Show all" toggles ---------------- */
  function initCollapsibles() {
    document.querySelectorAll('[data-collapsible]').forEach(function (wrap) {
      var btn = wrap.querySelector('[data-collapsible-toggle]');
      var list = wrap.querySelector('[data-collapsible-list]');
      if (!btn || !list) return;
      var limit = parseInt(wrap.getAttribute('data-collapsible'), 10) || 6;
      var items = list.children;
      if (items.length <= limit) { btn.hidden = true; return; }
      var moreText = btn.textContent.trim();
      var lessText = btn.getAttribute('data-less') || 'Show fewer';
      function set(expanded) {
        for (var i = limit; i < items.length; i++) items[i].hidden = !expanded;
        btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
        btn.textContent = expanded ? lessText : moreText;
        wrap.classList.toggle('is-expanded', expanded);
      }
      btn.hidden = false;
      btn.addEventListener('click', function () {
        var expanded = btn.getAttribute('aria-expanded') !== 'true';
        set(expanded);
        if (expanded && items[limit]) {
          var link = items[limit].querySelector('a');
          if (link) link.focus({ preventScroll: true });
        } else {
          wrap.scrollIntoView({ block: 'start', behavior: reduceMotion ? 'auto' : 'smooth' });
        }
      });
      set(false);
    });
  }

  /* ---------------- Section reveal (homepage only) ---------------- */
  function initReveal() {
    if (reduceMotion || !('IntersectionObserver' in window)) return;
    if (!document.body.classList.contains('is-home')) return;
    var sections = Array.prototype.slice.call(document.querySelectorAll('.page-body > section.hbb-section')).slice(1);
    var vh = window.innerHeight;
    var pending = sections.filter(function (s) { return s.getBoundingClientRect().top > vh; });
    if (!pending.length) return;
    pending.forEach(function (s) { s.classList.add('reveal'); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
    pending.forEach(function (s) { io.observe(s); });
  }

  function init() {
    initMenu();
    initSearch();
    initScrollSpy();
    initBackToTop();
    initEmbeds();
    initCollapsibles();
    initVideos();
    initReveal();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
