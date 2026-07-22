/* ============================================================
   Travel Trip — ULTRA ATTRACT ENGINE v1.0
   index.html mein New-animations.js ke BAAD add karo:
   <script src="ultra-attract.js"></script>
   ============================================================ */

(function () {
  'use strict';

  /* ============================================================
     1. FLOATING TRAVEL EMOJIS BACKGROUND
  ============================================================ */
  function initFloatingEmojis() {
    if (document.getElementById('ua-emoji-layer')) return;

    const layer = document.createElement('div');
    layer.id = 'ua-emoji-layer';
    document.body.prepend(layer);

    const emojis = ['✈️','🌍','🗺️','🏖️','🗼','🏔️','🌊','🏨','🎒','🧳','🌅','⛩️','🏝️','🌴','🎭','🛳️','🚂','🌺'];
    const count = 22;

    for (let i = 0; i < count; i++) {
      const el = document.createElement('div');
      el.className = 'ua-emoji';
      el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      const dur   = 10 + Math.random() * 14;
      const delay = Math.random() * 18;
      const spin  = 90 + Math.random() * 270;
      el.style.cssText = `
        left: ${Math.random() * 100}%;
        --dur: ${dur}s;
        --delay: ${delay}s;
        --spin: ${spin}deg;
        --spin2: ${spin * 2}deg;
        font-size: ${1.2 + Math.random() * 1.4}rem;
        animation-delay: ${delay}s;
      `;
      layer.appendChild(el);
    }
  }

  /* ============================================================
     2. HERO TITLE — WORD-BY-WORD BOUNCE IN
  ============================================================ */
  function initWordBounce() {
    const title = document.querySelector('.hero-title');
    if (!title || title.dataset.uaWordDone) return;
    title.dataset.uaWordDone = '1';

    const text = title.textContent.trim();
    const words = text.split(' ');
    title.innerHTML = words.map((w, i) =>
      `<span class="ua-word" style="animation-delay:${2.8 + i * 0.12}s">${w}</span>`
    ).join(' ');
  }

  /* ============================================================
     3. SECTION HEADING UNDERLINE DRAW ON SCROLL
  ============================================================ */
  function initUnderlineDraw() {
    const headings = document.querySelectorAll('.section-title, .page-title');
    if (!headings.length) return;

    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          setTimeout(() => e.target.classList.add('ua-underline-drawn'), 100);
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.5 });

    headings.forEach(h => io.observe(h));
  }

  /* ============================================================
     4. FLOATING WHATSAPP BUTTON — REMOVED
  ============================================================ */
  function initWhatsAppFloat() { /* removed */ }

  /* ============================================================
     5. MAGNETIC DOT CURSOR
  ============================================================ */
  function initMagDot() {
    // Magnetic dot custom cursor permanently disabled (caused lag/hang).
    return;
  }

  /* ============================================================
     6. CARD SHINE LAYER — inject ua-shine on all cards
  ============================================================ */
  function injectCardShine() {
    function attach() {
      document.querySelectorAll('.country-card, .package-card, .blog-card').forEach(card => {
        if (card.querySelector('.ua-shine')) return;
        card.style.position = 'relative';
        card.style.overflow = 'hidden';
        const shine = document.createElement('div');
        shine.className = 'ua-shine';
        card.appendChild(shine);
      });
    }
    attach();
    const mo = new MutationObserver(attach);
    mo.observe(document.body, { childList: true, subtree: true });
  }

  /* ============================================================
     7. SCROLL INDICATOR — inject into hero
  ============================================================ */
  function initScrollHint() {
    const hero = document.querySelector('.hero');
    if (!hero || document.getElementById('ua-scroll-hint')) return;

    const hint = document.createElement('div');
    hint.id = 'ua-scroll-hint';
    hint.innerHTML = `
      <div class="ua-scroll-mouse">
        <div class="ua-scroll-wheel"></div>
      </div>
      <div class="ua-scroll-arrow"></div>
    `;
    hero.style.position = 'relative';
    hero.appendChild(hint);

    // Hide after first scroll
    window.addEventListener('scroll', () => {
      if (window.scrollY > 80) hint.style.opacity = '0';
    }, { passive: true, once: false });
  }

  /* ============================================================
     8. HOT DEAL RIBBONS on select package/country cards
  ============================================================ */
  function initHotRibbons() {
    function attach() {
      const cards = document.querySelectorAll(
        '.country-card:not(.ua-ribbon-done), .package-card:not(.ua-ribbon-done)'
      );
      const labels = ['🔥 Hot Deal', '⭐ Popular', '🏆 Top Pick', '💎 Premium', '🎓 Best Value'];
      let idx = 0;

      cards.forEach((card, i) => {
        card.classList.add('ua-ribbon-done');
        card.style.position = 'relative';
        // Only add ribbon on every 3rd card for variety
        if (i % 3 === 0) {
          const ribbon = document.createElement('div');
          ribbon.className = 'ua-hot-ribbon';
          ribbon.textContent = labels[idx % labels.length];
          idx++;
          card.appendChild(ribbon);
        }
      });
    }
    attach();
    const mo = new MutationObserver(attach);
    mo.observe(document.body, { childList: true, subtree: true });
  }

  /* ============================================================
     9. HEADER GLASS INTENSIFY ON SCROLL
  ============================================================ */
  function initHeaderScroll() {
    const header = document.getElementById('main-header');
    if (!header) return;
    window.addEventListener('scroll', () => {
      header.classList.toggle('ua-scrolled', window.scrollY > 50);
    }, { passive: true });
  }

  /* ============================================================
     10. STAT PARTICLE BURST ON HOVER
  ============================================================ */
  function initStatBurst() {
    document.querySelectorAll('.stat-item, .stat-card').forEach(el => {
      el.addEventListener('mouseenter', () => {
        for (let i = 0; i < 8; i++) {
          const p = document.createElement('div');
          p.className = 'ua-stat-particle';
          const angle = (i / 8) * Math.PI * 2;
          const dist  = 30 + Math.random() * 40;
          p.style.cssText = `
            left: 50%;
            top: 50%;
            --px: ${Math.cos(angle) * dist}px;
            --py: ${Math.sin(angle) * dist}px;
            background: ${['#64ffda','#0ea5e9','#a78bfa','#fbbf24'][i % 4]};
            position: absolute;
          `;
          el.style.position = 'relative';
          el.style.overflow = 'visible';
          el.appendChild(p);
          setTimeout(() => p.remove(), 700);
        }
      });
    });
  }

  /* ============================================================
     11. PARALLAX IMAGE TILT on mouse move
  ============================================================ */
  function initImageParallax() {
    const targets = document.querySelectorAll('.about-visual, .germany-card-image, .famous-spot-card');
    targets.forEach(wrap => {
      const img = wrap.querySelector('img');
      if (!img) return;
      wrap.addEventListener('mousemove', e => {
        const rect = wrap.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width  - 0.5;
        const y = (e.clientY - rect.top)  / rect.height - 0.5;
        img.style.transform = `perspective(800px) rotateY(${x * 12}deg) rotateX(${-y * 10}deg) scale(1.04)`;
      });
      wrap.addEventListener('mouseleave', () => {
        img.style.transform = '';
      });
    });
  }

  /* ============================================================
     12. CURTAIN REVEAL on section entry
  ============================================================ */
  function initCurtainReveal() {
    const sections = document.querySelectorAll(
      '.featured-banner, .stats-section, .home-blogs, .destinations-section, .about-content, .contact-content-section'
    );

    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('ua-curtain');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.15 });

    sections.forEach(s => io.observe(s));
  }

  /* ============================================================
     13. LIVE VISITOR COUNT — FAKE BUT CONVINCING
  ============================================================ */
  function initLiveVisitors() {
    if (document.getElementById('ua-live-badge')) return;

    const badge = document.createElement('div');
    badge.id = 'ua-live-badge';
    badge.style.cssText = `
      position: fixed;
      top: 80px;
      right: 16px;
      background: rgba(2,12,27,0.9);
      border: 1px solid rgba(100,255,218,0.2);
      border-radius: 30px;
      padding: 6px 14px;
      font-size: 0.75rem;
      color: #64ffda;
      display: flex;
      align-items: center;
      gap: 7px;
      z-index: 9000;
      backdrop-filter: blur(10px);
      box-shadow: 0 4px 20px rgba(0,0,0,0.3);
      transition: opacity 0.5s ease;
    `;

    const dot = document.createElement('span');
    dot.style.cssText = `
      width: 7px; height: 7px;
      background: #22c55e;
      border-radius: 50%;
      display: inline-block;
      box-shadow: 0 0 6px rgba(34,197,94,0.8);
      animation: uaLiveDot 1.2s ease-in-out infinite;
    `;

    // Inject dot pulse keyframe
    if (!document.getElementById('ua-live-style')) {
      const s = document.createElement('style');
      s.id = 'ua-live-style';
      s.textContent = `
        @keyframes uaLiveDot {
          0%,100%{transform:scale(1);opacity:1}
          50%{transform:scale(1.5);opacity:0.6}
        }
      `;
      document.head.appendChild(s);
    }

    const text = document.createElement('span');
    let count = 87 + Math.floor(Math.random() * 40);
    text.textContent = `${count} people viewing`;

    badge.appendChild(dot);
    badge.appendChild(text);
    document.body.appendChild(badge);

    // Fluctuate count every 4-8s
    setInterval(() => {
      const change = Math.random() > 0.5 ? 1 : -1;
      count = Math.max(60, Math.min(180, count + change * (1 + Math.floor(Math.random() * 3))));
      text.textContent = `${count} people viewing`;
    }, 4000 + Math.random() * 4000);

    // Hide after 12s
    setTimeout(() => { badge.style.opacity = '0'; }, 12000);
    setTimeout(() => { badge.remove(); }, 12600);
  }

  /* ============================================================
     14. HERO MOUSE PARALLAX — multi-layer depth
  ============================================================ */
  function initHeroMouseParallax() {
    const hero = document.querySelector('.hero');
    if (!hero) return;
    const bg   = hero.querySelector('.hero-bg-img');
    const content = hero.querySelector('.hero-content');
    if (!bg || !content) return;

    hero.addEventListener('mousemove', e => {
      const rect = hero.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width  - 0.5;
      const y = (e.clientY - rect.top)  / rect.height - 0.5;

      bg.style.transform      = `scale(1.08) translate(${x * -18}px, ${y * -12}px)`;
      content.style.transform = `translate(${x * 8}px, ${y * 6}px)`;
    });

    hero.addEventListener('mouseleave', () => {
      bg.style.transform      = '';
      content.style.transform = '';
    });
  }

  /* ============================================================
     15. FILTER BADGE — ACTIVE EXPLOSION
  ============================================================ */
  function initFilterBadgeEffect() {
    document.addEventListener('click', e => {
      const badge = e.target.closest('.filter-badge, .btn-filter');
      if (!badge) return;

      // Burst particles from badge
      for (let i = 0; i < 6; i++) {
        const p = document.createElement('span');
        const angle = (i / 6) * Math.PI * 2;
        const dist  = 20 + Math.random() * 25;
        const colors = ['#64ffda','#0ea5e9','#a78bfa','#fbbf24','#f97316'];
        p.style.cssText = `
          position: fixed;
          width: 5px; height: 5px;
          background: ${colors[i % colors.length]};
          border-radius: 50%;
          pointer-events: none;
          z-index: 99999;
          left: ${e.clientX}px;
          top:  ${e.clientY}px;
          transition: transform 0.5s ease, opacity 0.5s ease;
          transform: translate(-50%, -50%);
        `;
        document.body.appendChild(p);
        requestAnimationFrame(() => {
          p.style.transform = `translate(calc(-50% + ${Math.cos(angle)*dist}px), calc(-50% + ${Math.sin(angle)*dist}px)) scale(0)`;
          p.style.opacity = '0';
        });
        setTimeout(() => p.remove(), 500);
      }
    });
  }

  /* ============================================================
     16. PACKAGES TABS — SLIDE INDICATOR
  ============================================================ */
  function initTabSlider() {
    function attachSlider(tabGroup) {
      const tabs = tabGroup.querySelectorAll('.pkg-tab, .payment-tab, .admin-tab, .auth-tab-btn');
      if (!tabs.length) return;

      tabs.forEach(tab => {
        tab.addEventListener('click', () => {
          // Flash effect
          tab.style.transition = 'background 0.1s';
          tab.style.background = 'rgba(100,255,218,0.15)';
          setTimeout(() => { tab.style.background = ''; }, 200);
        });
      });
    }

    document.querySelectorAll('.packages-tabs, .payment-tabs, .admin-tabs, .auth-tabs').forEach(attachSlider);

    // Also watch dynamic content
    const mo = new MutationObserver(() => {
      document.querySelectorAll('.packages-tabs:not(.ua-tab-done)').forEach(g => {
        g.classList.add('ua-tab-done');
        attachSlider(g);
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }

  /* ============================================================
     17. HERO SUBTITLE — keyword color highlights
  ============================================================ */
  function initSubtitleHighlight() {
    const sub = document.querySelector('.hero-subtitle');
    if (!sub || sub.dataset.uaHighlighted) return;
    sub.dataset.uaHighlighted = '1';

    const keywords = ['Students', 'Families', 'Friends', '5-Star', '20'];
    let html = sub.innerHTML;
    keywords.forEach((kw, i) => {
      html = html.replace(
        new RegExp(`(${kw})`, 'g'),
        `<span class="ua-color-word" style="color:#64ffda;animation-delay:${i * 0.8}s;font-weight:600">$1</span>`
      );
    });
    sub.innerHTML = html;
  }

  /* ============================================================
     18. COUNTRY CARD — FLAG WAVE ON HOVER
  ============================================================ */
  function initFlagWave() {
    // Inject keyframe once
    if (!document.getElementById('ua-flagwave-style')) {
      const s = document.createElement('style');
      s.id = 'ua-flagwave-style';
      s.textContent = `
        @keyframes uaFlagWave {
          0%,100%{transform:rotate(-5deg) scale(1.2)}
          25%{transform:rotate(5deg) scale(1.25)}
          50%{transform:rotate(-3deg) scale(1.2)}
          75%{transform:rotate(4deg) scale(1.22)}
        }
        .country-card:hover .card-flag,
        .country-card:hover [class*="flag"] {
          display: inline-block;
          animation: uaFlagWave 0.6s ease-in-out infinite;
          transform-origin: bottom center;
        }
      `;
      document.head.appendChild(s);
    }
  }

  /* ============================================================
     19. BOOKING MODAL — CONFETTI ON SUCCESS
  ============================================================ */
  function initBookingConfetti() {
    document.addEventListener('click', e => {
      if (!e.target.closest('#btn-pay-now')) return;

      const canvas = document.getElementById('tt-confetti-canvas');
      if (!canvas) return;

      // Trigger confetti burst
      canvas.style.display = 'block';
      canvas.style.zIndex  = '99999';

      const ctx = canvas.getContext('2d');
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;

      const particles = [];
      const colors = ['#64ffda','#0ea5e9','#a78bfa','#fbbf24','#f97316','#f43f5e'];

      for (let i = 0; i < 150; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: -10,
          w: 6 + Math.random() * 10,
          h: 4 + Math.random() * 6,
          color: colors[Math.floor(Math.random() * colors.length)],
          vx: (Math.random() - 0.5) * 6,
          vy: 2 + Math.random() * 5,
          rot: Math.random() * 360,
          rotSpeed: (Math.random() - 0.5) * 8,
          life: 1
        });
      }

      let frame;
      function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        let alive = false;
        particles.forEach(p => {
          p.x   += p.vx;
          p.y   += p.vy;
          p.vy  += 0.15;
          p.rot += p.rotSpeed;
          p.life -= 0.008;
          if (p.life <= 0 || p.y > canvas.height) return;
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rot * Math.PI) / 180);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        });
        if (alive) { frame = requestAnimationFrame(draw); }
        else {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          canvas.style.display = 'none';
        }
      }
      draw();
    });
  }

  /* ============================================================
     20. PAGE TITLE — GLOWING GRADIENT ANIMATE
  ============================================================ */
  function initPageTitles() {
    const mo = new MutationObserver(() => {
      document.querySelectorAll('.page-title:not(.ua-title-done)').forEach(el => {
        el.classList.add('ua-title-done');
        el.style.background = 'linear-gradient(135deg, #64ffda, #0ea5e9, #a78bfa, #f97316)';
        el.style.backgroundSize = '300% 300%';
        el.style.webkitBackgroundClip = 'text';
        el.style.webkitTextFillColor = 'transparent';
        el.style.backgroundClip = 'text';
        el.style.animation = 'ttStatGradient 4s ease infinite';
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }

  /* ============================================================
     INIT ALL
  ============================================================ */
  function init() {
    initFloatingEmojis();
    initWordBounce();
    initUnderlineDraw();
    initWhatsAppFloat();
    initMagDot();
    injectCardShine();
    initScrollHint();
    initHotRibbons();
    initHeaderScroll();
    initStatBurst();
    initImageParallax();
    initCurtainReveal();
    initLiveVisitors();
    initHeroMouseParallax();
    initFilterBadgeEffect();
    initTabSlider();
    initSubtitleHighlight();
    initFlagWave();
    initBookingConfetti();
    initPageTitles();

    console.log(
      '%c🌍 Travel Trip — Ultra Attract Engine Active! (20 effects)',
      'color:#64ffda;font-size:13px;font-weight:bold;background:#020c1b;padding:4px 10px;border-radius:4px;'
    );
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();