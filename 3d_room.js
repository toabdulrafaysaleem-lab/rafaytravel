/* ============================================================
   Travel Trip — 3D Room Experience Engine
   Globe + Travel Room + Card Carousel + Parallax
   app.js ke saath full integration
   ============================================================ */

(function() {
  'use strict';

  // ============================================================
  // NAVIGATION HELPER — app.js functions use karo
  // ============================================================
  function goToCountry(countryId) {
    if (typeof openCountryDetail === 'function') {
      openCountryDetail(countryId);
    } else {
      const card = document.querySelector(`.country-card[onclick*="${countryId}"]`);
      if (card) card.click();
      else if (typeof navigateTo === 'function') navigateTo('destinations');
    }
  }

  function goToDestinations() {
    if (typeof navigateTo === 'function') navigateTo('destinations');
    else {
      const link = document.querySelector('[data-view="destinations"]');
      if (link) link.click();
    }
  }

  function goToContact() {
    if (typeof navigateTo === 'function') navigateTo('contact');
    else {
      const link = document.querySelector('[data-view="contact"]');
      if (link) link.click();
    }
  }

  // ============================================================
  // GLOBE DATA
  // ============================================================
  const GLOBE_COUNTRIES = [
    { name: 'Germany',     flag: '🇩🇪', x: 51,  y: 30, id: 'germany' },
    { name: 'France',      flag: '🇫🇷', x: 46,  y: 35, id: 'france' },
    { name: 'UAE',         flag: '🇦🇪', x: 62,  y: 43, id: 'uae' },
    { name: 'Japan',       flag: '🇯🇵', x: 80,  y: 34, id: 'japan' },
    { name: 'USA',         flag: '🇺🇸', x: 20,  y: 37, id: 'usa' },
    { name: 'Australia',   flag: '🇦🇺', x: 76,  y: 67, id: 'australia' },
    { name: 'Canada',      flag: '🇨🇦', x: 18,  y: 27, id: 'canada' },
    { name: 'UK',          flag: '🇬🇧', x: 43,  y: 27, id: 'uk' },
    { name: 'Switzerland', flag: '🇨🇭', x: 49,  y: 33, id: 'switzerland' },
    { name: 'Turkey',      flag: '🇹🇷', x: 57,  y: 38, id: 'turkey' },
  ];

  const GLOBE_DESCS = {
    germany: 'Free tuition 🎓 | Berlin, Munich, Hamburg',
    france: 'Romance & culture 🗼 | Paris, Lyon, Nice',
    uae: 'Ultra-luxury 5★ 🌆 | Dubai, Abu Dhabi',
    japan: 'Tech & tradition 🏯 | Tokyo, Kyoto, Osaka',
    usa: 'American dream 🗽 | New York, LA, Chicago',
    australia: 'Sun & adventure 🦘 | Sydney, Melbourne',
    canada: 'Study & explore 🍁 | Toronto, Vancouver',
    uk: 'Historic prestige 👑 | London, Oxford',
    switzerland: 'Alps & luxury 🏔️ | Zurich, Geneva',
    turkey: 'East meets West 🕌 | Istanbul, Antalya',
  };

  // ============================================================
  // 1. GLOBE SECTION
  // ============================================================
  function buildGlobeSection() {
    const sec = document.createElement('section');
    sec.className = 'tt-globe-section';
    sec.id = 'tt-globe-section';

    const dots = GLOBE_COUNTRIES.map(c => `
      <div class="tt-globe-dot" style="left:${c.x}%;top:${c.y}%;" data-id="${c.id}">
        <span class="tt-globe-dot-label">${c.flag} ${c.name}</span>
      </div>`).join('');

    sec.innerHTML = `
      <div class="container">
        <div class="section-header" style="justify-content:center;flex-direction:column;align-items:center;text-align:center;">
          <span class="subtitle">Interactive 3D Globe</span>
          <h2 class="section-title">Explore The World</h2>
          <p style="opacity:0.6;margin-top:0.4rem;font-size:0.9rem;">Hover the dots or drag to rotate</p>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:3rem;align-items:center;justify-content:center;margin-top:3rem;">
          <div class="tt-globe-wrapper">
            <div class="tt-globe-ring"></div>
            <div class="tt-globe-ring"></div>
            <div class="tt-globe" id="tt-globe-el">
              <div class="tt-globe-sphere">${dots}</div>
            </div>
          </div>
          <div class="tt-globe-info" id="tt-globe-info">
            <div class="tt-globe-info-icon">✈️</div>
            <h3 id="tt-globe-name">Hover a dot</h3>
            <p id="tt-globe-desc">20 premium destinations</p>
            <button class="btn btn-outline" id="tt-globe-explore-btn" style="margin-top:1rem;display:none;">Explore Country →</button>
          </div>
        </div>
      </div>`;
    return sec;
  }

  // ============================================================
  // 2. 3D TRAVEL ROOM
  // ============================================================
  function buildRoomSection() {
    const sec = document.createElement('section');
    sec.className = 'tt-room-section';
    sec.id = 'tt-room-section';

    sec.innerHTML = `
      <div class="container">
        <div class="section-header" style="justify-content:center;flex-direction:column;align-items:center;text-align:center;margin-bottom:3rem;">
          <span class="subtitle">Virtual Travel Office</span>
          <h2 class="section-title">Your 3D Travel Room</h2>
          <p style="opacity:0.6;margin-top:0.4rem;font-size:0.9rem;">Move your mouse — click items to explore</p>
        </div>
        <div class="tt-room-wrapper" id="tt-room-wrapper">
          <div class="tt-room" id="tt-room-el">
            <div class="tt-room-wall-back">
              <div class="tt-room-window">
                <div class="tt-room-window-frame-h"></div>
                <div class="tt-room-window-frame-v"></div>
              </div>
            </div>
            <div class="tt-room-wall-left"></div>
            <div class="tt-room-wall-right"></div>
            <div class="tt-room-floor"></div>
            <div class="tt-room-passport" id="tt-room-passport">🛂</div>
            <div class="tt-room-items">
              <div class="tt-room-plant" id="tt-room-plant">
                <span style="font-size:3.5rem;display:block;animation:plantSway 4s ease-in-out infinite;">🌿</span>
                <span class="tt-room-tooltip">Contact Us 📞</span>
              </div>
              <div class="tt-room-desk" id="tt-room-desk">
                <div class="tt-room-desk-globe"></div>
                <div class="tt-room-desk-top">🗺️</div>
                <div class="tt-room-desk-legs">
                  <div class="tt-room-desk-leg"></div>
                  <div class="tt-room-desk-leg"></div>
                </div>
                <span class="tt-room-tooltip">Browse Destinations 🌍</span>
              </div>
              <div class="tt-room-suitcase" id="tt-room-suitcase">
                <div class="tt-room-suitcase-handle"></div>
                <span class="tt-room-tooltip">Book Your Trip ✈️</span>
              </div>
            </div>

            <!-- BOOKSHELF -->
            <div class="tt-room-bookshelf" id="tt-room-bookshelf">
              <div class="tt-room-shelf-plank"></div>
              <div class="tt-room-books">
                <div class="tt-room-book" style="background:#c0392b;" data-country="germany">DE</div>
                <div class="tt-room-book" style="background:#2980b9;" data-country="france">FR</div>
                <div class="tt-room-book" style="background:#27ae60;" data-country="uae">AE</div>
                <div class="tt-room-book" style="background:#8e44ad;" data-country="japan">JP</div>
                <div class="tt-room-book" style="background:#e67e22;" data-country="canada">CA</div>
                <div class="tt-room-book" style="background:#16a085;" data-country="uk">UK</div>
              </div>
              <div class="tt-room-shelf-plank"></div>
              <div class="tt-room-books">
                <div class="tt-room-book" style="background:#d35400;" data-country="switzerland">CH</div>
                <div class="tt-room-book" style="background:#1abc9c;" data-country="australia">AU</div>
                <div class="tt-room-book" style="background:#e74c3c;" data-country="turkey">TR</div>
                <div class="tt-room-book" style="background:#3498db;" data-country="usa">US</div>
                <div class="tt-room-book tt-room-book--wide" style="background:#6c3483;">✈️</div>
              </div>
              <span class="tt-room-tooltip">Travel Library 📚</span>
            </div>

            <!-- AQUARIUM -->
            <div class="tt-room-aquarium" id="tt-room-aquarium">
              <div class="tt-room-aquarium-water">
                <div class="tt-room-fish" style="animation-delay:0s;">🐠</div>
                <div class="tt-room-fish tt-room-fish--2" style="animation-delay:-3s;">🐟</div>
                <div class="tt-room-fish tt-room-fish--3" style="animation-delay:-6s;">🦈</div>
                <div class="tt-room-bubble"></div>
                <div class="tt-room-bubble tt-room-bubble--2"></div>
                <div class="tt-room-bubble tt-room-bubble--3"></div>
                <div class="tt-room-seaweed">🌿</div>
                <div class="tt-room-seaweed tt-room-seaweed--2">🌿</div>
              </div>
              <div class="tt-room-aquarium-base"></div>
              <span class="tt-room-tooltip">Ambient Vibes 🐠</span>
            </div>

            <!-- CEILING LIGHTS -->
            <div class="tt-room-ceiling-lights" id="tt-room-ceiling-lights">
              <div class="tt-room-light-wire"></div>
              <div class="tt-room-bulb" style="animation-delay:0s;"></div>
              <div class="tt-room-light-wire" style="left:40%;"></div>
              <div class="tt-room-bulb" style="left:40%;animation-delay:0.5s;"></div>
              <div class="tt-room-light-wire" style="left:60%;"></div>
              <div class="tt-room-bulb" style="left:60%;animation-delay:1s;"></div>
              <div class="tt-room-light-wire" style="left:80%;"></div>
              <div class="tt-room-bulb" style="left:80%;animation-delay:1.5s;"></div>
            </div>

            <!-- WALL MAP (back wall overlay) -->
            <div class="tt-room-wall-map" id="tt-room-wall-map">
              <div class="tt-room-map-title">🗺️ World</div>
              <div class="tt-room-map-pin" style="left:22%;top:38%;" data-country="usa">🇺🇸</div>
              <div class="tt-room-map-pin" style="left:47%;top:30%;" data-country="uk">🇬🇧</div>
              <div class="tt-room-map-pin" style="left:50%;top:33%;" data-country="france">🇫🇷</div>
              <div class="tt-room-map-pin" style="left:52%;top:31%;" data-country="germany">🇩🇪</div>
              <div class="tt-room-map-pin" style="left:63%;top:42%;" data-country="uae">🇦🇪</div>
              <div class="tt-room-map-pin" style="left:81%;top:36%;" data-country="japan">🇯🇵</div>
              <div class="tt-room-map-pin" style="left:78%;top:65%;" data-country="australia">🇦🇺</div>
              <span class="tt-room-tooltip">Explore The World 🗺️</span>
            </div>

            <!-- DEPARTURE BOARD -->
            <div class="tt-room-departure-board" id="tt-room-departure-board">
              <div class="tt-room-board-header">✈️ DEPARTURES</div>
              <div class="tt-room-board-rows" id="tt-board-rows"></div>
              <span class="tt-room-tooltip">Live Departures ✈️</span>
            </div>

            <!-- TRAVEL POSTERS (left wall) -->
            <div class="tt-room-posters" id="tt-room-posters">
              <div class="tt-room-poster" data-country="germany">
                <div class="tt-room-poster-sky" style="background:linear-gradient(180deg,#1a2a4a,#2d4a7a);"></div>
                <div class="tt-room-poster-text">GERMANY</div>
                <div class="tt-room-poster-emoji">🏰</div>
              </div>
              <div class="tt-room-poster" data-country="japan">
                <div class="tt-room-poster-sky" style="background:linear-gradient(180deg,#ff6b6b,#ffd93d);"></div>
                <div class="tt-room-poster-text">JAPAN</div>
                <div class="tt-room-poster-emoji">⛩️</div>
              </div>
            </div>

          </div>
          <!-- ROOM CONTROLS BAR -->
          <div class="tt-room-controls-bar">
            <button class="tt-room-ctrl-btn" id="tt-day-night-btn" title="Day/Night toggle">🌙 Night Mode</button>
            <button class="tt-room-ctrl-btn" id="tt-sound-btn" title="Ambient sound">🔇 Sound</button>
            <button class="tt-room-ctrl-btn" id="tt-spin-btn" title="Spin the wheel">🎡 Spin</button>
          </div>
          <div class="tt-room-hint">Click any item to explore &nbsp;|&nbsp; Use the controls to customize the room</div>
        </div>
      </div>`;
    return sec;
  }

  // ============================================================
  // 3. 3D CARD CAROUSEL
  // ============================================================
  const CAROUSEL_DATA = [
    { name:'Germany',     flag:'🇩🇪', img:'https://images.unsplash.com/photo-1467269204594-9661b134dd2b?w=400&q=70', tag:'Study Free 🎓',      id:'germany' },
    { name:'Switzerland', flag:'🇨🇭', img:'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&q=70', tag:'Luxury Family Tour', id:'switzerland' },
    { name:'Japan',       flag:'🇯🇵', img:'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=400&q=70', tag:'Cultural Adventure', id:'japan' },
    { name:'UAE',         flag:'🇦🇪', img:'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=400&q=70', tag:'Luxury 5★ Stay',    id:'uae' },
    { name:'Canada',      flag:'🇨🇦', img:'https://images.unsplash.com/photo-1517935706615-2717063c2225?w=400&q=70', tag:'Study & Explore 🍁', id:'canada' },
    { name:'France',      flag:'🇫🇷', img:'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=400&q=70', tag:'Romance & Culture',  id:'france' },
    { name:'Australia',   flag:'🇦🇺', img:'https://images.unsplash.com/photo-1523482580672-f109ba8cb9be?w=400&q=70', tag:'Adventure Friends',  id:'australia' },
  ];

  function buildCarouselSection() {
    const sec = document.createElement('section');
    sec.className = 'tt-carousel-section';
    sec.id = 'tt-carousel-section';

    const cards = CAROUSEL_DATA.map((d, i) => `
      <div class="tt-carousel-card" data-index="${i}" data-id="${d.id}">
        <div class="tt-carousel-card-inner">
          <img class="tt-carousel-card-img" src="${d.img}" alt="${d.name}" loading="lazy">
          <div class="tt-carousel-card-body">
            <span style="font-size:1.8rem;">${d.flag}</span>
            <h3 class="tt-carousel-card-name">${d.name}</h3>
            <p class="tt-carousel-card-tag">${d.tag}</p>
            <button class="btn btn-accent" style="font-size:0.75rem;padding:0.4rem 0.8rem;margin-top:0.5rem;">Explore →</button>
          </div>
        </div>
      </div>`).join('');

    const dots = CAROUSEL_DATA.map((_,i) => `
      <div class="tt-carousel-dot${i===0?' active':''}" data-dot="${i}"></div>`).join('');

    sec.innerHTML = `
      <div class="container">
        <div class="section-header" style="justify-content:center;flex-direction:column;align-items:center;text-align:center;margin-bottom:1rem;">
          <span class="subtitle">3D Destinations Showcase</span>
          <h2 class="section-title">Cards in 3D Space</h2>
          <p style="opacity:0.6;margin-top:0.4rem;font-size:0.9rem;">Click the active card to explore — use arrows to navigate</p>
        </div>
        <div class="tt-carousel-wrapper">
          <div class="tt-carousel-track" id="tt-carousel-track">${cards}</div>
        </div>
        <div class="tt-carousel-controls">
          <button class="tt-carousel-btn" id="tt-c-prev">&#8592;</button>
          <div class="tt-carousel-dots" id="tt-c-dots">${dots}</div>
          <button class="tt-carousel-btn" id="tt-c-next">&#8594;</button>
        </div>
      </div>`;
    return sec;
  }

  // ============================================================
  // 4. SPIN WHEEL SECTION
  // ============================================================
  const SPIN_DESTINATIONS = [
    {name:'Germany',flag:'🇩🇪',id:'germany'},
    {name:'Japan',flag:'🇯🇵',id:'japan'},
    {name:'UAE',flag:'🇦🇪',id:'uae'},
    {name:'France',flag:'🇫🇷',id:'france'},
    {name:'Canada',flag:'🇨🇦',id:'canada'},
    {name:'Australia',flag:'🇦🇺',id:'australia'},
    {name:'Switzerland',flag:'🇨🇭',id:'switzerland'},
    {name:'UK',flag:'🇬🇧',id:'uk'},
    {name:'Turkey',flag:'🇹🇷',id:'turkey'},
    {name:'USA',flag:'🇺🇸',id:'usa'},
  ];

  function buildSpinWheelSection() {
    const sec = document.createElement('section');
    sec.className = 'tt-spin-section';
    sec.id = 'tt-spin-section';
    const colors = ['#c0392b','#8e44ad','#2980b9','#27ae60','#e67e22','#16a085','#d35400','#2c3e50','#e74c3c','#1abc9c'];
    const slices = SPIN_DESTINATIONS.map((d,i) => `
      <div class="tt-wheel-slice" style="--i:${i};--total:${SPIN_DESTINATIONS.length};--color:${colors[i]};">
        <div class="tt-wheel-slice-inner">${d.flag}<br><span>${d.name}</span></div>
      </div>`).join('');
    sec.innerHTML = `
      <div class="container">
        <div class="section-header" style="justify-content:center;flex-direction:column;align-items:center;text-align:center;margin-bottom:2rem;">
          <span class="subtitle">Random Destination Picker</span>
          <h2 class="section-title">🎡 Spin the Wheel</h2>
          <p style="opacity:0.6;margin-top:0.4rem;font-size:0.9rem;">Don't know where to go? Spin the wheel — let destiny decide!</p>
        </div>
        <div class="tt-spin-wrapper">
          <div class="tt-wheel-pointer">▼</div>
          <div class="tt-wheel-container" id="tt-wheel-container">
            <div class="tt-wheel" id="tt-wheel">${slices}</div>
          </div>
          <button class="tt-spin-btn" id="tt-spin-btn-wheel">SPIN ✈️</button>
          <div class="tt-spin-result" id="tt-spin-result" style="display:none;">
            <div class="tt-spin-result-flag" id="tt-spin-result-flag"></div>
            <h3 id="tt-spin-result-name"></h3>
            <button class="btn btn-accent" id="tt-spin-explore-btn">Explore This Country →</button>
          </div>
        </div>
      </div>`;
    return sec;
  }

  // ============================================================
  // 5. PARALLAX FLOATING ELEMENTS
  // ============================================================
  function addParallax() {
    const hero = document.querySelector('.hero');
    if (!hero || document.getElementById('tt-hero-floats')) return;

    const items = [
      {e:'✈️',t:'18%',l:'6%', s:'2.8rem',d:'7s',dl:'0s'},
      {e:'🌍',t:'14%',l:'86%',s:'3.2rem',d:'9s',dl:'1s'},
      {e:'🗺️',t:'68%',l:'5%', s:'2rem',  d:'6s',dl:'2s'},
      {e:'🏔️',t:'72%',l:'89%',s:'2.2rem',d:'8s',dl:'0.5s'},
      {e:'🎒',t:'38%',l:'93%',s:'1.8rem',d:'5s',dl:'1.5s'},
      {e:'🌴',t:'82%',l:'28%',s:'2rem',  d:'10s',dl:'3s'},
    ];

    const wrap = document.createElement('div');
    wrap.id = 'tt-hero-floats';
    wrap.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:3;overflow:hidden;';
    wrap.innerHTML = items.map(it => `
      <span style="
        position:absolute;top:${it.t};left:${it.l};
        font-size:${it.s};
        animation:heroFloat ${it.d} ease-in-out ${it.dl} infinite;
        filter:drop-shadow(0 0 12px rgba(100,255,218,0.4));
        opacity:0.75;
      ">${it.e}</span>`).join('');

    // Add keyframe if not present
    if (!document.getElementById('tt-float-style')) {
      const st = document.createElement('style');
      st.id = 'tt-float-style';
      st.textContent = `
        @keyframes heroFloat {
          0%,100% { transform:translateY(0) rotate(-5deg); }
          50%      { transform:translateY(-18px) rotate(5deg); }
        }
        @keyframes plantSway {
          0%,100% { transform:rotate(0deg); transform-origin:bottom center; }
          25%     { transform:rotate(3deg); transform-origin:bottom center; }
          75%     { transform:rotate(-3deg); transform-origin:bottom center; }
        }`;
      document.head.appendChild(st);
    }

    hero.style.position = 'relative';
    hero.appendChild(wrap);

    // Parallax mouse movement
    document.addEventListener('mousemove', (e) => {
      const spans = wrap.querySelectorAll('span');
      const cx = (e.clientX / window.innerWidth - 0.5);
      const cy = (e.clientY / window.innerHeight - 0.5);
      spans.forEach((sp, i) => {
        const d = (i % 3 + 1) * 10;
        sp.style.marginLeft = cx * d + 'px';
        sp.style.marginTop  = cy * d + 'px';
      });
    });
  }

  // ============================================================
  // INIT GLOBE INTERACTIONS
  // ============================================================
  function initGlobe() {
    const globe = document.getElementById('tt-globe-el');
    const nameEl = document.getElementById('tt-globe-name');
    const descEl = document.getElementById('tt-globe-desc');
    const btn    = document.getElementById('tt-globe-explore-btn');
    const iconEl = document.querySelector('.tt-globe-info-icon');
    if (!globe) return;

    let currentCountryId = null;

    globe.querySelectorAll('.tt-globe-dot').forEach(dot => {
      dot.addEventListener('mouseenter', () => {
        const id = dot.dataset.id;
        const c  = GLOBE_COUNTRIES.find(g => g.id === id);
        if (!c) return;
        currentCountryId = id;
        if (nameEl) { nameEl.textContent = c.flag + ' ' + c.name; }
        if (descEl) { descEl.textContent = GLOBE_DESCS[id] || ''; }
        if (iconEl) { iconEl.textContent = c.flag; }
        if (btn)    { btn.style.display = 'inline-flex'; }
      });
    });

    if (btn) btn.addEventListener('click', () => {
      if (currentCountryId) goToCountry(currentCountryId);
    });

    // Drag rotate
    let dragging = false, startX = 0, rotY = 0;
    globe.addEventListener('mousedown', e => {
      dragging = true; startX = e.clientX;
      globe.style.animationPlayState = 'paused';
    });
    document.addEventListener('mousemove', e => {
      if (!dragging) return;
      rotY += (e.clientX - startX) * 0.5;
      startX = e.clientX;
      globe.style.transform = `rotateY(${rotY}deg) rotateX(10deg)`;
    });
    document.addEventListener('mouseup', () => {
      if (!dragging) return;
      dragging = false;
      setTimeout(() => {
        globe.style.transform = '';
        globe.style.animationPlayState = 'running';
      }, 2500);
    });

    // Touch
    globe.addEventListener('touchstart', e => { startX = e.touches[0].clientX; globe.style.animationPlayState = 'paused'; }, {passive:true});
    globe.addEventListener('touchmove', e => {
      rotY += (e.touches[0].clientX - startX) * 0.4;
      startX = e.touches[0].clientX;
      globe.style.transform = `rotateY(${rotY}deg) rotateX(10deg)`;
    }, {passive:true});
    globe.addEventListener('touchend', () => setTimeout(() => { globe.style.transform = ''; globe.style.animationPlayState = 'running'; }, 2500));
  }

  // ============================================================
  // INIT ROOM INTERACTIONS
  // ============================================================
  function initRoom() {
    const wrapper = document.getElementById('tt-room-wrapper');
    const room    = document.getElementById('tt-room-el');
    if (!wrapper || !room) return;

    // Mouse tilt
    wrapper.addEventListener('mousemove', e => {
      const r  = wrapper.getBoundingClientRect();
      const cx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const cy = ((e.clientY - r.top)  / r.height - 0.5) * 2;
      room.style.transform = `rotateX(${20 - cy * 8}deg) rotateY(${cx * 12}deg)`;
    });
    wrapper.addEventListener('mouseleave', () => {
      room.style.transform = 'rotateX(20deg) rotateY(0deg)';
      // Room se bahar jaate hi room bubbles band
      if (window._ttRoomBubbleActive) window._ttRoomBubbleActive = false;
    });

    // ---- 3D Room Bubble Cursor — FIXED VERSION ----
    (function initRoomBubbles() {

      const COLORS = [
        'rgba(100,255,218,0.9)',
        'rgba(255,200,50,0.85)',
        'rgba(0,180,255,0.85)',
        'rgba(255,120,180,0.8)',
        'rgba(200,100,255,0.8)',
        'rgba(100,255,140,0.8)',
      ];
      const STARS = ['✈️','🌟','💫','🗺️','🌍','⭐','✨'];

      // CSS inject — fixed position layer (no overflow:hidden clip issue)
      if (!document.getElementById('tt-room-bubble-style')) {
        const st = document.createElement('style');
        st.id = 'tt-room-bubble-style';
        st.textContent = `
          #tt-room-bubble-layer {
            position: fixed;
            inset: 0;
            pointer-events: none;
            z-index: 999999;
          }
          .tt-rb {
            position: absolute;
            border-radius: 50%;
            pointer-events: none;
            will-change: transform, opacity;
            animation: ttRbPop var(--d,0.8s) ease-out forwards;
          }
          @keyframes ttRbPop {
            0%   { transform: translate(-50%,-50%) scale(0.2); opacity:1; }
            40%  { transform: translate(calc(-50% + var(--dx,0px)), calc(-50% - 28px)) scale(1.2); opacity:0.9; }
            100% { transform: translate(calc(-50% + var(--dx,0px)), calc(-50% - var(--rise,60px))) scale(0.05); opacity:0; }
          }
          .tt-rb-click {
            animation: ttRbClick var(--d,0.55s) ease-out forwards;
          }
          @keyframes ttRbClick {
            0%   { transform: translate(-50%,-50%) scale(0.1); opacity:1; }
            60%  { transform: translate(-50%,-50%) scale(2);   opacity:0.7; }
            100% { transform: translate(-50%,-50%) scale(3);   opacity:0; }
          }
          .tt-rb-ring {
            background: transparent !important;
            border: 2.5px solid var(--rc, rgba(100,255,218,1));
            animation: ttRbRing 0.55s ease-out forwards;
          }
          @keyframes ttRbRing {
            0%   { transform: translate(-50%,-50%) scale(0.1); opacity:1; }
            100% { transform: translate(-50%,-50%) scale(3.5); opacity:0; }
          }
          .tt-rb-star {
            background: transparent !important;
            display: flex; align-items:center; justify-content:center;
            animation: ttRbStar 0.7s ease-out forwards;
            font-size: 1.1rem;
          }
          @keyframes ttRbStar {
            0%   { transform: translate(-50%,-50%) scale(0.3) rotate(0deg);   opacity:1; }
            100% { transform: translate(calc(-50% + var(--dx,0px)), calc(-50% - 75px)) scale(1.3) rotate(200deg); opacity:0; }
          }
        `;
        document.head.appendChild(st);
      }

      // Bubble layer — fixed on body so no clipping
      let bLayer = document.getElementById('tt-room-bubble-layer');
      if (!bLayer) {
        bLayer = document.createElement('div');
        bLayer.id = 'tt-room-bubble-layer';
        document.body.appendChild(bLayer);
      }

      function mk(x, y, isClick) {
        const sz    = isClick ? 42 + Math.random()*16 : 8 + Math.random()*22;
        const col   = COLORS[Math.floor(Math.random() * COLORS.length)];
        const dur   = isClick ? 0.55 : 0.55 + Math.random()*0.45;
        const dx    = (Math.random()-0.5)*60;
        const rise  = 40 + Math.random()*60;
        const b     = document.createElement('div');
        b.className = 'tt-rb' + (isClick ? ' tt-rb-click' : '');
        b.style.cssText = `left:${x}px;top:${y}px;width:${sz}px;height:${sz}px;background:${col};box-shadow:0 0 ${sz}px ${col};--d:${dur}s;--dx:${dx}px;--rise:${rise}px`;
        bLayer.appendChild(b);
        setTimeout(() => b.remove(), dur*1000 + 80);
      }

      function mkRing(x, y) {
        const col = COLORS[Math.floor(Math.random()*COLORS.length)];
        const sz  = 34 + Math.random()*30;
        const r   = document.createElement('div');
        r.className = 'tt-rb tt-rb-ring';
        r.style.cssText = `left:${x}px;top:${y}px;width:${sz}px;height:${sz}px;--rc:${col}`;
        bLayer.appendChild(r);
        setTimeout(() => r.remove(), 600);
      }

      function mkStar(x, y) {
        const s   = document.createElement('div');
        s.className = 'tt-rb tt-rb-star';
        s.textContent = STARS[Math.floor(Math.random()*STARS.length)];
        const dx  = (Math.random()-0.5)*70;
        s.style.cssText = `left:${x}px;top:${y}px;width:32px;height:32px;--dx:${dx}px`;
        bLayer.appendChild(s);
        setTimeout(() => s.remove(), 750);
      }

      // Track if mouse is inside room wrapper
      let inRoom = false;
      wrapper.addEventListener('mouseenter', () => { inRoom = true;  });
      wrapper.addEventListener('mouseleave', () => { inRoom = false; });

      // Mousemove — bubbles only when inside room
      let lastT = 0;
      document.addEventListener('mousemove', e => {
        if (!inRoom) return;
        const now = Date.now();
        if (now - lastT < 28) return;
        lastT = now;
        const n = 2 + (Math.random() > 0.65 ? 1 : 0);
        for (let i = 0; i < n; i++) {
          mk(e.clientX + (Math.random()-0.5)*18,
             e.clientY + (Math.random()-0.5)*18, false);
        }
      }, { passive: true });

      // Click burst — only inside room
      document.addEventListener('click', e => {
        if (!inRoom) return;
        mk(e.clientX, e.clientY, true);
        mkRing(e.clientX, e.clientY);
        mkStar(e.clientX, e.clientY);
        for (let i = 0; i < 8; i++) {
          mk(e.clientX + (Math.random()-0.5)*55,
             e.clientY + (Math.random()-0.5)*55, false);
        }
      }, { passive: true });

    })(); // end initRoomBubbles

    // Clicks
    document.getElementById('tt-room-desk')?.addEventListener('click',     () => goToDestinations());
    document.getElementById('tt-room-suitcase')?.addEventListener('click', () => goToDestinations());
    document.getElementById('tt-room-plant')?.addEventListener('click',    () => goToContact());
    document.getElementById('tt-room-passport')?.addEventListener('click', () => goToDestinations());
  }

  // ============================================================
  // INIT CAROUSEL
  // ============================================================
  function initCarousel() {
    const track = document.getElementById('tt-carousel-track');
    if (!track) return;

    const cards = Array.from(track.querySelectorAll('.tt-carousel-card'));
    const total = cards.length;
    let current = 0;

    function place(active) {
      const radius = 340;
      cards.forEach((card, i) => {
        const angle = ((i - active) / total) * 360;
        const rad   = angle * Math.PI / 180;
        const x     = Math.sin(rad) * radius;
        const z     = Math.cos(rad) * radius - radius;
        const sc    = Math.max(0.6, Math.cos(rad) * 0.35 + 0.65);
        const op    = Math.max(0.4, Math.cos(rad) * 0.5 + 0.5);
        card.style.cssText += `transform:translateX(${x}px) translateZ(${z}px) scale(${sc});opacity:${op};z-index:${Math.round(sc*10)};`;
        card.classList.toggle('active', i === active);
      });
      document.querySelectorAll('.tt-carousel-dot').forEach((d,i) => d.classList.toggle('active', i === active));
    }

    function go(n) { current = ((n % total) + total) % total; place(current); }

    document.getElementById('tt-c-prev')?.addEventListener('click', () => go(current - 1));
    document.getElementById('tt-c-next')?.addEventListener('click', () => go(current + 1));
    document.querySelectorAll('.tt-carousel-dot').forEach(d => d.addEventListener('click', () => go(+d.dataset.dot)));

    cards.forEach((card, i) => {
      card.addEventListener('click', () => {
        if (i === current) goToCountry(card.dataset.id);
        else go(i);
      });
    });

    place(0);
    let auto = setInterval(() => go(current + 1), 3200);
    track.addEventListener('mouseenter', () => clearInterval(auto));
    track.addEventListener('mouseleave', () => { auto = setInterval(() => go(current + 1), 3200); });
  }

  // ============================================================
  // INJECT SECTIONS
  // ============================================================
  function inject() {
    const homeView = document.getElementById('view-home');
    if (!homeView || document.getElementById('tt-globe-section')) return;

    const stats = homeView.querySelector('.stats-section');
    if (!stats) return;

        // Insert after stats section (globe + room + carousel + spin removed)
    addParallax();
    initReveal();

    console.log('✅ 3D Room Experience loaded!');
  }

  // ============================================================
  // SCROLL REVEAL
  // ============================================================
  function initReveal() {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.tt-globe-section,.tt-room-section,.tt-carousel-section,.tt-spin-section')
        .forEach(el => el.style.opacity = '1');
      return;
    }
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('tt-room-visible');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.08 });
    document.querySelectorAll('.tt-globe-section,.tt-room-section,.tt-carousel-section,.tt-spin-section').forEach(el => obs.observe(el));
  }

  // ============================================================
  // INIT SPIN WHEEL
  // ============================================================
  function initSpinWheel() {
    const wheel   = document.getElementById('tt-wheel');
    const btn     = document.getElementById('tt-spin-btn-wheel');
    const result  = document.getElementById('tt-spin-result');
    const resFlag = document.getElementById('tt-spin-result-flag');
    const resName = document.getElementById('tt-spin-result-name');
    const explBtn = document.getElementById('tt-spin-explore-btn');
    if (!wheel || !btn) return;

    let spinning = false, currentRot = 0, lastWinner = null;

    btn.addEventListener('click', () => {
      if (spinning) return;
      spinning = true;
      result.style.display = 'none';
      btn.disabled = true;
      btn.textContent = '🌀 Spinning...';

      const extra = 1800 + Math.random() * 1440;
      const targetRot = currentRot + extra;
      currentRot = targetRot;

      wheel.style.transition = 'transform 4s cubic-bezier(0.17,0.67,0.12,1)';
      wheel.style.transform  = `rotate(${targetRot}deg)`;

      setTimeout(() => {
        spinning = false;
        btn.disabled = false;
        btn.textContent = 'SPIN AGAIN ✈️';

        const total = SPIN_DESTINATIONS.length;
        const sliceDeg = 360 / total;
        const normalised = ((targetRot % 360) + 360) % 360;
        const winIndex = Math.floor(((360 - normalised) % 360) / sliceDeg) % total;
        lastWinner = SPIN_DESTINATIONS[winIndex];

        resFlag.textContent = lastWinner.flag;
        resName.textContent = lastWinner.name;
        result.style.display = 'block';
        result.style.animation = 'spinResultPop 0.5s cubic-bezier(0.34,1.4,0.64,1) both';
      }, 4200);
    });

    if (explBtn) explBtn.addEventListener('click', () => { if (lastWinner) goToCountry(lastWinner.id); });
  }

  // ============================================================
  // INIT DEPARTURE BOARD
  // ============================================================
  const DEPARTURE_DATA = [
    {dest:'Berlin',flag:'🇩🇪',gate:'A3',status:'BOARDING'},
    {dest:'Tokyo',flag:'🇯🇵',gate:'B7',status:'ON TIME'},
    {dest:'Dubai',flag:'🇦🇪',gate:'C2',status:'DELAYED'},
    {dest:'Paris',flag:'🇫🇷',gate:'A9',status:'ON TIME'},
    {dest:'Toronto',flag:'🇨🇦',gate:'D1',status:'BOARDING'},
    {dest:'Sydney',flag:'🇦🇺',gate:'B4',status:'ON TIME'},
  ];
  const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

  function flipText(el, finalText, duration) {
    let frame = 0;
    const total = Math.ceil(duration / 50);
    const iv = setInterval(() => {
      frame++;
      if (frame >= total) {
        el.textContent = finalText;
        clearInterval(iv);
      } else {
        el.textContent = Array.from(finalText).map(c =>
          c === ' ' ? ' ' : CHARS[Math.floor(Math.random() * CHARS.length)]
        ).join('');
      }
    }, 50);
  }

  function initDepartureBoard() {
    const rows = document.getElementById('tt-board-rows');
    if (!rows) return;

    function render() {
      rows.innerHTML = DEPARTURE_DATA.map(d => `
        <div class="tt-board-row">
          <span class="tt-board-dest">${d.flag} ${d.dest}</span>
          <span class="tt-board-gate">Gate ${d.gate}</span>
          <span class="tt-board-status tt-board-status--${d.status === 'BOARDING' ? 'board' : d.status === 'DELAYED' ? 'late' : 'ok'}">${d.status}</span>
        </div>`).join('');
    }
    render();

    // Periodically flip a random row destination text for realism
    setInterval(() => {
      const rowEls = rows.querySelectorAll('.tt-board-dest');
      const ri = Math.floor(Math.random() * rowEls.length);
      if (rowEls[ri]) flipText(rowEls[ri], rowEls[ri].textContent, 600);
    }, 3000);

    // Click board → destinations view
    document.getElementById('tt-room-departure-board')?.addEventListener('click', () => goToDestinations());
  }

  // ============================================================
  // INIT DAY/NIGHT TOGGLE
  // ============================================================
  function initDayNight() {
    const btn    = document.getElementById('tt-day-night-btn');
    const room   = document.getElementById('tt-room-el');
    const window_el = document.querySelector('.tt-room-window');
    if (!btn) return;
    let isNight = true;

    btn.addEventListener('click', () => {
      isNight = !isNight;
      if (isNight) {
        btn.textContent = '🌙 Night Mode';
        room && room.classList.remove('tt-room--day');
        window_el && (window_el.style.background = 'linear-gradient(135deg,rgba(0,90,190,0.35),rgba(0,50,140,0.5))');
        document.getElementById('tt-room-ceiling-lights') && (document.getElementById('tt-room-ceiling-lights').style.opacity = '1');
      } else {
        btn.textContent = '☀️ Day Mode';
        room && room.classList.add('tt-room--day');
        window_el && (window_el.style.background = 'linear-gradient(135deg,rgba(255,200,100,0.6),rgba(255,160,50,0.4))');
        document.getElementById('tt-room-ceiling-lights') && (document.getElementById('tt-room-ceiling-lights').style.opacity = '0.3');
      }
    });
  }

  // ============================================================
  // INIT AMBIENT SOUND
  // ============================================================
  function initSound() {
    const btn = document.getElementById('tt-sound-btn');
    if (!btn) return;
    let ctx = null, source = null, gainNode = null, playing = false;

    function createAmbient() {
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        gainNode = ctx.createGain();
        gainNode.gain.value = 0.08;
        gainNode.connect(ctx.destination);
      }
      // Airport ambiance: layered oscillators + noise
      const bufSize = ctx.sampleRate * 3;
      const buffer  = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data    = buffer.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * 0.15;
      const noise   = ctx.createBufferSource();
      noise.buffer  = buffer;
      noise.loop    = true;
      const filter  = ctx.createBiquadFilter();
      filter.type   = 'bandpass';
      filter.frequency.value = 600;
      filter.Q.value = 0.5;
      noise.connect(filter);
      filter.connect(gainNode);
      noise.start();

      // Low hum
      const osc  = ctx.createOscillator();
      osc.type   = 'sine';
      osc.frequency.value = 60;
      const g2   = ctx.createGain();
      g2.gain.value = 0.03;
      osc.connect(g2);
      g2.connect(gainNode);
      osc.start();

      return { noise, osc };
    }

    btn.addEventListener('click', () => {
      if (!playing) {
        try {
          source = createAmbient();
          playing = true;
          btn.textContent = '🔊 Sound On';
          btn.classList.add('tt-room-ctrl-btn--active');
        } catch(e) { console.warn('Audio not supported'); }
      } else {
        try {
          source.noise.stop();
          source.osc.stop();
          ctx.close();
          ctx = null; source = null;
        } catch(e) {}
        playing = false;
        btn.textContent = '🔇 Sound';
        btn.classList.remove('tt-room-ctrl-btn--active');
      }
    });
  }

  // ============================================================
  // INIT BOOKSHELF
  // ============================================================
  function initBookshelf() {
    const shelf = document.getElementById('tt-room-bookshelf');
    if (!shelf) return;
    shelf.querySelectorAll('.tt-room-book').forEach(book => {
      book.addEventListener('click', (e) => {
        e.stopPropagation();
        const c = book.dataset.country;
        if (c) goToCountry(c);
      });
    });
    shelf.addEventListener('click', () => goToDestinations());
  }

  // ============================================================
  // INIT WALL MAP
  // ============================================================
  function initWallMap() {
    const map = document.getElementById('tt-room-wall-map');
    if (!map) return;
    map.querySelectorAll('.tt-room-map-pin').forEach(pin => {
      pin.addEventListener('click', (e) => {
        e.stopPropagation();
        const c = pin.dataset.country;
        if (c) goToCountry(c);
        // Animate pin pulse
        pin.style.transform = 'scale(2)';
        setTimeout(() => (pin.style.transform = ''), 400);
      });
    });
    map.addEventListener('click', () => goToDestinations());
  }

  // ============================================================
  // INIT POSTERS
  // ============================================================
  function initPosters() {
    document.querySelectorAll('.tt-room-poster').forEach(p => {
      p.addEventListener('click', () => {
        const c = p.dataset.country;
        if (c) goToCountry(c);
      });
    });
  }

  // ============================================================
  // INIT ROOM SPIN BUTTON (in controls bar)
  // ============================================================
  function initRoomSpinBtn() {
    const btn = document.getElementById('tt-spin-btn');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const spinSec = document.getElementById('tt-spin-section');
      if (spinSec) spinSec.scrollIntoView({behavior:'smooth', block:'center'});
      // Auto-click wheel spin after scroll
      setTimeout(() => document.getElementById('tt-spin-btn-wheel')?.click(), 700);
    });
  }

  // ============================================================
  // BOOT — wait for app.js to finish
  // ============================================================
  function boot() {
    // Try immediately, then retry after delays if home view not ready
    const attempts = [500, 1000, 1500, 2500];
    attempts.forEach(delay => {
      setTimeout(() => {
        if (!document.getElementById('tt-globe-section')) inject();
      }, delay);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  // Re-inject if SPA navigation brings user back to home
  let lastHidden = true;
  setInterval(() => {
    const home = document.getElementById('view-home');
    if (!home) return;
    const isVisible = !home.classList.contains('hidden');
    if (isVisible && lastHidden && !document.getElementById('tt-globe-section')) {
      inject();
    }
    lastHidden = !isVisible;
  }, 500);

})();