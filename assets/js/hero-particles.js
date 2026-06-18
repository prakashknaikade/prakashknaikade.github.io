/**
 * Hero Particles — Interactive canvas particle system
 * Inspired by antigravity.google's floating dot animation
 * Emulates the WebGL color gradient and wave-drift physics
 */
(function () {
  'use strict';

  // Bail out if user prefers reduced motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const CANVAS_ID = 'hero-particles-canvas';
  const canvas = document.getElementById(CANVAS_ID);
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // --- Configuration ---
  const CONFIG = {
    // Particle count scales with screen size and CPU cores
    baseCount: 45,
    maxCount: 80,
    minRadius: 1.2,
    maxRadius: 3.2,
    // Movement speeds for background particles
    baseSpeed: 0.15,
    maxSpeed: 0.65,
    // Cursor attraction
    cursorRadius: 180,       // px — radius of influence
    cursorForce: 0.05,       // attraction strength
  };

  // --- Colors (Extracted directly from antigravity.google WebGL shader) ---
  const GRADIENT_COLORS = {
    c1: { r: 49, g: 139, b: 247 },  // #318bf7 (Google Blue)
    c2: { r: 186, g: 218, b: 76 },  // #bada4c (Lime)
    c3: { r: 227, g: 80, b: 88 },   // #e35058 (Red/Pink)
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
      ctx.fillStyle = 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + (p.alpha * 0.7) + ')';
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

  // --- Init ---
  function init() {
    resize();
    initParticles();

    // Bind event listeners to window & document for continuous tracking over other elements
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd);

    let resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        resize();
        initParticles();
      }, 200);
    });

    observer.observe(canvas);
    loop();
  }

  // Wait for DOM
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
