/* ============================================================
   Travel Trip — Emergency Nearby Help v2.0
   SOS modal mein har country (jo pehle se sos-country-select
   mein select kiya hua hai) ke liye teen quick-find cards
   add karta hai: 🏥 Hospital, 🚓 Police Station, 🍽️ Restaurant.

   IMPORTANT — Safety approach:
   Hum kabhi bhi fake/banaya hua naam ya address nahi dikhate,
   kyunki emergency mein galat info khatarnak ho sakti hai.
   Iske bajaye:
     1) Har card, click karne par us country ke major city ke
        liye REAL, LIVE Google Maps results embed karta hai
        (Google ka apna asli data — kuch bhi fabricate nahi
        kiya gaya).
     2) Ek "Use My Exact Location" option bhi hai jo user ki
        live GPS location se aur zyada accurate/nearby real
        results deta hai — agar wo waqai us country mein maujood ho.

   Koi API key ki zaroorat nahi — Google Maps ka legacy embed
   URL format (?output=embed) bina key ke kaam karta hai.

   Koi core file touch nahi hoti.

   INDEX.HTML mein </body> se pehle, emergency-sos.js ke BAAD
   add karo:
   <script src="emergency-nearby-help.js"></script>
   Aur </head> se pehle style.css ke BAAD:
   <link rel="stylesheet" href="emergency-nearby-help.css">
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

  // Generic illustrative photos — not claiming to depict any specific real building
  const CARD_TYPES = [
    { key: 'hospital', icon: '🏥', title: 'Hospital', query: 'hospital', img: 'https://images.unsplash.com/photo-1755995083683-50d08cd83d09?auto=format&fit=crop&w=300&q=70' },
    { key: 'police', icon: '🚓', title: 'Police Station', query: 'police station', img: 'https://images.unsplash.com/photo-1601754389936-5cd91c62f480?auto=format&fit=crop&w=300&q=70' },
    { key: 'restaurant', icon: '🍽️', title: 'Restaurant', query: 'restaurant', img: 'https://images.unsplash.com/photo-1756831567129-a7f9e6ecb436?auto=format&fit=crop&w=300&q=70' },
  ];

  let activeCard = null; // currently expanded card key

  function injectNearbyHelp() {
    if (document.getElementById('nearby-help-box')) { refreshForCountry(); return; }
    const embassyBox = document.querySelector('.sos-embassy-box');
    if (!embassyBox) return;

    const box = document.createElement('div');
    box.id = 'nearby-help-box';
    box.className = 'nearby-help-box';
    box.innerHTML = `
      <h4>📍 Find Help Near You</h4>
      <p>Tap a category to see real, live results from Google Maps for the selected destination.</p>
      <div class="nearby-help-grid" id="nearby-help-grid"></div>
      <div class="nearby-help-map-wrap" id="nearby-help-map-wrap"></div>
      <div class="nearby-help-live-row">
        <span>Already at your destination? Get results based on your exact location instead.</span>
        <button class="nearby-help-live-btn" id="nearby-help-live-btn">📍 Use My Location</button>
      </div>
      <p class="nearby-help-disclaimer">Results are pulled live from Google Maps, not stored or edited by us. Always confirm details on arrival.</p>
    `;
    embassyBox.insertAdjacentElement('afterend', box);

    const grid = document.getElementById('nearby-help-grid');
    CARD_TYPES.forEach(type => {
      const card = document.createElement('div');
      card.className = 'nearby-help-card';
      card.id = 'nearby-help-card-' + type.key;
      card.innerHTML = `
        <img class="nearby-help-img" src="${type.img}" alt="${type.title}">
        <div class="nearby-help-body">
          <div class="nearby-help-title">${type.icon} ${type.title}</div>
          <button class="nearby-help-btn" data-type="${type.key}">View Nearby →</button>
        </div>
      `;
      grid.appendChild(card);
    });

    grid.querySelectorAll('.nearby-help-btn').forEach(btn => {
      btn.addEventListener('click', () => toggleCard(btn.getAttribute('data-type')));
    });

    document.getElementById('nearby-help-live-btn').addEventListener('click', useMyLocation);

    refreshForCountry();
  }

  function getSelectedCountryId() {
    const select = document.getElementById('sos-country-select');
    return select ? select.value : null;
  }

  function refreshForCountry() {
    // If a card is open, refresh its map to the newly selected country
    if (activeCard) showMapFor(activeCard, null);
  }

  function toggleCard(typeKey) {
    if (activeCard === typeKey) {
      closeMap();
      return;
    }
    showMapFor(typeKey, null);
  }

  function showMapFor(typeKey, coords) {
    const countryId = getSelectedCountryId();
    const city = CITY_MAP[countryId] || '';
    const type = CARD_TYPES.find(t => t.key === typeKey);
    if (!type) return;

    activeCard = typeKey;

    document.querySelectorAll('.nearby-help-card').forEach(c => c.classList.remove('active'));
    document.querySelectorAll('.nearby-help-btn[data-type]').forEach(b => b.classList.remove('active'));
    document.getElementById('nearby-help-card-' + typeKey)?.classList.add('active');
    document.querySelector(`.nearby-help-btn[data-type="${typeKey}"]`)?.classList.add('active');

    const query = coords
      ? `${type.query} near me`
      : `${type.query} near ${city}`;
    const embedSrc = coords
      ? `https://maps.google.com/maps?q=${encodeURIComponent(query)}&ll=${coords.lat},${coords.lng}&z=14&output=embed`
      : `https://maps.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;
    const externalUrl = coords
      ? `https://www.google.com/maps/search/${encodeURIComponent(type.query)}/@${coords.lat},${coords.lng},15z`
      : `https://www.google.com/maps/search/${encodeURIComponent(type.query + ' near ' + city)}`;

    const wrap = document.getElementById('nearby-help-map-wrap');
    wrap.innerHTML = `
      <iframe src="${embedSrc}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
      <div class="nearby-help-map-footer">
        <span>${type.icon} ${type.title} ${coords ? 'near your location' : 'near ' + city}</span>
        <a href="${externalUrl}" target="_blank" rel="noopener">Open in Google Maps ↗</a>
      </div>
    `;
    wrap.classList.add('visible');
  }

  function closeMap() {
    activeCard = null;
    document.querySelectorAll('.nearby-help-card').forEach(c => c.classList.remove('active'));
    document.querySelectorAll('.nearby-help-btn[data-type]').forEach(b => b.classList.remove('active'));
    const wrap = document.getElementById('nearby-help-map-wrap');
    if (wrap) { wrap.classList.remove('visible'); wrap.innerHTML = ''; }
  }

  function useMyLocation() {
    const btn = document.getElementById('nearby-help-live-btn');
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
        showMapFor(activeCard || 'hospital', coords);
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

  function watchSosModal() {
    const obs = new MutationObserver(() => {
      if (document.getElementById('sos-modal')) injectNearbyHelp();
    });
    obs.observe(document.body, { childList: true, subtree: true });
    injectNearbyHelp(); // in case modal already exists

    // Refresh map results whenever the emergency country dropdown changes
    document.addEventListener('change', (e) => {
      if (e.target && e.target.id === 'sos-country-select') refreshForCountry();
    });
  }

  function init() { watchSosModal(); }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();