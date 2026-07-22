/* ============================================================
   Travel Trip — Namaz (Prayer) Timings Widget v1.0
   Har country ke Detail page par (Local Time widget ke baad)
   us destination city ke live namaz timings dikhata hai —
   Fajr, Dhuhr, Asr, Maghrib, Isha — agli namaz ka countdown
   ke saath, aur Hijri date.

   Free, no-API-key endpoint use karta hai (Aladhan API):
   https://api.aladhan.com/v1/timingsByCity
   Calculation method = 1 (University of Islamic Sciences,
   Karachi) — Pakistani travelers ke liye sabse familiar method.

   Koi core file touch nahi hoti.

   INDEX.HTML mein </body> se pehle, app.js ke BAAD add karo:
   <script src="country-namaz-timing.js"></script>
   Aur </head> se pehle style.css ke BAAD:
   <link rel="stylesheet" href="country-namaz-timing.css">
   ============================================================ */

(function () {
  'use strict';

  const CACHE_MS = 60 * 60 * 1000; // reuse fetched timings for 1 hour
  const METHOD = 1; // University of Islamic Sciences, Karachi

  /* ── Country → City (for API) + IANA Timezone (for "now") ── */
  const COUNTRY_META = {
    germany:       { city: 'Berlin',    country: 'Germany',        tz: 'Europe/Berlin' },
    switzerland:   { city: 'Zurich',    country: 'Switzerland',    tz: 'Europe/Zurich' },
    japan:         { city: 'Tokyo',     country: 'Japan',          tz: 'Asia/Tokyo' },
    canada:        { city: 'Toronto',   country: 'Canada',         tz: 'America/Toronto' },
    unitedkingdom: { city: 'London',    country: 'United Kingdom', tz: 'Europe/London' },
    unitedstates:  { city: 'New York',  country: 'USA',            tz: 'America/New_York' },
    australia:     { city: 'Sydney',    country: 'Australia',      tz: 'Australia/Sydney' },
    france:        { city: 'Paris',     country: 'France',         tz: 'Europe/Paris' },
    italy:         { city: 'Rome',      country: 'Italy',          tz: 'Europe/Rome' },
    spain:         { city: 'Madrid',    country: 'Spain',          tz: 'Europe/Madrid' },
    turkey:        { city: 'Istanbul',  country: 'Turkey',         tz: 'Europe/Istanbul' },
    morocco:       { city: 'Casablanca',country: 'Morocco',        tz: 'Africa/Casablanca' },
    dubai:         { city: 'Dubai',     country: 'UAE',            tz: 'Asia/Dubai' },
    singapore:     { city: 'Singapore', country: 'Singapore',      tz: 'Asia/Singapore' },
    thailand:      { city: 'Bangkok',   country: 'Thailand',       tz: 'Asia/Bangkok' },
    bali:          { city: 'Denpasar',  country: 'Indonesia',      tz: 'Asia/Makassar' },
    newzealand:    { city: 'Auckland',  country: 'New Zealand',    tz: 'Pacific/Auckland' },
    netherlands:   { city: 'Amsterdam', country: 'Netherlands',    tz: 'Europe/Amsterdam' },
    norway:        { city: 'Oslo',      country: 'Norway',         tz: 'Europe/Oslo' },
    greece:        { city: 'Athens',    country: 'Greece',         tz: 'Europe/Athens' },
    portugal:      { city: 'Lisbon',    country: 'Portugal',       tz: 'Europe/Lisbon' },
  };

  const PRAYERS = [
    { key: 'Fajr',    label: 'Fajr',    icon: '🌅' },
    { key: 'Dhuhr',   label: 'Dhuhr',   icon: '☀️' },
    { key: 'Asr',     label: 'Asr',     icon: '🌤️' },
    { key: 'Maghrib', label: 'Maghrib', icon: '🌇' },
    { key: 'Isha',    label: 'Isha',    icon: '🌙' },
  ];

  let tickInterval = null;
  let cachedTimings = null; // { times: {Fajr:'05:23', ...}, hijri: '...' }

  /* ── Cache helpers (per city, per day) ── */
  function cacheKey(city) {
    const today = new Date().toISOString().split('T')[0];
    return `tt-namaz-${city}-${today}`;
  }
  function readCache(city) {
    try {
      const raw = localStorage.getItem(cacheKey(city));
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (Date.now() - parsed.cachedAt > CACHE_MS) return null;
      return parsed.data;
    } catch (e) { return null; }
  }
  function writeCache(city, data) {
    try {
      localStorage.setItem(cacheKey(city), JSON.stringify({ cachedAt: Date.now(), data }));
    } catch (e) {}
  }

  /* ── Fetch timings from Aladhan ── */
  function fetchTimings(meta) {
    const cached = readCache(meta.city);
    if (cached) return Promise.resolve(cached);

    const url = `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(meta.city)}&country=${encodeURIComponent(meta.country)}&method=${METHOD}`;
    return fetch(url)
      .then(res => { if (!res.ok) throw new Error('Bad response'); return res.json(); })
      .then(json => {
        if (json.code !== 200 || !json.data) throw new Error('Bad data');
        const t = json.data.timings;
        const times = {};
        PRAYERS.forEach(p => { times[p.key] = (t[p.key] || '').split(' ')[0]; });
        const hijri = json.data.date && json.data.date.hijri
          ? `${json.data.date.hijri.day} ${json.data.date.hijri.month.en} ${json.data.date.hijri.year} AH`
          : '';
        const result = { times, hijri };
        writeCache(meta.city, result);
        return result;
      });
  }

  /* ── "Now" in the destination timezone, as minutes-since-midnight ── */
  function getNowMinutes(tz) {
    const parts = new Date().toLocaleString('en-US', {
      timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false
    });
    const [h, m] = parts.split(':').map(Number);
    return h * 60 + (m || 0);
  }
  function timeToMinutes(hhmm) {
    const [h, m] = hhmm.split(':').map(Number);
    return h * 60 + m;
  }
  function minutesToLabel(mins) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    const period = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}:${String(m).padStart(2, '0')} ${period}`;
  }

  function getNextPrayer(times, tz) {
    const nowMin = getNowMinutes(tz);
    const ordered = PRAYERS.map(p => ({ ...p, mins: timeToMinutes(times[p.key]) }));

    for (const p of ordered) {
      if (p.mins > nowMin) {
        return { key: p.key, label: p.label, remainingMin: p.mins - nowMin, isTomorrow: false };
      }
    }
    // Past Isha — next is tomorrow's Fajr
    const fajr = ordered[0];
    const remainingMin = (24 * 60 - nowMin) + fajr.mins;
    return { key: fajr.key, label: fajr.label, remainingMin, isTomorrow: true };
  }

  /* ── Build widget shell (once) ───────────────────────────── */
  function buildWidget() {
    if (document.getElementById('country-namaz-card')) return;

    const anchor = document.getElementById('country-localtime-card')
      || document.getElementById('weather-widget-card');
    if (!anchor) return;

    const card = document.createElement('div');
    card.id = 'country-namaz-card';
    card.className = 'namaz-widget-card';
    card.innerHTML = `
      <h3 class="section-subheading">🕌 Namaz Timings</h3>
      <p class="namaz-widget-sub">Prayer times for your destination city (Karachi calculation method)</p>

      <div id="namaz-widget-loading" class="namaz-widget-loading">
        <div class="namaz-spinner"></div>
        <span>Fetching namaz timings&hellip;</span>
      </div>

      <div id="namaz-widget-content" class="namaz-widget-content hidden">
        <div class="namaz-next-hero">
          <div>
            <div class="namaz-next-label">Next Namaz</div>
            <div class="namaz-next-name" id="namaz-next-name">--</div>
          </div>
          <div class="namaz-next-countdown" id="namaz-next-countdown">--<span>Time Left</span></div>
        </div>

        <div class="namaz-times-grid" id="namaz-times-grid"></div>

        <div class="namaz-widget-footer">
          <span class="namaz-hijri-date" id="namaz-hijri-date">--</span>
          <button id="namaz-refresh-btn" title="Refresh">↻ Refresh</button>
        </div>
      </div>

      <div id="namaz-widget-error" class="namaz-widget-error hidden">
        ⚠️ Couldn't load namaz timings right now.
        <button id="namaz-retry-btn">Retry</button>
      </div>
    `;
    anchor.insertAdjacentElement('afterend', card);

    document.getElementById('namaz-refresh-btn')?.addEventListener('click', () => {
      const countryId = window.activeCountryIdForDetail;
      const meta = COUNTRY_META[countryId];
      if (meta) {
        localStorage.removeItem(cacheKey(meta.city));
        loadTimings(countryId);
      }
    });
    document.getElementById('namaz-retry-btn')?.addEventListener('click', () => {
      const countryId = window.activeCountryIdForDetail;
      if (countryId) loadTimings(countryId);
    });
  }

  function showState(state) {
    const loading = document.getElementById('namaz-widget-loading');
    const content = document.getElementById('namaz-widget-content');
    const error   = document.getElementById('namaz-widget-error');
    if (!loading || !content || !error) return;
    loading.classList.toggle('hidden', state !== 'loading');
    content.classList.toggle('hidden', state !== 'content');
    error.classList.toggle('hidden', state !== 'error');
  }

  function renderTimesGrid(times, activeKey) {
    const grid = document.getElementById('namaz-times-grid');
    if (!grid) return;
    grid.innerHTML = PRAYERS.map(p => `
      <div class="namaz-time-cell ${p.key === activeKey ? 'active' : ''}">
        <span class="namaz-time-icon">${p.icon}</span>
        <div class="namaz-time-name">${p.label}</div>
        <div class="namaz-time-value">${minutesToLabel(timeToMinutes(times[p.key]))}</div>
      </div>
    `).join('');
  }

  function tick(meta) {
    if (!cachedTimings) return;
    const next = getNextPrayer(cachedTimings.times, meta.tz);
    const nameEl = document.getElementById('namaz-next-name');
    const cdEl   = document.getElementById('namaz-next-countdown');
    if (!nameEl || !cdEl) return;

    nameEl.textContent = next.label + (next.isTomorrow ? ' (Tomorrow)' : '');
    const h = Math.floor(next.remainingMin / 60);
    const m = next.remainingMin % 60;
    cdEl.innerHTML = `${h}h ${m}m<span>Time Left</span>`;

    renderTimesGrid(cachedTimings.times, next.key);
  }

  function loadTimings(countryId) {
    buildWidget();
    const card = document.getElementById('country-namaz-card');
    const meta = COUNTRY_META[countryId];
    if (!card) return;

    if (!meta) { card.style.display = 'none'; return; }
    card.style.display = '';
    showState('loading');

    if (tickInterval) { clearInterval(tickInterval); tickInterval = null; }

    fetchTimings(meta).then(result => {
      cachedTimings = result;
      document.getElementById('namaz-hijri-date').textContent = result.hijri || '';
      tick(meta);
      showState('content');
      tickInterval = setInterval(() => tick(meta), 60 * 1000);
    }).catch(() => {
      showState('error');
    });
  }

  /* ── Watch for the Country Detail view becoming visible ──── */
  function watchDetailView() {
    const obs = new MutationObserver(() => {
      const view = document.getElementById('view-country-detail');
      if (view && !view.classList.contains('hidden')) {
        setTimeout(() => {
          const countryId = window.activeCountryIdForDetail;
          if (countryId) loadTimings(countryId);
        }, 150);
      } else if (tickInterval) {
        clearInterval(tickInterval);
        tickInterval = null;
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