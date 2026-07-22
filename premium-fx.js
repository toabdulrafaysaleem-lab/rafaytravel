/* ============================================================
   Travel Trip — PREMIUM ANIMATIONS ENGINE v5
   index.html mein bubble-cursor.js ke BAAD add karo:
   <script src="premium-fx.js"></script>
   ============================================================ */

(function () {
  'use strict';

  /* ============================================================
     1. HEADER SCROLL GLASS EFFECT
  ============================================================ */
  function initHeaderScroll() {
    const header = document.getElementById('main-header');
    if (!header) return;
    const onScroll = () => {
      header.classList.toggle('scrolled', window.scrollY > 40);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ============================================================
     2. SCROLL PROGRESS BAR
  ============================================================ */
  function initScrollProgress() {
    const bar = document.getElementById('tt-scroll-progress');
    if (!bar) return;
    window.addEventListener('scroll', () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
      bar.style.width = pct + '%';
    }, { passive: true });
  }

  /* ============================================================
     3. SCROLL REVEAL (IntersectionObserver)
     Cards aur sections scroll mein appear hote hain
  ============================================================ */
  function initScrollReveal() {
    const targets = document.querySelectorAll(
      '.country-card, .package-card, .hotel-card, .blog-card, ' +
      '.stat-card, .section-title, .section-heading, h2, ' +
      '.feature-item, .team-card, .contact-block'
    );

    if (!targets.length) return;

    targets.forEach(el => {
      el.classList.add('tt-reveal');
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('tt-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    targets.forEach(el => observer.observe(el));
  }

  /* ============================================================
     4. 3D CARD MAGNETIC TILT
     Mouse move pe cards tilt karti hain
  ============================================================ */
  function initCardTilt() {
    const cards = document.querySelectorAll(
      '.country-card, .package-card, .hotel-card, .blog-card'
    );

    cards.forEach(card => {
      card.addEventListener('mousemove', onTiltMove);
      card.addEventListener('mouseleave', onTiltLeave);
    });

    // Re-run on DOM changes (dynamic content load)
    const obs = new MutationObserver(() => {
      document.querySelectorAll(
        '.country-card:not([data-tilt]), .package-card:not([data-tilt]), ' +
        '.hotel-card:not([data-tilt]), .blog-card:not([data-tilt])'
      ).forEach(card => {
        card.setAttribute('data-tilt', '1');
        card.addEventListener('mousemove', onTiltMove);
        card.addEventListener('mouseleave', onTiltLeave);
      });
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  function onTiltMove(e) {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width / 2);
    const dy = (e.clientY - cy) / (rect.height / 2);
    const tiltX = dy * -10;
    const tiltY = dx * 10;
    card.style.transform =
      `perspective(700px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.035) translateZ(8px)`;
  }

  function onTiltLeave(e) {
    const card = e.currentTarget;
    card.style.transform = '';
    card.style.transition = 'transform 0.5s cubic-bezier(0.23,1,0.32,1)';
    setTimeout(() => { card.style.transition = ''; }, 520);
  }

  /* ============================================================
     5. BUTTON CLICK PARTICLE BURST
     Buttons click pe tiny particles fire hoti hain
  ============================================================ */
  function initButtonParticles() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('button, .btn, [class*="btn-"]');
      if (!btn) return;

      const rect = btn.getBoundingClientRect();
      const colors = ['#64ffda', '#0ea5e9', '#fbbf24', '#a78bfa', '#fb923c'];

      for (let i = 0; i < 8; i++) {
        const p = document.createElement('span');
        p.className = 'btn-particle';
        const angle = (360 / 8) * i;
        const rad = angle * (Math.PI / 180);
        const dist = 28 + Math.random() * 30;
        p.style.cssText = `
          position: fixed;
          left: ${e.clientX}px;
          top: ${e.clientY}px;
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: ${colors[Math.floor(Math.random() * colors.length)]};
          pointer-events: none;
          z-index: 999999;
          --tx: ${Math.cos(rad) * dist}px;
          --ty: ${Math.sin(rad) * dist}px;
          animation: particleBurst 0.5s ease-out forwards;
          box-shadow: 0 0 6px currentColor;
        `;
        document.body.appendChild(p);
        setTimeout(() => p.remove(), 520);
      }
    }, { passive: true });
  }

  /* ============================================================
     6. HERO TITLE WORD SPLIT ANIMATION
     Hero heading words ek ek ke saath fly in karti hain
  ============================================================ */
  function initHeroWordSplit() {
    const heroTitle = document.querySelector('.hero-title, #view-home h1, .hero h1');
    if (!heroTitle || heroTitle.dataset.split) return;
    heroTitle.dataset.split = '1';

    const html = heroTitle.innerHTML;
    // Wrap non-tag text words
    heroTitle.innerHTML = html.replace(/(\b\w[\w'-]*\b)/g, (w) => {
      return `<span class="word" style="display:inline-block">${w}</span>`;
    });

    heroTitle.querySelectorAll('.word').forEach((w, i) => {
      w.style.animationDelay = (i * 0.07) + 's';
    });
  }

  /* ============================================================
     7. AMBIENT FLOATING PARTICLES (background dots)
  ============================================================ */
  function initAmbientParticles() {
    if (document.getElementById('tt-ambient-layer')) return;
    const layer = document.createElement('div');
    layer.id = 'tt-ambient-layer';
    layer.style.cssText = `
      position: fixed; inset: 0; pointer-events: none; z-index: 0; overflow: hidden;
    `;
    document.body.appendChild(layer);

    const colors = [
      'rgba(100,255,218,0.35)',
      'rgba(14,165,233,0.3)',
      'rgba(167,139,250,0.3)',
      'rgba(251,191,36,0.25)',
    ];

    for (let i = 0; i < 14; i++) {
      const dot = document.createElement('div');
      dot.className = 'tt-ambient-dot';
      const size = 2 + Math.random() * 3.5;
      dot.style.cssText = `
        width: ${size}px;
        height: ${size}px;
        left: ${Math.random() * 100}%;
        background: ${colors[Math.floor(Math.random() * colors.length)]};
        --ad: ${8 + Math.random() * 10}s;
        --adl: ${Math.random() * 10}s;
        --ax: ${(Math.random() - 0.5) * 60}px;
      `;
      layer.appendChild(dot);
    }
  }

  /* ============================================================
     8. HERO SECTION PARALLAX MOUSE MOVE
     Hero content mouse ke saath subtle shift hoti hai
  ============================================================ */
  function initHeroParallax() {
    const hero = document.querySelector('.hero-section, #view-home .hero');
    if (!hero) return;

    document.addEventListener('mousemove', (e) => {
      if (!document.contains(hero)) return;
      const mx = (e.clientX / window.innerWidth - 0.5) * 2;
      const my = (e.clientY / window.innerHeight - 0.5) * 2;

      const content = hero.querySelector('.hero-content, .hero-text');
      if (content) {
        content.style.transform =
          `translate(${mx * 6}px, ${my * 4}px)`;
      }

      const globe = hero.querySelector('.tt-globe-wrapper, #tt-globe-canvas');
      if (globe) {
        globe.style.transform =
          `translateY(-50%) translate(${mx * -12}px, ${my * -8}px)`;
      }
    }, { passive: true });
  }

  /* ============================================================
     9. COUNTER NUMBER ANIMATION
     Stats: 0 se target number tak animate hota hai
  ============================================================ */
  function initCounterAnimation() {
    const counters = document.querySelectorAll(
      '.stat-number, .counter-value, [data-count]'
    );
    if (!counters.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        const el = entry.target;
        const target = parseInt(el.dataset.count || el.textContent) || 0;
        const suffix = el.dataset.suffix || (el.textContent.includes('+') ? '+' : '');
        let start = 0;
        const duration = 1600;
        const step = timestamp => {
          if (!start) start = timestamp;
          const progress = Math.min((timestamp - start) / duration, 1);
          // Ease out quad
          const val = Math.floor(progress * (2 - progress) * target);
          el.textContent = val + suffix;
          if (progress < 1) requestAnimationFrame(step);
          else el.textContent = target + suffix;
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.5 });

    counters.forEach(el => {
      if (!el.dataset.count) {
        const num = parseInt(el.textContent);
        if (!isNaN(num)) el.dataset.count = num;
      }
      observer.observe(el);
    });
  }

  /* ============================================================
     10. CURSOR MAGNET (clickable elements pull cursor)
  ============================================================ */
  function initCursorMagnet() {
    // Custom cursor dot/ring permanently disabled (was lagging).
    return;
  }

  /* ============================================================
     11. FLAG EMOJI HOVER BOUNCE
  ============================================================ */
  function initFlagBounce() {
    document.addEventListener('mouseover', e => {
      const flag = e.target.closest('.country-flag, .flag-emoji');
      if (flag) flag.style.animation = 'flagBounce 0.6s ease both';
    }, { passive: true });
    document.addEventListener('animationend', e => {
      if (e.animationName === 'flagBounce') {
        e.target.style.animation = '';
      }
    }, { passive: true });
  }

  /* ============================================================
     12. PAGE VIEW TRANSITION WATCHER
  ============================================================ */
  function initViewTransitions() {
    const observer = new MutationObserver(mutations => {
      mutations.forEach(m => {
        m.target.querySelectorAll('.page-view:not(.hidden)').forEach(view => {
          view.style.animation = 'none';
          requestAnimationFrame(() => {
            view.style.animation = '';
          });
        });
      });
    });
    const container = document.getElementById('main-views');
    if (container) observer.observe(container, { attributes: true, subtree: true, attributeFilter: ['class'] });
  }

  /* ============================================================
     13. TWINKLING STARS (background, subtle)
  ============================================================ */
  function initStarField() {
    if (document.getElementById('tt-starfield')) return;
    const canvas = document.createElement('canvas');
    canvas.id = 'tt-starfield';
    canvas.style.cssText = `
      position: fixed; inset: 0; pointer-events: none; z-index: 0;
      opacity: 0; transition: opacity 1s ease;
    `;
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    let W, H, stars = [];

    function resize() {
      W = canvas.width  = window.innerWidth;
      H = canvas.height = window.innerHeight;
    }

    function createStars(count) {
      stars = [];
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * W,
          y: Math.random() * H,
          r: 0.3 + Math.random() * 1.2,
          a: Math.random(),
          da: 0.003 + Math.random() * 0.008,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

    function draw(ts) {
      ctx.clearRect(0, 0, W, H);
      stars.forEach(s => {
        s.a = 0.25 + 0.55 * Math.abs(Math.sin(s.phase + ts * s.da));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200,220,255,${s.a})`;
        ctx.fill();
      });
      requestAnimationFrame(draw);
    }

    resize();
    createStars(120);
    window.addEventListener('resize', () => { resize(); createStars(120); }, { passive: true });

    requestAnimationFrame(draw);

    // Only show stars in dark theme
    function checkTheme() {
      canvas.style.opacity = document.body.classList.contains('dark-theme') ? '0.6' : '0';
    }
    checkTheme();
    const themeObs = new MutationObserver(checkTheme);
    themeObs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }

  /* ============================================================
     14. RIPPLE ON INTERACTIVE ELEMENTS
  ============================================================ */
  function initRipple() {
    document.addEventListener('click', (e) => {
      const el = e.target.closest('button, .btn, .nav-link, .drawer-link, a');
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const ripple = document.createElement('span');
      const size = Math.max(rect.width, rect.height) * 2;
      ripple.style.cssText = `
        position:absolute;
        border-radius:50%;
        transform:scale(0);
        animation: rippleExpand 0.55s ease-out forwards;
        background: rgba(100,255,218,0.22);
        width:${size}px;
        height:${size}px;
        left:${e.clientX - rect.left - size/2}px;
        top:${e.clientY - rect.top - size/2}px;
        pointer-events:none;
        z-index:9999;
      `;
      if (!document.getElementById('tt-ripple-style')) {
        const s = document.createElement('style');
        s.id = 'tt-ripple-style';
        s.textContent = `@keyframes rippleExpand {
          to { transform:scale(1); opacity:0; }
        }`;
        document.head.appendChild(s);
      }
      const pos = getComputedStyle(el).position;
      if (pos === 'static') el.style.position = 'relative';
      el.style.overflow = 'hidden';
      el.appendChild(ripple);
      setTimeout(() => ripple.remove(), 580);
    }, { passive: true });
  }

  /* ============================================================
     BOOT — wait for DOM then init all
  ============================================================ */
  function boot() {
    initHeaderScroll();
    initScrollProgress();
    initScrollReveal();
    initCardTilt();
    initButtonParticles();
    initAmbientParticles();
    initCounterAnimation();
    initCursorMagnet();
    initFlagBounce();
    initViewTransitions();
    initStarField();
    initRipple();

    // Hero stuff — retry after view loads
    setTimeout(() => {
      initHeroWordSplit();
      initHeroParallax();
    }, 600);

    // Re-init on view change (dynamic navigation)
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-view]')) {
        setTimeout(() => {
          initScrollReveal();
          initCardTilt();
          initCounterAnimation();
          initHeroWordSplit();
          initHeroParallax();
        }, 350);
      }
    }, { passive: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    setTimeout(boot, 200);
  }

})();