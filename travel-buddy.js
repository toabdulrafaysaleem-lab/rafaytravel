/* ============================================================
   Travel Trip — TravelBuddy Character v1.0
   An animated pilot character that roams the website giving
   contextual tips — not a chatbot, just a character!
   ============================================================ */

(function () {
  'use strict';

  // ── CSS Inject ──────────────────────────────────────────────
  const style = document.createElement('style');
  style.id = 'tt-buddy-style';
  style.textContent = `

    /* ── Wrapper ── */
    #tt-buddy-wrap {
      position: fixed;
      bottom: 90px;
      right: 28px;
      z-index: 99990;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 10px;
      pointer-events: none;
      user-select: none;
    }

    /* ── Speech Bubble ── */
    #tt-buddy-bubble {
      pointer-events: auto;
      max-width: 240px;
      min-width: 160px;
      background: linear-gradient(135deg, #0d1e36ee, #172a45ee);
      border: 1.5px solid rgba(100,255,218,0.35);
      border-radius: 18px 18px 4px 18px;
      padding: 12px 16px;
      font-family: 'Outfit', sans-serif;
      font-size: 0.82rem;
      color: #e2f4ff;
      line-height: 1.55;
      backdrop-filter: blur(14px);
      box-shadow: 0 8px 30px rgba(0,0,0,0.45), 0 0 18px rgba(100,255,218,0.08);
      opacity: 0;
      transform: translateY(10px) scale(0.94);
      transition: opacity 0.35s ease, transform 0.35s cubic-bezier(0.34,1.56,0.64,1);
    }

    #tt-buddy-bubble.visible {
      opacity: 1;
      transform: translateY(0) scale(1);
    }

    #tt-buddy-bubble strong {
      color: #64ffda;
      display: block;
      margin-bottom: 4px;
      font-size: 0.78rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    /* ── Dismiss dot ── */
    #tt-buddy-bubble::after {
      content: '×';
      position: absolute;
      top: 6px;
      right: 10px;
      font-size: 1rem;
      color: rgba(100,255,218,0.4);
      cursor: pointer;
      line-height: 1;
    }

    /* ── Character Body ── */
    #tt-buddy-char {
      pointer-events: auto;
      cursor: pointer;
      width: 72px;
      height: 72px;
      position: relative;
      animation: buddyFloat 3.2s ease-in-out infinite;
      filter: drop-shadow(0 6px 18px rgba(100,255,218,0.25));
      transition: transform 0.2s ease;
    }

    #tt-buddy-char:hover {
      transform: scale(1.12) rotate(-4deg);
      filter: drop-shadow(0 8px 28px rgba(100,255,218,0.5));
    }

    #tt-buddy-char:active {
      transform: scale(0.93) rotate(3deg);
    }

    @keyframes buddyFloat {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      30%       { transform: translateY(-8px) rotate(2deg); }
      60%       { transform: translateY(-4px) rotate(-1.5deg); }
    }

    /* waving arm animation */
    #tt-buddy-arm {
      transform-origin: 30px 10px;
      animation: buddyWave 2.4s ease-in-out infinite;
    }

    @keyframes buddyWave {
      0%, 100% { transform: rotate(0deg); }
      20%       { transform: rotate(20deg); }
      40%       { transform: rotate(-5deg); }
      60%       { transform: rotate(15deg); }
      80%       { transform: rotate(-3deg); }
    }

    /* blinking eyes */
    #tt-buddy-eye-l,
    #tt-buddy-eye-r {
      animation: buddyBlink 4s step-end infinite;
    }

    @keyframes buddyBlink {
      0%, 92%, 100% { transform: scaleY(1); }
      94%            { transform: scaleY(0.1); }
    }

    /* scarf/helmet glow pulse */
    #tt-buddy-helmet {
      animation: helmetGlow 2.8s ease-in-out infinite alternate;
    }

    @keyframes helmetGlow {
      from { filter: drop-shadow(0 0 3px rgba(100,255,218,0.3)); }
      to   { filter: drop-shadow(0 0 10px rgba(100,255,218,0.75)); }
    }

    /* ── Excited state: bounce ── */
    #tt-buddy-wrap.excited #tt-buddy-char {
      animation: buddyExcited 0.5s cubic-bezier(0.34,1.56,0.64,1) both;
    }

    @keyframes buddyExcited {
      0%   { transform: scale(1) rotate(0deg); }
      30%  { transform: scale(1.18) rotate(-8deg); }
      60%  { transform: scale(1.08) rotate(5deg); }
      100% { transform: scale(1) rotate(0deg); }
    }

    /* ── Page-loading dots ── */
    #tt-buddy-dots {
      display: none;
      gap: 4px;
      margin-top: 6px;
      align-items: center;
    }

    #tt-buddy-dots.show { display: flex; }

    #tt-buddy-dots span {
      width: 5px; height: 5px;
      border-radius: 50%;
      background: #64ffda;
      animation: dotPulse 1.1s ease-in-out infinite;
    }
    #tt-buddy-dots span:nth-child(2) { animation-delay: 0.18s; }
    #tt-buddy-dots span:nth-child(3) { animation-delay: 0.36s; }

    @keyframes dotPulse {
      0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
      40%            { transform: scale(1); opacity: 1; }
    }

    /* ── Mood indicator ring ── */
    #tt-buddy-ring {
      position: absolute;
      inset: -6px;
      border-radius: 50%;
      border: 2px solid rgba(100,255,218,0.0);
      transition: border-color 0.5s ease, box-shadow 0.5s ease;
    }

    #tt-buddy-wrap.excited #tt-buddy-ring {
      border-color: rgba(100,255,218,0.6);
      box-shadow: 0 0 16px rgba(100,255,218,0.35);
    }

    /* ── Mobile ── */
    @media (max-width: 480px) {
      #tt-buddy-wrap { bottom: 75px; right: 14px; }
      #tt-buddy-char { width: 60px; height: 60px; }
      #tt-buddy-bubble { max-width: 200px; font-size: 0.78rem; }
    }

    /* ── Reduced motion ── */
    @media (prefers-reduced-motion: reduce) {
      #tt-buddy-char, #tt-buddy-arm,
      #tt-buddy-eye-l, #tt-buddy-eye-r,
      #tt-buddy-helmet { animation: none !important; }
    }
  `;
  document.head.appendChild(style);

  // ── Contextual Tips per Page/View ───────────────────────────
  const TIPS = {
    home: [
      { title: '✈️ Marhaba!', text: "I'm Captain Zafar — your Travel Buddy! Explore 20 countries here." },
      { title: '🎓 Free Study?', text: 'Tuition is zero in Germany! Check out the Student Packages — it could change your life.' },
      { title: '⭐ 5-Star Hotels', text: "Every country has 5 verified luxury hotels — you'll see the room, pool, and washroom." },
      { title: '🔍 Search It', text: 'Type a country or hotel name in the search bar above — jump straight to it.' },
    ],
    destinations: [
      { title: '🌍 20 Countries!', text: 'Student or Family? Apply a filter — only the countries right for you will show.' },
      { title: '💡 Pro Tip', text: "Click on any card — you'll get the hotel gallery, packages, and direct phone numbers!" },
      { title: '🎓 Study Countries', text: 'Germany, Canada, UK, Norway — all have free or low-fee universities.' },
    ],
    'country-detail': [
      { title: '🏨 See the Hotels', text: 'Open the accordion — room, corridor, pool, all in HD photos!' },
      { title: '📞 Direct Call', text: 'The hotel accordion has a direct phone number — you can call right away.' },
      { title: '📦 3 Packages', text: 'Student, Family, Friends — each has different prices and perks. Compare them!' },
    ],
    blogs: [
      { title: '📖 Travel Guides', text: "Visa tips, family checklists, group trip guides — it's all here." },
      { title: '🇩🇪 Germany Blog', text: 'Read the full guide on free study in Germany — step-by-step!' },
    ],
    'blog-detail': [
      { title: '📚 Read It All', text: 'Tap "Read More" — the full guide unlocks!' },
    ],
    contact: [
      { title: '📱 WhatsApp!', text: "+92 300 000 0000 — message directly. You'll get a reply within 15 minutes!" },
      { title: '✉️ Fill the Form', text: 'Select your interest — Student, Family or Friends. The team will reply right away.' },
    ],
    about: [
      { title: '🏢 Who Are We?', text: 'Travel Trip — a premium study and tour agency. We operate from DHA Karachi.' },
    ],
    admin: [
      { title: '🔒 Admin Zone', text: 'Approve bookings, view inquiries, add new destinations.' },
    ],
    'my-bookings': [
      { title: '📋 Your Bookings', text: "Track every booking's status here — Confirmed or Pending." },
    ],
  };

  const IDLE_TIPS = [
    { title: '👋 Hey!', text: "Any confusion? I'm right here — go explore the page!" },
    { title: '💼 Make a Booking', text: "Go into any country's detail page and tap \"Book\" on a hotel!" },
    { title: '🌟 Rating: 4.9★', text: '10,000+ happy travelers have chosen our packages!' },
  ];

  // ── Build DOM ────────────────────────────────────────────────
  const wrap = document.createElement('div');
  wrap.id = 'tt-buddy-wrap';

  // Speech bubble
  const bubble = document.createElement('div');
  bubble.id = 'tt-buddy-bubble';
  bubble.innerHTML = `
    <strong id="tt-buddy-title">✈️ Welcome!</strong>
    <span id="tt-buddy-text">I'm Captain Zafar!</span>
    <div id="tt-buddy-dots"><span></span><span></span><span></span></div>
  `;

  // Character SVG — Cute pilot/astronaut face
  const charDiv = document.createElement('div');
  charDiv.id = 'tt-buddy-char';
  charDiv.title = 'Captain Zafar — click for tip!';
  charDiv.innerHTML = `
    <div id="tt-buddy-ring"></div>
    <svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg" width="72" height="72">
      <!-- Body / Suit -->
      <ellipse cx="36" cy="50" rx="18" ry="14" fill="#1a3a5c"/>
      <!-- Suit accent stripe -->
      <rect x="30" y="44" width="12" height="3" rx="1.5" fill="#64ffda" opacity="0.7"/>
      <!-- Neck -->
      <rect x="33" y="38" width="6" height="6" rx="2" fill="#1a3a5c"/>
      <!-- Head base -->
      <circle cx="36" cy="30" r="14" fill="#0ea5e9"/>
      <!-- Helmet visor outer -->
      <circle cx="36" cy="30" r="14" fill="none" stroke="#64ffda" stroke-width="2.2" id="tt-buddy-helmet"/>
      <!-- Visor glass -->
      <ellipse cx="36" cy="31" rx="9" ry="8" fill="#0d1e36" opacity="0.85"/>
      <!-- Visor shine -->
      <ellipse cx="32" cy="27" rx="3" ry="2" fill="white" opacity="0.12"/>
      <!-- Eyes -->
      <circle cx="32" cy="31" r="2.8" fill="#64ffda" id="tt-buddy-eye-l"/>
      <circle cx="40" cy="31" r="2.8" fill="#64ffda" id="tt-buddy-eye-r"/>
      <!-- Eye pupils -->
      <circle cx="32.6" cy="31.4" r="1.2" fill="#020c1b"/>
      <circle cx="40.6" cy="31.4" r="1.2" fill="#020c1b"/>
      <!-- Eye shine -->
      <circle cx="33.2" cy="30.4" r="0.55" fill="white"/>
      <circle cx="41.2" cy="30.4" r="0.55" fill="white"/>
      <!-- Smile -->
      <path d="M30 36 Q36 40 42 36" stroke="#64ffda" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <!-- Left arm (static) -->
      <ellipse cx="17" cy="50" rx="4.5" ry="8" rx="4" fill="#1a3a5c" transform="rotate(15,17,46)"/>
      <!-- Right arm (waving) -->
      <g id="tt-buddy-arm">
        <ellipse cx="55" cy="48" rx="4" ry="8" fill="#1a3a5c" transform="rotate(-15,55,44)"/>
        <!-- Glove -->
        <circle cx="57" cy="42" r="4" fill="#0ea5e9"/>
      </g>
      <!-- Legs -->
      <ellipse cx="30" cy="63" rx="5" ry="7" fill="#1a3a5c"/>
      <ellipse cx="42" cy="63" rx="5" ry="7" fill="#1a3a5c"/>
      <!-- Boots -->
      <ellipse cx="30" cy="69" rx="6" ry="3" fill="#0ea5e9"/>
      <ellipse cx="42" cy="69" rx="6" ry="3" fill="#0ea5e9"/>
      <!-- Antenna -->
      <line x1="36" y1="16" x2="36" y2="10" stroke="#64ffda" stroke-width="1.5"/>
      <circle cx="36" cy="9" r="2.2" fill="#64ffda"/>
      <!-- Antenna blink -->
      <circle cx="36" cy="9" r="3.5" fill="rgba(100,255,218,0.25)">
        <animate attributeName="r" values="2.5;5;2.5" dur="1.8s" repeatCount="indefinite"/>
        <animate attributeName="opacity" values="0.5;0;0.5" dur="1.8s" repeatCount="indefinite"/>
      </circle>
      <!-- Badge on suit -->
      <rect x="32" y="48" width="8" height="5" rx="1" fill="#0ea5e9" opacity="0.6"/>
      <text x="36" y="52" text-anchor="middle" font-size="3.5" fill="#64ffda" font-family="Outfit,sans-serif">TT</text>
    </svg>
  `;

  wrap.appendChild(bubble);
  wrap.appendChild(charDiv);

  // Wait for body
  const attachBuddy = () => {
    document.body.appendChild(wrap);
    initBuddy();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', attachBuddy);
  } else {
    attachBuddy();
  }

  // ── Core Logic ───────────────────────────────────────────────
  let currentView = 'home';
  let tipIndex = 0;
  let autoTimer = null;
  let bubbleVisible = false;
  let lastShown = 0;

  const titleEl = document.getElementById('tt-buddy-title');
  const textEl  = document.getElementById('tt-buddy-text');
  const dots    = document.getElementById('tt-buddy-dots');

  function initBuddy() {
    // Re-query since DOM is now ready
    const titleEl = document.getElementById('tt-buddy-title');
    const textEl  = document.getElementById('tt-buddy-text');
    const dots    = document.getElementById('tt-buddy-dots');

    // Show bubble
    function showTip(tip, excited) {
      const now = Date.now();
      if (now - lastShown < 600) return;
      lastShown = now;

      const titleEl = document.getElementById('tt-buddy-title');
      const textEl  = document.getElementById('tt-buddy-text');
      const dots    = document.getElementById('tt-buddy-dots');

      // Dots loading effect
      dots.classList.add('show');
      setTimeout(() => {
        dots.classList.remove('show');
        titleEl.textContent = tip.title;
        textEl.textContent  = tip.text;
        bubble.classList.add('visible');
        bubbleVisible = true;
      }, 420);

      if (excited) {
        wrap.classList.add('excited');
        setTimeout(() => wrap.classList.remove('excited'), 700);
      }

      // Auto-hide after 6 seconds
      clearTimeout(autoTimer);
      autoTimer = setTimeout(hideTip, 6200);
    }

    function hideTip() {
      bubble.classList.remove('visible');
      bubbleVisible = false;
    }

    // Dismiss on bubble click
    bubble.addEventListener('click', hideTip);

    // Character click → next tip
    charDiv.addEventListener('click', () => {
      const tips = TIPS[currentView] || IDLE_TIPS;
      tipIndex = (tipIndex + 1) % tips.length;
      showTip(tips[tipIndex], true);
    });

    // ── Watch view changes via MutationObserver ──
    const viewMap = {
      'view-home':           'home',
      'view-destinations':   'destinations',
      'view-country-detail': 'country-detail',
      'view-blogs':          'blogs',
      'view-blog-detail':    'blog-detail',
      'view-contact':        'contact',
      'view-about':          'about',
      'view-admin':          'admin',
      'view-my-bookings':    'my-bookings',
    };

    const pageObs = new MutationObserver(() => {
      Object.entries(viewMap).forEach(([id, view]) => {
        const el = document.getElementById(id);
        if (el && !el.classList.contains('hidden')) {
          if (currentView !== view) {
            currentView = view;
            tipIndex = 0;
            // Small delay so page renders first
            setTimeout(() => {
              const tips = TIPS[view] || IDLE_TIPS;
              showTip(tips[0], false);
            }, 900);
          }
        }
      });
    });

    const container = document.getElementById('view-container') || document.body;
    pageObs.observe(container, { attributes: true, subtree: true, attributeFilter: ['class'] });

    // ── Idle tip every 25 seconds ──
    setInterval(() => {
      if (!bubbleVisible) {
        const tips = TIPS[currentView] || IDLE_TIPS;
        const randomTip = tips[Math.floor(Math.random() * tips.length)];
        showTip(randomTip, false);
      }
    }, 25000);

    // ── Greeting on first load after 2.8s ──
    setTimeout(() => {
      showTip(TIPS['home'][0], false);
    }, 2800);

    // ── Scroll: show tip when user scrolls down significantly ──
    let scrollTriggered = false;
    window.addEventListener('scroll', () => {
      if (!scrollTriggered && window.scrollY > 400 && !bubbleVisible) {
        scrollTriggered = true;
        const tips = TIPS[currentView] || IDLE_TIPS;
        showTip(tips[Math.min(1, tips.length - 1)], false);
        setTimeout(() => { scrollTriggered = false; }, 15000);
      }
    }, { passive: true });

    // ── Hover on country cards → character reacts ──
    document.addEventListener('mouseover', (e) => {
      const card = e.target.closest('.country-card');
      if (card && !bubbleVisible) {
        const countryName = card.querySelector('h3')?.textContent?.trim();
        if (countryName) {
          showTip({
            title: `📍 ${countryName}`,
            text: `Click to see ${countryName}'s packages and 5-star hotels!`
          }, true);
        }
      }
    });

    // ── Hover on booking button ──
    document.addEventListener('mouseover', (e) => {
      const btn = e.target.closest('[onclick*="triggerBookingSetup"], .btn-accent');
      if (btn && btn.textContent.includes('Book') && !bubbleVisible) {
        showTip({
          title: '🎉 Ready to Book?',
          text: "Log in, choose your dates, and complete payment — it's easy!"
        }, true);
      }
    });

  } // end initBuddy

})();