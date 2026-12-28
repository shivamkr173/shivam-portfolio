/**
 * Shivam Kumar Portfolio — Fluid Cursor Animation Engine
 * 60fps GPU-accelerated pointer experience:
 *  - Smooth ambient radial spotlight aura
 *  - Elastic copper dot + morphing trailing ring ("VIEW" label on project media)
 *  - Delicate warm silk ribbon + drifting micro-spark canvas trail
 *  - Subtle 3D tilt + specular sheen on Hero Portrait & Project Showcase frames
 *  - Tactile magnetic pull on buttons & controls
 *  - Cursor-reactive border glow on cards & skill tags
 *
 * Gracefully disables on touch devices and prefers-reduced-motion.
 */

(function () {
  'use strict';

  const isFinePointer = window.matchMedia('(pointer: fine)').matches;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!isFinePointer || prefersReduced) return;

  const canvas = document.getElementById('cursorCanvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  const dot = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  const ringLabel = document.getElementById('cursorRingLabel');
  const spotlight = document.getElementById('cursorSpotlight');

  let enabled = true;
  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  // Pointer coordinates (target vs lerped)
  let mouseX = width / 2;
  let mouseY = height / 2;
  let dotX = mouseX;
  let dotY = mouseY;
  let ringX = mouseX;
  let ringY = mouseY;
  let spotX = mouseX;
  let spotY = mouseY;
  let pointerVisible = false;
  let isOverAdminInput = false;
  let isClicking = false;
  let hoverMode = 'default'; // 'default' | 'link' | 'media' | 'admin'

  // Trail points & micro-spark particles
  const ribbon = [];
  const MAX_RIBBON = 24;
  const particles = [];
  let lastSpawnX = mouseX;
  let lastSpawnY = mouseY;

  // Read active accent color RGB from CSS variable
  function getAccentRgb() {
    const theme = document.documentElement.getAttribute('data-theme');
    const accent = document.documentElement.getAttribute('data-accent') || 'copper';
    const palettes = {
      dark: {
        copper: '217, 130, 69',
        sage: '125, 166, 132',
        cobalt: '108, 150, 200',
        crimson: '204, 109, 94'
      },
      light: {
        copper: '184, 92, 36',
        sage: '61, 109, 72',
        cobalt: '44, 91, 145',
        crimson: '156, 60, 47'
      }
    };
    return (palettes[theme === 'light' ? 'light' : 'dark'] || palettes.dark)[accent] || '217, 130, 69';
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas) {
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function syncSetting() {
    const store = window.PortfolioStore;
    const on = store ? store.get().settings.cursorEffects !== false : true;
    enabled = on;
    document.body.classList.toggle('custom-cursor-active', on);
    if (!on) {
      if (ctx) ctx.clearRect(0, 0, width, height);
      if (dot) dot.style.opacity = '0';
      if (ring) ring.style.opacity = '0';
      if (spotlight) spotlight.style.opacity = '0';
      ribbon.length = 0;
      particles.length = 0;
    }
  }

  /* ---------- Spawn delicate micro-sparks along movement vector ---------- */
  function spawnParticles(x, y, vx, vy) {
    const speed = Math.hypot(vx, vy);
    if (speed < 2.2) return;
    const count = Math.min(3, Math.floor(speed / 9) + 1);
    for (let i = 0; i < count; i++) {
      if (particles.length > 70) particles.shift();
      const angle = Math.atan2(vy, vx) + (Math.random() - 0.5) * 1.4;
      const spd = 0.25 + Math.random() * 1.1;
      particles.push({
        x: x + (Math.random() - 0.5) * 6,
        y: y + (Math.random() - 0.5) * 6,
        vx: -Math.cos(angle) * spd * 0.6 + (Math.random() - 0.5) * 0.35,
        vy: -Math.sin(angle) * spd * 0.6 - 0.25 + (Math.random() - 0.5) * 0.35,
        life: 1,
        decay: 0.022 + Math.random() * 0.026,
        size: 1.2 + Math.random() * 2.1
      });
    }
  }

  /* ---------- Ripple burst on click ---------- */
  function spawnBurst(x, y) {
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * 2 * i) / 12 + (Math.random() - 0.5) * 0.2;
      const spd = 1.6 + Math.random() * 2.4;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 1,
        decay: 0.032 + Math.random() * 0.015,
        size: 1.6 + Math.random() * 2.2
      });
    }
  }

  /* ---------- Hover State Detection ---------- */
  function updateHoverState(target) {
    if (!target || !target.closest) {
      hoverMode = 'default';
      isOverAdminInput = false;
      return;
    }

    isOverAdminInput = Boolean(
      target.closest('input, textarea, select, [contenteditable="true"], .admin-body')
    );

    if (target.closest('.project-media')) {
      hoverMode = 'media';
    } else if (target.closest('a, button, .filter-tab, .swatch-btn, .thumb-btn, .gallery-arrow, .skill-item, [role="button"]')) {
      hoverMode = 'link';
    } else if (target.closest('.admin-drawer')) {
      hoverMode = 'admin';
    } else {
      hoverMode = 'default';
    }
  }

  /* ---------- 3D Tilt, Sheen & Magnetic Interactions ---------- */
  let activeMagnetic = null;
  let activeTilt = null;

  function clearTilt(el) {
    if (!el) return;
    el.style.transform = '';
    el.style.setProperty('--sheen-o', '0');
  }

  function handlePointerMove(e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
    pointerVisible = true;
    if (!enabled) return;

    const dx = mouseX - lastSpawnX;
    const dy = mouseY - lastSpawnY;
    if (Math.hypot(dx, dy) > 4) {
      ribbon.push({ x: mouseX, y: mouseY, life: 1 });
      if (ribbon.length > MAX_RIBBON) ribbon.shift();
      if (!isOverAdminInput) spawnParticles(mouseX, mouseY, dx, dy);
      lastSpawnX = mouseX;
      lastSpawnY = mouseY;
    }

    updateHoverState(e.target);

    // Cursor-reactive border glow on spotlight cards
    const glowCard = e.target.closest('.dsa-layout, .contact-form, .skill-item, .project-body');
    if (glowCard) {
      const rect = glowCard.getBoundingClientRect();
      glowCard.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      glowCard.style.setProperty('--my', `${e.clientY - rect.top}px`);
    }

    // 3D Tilt + Gloss Sheen on hero portrait and project frames
    const tiltEl = e.target.closest('.hero-frame, .project-media');
    if (tiltEl !== activeTilt) {
      clearTilt(activeTilt);
      activeTilt = tiltEl;
    }
    if (activeTilt) {
      const rect = activeTilt.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rx = (0.5 - py) * 7.5;
      const ry = (px - 0.5) * 9;
      activeTilt.style.transform = `perspective(950px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(1.015, 1.015, 1.015)`;
      activeTilt.style.setProperty('--sheen-x', `${(px * 100).toFixed(1)}%`);
      activeTilt.style.setProperty('--sheen-y', `${(py * 100).toFixed(1)}%`);
      activeTilt.style.setProperty('--sheen-o', '1');
    }

    // Magnetic Pull on primary interactive controls (outside admin forms)
    const magEl = e.target.closest('.btn, .admin-trigger, .btn-icon');
    if (magEl && magEl.closest('#adminDrawer')) {
      if (activeMagnetic) {
        activeMagnetic.style.transform = '';
        activeMagnetic = null;
      }
      return;
    }
    if (magEl !== activeMagnetic) {
      if (activeMagnetic) activeMagnetic.style.transform = '';
      activeMagnetic = magEl;
    }
    if (activeMagnetic) {
      const rect = activeMagnetic.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const pullX = (e.clientX - cx) * 0.16;
      const pullY = (e.clientY - cy) * 0.2;
      activeMagnetic.style.transform = `translate3d(${pullX.toFixed(1)}px, ${pullY.toFixed(1)}px, 0)`;
    }
  }

  function handlePointerDown(e) {
    isClicking = true;
    if (enabled && !isOverAdminInput) {
      spawnBurst(e.clientX, e.clientY);
    }
  }

  function handlePointerUp() {
    isClicking = false;
  }

  function handlePointerLeave() {
    pointerVisible = false;
    clearTilt(activeTilt);
    activeTilt = null;
    if (activeMagnetic) {
      activeMagnetic.style.transform = '';
      activeMagnetic = null;
    }
  }

  /* ---------- Main 60fps Animation Loop ---------- */
  function tick() {
    if (enabled) {
      const rgb = getAccentRgb();

      // Smooth lerp physics
      dotX += (mouseX - dotX) * 0.42;
      dotY += (mouseY - dotY) * 0.42;
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      spotX += (mouseX - spotX) * 0.09;
      spotY += (mouseY - spotY) * 0.09;

      // Ambient Spotlight Aura
      if (spotlight) {
        spotlight.style.opacity = pointerVisible ? '1' : '0';
        spotlight.style.transform = `translate3d(${(spotX - 320).toFixed(1)}px, ${(spotY - 320).toFixed(1)}px, 0)`;
      }

      // Custom Dot & Ring
      const showCursor = pointerVisible && !isOverAdminInput;
      if (dot) {
        dot.style.opacity = showCursor && hoverMode !== 'media' ? '1' : '0';
        const scale = isClicking ? 0.6 : hoverMode === 'link' ? 0.4 : 1;
        dot.style.transform = `translate3d(${dotX.toFixed(1)}px, ${dotY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale})`;
      }

      if (ring && ringLabel) {
        ring.style.opacity = showCursor ? '1' : '0';
        ring.classList.toggle('is-hover', hoverMode === 'link');
        ring.classList.toggle('is-media', hoverMode === 'media');
        ring.classList.toggle('is-clicking', isClicking);
        ringLabel.textContent = hoverMode === 'media' ? 'VIEW' : '';
        ring.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }

      // Canvas Silk Ribbon + Drifting Micro-Sparks
      if (ctx) {
        ctx.clearRect(0, 0, width, height);

        // Draw smooth tapered silk trail
        for (let i = ribbon.length - 1; i >= 0; i--) {
          ribbon[i].life -= 0.048;
          if (ribbon[i].life <= 0) ribbon.splice(i, 1);
        }

        if (ribbon.length > 2) {
          for (let i = 1; i < ribbon.length; i++) {
            const p0 = ribbon[i - 1];
            const p1 = ribbon[i];
            const ratio = i / ribbon.length;
            const alpha = Math.min(p0.life, p1.life) * ratio * 0.42;
            const lineWidth = Math.max(0.6, ratio * 5.2 * p1.life);

            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = lineWidth;
            ctx.lineCap = 'round';
            ctx.stroke();
          }
        }

        // Draw warm copper / champagne micro-sparks
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.96;
          p.vy *= 0.96;
          p.life -= p.decay;

          if (p.life <= 0) {
            particles.splice(i, 1);
            continue;
          }

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb}, ${(p.life * 0.72).toFixed(3)})`;
          ctx.fill();
        }
      }
    }

    window.requestAnimationFrame(tick);
  }

  /* ---------- Boot ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    resize();
    syncSetting();

    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.addEventListener('pointerup', handlePointerUp, { passive: true });
    document.documentElement.addEventListener('mouseleave', handlePointerLeave);

    if (window.PortfolioStore) {
      window.PortfolioStore.subscribe(() => syncSetting());
    }

    window.requestAnimationFrame(tick);
  });
})();
