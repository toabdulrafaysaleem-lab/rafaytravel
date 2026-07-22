/* ============================================================
   Travel Trip — Halal Food Finder v1.0
   Har country ke Detail page par (Namaz Timings widget ke
   baad) us destination city ke halal restaurants, halal
   grocery stores, aur mosques dhoondne ka live tool.

   IMPORTANT — Safety approach (emergency-nearby-help.js jaisa):
   Hum kabhi fake/banaya hua naam ya address nahi dikhate.
   Iske bajaye har category, click karne par us country ke
   major city ke liye REAL, LIVE Google Maps results embed
   karta hai (Google ka apna asli data) — kuch bhi fabricate
   nahi kiya gaya. "Use My Exact Location" option bhi hai.

   Koi API key ki zaroorat nahi — Google Maps ka legacy embed
   URL format (?output=embed) bina key ke kaam karta hai.

   Koi core file touch nahi hoti.

   INDEX.HTML mein </body> se pehle, app.js ke BAAD add karo:
   <script src="halal-food-finder.js"></script>
   Aur </head> se pehle style.css ke BAAD:
   <link rel="stylesheet" href="halal-food-finder.css">
   ============================================================ */

(function () {
  'use strict';

  // Country -> representative major city (used to center the map search)
  const CITY_MAP = {
    germany:       'Berlin, Germany',
    switzerland:   'Zurich, Switzerland',
    japan:         'Tokyo, Japan',
    canada:        'Toronto, Canada',
    unitedkingdom: 'London, UK',
    unitedstates:  'New York, USA',
    australia:     'Sydney, Australia',
    france:        'Paris, France',
    italy:         'Rome, Italy',
    spain:         'Madrid, Spain',
    turkey:        'Istanbul, Turkey',
    morocco:       'Casablanca, Morocco',
    dubai:         'Dubai, UAE',
    singapore:     'Singapore',
    thailand:      'Bangkok, Thailand',
    bali:          'Denpasar, Bali, Indonesia',
    newzealand:    'Auckland, New Zealand',
    netherlands:   'Amsterdam, Netherlands',
    norway:        'Oslo, Norway',
    greece:        'Athens, Greece',
    portugal:      'Lisbon, Portugal',
  };

  const CATEGORIES = [
    { key: 'restaurant', icon: '🍽️', label: 'Halal Restaurants', query: 'halal restaurant' },
    { key: 'grocery',    icon: '🛒', label: 'Halal Grocery',      query: 'halal grocery store' },
    { key: 'mosque',     icon: '🕌', label: 'Nearby Mosque',      query: 'mosque' },
  ];

  let activeCategory = null;

  /* ── Build widget shell (once) ───────────────────────────── */
  function buildWidget() {
    if (document.getElementById('halal-food-card')) { refreshMapIfOpen(); return; }

    const anchor = document.getElementById('country-namaz-card')
      || document.getElementById('country-localtime-card')
      || document.getElementById('weather-widget-card');
    if (!anchor) return;

    const card = document.createElement('div');
    card.id = 'halal-food-card';
    card.className = 'halal-widget-card';
    card.innerHTML = `
      <h3 class="section-subheading">🍴 Halal Food Finder</h3>
      <p class="halal-widget-sub">Find halal restaurants, grocery stores, and mosques near your destination — live results from Google Maps.</p>

      <div class="halal-cat-grid" id="halal-cat-grid"></div>

      <div class="halal-map-wrap" id="halal-map-wrap"></div>

      <div class="halal-live-row">
        <span>Already at your destination? Get results based on your exact location instead.</span>
        <button class="halal-live-btn" id="halal-live-btn">📍 Use My Location</button>
      </div>

      <div class="halal-tip-box">
        <strong>Tip:</strong> Look for restaurants explicitly labeled "Halal Certified" on Google, or check for a nearby mosque and ask locally — Muslim communities usually know the most trusted halal spots in the city.
      </div>
    `;
    anchor.insertAdjacentElement('afterend', card);

    const grid = document.getElementById('halal-cat-grid');
    CATEGORIES.forEach(cat => {
      const btn = document.createElement('button');
      btn.className = 'halal-cat-btn';
      btn.id = 'halal-cat-btn-' + cat.key;
      btn.innerHTML = `<span class="halal-cat-icon">${cat.icon}</span><span>${cat.label}</span>`;
      btn.addEventListener('click', () => toggleCategory(cat.key));
      grid.appendChild(btn);
    });

    document.getElementById('halal-live-btn').addEventListener('click', useMyLocation);
  }

  function getCityForCurrentCountry() {
    const countryId = window.activeCountryIdForDetail;
    return CITY_MAP[countryId] || null;
  }

  function toggleCategory(key) {
    if (activeCategory === key) {
      closeMap();
      return;
    }
    showMapFor(key, null);
  }

  function showMapFor(catKey, coords) {
    const city = getCityForCurrentCountry();
    const cat = CATEGORIES.find(c => c.key === catKey);
    if (!cat) return;

    activeCategory = catKey;

    document.querySelectorAll('.halal-cat-btn').forEach(b => b.classList.remove('active'));
    document.getElementById('halal-cat-btn-' + catKey)?.classList.add('active');

    const query = coords ? `${cat.query} near me` : `${cat.query} near ${city}`;
    const embedSrc = coords
      ? `https://maps.google.com/maps?q=${encodeURIComponent(query)}&ll=${coords.lat},${coords.lng}&z=14&output=embed`
      : `https://maps.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;
    const externalUrl = coords
      ? `https://www.google.com/maps/search/${encodeURIComponent(cat.query)}/@${coords.lat},${coords.lng},15z`
      : `https://www.google.com/maps/search/${encodeURIComponent(cat.query + ' near ' + city)}`;

    const wrap = document.getElementById('halal-map-wrap');
    if (!wrap) return;
    wrap.innerHTML = `
      <iframe src="${embedSrc}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
      <div class="halal-map-footer">
        <span>${cat.icon} ${cat.label} ${coords ? 'near your location' : 'near ' + city}</span>
        <a href="${externalUrl}" target="_blank" rel="noopener">Open in Google Maps ↗</a>
      </div>
    `;
    wrap.classList.add('visible');
  }

  function closeMap() {
    activeCategory = null;
    document.querySelectorAll('.halal-cat-btn').forEach(b => b.classList.remove('active'));
    const wrap = document.getElementById('halal-map-wrap');
    if (wrap) { wrap.classList.remove('visible'); wrap.innerHTML = ''; }
  }

  function refreshMapIfOpen() {
    if (activeCategory) showMapFor(activeCategory, null);
  }

  function useMyLocation() {
    const btn = document.getElementById('halal-live-btn');
    if (!navigator.geolocation) {
      if (typeof showToast === 'function') showToast('⚠️ Location not supported on this device.', 'error');
      return;
    }
    btn.disabled = true;
    btn.textContent = 'Getting location…';

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        btn.disabled = false;
        btn.textContent = '📍 Use My Location';
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        showMapFor(activeCategory || 'restaurant', coords);
        if (typeof showToast === 'function') showToast('✅ Showing results near your exact location', 'success');
      },
      () => {
        btn.disabled = false;
        btn.textContent = '📍 Use My Location';
        if (typeof showToast === 'function') showToast('⚠️ Location permission denied.', 'error');
      },
      { timeout: 8000 }
    );
  }

  /* ── Watch for the Country Detail view becoming visible ──── */
  function watchDetailView() {
    const obs = new MutationObserver(() => {
      const view = document.getElementById('view-country-detail');
      if (view && !view.classList.contains('hidden')) {
        setTimeout(() => {
          const countryId = window.activeCountryIdForDetail;
          if (!countryId) return;
          buildWidget();
          const card = document.getElementById('halal-food-card');
          if (card) card.style.display = CITY_MAP[countryId] ? '' : 'none';
          closeMap();
        }, 200);
      }
    });
    obs.observe(document.getElementById('view-container') || document.body, {
      attributes: true, subtree: true, attributeFilter: ['class']
    });
  }

  function init() {
    watchDetailView();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();