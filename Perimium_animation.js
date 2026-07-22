/**
 * Travel Trip — 5 Premium New Animations
 * =========================================
 * 1. Aurora / Northern Lights Background
 * 2. Magnetic Cursor Effect
 * 3. 3D Destination Card Stack
 * 4. Floating Travel Emoji Rain
 * 5. Split Text Letter Reveal
 *
 * HOW TO USE:
 *   index.html ke andar, </body> se pehle add karo:
 *   <script src="premium-animations.js"></script>
 * =========================================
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

  /* ============================================================
     1. AURORA / NORTHERN LIGHTS BACKGROUND
     Hero section ke peeche animated aurora add karta hai
  ============================================================ */
  function initAurora() {
    const hero = document.querySelector('.hero');
    if (!hero) return;

    // CSS inject
    const style = document.createElement('style');
    style.textContent = `
      .tt-aurora-canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        z-index: 0;
        pointer-events: none;
        overflow: hidden;
      }

      .tt-aurora-band {
        position: absolute;
        left: -20%;
        width: 140%;
        border-radius: 50%;
        filter: blur(60px);
        mix-blend-mode: screen;
        opacity: 0;
        animation: auroraDance var(--dur, 8s) ease-in-out var(--delay, 0s) infinite;
        will-change: transform, opacity;
      }

      @keyframes auroraDance {
        0%   { opacity: 0;    transform: translateY(var(--from, 0%)) scaleX(1) rotate(var(--rot1, -3deg)); }
        20%  { opacity: var(--peak, 0.18); }
        50%  { opacity: var(--peak, 0.18); transform: translateY(var(--to, -10%)) scaleX(1.06) rotate(var(--rot2, 3deg)); }
        80%  { opacity: var(--peak, 0.18); }
        100% { opacity: 0;    transform: translateY(var(--from, 0%)) scaleX(1) rotate(var(--rot1, -3deg)); }
      }
    `;
    document.head.appendChild(style);

    // Aurora container
    const aurora = document.createElement('div');
    aurora.className = 'tt-aurora-canvas';

    const bands = [
      { color: 'rgba(100,255,218,1)',  height: '180px', top: '15%', dur: '9s',  delay: '0s',   from: '0%',   to: '-12%', rot1: '-4deg', rot2: '4deg',  peak: '0.15' },
      { color: 'rgba(56,189,248,1)',   height: '140px', top: '25%', dur: '11s', delay: '1.5s', from: '5%',   to: '-8%',  rot1: '3deg',  rot2: '-5deg', peak: '0.13' },
      { color: 'rgba(167,139,250,1)',  height: '120px', top: '35%', dur: '13s', delay: '3s',   from: '-5%',  to: '8%',   rot1: '-2deg', rot2: '6deg',  peak: '0.10' },
      { color: 'rgba(52,211,153,1)',   height: '100px', top: '45%', dur: '7s',  delay: '0.8s', from: '0%',   to: '-15%', rot1: '5deg',  rot2: '-3deg', peak: '0.12' },
      { color: 'rgba(14,165,233,1)',   height: '160px', top: '10%', dur: '15s', delay: '4s',   from: '10%',  to: '-5%',  rot1: '-6deg', rot2: '2deg',  peak: '0.09' },
    ];

    bands.forEach(b => {
      const band = document.createElement('div');
      band.className = 'tt-aurora-band';
      band.style.cssText = `
        background: radial-gradient(ellipse at center, ${b.color}, transparent 70%);
        height: ${b.height};
        top: ${b.top};
        --dur: ${b.dur};
        --delay: ${b.delay};
        --from: ${b.from};
        --to: ${b.to};
        --rot1: ${b.rot1};
        --rot2: ${b.rot2};
        --peak: ${b.peak};
      `;
      aurora.appendChild(band);
    });

    // Hero ka first child ke pehle insert
    hero.style.position = 'relative';
    hero.insertBefore(aurora, hero.firstChild);
  }

  /* ============================================================
     2. MAGNETIC CURSOR EFFECT
     Cards ke upar cursor ke saath magnetic attraction
  ============================================================ */
  function initMagneticCursor() {
    const style = document.createElement('style');
    style.textContent = `
      .tt-magnetic-target {
        transition: transform 0.35s cubic-bezier(0.23, 1, 0.32, 1) !important;
        will-change: transform;
      }

      /* Custom cursor dot — existing cursor ke saath nahi conflict karega */
      #tt-mag-cursor {
        position: fixed;
        top: 0; left: 0;
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: var(--accent-color, #64ffda);
        pointer-events: none;
        z-index: 99999;
        transform: translate(-50%, -50%);
        transition: width 0.25s ease, height 0.25s ease, opacity 0.25s ease;
        mix-blend-mode: difference;
        opacity: 0;
      }

      #tt-mag-cursor.visible { opacity: 1; }
      #tt-mag-cursor.hovering {
        width: 40px;
        height: 40px;
        background: rgba(100,255,218,0.15);
        border: 1px solid rgba(100,255,218,0.5);
      }
    `;
    document.head.appendChild(style);

    // Custom cursor element (optional, works alongside existing cursor)
    const dot = document.createElement('div');
    dot.id = 'tt-mag-cursor';
    document.body.appendChild(dot);

    let mouseX = 0, mouseY = 0;

    document.addEventListener('mousemove', e => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.transform = `translate(${mouseX - 5}px, ${mouseY - 5}px)`;
      dot.classList.add('visible');
    });

    // Apply magnetic effect to buttons and cards
    function applyMagnetic() {
      const targets = document.querySelectorAll(
        '.btn:not([data-mag]), .package-card:not([data-mag]), .country-card:not([data-mag]), .nav-link:not([data-mag])'
      );

      targets.forEach(el => {
        el.setAttribute('data-mag', '1');
        el.classList.add('tt-magnetic-target');

        el.addEventListener('mousemove', e => {
          const rect = el.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const dx = (e.clientX - cx) * 0.25;
          const dy = (e.clientY - cy) * 0.25;
          el.style.transform = `translate(${dx}px, ${dy}px)`;
          dot.classList.add('hovering');
        });

        el.addEventListener('mouseleave', () => {
          el.style.transform = 'translate(0, 0)';
          dot.classList.remove('hovering');
        });
      });
    }

    applyMagnetic();
    // Re-apply jab naya content load ho (SPA)
    const obs = new MutationObserver(applyMagnetic);
    obs.observe(document.body, { childList: true, subtree: true });
  }

  /* ============================================================
     3. 3D DESTINATION CARD STACK
     Destinations section mein stacked cards fan out hoti hain
  ============================================================ */
  function initCardStack() {
    const style = document.createElement('style');
    style.textContent = `
      .tt-stack-section {
        padding: 5rem 0;
        background: var(--bg-primary);
        overflow: hidden;
      }

      .tt-stack-header {
        text-align: center;
        margin-bottom: 3rem;
      }

      .tt-stack-header .subtitle {
        color: var(--accent-color, #64ffda);
        font-size: 0.85rem;
        font-weight: 600;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        display: block;
        margin-bottom: 0.5rem;
      }

      .tt-stack-header h2 {
        font-size: clamp(1.8rem, 4vw, 2.8rem);
        font-weight: 800;
        color: var(--text-primary);
      }

      .tt-stack-scene {
        display: flex;
        justify-content: center;
        align-items: center;
        min-height: 340px;
        perspective: 1000px;
        gap: 0;
        position: relative;
      }

      .tt-stack-card {
        position: absolute;
        width: 220px;
        height: 300px;
        border-radius: 18px;
        overflow: hidden;
        cursor: pointer;
        box-shadow: 0 20px 60px rgba(0,0,0,0.5);
        border: 1px solid rgba(255,255,255,0.08);
        transform-origin: bottom center;
        transition: transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1),
                    box-shadow 0.6s ease,
                    z-index 0s;
        will-change: transform;
        background: var(--bg-secondary, #1e293b);
      }

      .tt-stack-card:nth-child(1) { transform: rotate(-12deg) translateY(10px) translateX(-30px); z-index: 1; }
      .tt-stack-card:nth-child(2) { transform: rotate(-6deg)  translateY(5px)  translateX(-15px); z-index: 2; }
      .tt-stack-card:nth-child(3) { transform: rotate(0deg)   translateY(0px)  translateX(0px);   z-index: 3; }
      .tt-stack-card:nth-child(4) { transform: rotate(6deg)   translateY(5px)  translateX(15px);  z-index: 2; }
      .tt-stack-card:nth-child(5) { transform: rotate(12deg)  translateY(10px) translateX(30px);  z-index: 1; }

      .tt-stack-scene.fanned .tt-stack-card:nth-child(1) { transform: rotate(-30deg) translateY(-20px) translateX(-160px); z-index: 1; }
      .tt-stack-scene.fanned .tt-stack-card:nth-child(2) { transform: rotate(-15deg) translateY(-30px) translateX(-80px);  z-index: 2; }
      .tt-stack-scene.fanned .tt-stack-card:nth-child(3) { transform: rotate(0deg)   translateY(-35px) translateX(0px);    z-index: 5; box-shadow: 0 30px 80px rgba(0,0,0,0.7), 0 0 0 2px rgba(100,255,218,0.3); }
      .tt-stack-scene.fanned .tt-stack-card:nth-child(4) { transform: rotate(15deg)  translateY(-30px) translateX(80px);   z-index: 2; }
      .tt-stack-scene.fanned .tt-stack-card:nth-child(5) { transform: rotate(30deg)  translateY(-20px) translateX(160px);  z-index: 1; }

      .tt-stack-card-img {
        width: 100%;
        height: 65%;
        object-fit: cover;
        display: block;
        background: linear-gradient(135deg, #1e3a5f, #0ea5e9);
      }

      .tt-stack-card-emoji {
        width: 100%;
        height: 65%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 4rem;
        background: linear-gradient(135deg, var(--bg-secondary, #1e293b), #0f172a);
      }

      .tt-stack-card-info {
        padding: 1rem;
      }

      .tt-stack-card-info h4 {
        font-size: 1rem;
        font-weight: 700;
        color: var(--text-primary, #e2e8f0);
        margin: 0 0 0.25rem;
      }

      .tt-stack-card-info p {
        font-size: 0.78rem;
        color: var(--text-secondary, #94a3b8);
        margin: 0;
      }

      .tt-stack-card-info .tt-price-tag {
        display: inline-block;
        margin-top: 0.5rem;
        background: rgba(100,255,218,0.1);
        color: var(--accent-color, #64ffda);
        font-size: 0.78rem;
        font-weight: 700;
        padding: 3px 10px;
        border-radius: 20px;
        border: 1px solid rgba(100,255,218,0.2);
      }

      .tt-stack-hint {
        text-align: center;
        margin-top: 14rem;
        font-size: 0.8rem;
        color: var(--text-secondary, #94a3b8);
        animation: hintBlink 2s ease-in-out infinite;
      }

      @keyframes hintBlink {
        0%, 100% { opacity: 0.5; }
        50% { opacity: 1; }
      }

      @media (max-width: 600px) {
        .tt-stack-scene.fanned .tt-stack-card:nth-child(1) { transform: rotate(-30deg) translateY(-20px) translateX(-100px); }
        .tt-stack-scene.fanned .tt-stack-card:nth-child(2) { transform: rotate(-15deg) translateY(-30px) translateX(-50px); }
        .tt-stack-scene.fanned .tt-stack-card:nth-child(4) { transform: rotate(15deg)  translateY(-30px) translateX(50px); }
        .tt-stack-scene.fanned .tt-stack-card:nth-child(5) { transform: rotate(30deg)  translateY(-20px) translateX(100px); }
        .tt-stack-card { width: 170px; height: 240px; }
      }
    `;
    document.head.appendChild(style);

    const destinations = [
      { emoji: '🗼', name: 'Paris',    country: 'France',  price: 'From $1,299' },
      { emoji: '🏯', name: 'Tokyo',    country: 'Japan',   price: 'From $1,899' },
      { emoji: '🌅', name: 'Dubai',    country: 'UAE',     price: 'From $899'  },
      { emoji: '🏰', name: 'Prague',   country: 'Czechia', price: 'From $1,099' },
      { emoji: '🗽', name: 'New York', country: 'USA',     price: 'From $1,599' },
    ];

    const section = document.createElement('section');
    section.className = 'tt-stack-section';
    section.innerHTML = `
      <div class="container">
        <div class="tt-stack-header">
          <span class="subtitle">✦ Top Picks</span>
          <h2>Dream Destinations</h2>
        </div>
        <div class="tt-stack-scene" id="tt-card-stack">
          ${destinations.map(d => `
            <div class="tt-stack-card">
              <div class="tt-stack-card-emoji">${d.emoji}</div>
              <div class="tt-stack-card-info">
                <h4>${d.name}</h4>
                <p>${d.country}</p>
                <span class="tt-price-tag">${d.price}</span>
              </div>
            </div>
          `).join('')}
        </div>
        <p class="tt-stack-hint">✦ Hover karo fan out dekhne ke liye ✦</p>
      </div>
    `;

    // Home view ke andar featured banner ke baad inject karo
    const target = document.querySelector('.featured-banner') ||
                   document.querySelector('.stats-section') ||
                   document.querySelector('#view-home');

    if (target && target.parentNode) {
      target.parentNode.insertBefore(section, target.nextSibling);
    } else {
      // Fallback: footer ke pehle
      const footer = document.getElementById('main-footer');
      if (footer) footer.parentNode.insertBefore(section, footer);
    }

    // Fan out on hover
    const scene = document.getElementById('tt-card-stack');
    if (!scene) return;

    scene.addEventListener('mouseenter', () => scene.classList.add('fanned'));
    scene.addEventListener('mouseleave', () => scene.classList.remove('fanned'));

    // Touch support
    scene.addEventListener('touchstart', () => {
      scene.classList.toggle('fanned');
    }, { passive: true });
  }

  /* ============================================================
     4. FLOATING TRAVEL EMOJI RAIN
     Background mein slowly float karte travel emojis
  ============================================================ */
  function initEmojiRain() {
    const style = document.createElement('style');
    style.textContent = `
      #tt-emoji-rain {
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 0;
        overflow: hidden;
      }

      .tt-emoji-drop {
        position: absolute;
        top: -60px;
        font-size: var(--size, 1.2rem);
        opacity: 0;
        animation: emojiFloat var(--dur, 12s) linear var(--delay, 0s) infinite;
        user-select: none;
        filter: blur(0.3px);
      }

      @keyframes emojiFloat {
        0%   { transform: translateY(-60px) rotate(0deg);   opacity: 0; }
        5%   { opacity: var(--op, 0.12); }
        90%  { opacity: var(--op, 0.12); }
        100% { transform: translateY(110vh) rotate(var(--spin, 180deg)); opacity: 0; }
      }
    `;
    document.head.appendChild(style);

    const emojis = ['✈️','🌍','🏝️','🗺️','🧳','🌏','⛵','🏔️','🎒','🛂','🌐','🏛️','🎡','🚢'];
    const container = document.createElement('div');
    container.id = 'tt-emoji-rain';

    const count = 22;
    for (let i = 0; i < count; i++) {
      const el = document.createElement('span');
      el.className = 'tt-emoji-drop';
      el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      const size  = (0.8 + Math.random() * 1.2).toFixed(2);
      const left  = (Math.random() * 100).toFixed(1);
      const dur   = (10 + Math.random() * 14).toFixed(1);
      const delay = (Math.random() * 15).toFixed(1);
      const op    = (0.06 + Math.random() * 0.1).toFixed(2);
      const spin  = Math.round(Math.random() * 360);

      el.style.cssText = `
        left: ${left}%;
        --size: ${size}rem;
        --dur: ${dur}s;
        --delay: -${delay}s;
        --op: ${op};
        --spin: ${spin}deg;
      `;
      container.appendChild(el);
    }

    document.body.insertBefore(container, document.body.firstChild);
  }

  /* ============================================================
     5. SPLIT TEXT LETTER REVEAL
     Section headings ke letters ek-ek karke drop in hote hain
  ============================================================ */
  function initSplitTextReveal() {
    const style = document.createElement('style');
    style.textContent = `
      .tt-split-word {
        display: inline-block;
        overflow: hidden;
        vertical-align: bottom;
        margin-right: 0.25em;
      }

      .tt-split-char {
        display: inline-block;
        transform: translateY(110%);
        opacity: 0;
        transition: transform 0.55s cubic-bezier(0.34, 1.56, 0.64, 1),
                    opacity 0.4s ease;
        will-change: transform, opacity;
      }

      .tt-split-char.tt-char-visible {
        transform: translateY(0%);
        opacity: 1;
      }
    `;
    document.head.appendChild(style);

    function splitElement(el) {
      if (el.hasAttribute('data-split')) return;
      el.setAttribute('data-split', '1');

      const text = el.textContent.trim();
      const words = text.split(' ');
      el.innerHTML = '';

      words.forEach((word, wi) => {
        const wordSpan = document.createElement('span');
        wordSpan.className = 'tt-split-word';

        word.split('').forEach((char, ci) => {
          const charSpan = document.createElement('span');
          charSpan.className = 'tt-split-char';
          charSpan.textContent = char;
          // Stagger: word offset + char offset
          charSpan.style.transitionDelay = `${(wi * 0.06 + ci * 0.035).toFixed(3)}s`;
          wordSpan.appendChild(charSpan);
        });

        el.appendChild(wordSpan);
        // Space between words
        if (wi < words.length - 1) {
          el.appendChild(document.createTextNode(' '));
        }
      });
    }

    function revealOnScroll() {
      // Apply to section-title and subtitle headings
      document.querySelectorAll('.section-title:not([data-split]), .tt-stack-header h2:not([data-split])').forEach(splitElement);

      const chars = document.querySelectorAll('.tt-split-char:not(.tt-char-visible)');
      chars.forEach(char => {
        const rect = char.closest('.tt-split-word')?.getBoundingClientRect();
        if (rect && rect.top < window.innerHeight * 0.88) {
          char.classList.add('tt-char-visible');
        }
      });
    }

    // Initial run + scroll listener
    revealOnScroll();
    window.addEventListener('scroll', revealOnScroll, { passive: true });

    // Re-run when SPA loads new views
    const obs = new MutationObserver(() => {
      setTimeout(revealOnScroll, 100);
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  /* ============================================================
     BOOT — Saari animations start karo
  ============================================================ */
  onReady(() => {
    // Thoda delay taake main app.js + 3d-animations.js pehle chalein
    setTimeout(() => {
      initAurora();
      // initMagneticCursor(); // custom bubble/dot cursor permanently removed
      // initCardStack(); // "Dream Destinations" cards section disabled
      initEmojiRain();
      initSplitTextReveal();
      console.log('🚀 Travel Trip Premium Animations: Active (5/5)');
    }, 700);
  });

})();