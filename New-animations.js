/**
 * Travel Trip — New Animations JS
 * ====================================
 * 1.  Glassmorphism Mouse-Track Shimmer (Cards)
 * 2.  Text Scramble / Glitch Trigger
 * 3.  Skeleton Screen Loader
 * 4.  Enhanced Toast Notification (progress bar)
 * 5.  Infinite Marquee (country strip inject)
 * 6.  Theme Toggle Wave Animation
 * 7.  Parallax Tilt (3D card tilt on hover)
 * 8.  Scroll-driven Counter (Count Up)
 * 9.  SVG Route Path Draw
 * 10. Enhanced Confetti (stars + ribbons)
 * 11. Cursor Sparkle Trail
 * 12. Liquid Button effect (CSS only — no JS needed)
 *
 * HOW TO ADD:
 *   index.html mein </body> se pehle:
 *   <script src="new_animations.js"></script>
 * ====================================
 */

(function () {
  'use strict';

  /* ============================================================
     UTILITY
  ============================================================ */
  function onReady(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  function qs(sel, ctx) { return (ctx || document).querySelector(sel); }
  function qsa(sel, ctx) { return [...(ctx || document).querySelectorAll(sel)]; }

  function rand(min, max) { return min + Math.random() * (max - min); }
  function randInt(min, max) { return Math.floor(rand(min, max + 1)); }

  /* ============================================================
     1. GLASSMORPHISM MOUSE-TRACK SHIMMER
     Cards ke andar cursor follow karta glowing radial shine
  ============================================================ */
  function initCardShimmer() {
    const SELECTORS = [
      '.country-card', '.package-card', '.blog-card',
      '.hotel-card-item', '.stat-card', '.detail-info-card',
      '.tt-stack-card', '.germany-card'
    ].join(',');

    function applyToNew() {
      qsa(SELECTORS).forEach(card => {
        if (card.dataset.shimmerBound) return;
        card.dataset.shimmerBound = '1';

        card.addEventListener('mousemove', e => {
          const rect = card.getBoundingClientRect();
          const x = ((e.clientX - rect.left) / rect.width * 100).toFixed(1) + '%';
          const y = ((e.clientY - rect.top) / rect.height * 100).toFixed(1) + '%';
          card.style.setProperty('--mouse-x', x);
          card.style.setProperty('--mouse-y', y);
        });
      });
    }

    applyToNew();
    new MutationObserver(applyToNew).observe(document.body, { childList: true, subtree: true });
  }

  /* ============================================================
     2. TEXT SCRAMBLE / GLITCH EFFECT
     Hero title pe periodic glitch — plus hover pe scramble
  ============================================================ */
  function initGlitch() {
    const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%&';

    function scrambleText(el, original, duration) {
      let start = null;
      const len = original.length;

      function frame(ts) {
        if (!start) start = ts;
        const progress = Math.min((ts - start) / duration, 1);
        const revealCount = Math.floor(progress * len);

        let result = '';
        for (let i = 0; i < len; i++) {
          if (original[i] === ' ') { result += ' '; continue; }
          if (i < revealCount) {
            result += original[i];
          } else {
            result += CHARS[Math.floor(Math.random() * CHARS.length)];
          }
        }
        el.textContent = result;
        if (progress < 1) requestAnimationFrame(frame);
        else el.textContent = original;
      }

      requestAnimationFrame(frame);
    }

    // Apply to hero title and section titles
    function applyGlitch() {
      qsa('.hero-title, .section-title').forEach(el => {
        if (el.dataset.glitchBound) return;
        el.dataset.glitchBound = '1';

        const original = el.dataset.text || el.textContent;
        el.setAttribute('data-text', original);
        el.classList.add('tt-glitch');

        // Hover pe scramble
        el.addEventListener('mouseenter', () => {
          scrambleText(el, original, 500);
        });
      });
    }

    applyGlitch();
    new MutationObserver(applyGlitch).observe(document.body, { childList: true, subtree: true });

    // Periodic subtle glitch on hero title every 7s
    setInterval(() => {
      const hero = qs('.hero-title');
      if (hero) {
        const original = hero.dataset.text || hero.textContent;
        scrambleText(hero, original, 400);
      }
    }, 7000);
  }

  /* ============================================================
     3. SKELETON SCREEN LOADER
     Cards grid load hone se pehle skeletons dikhao
  ============================================================ */
  window.TT_Skeleton = {
    show(containerSelector, count = 6) {
      const container = qs(containerSelector);
      if (!container) return;

      container.innerHTML = '';
      for (let i = 0; i < count; i++) {
        const card = document.createElement('div');
        card.className = 'tt-skeleton-card tt-skeleton-wrapper';
        card.innerHTML = `
          <div class="tt-skeleton-img"></div>
          <div class="tt-skeleton-line full" style="margin-top:16px;"></div>
          <div class="tt-skeleton-line medium"></div>
          <div class="tt-skeleton-line short"></div>
        `;
        container.appendChild(card);
      }
    },

    hide(containerSelector) {
      const container = qs(containerSelector);
      if (!container) return;
      qsa('.tt-skeleton-card', container).forEach(c => {
        c.style.animation = 'cardOpenEnter 0.4s ease both';
        setTimeout(() => c.remove(), 400);
      });
    }
  };

  /* ============================================================
     4. ENHANCED TOAST NOTIFICATION
     Progress bar + types (success/error/info/warning)
     Usage: TT_Toast.show({ title, msg, type, duration })
  ============================================================ */
  const TOAST_ICONS = {
    success: '✅',
    error:   '❌',
    info:    'ℹ️',
    warning: '⚠️',
    default: '🔔'
  };

  window.TT_Toast = {
    _active: null,

    show({ title = '', msg = '', type = 'default', duration = 4000 } = {}) {
      // Remove existing
      if (this._active) {
        this._active.remove();
        this._active = null;
      }

      const toast = document.createElement('div');
      toast.className = `tt-toast-pro tt-toast-${type}`;
      toast.style.setProperty('--toast-dur', duration + 'ms');

      toast.innerHTML = `
        <span class="tt-toast-icon">${TOAST_ICONS[type] || TOAST_ICONS.default}</span>
        <div class="tt-toast-body">
          ${title ? `<div class="tt-toast-title">${title}</div>` : ''}
          ${msg   ? `<div class="tt-toast-msg">${msg}</div>`   : ''}
        </div>
        <button class="tt-toast-close" aria-label="Close">✕</button>
        <div class="tt-toast-bar"></div>
      `;

      toast.querySelector('.tt-toast-close').addEventListener('click', () => this.dismiss(toast));
      document.body.appendChild(toast);
      this._active = toast;

      setTimeout(() => this.dismiss(toast), duration);
    },

    dismiss(toast) {
      if (!toast || !toast.parentNode) return;
      toast.classList.add('tt-toast-exit');
      setTimeout(() => toast.remove(), 350);
      if (this._active === toast) this._active = null;
    },

    success(title, msg, dur) { this.show({ title, msg, type: 'success', duration: dur }); },
    error(title, msg, dur)   { this.show({ title, msg, type: 'error',   duration: dur }); },
    info(title, msg, dur)    { this.show({ title, msg, type: 'info',    duration: dur }); },
    warning(title, msg, dur) { this.show({ title, msg, type: 'warning', duration: dur }); },
  };

  // Hook onto existing form submits and booking success
  function hookToasts() {
    // Contact form
    document.addEventListener('submit', e => {
      const form = e.target.closest('#contact-form, .contact-form');
      if (form) {
        setTimeout(() => {
          TT_Toast.success('Message Sent! 🎉', 'We will reply within 24 hours.', 5000);
        }, 800);
      }
    });

    // Login success hook
    document.addEventListener('click', e => {
      const loginBtn = e.target.closest('#btn-login, .btn-login');
      if (loginBtn) {
        setTimeout(() => {
          const user = (() => { try { return JSON.parse(localStorage.getItem('travel-trip-user')); } catch(e) { return null; } })();
          if (user) TT_Toast.success(`Welcome Back! 👋`, `${user.name} — khush amdeed!`, 4000);
        }, 1000);
      }

      // Booking pay button
      const payBtn = e.target.closest('#btn-pay-now');
      if (payBtn) {
        setTimeout(() => {
          TT_Toast.success('Booking Confirmed! ✈️', 'Your trip has been booked. Details have been sent to your email.', 6000);
        }, 600);
      }
    });
  }

  hookToasts();

  /* ============================================================
     5. INFINITE MARQUEE — Country/Destination Strip
     Automatically inject karta hai hero ke neeche
  ============================================================ */
  function initMarquee() {
    if (qs('.tt-marquee-section')) return; // Already exists

    const countries = [
      { flag: '🇩🇪', name: 'Germany' },
      { flag: '🇨🇭', name: 'Switzerland' },
      { flag: '🇬🇧', name: 'UK' },
      { flag: '🇨🇦', name: 'Canada' },
      { flag: '🇦🇺', name: 'Australia' },
      { flag: '🇯🇵', name: 'Japan' },
      { flag: '🇫🇷', name: 'France' },
      { flag: '🇮🇹', name: 'Italy' },
      { flag: '🇳🇱', name: 'Netherlands' },
      { flag: '🇸🇬', name: 'Singapore' },
      { flag: '🇦🇪', name: 'UAE' },
      { flag: '🇺🇸', name: 'USA' },
      { flag: '🇳🇿', name: 'New Zealand' },
      { flag: '🇹🇷', name: 'Turkey' },
    ];

    // Duplicate items for seamless loop
    const items = [...countries, ...countries];

    const itemsHTML = items.map(c => `
      <div class="tt-marquee-item">
        <span class="tt-marquee-flag">${c.flag}</span>
        <span>${c.name}</span>
        <span class="tt-marquee-dot"></span>
      </div>
    `).join('');

    const section = document.createElement('section');
    section.className = 'tt-marquee-section';
    section.innerHTML = `
      <p class="tt-marquee-label">✦ Our Destinations ✦</p>
      <div class="tt-marquee">
        <div class="tt-marquee-track">${itemsHTML}</div>
      </div>
    `;

    const hero = qs('.hero');
    if (hero && hero.nextSibling) {
      hero.parentNode.insertBefore(section, hero.nextSibling);
    } else {
      const footer = qs('#main-footer');
      if (footer) footer.parentNode.insertBefore(section, footer);
    }
  }

  /* ============================================================
     6. THEME TOGGLE WAVE ANIMATION
     Theme switch pe ripple wave effect
  ============================================================ */
  function initThemeWave() {
    const toggleBtn = qs('#tt-theme-toggle, .theme-toggle, [id*="theme-toggle"], [class*="theme-toggle"]');
    if (!toggleBtn) return;

    toggleBtn.addEventListener('click', e => {
      const wave = document.createElement('div');
      wave.id = 'tt-theme-wave';
      const rect = toggleBtn.getBoundingClientRect();
      wave.style.cssText = `
        --wave-x: ${rect.left + rect.width / 2}px;
        --wave-y: ${rect.top + rect.height / 2}px;
      `;
      document.body.appendChild(wave);

      // Force reflow then animate
      void wave.offsetWidth;
      wave.classList.add('tt-wave-animate');

      setTimeout(() => wave.remove(), 650);
    });
  }

  /* ============================================================
     7. PARALLAX TILT (3D card tilt on hover)
     .tt-tilt class wale cards 3D mouse-follow tilt karein
  ============================================================ */
  function initParallaxTilt() {
    const MAX_TILT = 12; // degrees

    function applyToNew() {
      qsa('.package-card, .country-card, .germany-card, .tt-tilt').forEach(card => {
        if (card.dataset.tiltBound) return;
        card.dataset.tiltBound = '1';
        card.classList.add('tt-tilt');

        card.addEventListener('mousemove', e => {
          const rect = card.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const dx = (e.clientX - cx) / (rect.width / 2);
          const dy = (e.clientY - cy) / (rect.height / 2);
          const rx = (-dy * MAX_TILT).toFixed(2) + 'deg';
          const ry = (dx * MAX_TILT).toFixed(2) + 'deg';
          card.style.setProperty('--rx', rx);
          card.style.setProperty('--ry', ry);
          card.style.setProperty('--mouse-x', ((dx + 1) / 2 * 100).toFixed(1) + '%');
          card.style.setProperty('--mouse-y', ((dy + 1) / 2 * 100).toFixed(1) + '%');
        });

        card.addEventListener('mouseleave', () => {
          card.style.setProperty('--rx', '0deg');
          card.style.setProperty('--ry', '0deg');
        });
      });
    }

    applyToNew();
    new MutationObserver(applyToNew).observe(document.body, { childList: true, subtree: true });
  }

  /* ============================================================
     8. SCROLL-DRIVEN COUNTER (Count Up)
     .stat-number ya [data-count] elements pe
  ============================================================ */
  function initCountUp() {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        io.unobserve(el);

        const target = parseFloat(el.dataset.count || el.textContent.replace(/[^0-9.]/g, ''));
        const suffix = el.dataset.suffix || el.textContent.replace(/[0-9.,]/g, '').trim();
        const decimals = (String(target).split('.')[1] || '').length;
        const duration = 1800;
        const start = performance.now();

        function step(now) {
          const progress = Math.min((now - start) / duration, 1);
          // Ease out cubic
          const eased = 1 - Math.pow(1 - progress, 3);
          const value = (target * eased).toFixed(decimals);
          el.textContent = Number(value).toLocaleString() + suffix;
          if (progress < 1) requestAnimationFrame(step);
          else {
            el.textContent = target.toLocaleString() + suffix;
            el.classList.add('tt-count-done');
          }
        }

        requestAnimationFrame(step);
      });
    }, { threshold: 0.5 });

    function applyToNew() {
      qsa('.stat-number, [data-count], .tt-count-up').forEach(el => {
        if (el.dataset.countBound) return;
        el.dataset.countBound = '1';
        el.classList.add('tt-count-up');
        // Store original value
        if (!el.dataset.count) {
          el.dataset.count = el.textContent.replace(/[^0-9.]/g, '');
          el.dataset.suffix = el.textContent.replace(/[0-9.,]/g, '').trim();
        }
        io.observe(el);
      });
    }

    applyToNew();
    new MutationObserver(applyToNew).observe(document.body, { childList: true, subtree: true });
  }

  /* ============================================================
     9. SVG TRAVEL ROUTE PATH DRAW
     .tt-route-svg wale SVGs mein path draw animation
  ============================================================ */
  function initRouteDraw() {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const svg = entry.target;
        io.unobserve(svg);

        qsa('.tt-route-path', svg).forEach(path => {
          const len = path.getTotalLength ? path.getTotalLength() : 1000;
          path.style.setProperty('--path-len', len);
          path.style.strokeDasharray = len;
          path.style.strokeDashoffset = len;
          // Trigger animation
          void path.offsetWidth;
          path.classList.add('tt-draw-active');
        });

        // Show dots after path draws
        setTimeout(() => {
          qsa('.tt-route-dot, .tt-route-dot-ring', svg).forEach(dot => {
            dot.classList.add('tt-dot-visible');
          });
        }, 2200);
      });
    }, { threshold: 0.3 });

    qsa('.tt-route-svg').forEach(svg => io.observe(svg));
    new MutationObserver(() => {
      qsa('.tt-route-svg').forEach(svg => {
        if (!svg.dataset.routeObserved) {
          svg.dataset.routeObserved = '1';
          io.observe(svg);
        }
      });
    }).observe(document.body, { childList: true, subtree: true });
  }

  /* ============================================================
     10. ENHANCED CONFETTI BURST
     Stars, ribbons + original circles — booking ke saath
  ============================================================ */
  const CONFETTI_COLORS = ['#64ffda','#0ea5e9','#fbbf24','#f87171','#a78bfa','#34d399','#fb923c'];
  const STAR_EMOJIS = ['⭐','✨','🌟','💫','🎊','🎉'];

  window.TT_Confetti = function(x, y) {
    x = x || window.innerWidth / 2;
    y = y || window.innerHeight / 2;

    // Circles (original style)
    for (let i = 0; i < 40; i++) {
      const piece = document.createElement('div');
      piece.className = 'tt-confetti-piece';
      const angle = Math.random() * Math.PI * 2;
      const dist = rand(80, 200);
      piece.style.cssText = `
        left: ${x}px; top: ${y}px;
        background: ${CONFETTI_COLORS[randInt(0, CONFETTI_COLORS.length - 1)]};
        --sx: ${(Math.cos(angle) * dist).toFixed(0)}px;
        --sy: ${(Math.sin(angle) * dist - 80).toFixed(0)}px;
        --rot: ${randInt(0, 720)}deg;
        --dur: ${rand(0.9, 1.4).toFixed(2)}s;
        width: ${randInt(5, 12)}px;
        height: ${randInt(5, 12)}px;
        border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
        animation-delay: ${rand(0, 0.25).toFixed(2)}s;
      `;
      document.body.appendChild(piece);
      setTimeout(() => piece.remove(), 1800);
    }

    // Star emojis
    for (let i = 0; i < 12; i++) {
      const star = document.createElement('span');
      star.className = 'tt-confetti-star';
      const angle = Math.random() * Math.PI * 2;
      const dist = rand(60, 160);
      star.textContent = STAR_EMOJIS[randInt(0, STAR_EMOJIS.length - 1)];
      star.style.cssText = `
        left: ${x}px; top: ${y}px;
        --sx: ${(Math.cos(angle) * dist).toFixed(0)}px;
        --sy: ${(Math.sin(angle) * dist - 60).toFixed(0)}px;
        --rot: ${randInt(-360, 360)}deg;
        --dur: ${rand(1.0, 1.6).toFixed(2)}s;
        --size: ${rand(0.8, 1.4).toFixed(2)}rem;
        animation-delay: ${rand(0, 0.2).toFixed(2)}s;
      `;
      document.body.appendChild(star);
      setTimeout(() => star.remove(), 2000);
    }

    // Ribbons
    for (let i = 0; i < 20; i++) {
      const ribbon = document.createElement('div');
      ribbon.className = 'tt-confetti-ribbon';
      const angle = Math.random() * Math.PI * 2;
      const dist = rand(50, 150);
      ribbon.style.cssText = `
        left: ${x}px; top: ${y}px;
        background: ${CONFETTI_COLORS[randInt(0, CONFETTI_COLORS.length - 1)]};
        --rx: ${(Math.cos(angle) * dist).toFixed(0)}px;
        --ry: ${(Math.sin(angle) * dist - 60).toFixed(0)}px;
        --rz: ${randInt(-180, 180)}deg;
        --dur: ${rand(1.0, 1.5).toFixed(2)}s;
        animation-delay: ${rand(0, 0.3).toFixed(2)}s;
      `;
      document.body.appendChild(ribbon);
      setTimeout(() => ribbon.remove(), 1800);
    }

    // Burst rings
    ['tt-burst-ring', 'tt-burst-ring-2'].forEach(cls => {
      const ring = document.createElement('div');
      ring.className = cls;
      ring.style.cssText = `left:${x}px; top:${y}px;`;
      document.body.appendChild(ring);
      setTimeout(() => ring.remove(), 1000);
    });
  };

  // Override existing basic confetti
  window.ttLaunchConfetti = window.TT_Confetti;

  /* ============================================================
     11. CURSOR SPARKLE TRAIL
     Mouse move pe chhote glitter sparks
  ============================================================ */
  function initCursorSparkle() {
    // Cursor sparkle/bubble trail permanently disabled (was causing lag/hang).
    return;
  }

  /* ============================================================
     BOOT — Sab ek saath start karo
  ============================================================ */
  onReady(() => {
    setTimeout(() => {
      initCardShimmer();
      initGlitch();
      initMarquee();
      initThemeWave();
      initParallaxTilt();
      initCountUp();
      initRouteDraw();
      initCursorSparkle();
      console.log('✨ Travel Trip New Animations: Active (12/12)');
    }, 900);
  });

})();