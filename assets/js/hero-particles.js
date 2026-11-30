/**
 * Hero Particles — Interactive canvas particle system
 * Inspired by antigravity.google's floating dot animation
 * Emulates the WebGL color gradient and wave-drift physics
 */
(function () {
  'use strict';

  // Off by default. Triple-click or right-click the hero portrait to toggle the particles.
  // The choice is remembered for the rest of the visit (sessionStorage).
  const STORAGE_KEY = 'hero-particles';

  const CANVAS_ID = 'hero-particles-canvas';
  const canvas = document.getElementById(CANVAS_ID);
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // --- Configuration ---
  const CONFIG = {
    // Particle count scales with screen size and CPU cores
    baseCount: 30,
    maxCount: 48,
    minRadius: 1,
    maxRadius: 2.4,
    // Movement speeds for background particles
    baseSpeed: 0.15,
    maxSpeed: 0.65,
    // Cursor attraction
    cursorRadius: 180,       // px — radius of influence
    cursorForce: 0.05,       // attraction strength
  };

  // --- Colors: the site's emerald accent, blending through teal into sky blue ---
  const GRADIENT_COLORS = {
    c1: { r: 16, g: 185, b: 129 },  // #10b981 emerald
    c2: { r: 20, g: 184, b: 166 },  // #14b8a6 teal
    c3: { r: 14, g: 165, b: 233 },  // #0ea5e9 sky
  };

  function lerpColor(colorA, colorB, t) {
    return {
      r: Math.round(colorA.r + (colorB.r - colorA.r) * t),
      g: Math.round(colorA.g + (colorB.g - colorA.g) * t),
      b: Math.round(colorA.b + (colorB.b - colorA.b) * t),
    };
  }

  function getGradientColor(progress) {
    const h = 0.8; // Pivot point matching the shader's color mixing logic
    if (progress < h) {
      return lerpColor(GRADIENT_COLORS.c1, GRADIENT_COLORS.c2, progress / h);
    } else {
      return lerpColor(GRADIENT_COLORS.c2, GRADIENT_COLORS.c3, (progress - h) / (1.0 - h));
    }
  }

  // --- State ---
  let particles = [];
  let mouse = { x: -9999, y: -9999, active: false };
  let lastMouseX = null;
  let lastMouseY = null;
  let width = 0;
  let height = 0;
  let animId = null;
  let isVisible = true;

  // --- Helpers ---
  function randomBetween(a, b) {
    return a + Math.random() * (b - a);
  }

  function getParticleCount() {
    const cores = navigator.hardwareConcurrency || 4;
    const area = width * height;
    const areaFactor = Math.min(area / (1920 * 1080), 1.5);
    const coreFactor = Math.min(cores / 4, 1.5);
    return Math.floor(Math.min(CONFIG.baseCount * areaFactor * coreFactor, CONFIG.maxCount));
  }

  // --- Particles ---
  function createParticle() {
    const progress = Math.random();
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      vx: randomBetween(-CONFIG.baseSpeed, CONFIG.baseSpeed),
      vy: randomBetween(-CONFIG.baseSpeed, CONFIG.baseSpeed),
      radius: randomBetween(CONFIG.minRadius, CONFIG.maxRadius),
      colorProgress: progress,
      colorSpeed: randomBetween(0.0003, 0.0012), // slow color morphing
      angle1: Math.random() * Math.PI * 2,
      angle2: Math.random() * Math.PI * 2,
      angleSpeed1: randomBetween(0.004, 0.012), // organic drift wave speeds
      angleSpeed2: randomBetween(0.004, 0.012),
      alpha: 1.0,
      isTrail: false,
    };
  }

  function spawnTrail(x, y) {
    const count = Math.random() > 0.5 ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const progress = Math.random();
      particles.push({
        x: x + randomBetween(-3, 3),
        y: y + randomBetween(-3, 3),
        vx: randomBetween(-0.4, 0.4),
        vy: randomBetween(-0.7, 0.2), // float upward slightly
        radius: randomBetween(1.2, 2.8),
        colorProgress: progress,
        colorSpeed: randomBetween(0.001, 0.003),
        alpha: 1.0,
        decay: randomBetween(0.015, 0.025), // decay speed (fades out in ~40-60 frames)
        isTrail: true,
      });
    }
  }

  function initParticles() {
    const count = getParticleCount();
    particles = [];
    for (let i = 0; i < count; i++) {
      particles.push(createParticle());
    }
  }

  // --- Resize ---
  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // --- Draw ---
  function draw() {
    ctx.clearRect(0, 0, width, height);

    // Update and draw particles (loop backwards to safely splice)
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];

      if (p.isTrail) {
        // Trail particles: move, fade, and delete when transparent
        p.alpha -= p.decay;
        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        // Apply friction to trail particles
        p.vx *= 0.98;
        p.vy *= 0.98;
        p.x += p.vx;
        p.y += p.vy;
      } else {
        // Background particles: float & gravitate toward cursor
        if (mouse.active) {
          const dx = mouse.x - p.x;
          const dy = mouse.y - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < CONFIG.cursorRadius && dist > 0) {
            const force = CONFIG.cursorForce * (1 - dist / CONFIG.cursorRadius);
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }
        }

        // Ambient organic wave drift (approximates noise-based drift in 2D)
        p.angle1 += p.angleSpeed1;
        p.angle2 += p.angleSpeed2;
        p.vx += Math.sin(p.angle1) * 0.018;
        p.vy += Math.cos(p.angle2) * 0.018;

        // Clamp speed to stable limits
        const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        if (speed > CONFIG.maxSpeed) {
          p.vx = (p.vx / speed) * CONFIG.maxSpeed;
          p.vy = (p.vy / speed) * CONFIG.maxSpeed;
        } else if (speed < CONFIG.baseSpeed) {
          const push = 0.02;
          p.vx += (p.vx / (speed || 1)) * push;
          p.vy += (p.vy / (speed || 1)) * push;
        }

        // Move
        p.x += p.vx;
        p.y += p.vy;

        // Wrap edges
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;
      }

      // Update color progress and get mixed RGB values
      p.colorProgress = (p.colorProgress + p.colorSpeed) % 1.0;
      const c = getGradientColor(p.colorProgress);

      // Draw dot (simple clean circle matching antigravity.google style)
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + (p.alpha * 0.55) + ')';
      ctx.fill();
    }
  }

  // --- Animation loop ---
  function loop() {
    if (!isVisible) return;
    draw();
    animId = requestAnimationFrame(loop);
  }

  // --- Event listeners ---
  function onMouseMove(e) {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Check if mouse is within/near hero section bounds
    if (e.clientX >= rect.left - 50 && e.clientX <= rect.right + 50 &&
        e.clientY >= rect.top - 50 && e.clientY <= rect.bottom + 50) {
      mouse.x = x;
      mouse.y = y;
      mouse.active = true;

      // Spawn trail particles if mouse has moved
      if (lastMouseX !== null && lastMouseY !== null) {
        const dx = x - lastMouseX;
        const dy = y - lastMouseY;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist > 6) {
          spawnTrail(x, y);
          lastMouseX = x;
          lastMouseY = y;
        }
      } else {
        lastMouseX = x;
        lastMouseY = y;
      }
    } else {
      mouse.active = false;
      lastMouseX = null;
      lastMouseY = null;
    }
  }

  // Touch support
  function onTouchMove(e) {
    if (e.touches.length > 0) {
      const rect = canvas.getBoundingClientRect();
      const x = e.touches[0].clientX - rect.left;
      const y = e.touches[0].clientY - rect.top;

      if (e.touches[0].clientX >= rect.left - 50 && e.touches[0].clientX <= rect.right + 50 &&
          e.touches[0].clientY >= rect.top - 50 && e.touches[0].clientY <= rect.bottom + 50) {
        mouse.x = x;
        mouse.y = y;
        mouse.active = true;

        if (lastMouseX !== null && lastMouseY !== null) {
          const dx = x - lastMouseX;
          const dy = y - lastMouseY;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist > 6) {
            spawnTrail(x, y);
            lastMouseX = x;
            lastMouseY = y;
          }
        } else {
          lastMouseX = x;
          lastMouseY = y;
        }
      }
    }
  }

  function onMouseLeave() {
    mouse.active = false;
    mouse.x = -9999;
    mouse.y = -9999;
    lastMouseX = null;
    lastMouseY = null;
  }

  function onTouchEnd() {
    mouse.active = false;
    lastMouseX = null;
    lastMouseY = null;
  }

  // --- Visibility (stop when off-screen) ---
  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!running) return;
        if (entry.isIntersecting) {
          isVisible = true;
          if (!animId) loop();
        } else {
          isVisible = false;
          if (animId) {
            cancelAnimationFrame(animId);
            animId = null;
          }
        }
      });
    },
    { threshold: 0.05 }
  );

  // --- Start / stop ---
  let running = false;
  let resizeTimer;
  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { resize(); initParticles(); }, 200);
  }

  function start() {
    if (running) return;
    running = true;
    // Show the canvas before measuring it: with reduced motion it is `display: none` until this class is set,
    // and a hidden canvas measures 0x0 (no particles).
    document.documentElement.classList.add('particles-on');
    resize();
    initParticles();
    // Track the pointer across the whole page so particles react near the hero.
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd);
    window.addEventListener('resize', onResize);
    isVisible = true;
    observer.observe(canvas);
    loop();
  }

  function stop() {
    if (!running) return;
    running = false;
    window.removeEventListener('mousemove', onMouseMove);
    document.removeEventListener('mouseleave', onMouseLeave);
    window.removeEventListener('touchmove', onTouchMove);
    window.removeEventListener('touchend', onTouchEnd);
    window.removeEventListener('resize', onResize);
    observer.unobserve(canvas);
    isVisible = false;
    if (animId) { cancelAnimationFrame(animId); animId = null; }
    particles = [];
    ctx.clearRect(0, 0, width, height);
    document.documentElement.classList.remove('particles-on');
  }

  function announce(on) {
    let live = document.getElementById('particles-status');
    if (!live) {
      live = document.createElement('div');
      live.id = 'particles-status';
      live.className = 'particles-toast';
      live.setAttribute('role', 'status');
      live.setAttribute('aria-live', 'polite');
      const host = document.querySelector('.hero-avatar') || document.body;
      host.appendChild(live);
    }
    live.textContent = on ? 'Particles on' : 'Particles off';
    live.classList.add('is-visible');
    clearTimeout(announce.t);
    announce.t = setTimeout(function () { live.classList.remove('is-visible'); }, 1400);
  }

  function toggle() {
    const on = !running;
    on ? start() : stop();
    try { sessionStorage.setItem(STORAGE_KEY, on ? 'on' : 'off'); } catch (e) {}
    announce(on);
  }

  function bind() {
    const avatar = document.querySelector('.hero-avatar');
    if (avatar) {
      // e.detail counts consecutive clicks: 3 = triple-click.
      avatar.addEventListener('click', function (e) { if (e.detail === 3) toggle(); });
      avatar.addEventListener('contextmenu', function (e) { e.preventDefault(); toggle(); });
    }
    let saved = null;
    try { saved = sessionStorage.getItem(STORAGE_KEY); } catch (e) {}
    if (saved === 'on') start();
  }

  window.heroParticles = { start: start, stop: stop, toggle: toggle };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bind);
  } else {
    bind();
  }
})();
