/* ============================================================
   Travel Trip — MEGA WOW ANIMATIONS ENGINE v1.0
   ============================================================
   INDEX.HTML MEIN YE ADD KARO (bubble-cursor.js ke BAAD):
   <script src="mega-wow-animations.js"></script>
   ============================================================ */

(function () {
  'use strict';

  /* ============================================================
     1. SHOOTING STARS
  ============================================================ */
  function initShootingStars() {
    const layer = document.createElement('div');
    layer.id = 'tt-stars-layer';
    document.body.prepend(layer);

    const STAR_COUNT = 18;
    const colors = [
      'rgba(100,255,218,0.9)',
      'rgba(14,165,233,0.9)',
      'rgba(167,139,250,0.8)',
      'rgba(255,255,255,0.7)',
    ];

    for (let i = 0; i < STAR_COUNT; i++) {
      const star = document.createElement('div');
      star.className = 'tt-star';
      const color = colors[Math.floor(Math.random() * colors.length)];
      const angle = 10 + Math.random() * 25;
      const dur   = 2 + Math.random() * 4;
      const delay = Math.random() * 8;
      const left  = Math.random() * 110;
      const height = 60 + Math.random() * 80;

      star.style.cssText = `
        left: ${left}%;
        height: ${height}px;
        background: linear-gradient(180deg, ${color} 0%, transparent 100%);
        --dur: ${dur}s;
        --delay: ${delay}s;
        --angle: ${angle}deg;
        animation-delay: ${delay}s;
      `;
      layer.appendChild(star);
    }
  }

  /* ============================================================
     2. FLOATING ORBS BACKGROUND
  ============================================================ */
  function initFloatingOrbs() {
    const layer = document.createElement('div');
    layer.id = 'tt-orb-layer';
    layer.innerHTML = `
      <div class="tt-orb tt-orb-1"></div>
      <div class="tt-orb tt-orb-2"></div>
      <div class="tt-orb tt-orb-3"></div>
      <div class="tt-orb tt-orb-4"></div>
    `;
    document.body.prepend(layer);
  }

  /* ============================================================
     3. TYPEWRITER EFFECT — Hero Tagline
  ============================================================ */
  function initTypewriter() {
    const el = document.querySelector('.hero-content .tagline, .tagline');
    if (!el) return;

    const originalText = el.textContent.trim();
    el.textContent = '';
    el.classList.add('tt-typewriter');

    let i = 0;
    const type = () => {
      if (i < originalText.length) {
        el.textContent += originalText[i++];
        setTimeout(type, 55 + Math.random() * 40);
      }
    };

    // Start after preloader (2.5s delay)
    setTimeout(type, 2600);
  }

  /* ============================================================
     4. STATS COUNT-UP ANIMATION
  ============================================================ */
  function initCountUp() {
    const stats = document.querySelectorAll('.stat-number');
    if (!stats.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);

        const el = entry.target;
        const raw = el.textContent.trim();
        // Extract number
        const numMatch = raw.match(/[\d,.]+/);
        if (!numMatch) return;

        const numStr = numMatch[0].replace(/,/g, '');
        const target = parseFloat(numStr);
        if (isNaN(target)) return;

        const suffix = raw.replace(numMatch[0], '');
        const hasDot = numStr.includes('.');
        const duration = 1800;
        const start = performance.now();

        const tick = (now) => {
          const elapsed = now - start;
          const progress = Math.min(elapsed / duration, 1);
          // Ease-out cubic
          const eased = 1 - Math.pow(1 - progress, 3);
          const current = target * eased;

          if (hasDot) {
            el.textContent = current.toFixed(1) + suffix;
          } else if (target >= 1000) {
            el.textContent = Math.floor(current).toLocaleString() + suffix;
          } else {
            el.textContent = Math.floor(current) + suffix;
          }

          if (progress < 1) requestAnimationFrame(tick);
        };

        requestAnimationFrame(tick);
      });
    }, { threshold: 0.3 });

    stats.forEach(s => observer.observe(s));
  }

  /* ============================================================
     5. RIPPLE CLICK EFFECT ON BUTTONS & CARDS
  ============================================================ */
  function initRipple() {
    document.addEventListener('click', (e) => {
      const target = e.target.closest(
        '.btn, .filter-badge, .country-card, .package-card, .hotel-card, .nav-link'
      );
      if (!target) return;

      const rect = target.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const ripple = document.createElement('span');
      ripple.className = 'tt-ripple';
      ripple.style.cssText = `
        left: ${x}px;
        top: ${y}px;
        width: 20px;
        height: 20px;
        margin-left: -10px;
        margin-top: -10px;
      `;

      // Need position relative on target
      const pos = getComputedStyle(target).position;
      if (pos === 'static') target.style.position = 'relative';
      target.style.overflow = 'hidden';
      target.appendChild(ripple);

      setTimeout(() => ripple.remove(), 700);
    });
  }

  /* ============================================================
     6. GERMANY CARD SPOTLIGHT EFFECT (mouse follow)
  ============================================================ */
  function initSpotlight() {
    const card = document.querySelector('.germany-card');
    if (!card) return;

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--spot-x', x + 'px');
      card.style.setProperty('--spot-y', y + 'px');
      card.classList.add('tt-spotlight-active');

      // Move ::before with JS
      const before = card.querySelector('.tt-spotlight-dot');
      if (before) {
        before.style.left = x + 'px';
        before.style.top  = y + 'px';
      } else {
        const dot = document.createElement('div');
        dot.className = 'tt-spotlight-dot';
        dot.style.cssText = `
          position:absolute;
          width:300px;height:300px;
          background:radial-gradient(circle,rgba(100,255,218,0.13),transparent 70%);
          border-radius:50%;
          pointer-events:none;
          transform:translate(-50%,-50%);
          z-index:2;
          left:${x}px;top:${y}px;
          transition:left .05s,top .05s;
        `;
        card.style.position = 'relative';
        card.appendChild(dot);
      }
    });

    card.addEventListener('mouseleave', () => {
      card.classList.remove('tt-spotlight-active');
      card.querySelector('.tt-spotlight-dot')?.remove();
    });
  }

  /* ============================================================
     7. SCROLL TO TOP BUTTON
  ============================================================ */
  function initScrollTop() {
    const btn = document.createElement('button');
    btn.id = 'tt-scroll-top';
    btn.innerHTML = '↑';
    btn.title = 'Back to top';
    document.body.appendChild(btn);

    window.addEventListener('scroll', () => {
      btn.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ============================================================
     8. CARD MAGNETIC 3D TILT (upgraded per-card)
  ============================================================ */
  function initMagneticTilt() {
    const TILT_MAX = 12;
    const selector = '.country-card, .package-card, .hotel-card, .blog-card';

    function applyTilt(el, e) {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top  + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width  / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);
      const rx =  dy * TILT_MAX;
      const ry = -dx * TILT_MAX;

      el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.04)`;
      el.style.boxShadow = `
        ${-ry * 1.5}px ${rx * 1.5}px 40px rgba(100,255,218,0.15),
        0 20px 50px rgba(2,12,27,0.5)
      `;
    }

    function resetTilt(el) {
      el.style.transform = '';
      el.style.boxShadow = '';
    }

    // Event delegation via live detection
    function attachToCards() {
      document.querySelectorAll(selector).forEach(el => {
        if (el.dataset.tiltInit) return;
        el.dataset.tiltInit = '1';
        el.addEventListener('mousemove', (e) => applyTilt(el, e));
        el.addEventListener('mouseleave', () => resetTilt(el));
      });
    }

    // Run now and after DOM mutations (dynamic cards)
    // Debounced via requestAnimationFrame so bursts of DOM changes
    // (e.g. during page transitions/login) only trigger one rescan,
    // not one rescan per individual mutation.
    attachToCards();
    let tiltFrameQueued = false;
    const mo = new MutationObserver(() => {
      if (tiltFrameQueued) return;
      tiltFrameQueued = true;
      requestAnimationFrame(() => { tiltFrameQueued = false; attachToCards(); });
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }

  /* ============================================================
     9. BOOKING SUCCESS ANIMATION
  ============================================================ */
  function initBookingSuccess() {
    document.addEventListener('click', (e) => {
      const payBtn = e.target.closest('#btn-pay-now');
      if (!payBtn) return;

      setTimeout(() => {
        const modal = document.querySelector('.booking-modal, #booking-modal, .modal-box');
        if (modal) {
          modal.classList.add('tt-success-anim');
          setTimeout(() => modal.classList.remove('tt-success-anim'), 600);
        }
      }, 200);
    });
  }

  /* ============================================================
     10. NAV LINK POSITION RELATIVE (for animated underline)
  ============================================================ */
  function patchNavLinks() {
    document.querySelectorAll('.nav-link').forEach(el => {
      el.style.position = 'relative';
    });
  }

  /* ============================================================
     11. DYNAMIC CARD ENTRY on view switch
  ============================================================ */
  function initViewReveal() {
    let revealFrameQueued = false;
    function runReveal() {
      revealFrameQueued = false;
      const newCards = document.querySelectorAll(
        '.country-card:not(.tt-reveal), .package-card:not(.tt-reveal), ' +
        '.hotel-card:not(.tt-reveal), .blog-card:not(.tt-reveal)'
      );
      newCards.forEach((el, i) => {
        el.classList.add('tt-reveal');
        el.style.transitionDelay = (i * 0.06) + 's';
        setTimeout(() => el.classList.add('tt-visible'), 50);
      });
    }
    // Debounced via requestAnimationFrame — a burst of mutations during
    // a page transition now triggers one scan instead of dozens.
    const mo = new MutationObserver(() => {
      if (revealFrameQueued) return;
      revealFrameQueued = true;
      requestAnimationFrame(runReveal);
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }

  /* ============================================================
     12. AMBIENT GLOW CURSOR TRAIL (lightweight)
  ============================================================ */
  function initAmbientCursor() {
    const trail = document.createElement('div');
    trail.style.cssText = `
      position: fixed;
      width: 200px;
      height: 200px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(100,255,218,0.06), transparent 70%);
      pointer-events: none;
      z-index: 0;
      transform: translate(-50%, -50%);
      transition: left 0.15s ease, top 0.15s ease;
    `;
    document.body.appendChild(trail);

    document.addEventListener('mousemove', (e) => {
      trail.style.left = e.clientX + 'px';
      trail.style.top  = e.clientY + 'px';
    }, { passive: true });
  }

  /* ============================================================
     INIT ALL
  ============================================================ */
  function init() {
    initShootingStars();
    initFloatingOrbs();
    initTypewriter();
    initCountUp();
    initRipple();
    initSpotlight();
    initScrollTop();
    initMagneticTilt();
    initBookingSuccess();
    patchNavLinks();
    initViewReveal();
    // initAmbientCursor(); // glowing "bubble" cursor trail permanently removed

    console.log('%c🚀 Travel Trip — Mega WOW Animations Active!', 
      'color:#64ffda; font-size:13px; font-weight:bold; background:#020c1b; padding:4px 8px; border-radius:4px;');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();