/* ============================================================
   Travel Trip — Country Local Time (Day/Night) Widget v2.0
   Har country ke Detail page par (jahan Weather widget hai)
   uski asli local time aur din/raat status dikhata hai —
   destination cards/grid par KUCH bhi nahi dikhta, sirf
   detail page par.

   Koi core file touch nahi hoti — self-contained, live
   updating via setInterval.

   INDEX.HTML mein </body> se pehle, app.js ke BAAD add karo:
   <script src="country-local-time.js"></script>
   Aur </head> se pehle style.css ke BAAD:
   <link rel="stylesheet" href="country-local-time.css">
   ============================================================ */

(function () {
  'use strict';

  /* ── Country → IANA Timezone map (20 destinations) ───────── */
  const TIMEZONES = {
    germany:        'Europe/Berlin',
    switzerland:    'Europe/Zurich',
    japan:          'Asia/Tokyo',
    canada:         'America/Toronto',
    unitedkingdom:  'Europe/London',
    unitedstates:   'America/New_York',
    australia:      'Australia/Sydney',
    france:         'Europe/Paris',
    italy:          'Europe/Rome',
    spain:          'Europe/Madrid',
    turkey:         'Europe/Istanbul',
    morocco:        'Africa/Casablanca',
    dubai:          'Asia/Dubai',
    singapore:      'Asia/Singapore',
    thailand:       'Asia/Bangkok',
    bali:           'Asia/Makassar',
    newzealand:     'Pacific/Auckland',
    netherlands:    'Europe/Amsterdam',
    norway:         'Europe/Oslo',
    greece:         'Europe/Athens',
    portugal:       'Europe/Lisbon',
  };

  /* ── Helpers ──────────────────────────────────────────────── */
  function getHour24(tz) {
    const s = new Date().toLocaleString('en-US', { timeZone: tz, hour12: false, hour: '2-digit' });
    return parseInt(s, 10) % 24;
  }

  function getPeriodInfo(hour) {
    if (hour >= 5 && hour < 7)   return { icon: '🌅', label: 'Sunrise' };
    if (hour >= 7 && hour < 17)  return { icon: '☀️', label: 'Daytime' };
    if (hour >= 17 && hour < 19) return { icon: '🌇', label: 'Sunset' };
    return { icon: '🌙', label: 'Night' };
  }

  function getTimeDisplay(tz) {
    return new Date().toLocaleString('en-US', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: true });
  }

  function getDateDisplay(tz) {
    return new Date().toLocaleString('en-US', { timeZone: tz, weekday: 'short', month: 'short', day: 'numeric' });
  }

  function getOffsetMinutes(tz) {
    const now = new Date();
    const tzStr  = now.toLocaleString('en-US', { timeZone: tz });
    const utcStr = now.toLocaleString('en-US', { timeZone: 'UTC' });
    return (new Date(tzStr) - new Date(utcStr)) / 60000;
  }

  function getRelativeToUser(tz) {
    const destOffset  = getOffsetMinutes(tz);
    const userOffset  = -new Date().getTimezoneOffset();
    const diffMin = Math.round((destOffset - userOffset) / 30) * 30; // round to nearest 30 min
    const diffHours = diffMin / 60;

    if (diffMin === 0) return 'Same time as you';
    const abs = Math.abs(diffHours);
    const unit = abs === 1 ? 'hour' : 'hours';
    return diffHours > 0
      ? `${abs % 1 === 0 ? abs : abs.toFixed(1)} ${unit} ahead of you`
      : `${abs % 1 === 0 ? abs : abs.toFixed(1)} ${unit} behind you`;
  }

  /* ── Country Detail page widget ──────────────────────────── */
  let detailInterval = null;

  function buildDetailWidget() {
    if (document.getElementById('country-localtime-card')) return;
    const weatherCard = document.getElementById('weather-widget-card');
    if (!weatherCard) return;

    const card = document.createElement('div');
    card.id = 'country-localtime-card';
    card.className = 'localtime-widget-card';
    card.innerHTML = `
      <h3 class="section-subheading">🕐 Local Time</h3>
      <div class="localtime-main">
        <span class="localtime-icon" id="localtime-icon">☀️</span>
        <div class="localtime-time-wrap">
          <span class="localtime-clock" id="localtime-clock">--:--</span>
          <span class="localtime-period" id="localtime-period">--</span>
        </div>
      </div>
      <div class="localtime-details">
        <span id="localtime-date">--</span>
        <span class="localtime-dot">&middot;</span>
        <span id="localtime-relative">--</span>
      </div>
    `;
    weatherCard.insertAdjacentElement('afterend', card);
  }

  function updateDetailWidget(tz) {
    const iconEl   = document.getElementById('localtime-icon');
    const clockEl  = document.getElementById('localtime-clock');
    const periodEl = document.getElementById('localtime-period');
    const dateEl   = document.getElementById('localtime-date');
    const relEl    = document.getElementById('localtime-relative');
    if (!clockEl) return;

    const hour = getHour24(tz);
    const period = getPeriodInfo(hour);

    iconEl.textContent = period.icon;
    clockEl.textContent = getTimeDisplay(tz);
    periodEl.textContent = period.label;
    dateEl.textContent = getDateDisplay(tz);
    relEl.textContent = getRelativeToUser(tz);

    const card = document.getElementById('country-localtime-card');
    if (card) card.classList.toggle('tt-localtime-night', period.label === 'Night');
  }

  function startDetailClock(countryId) {
    const tz = TIMEZONES[countryId];
    if (detailInterval) { clearInterval(detailInterval); detailInterval = null; }

    buildDetailWidget();
    const card = document.getElementById('country-localtime-card');
    if (!tz) {
      if (card) card.style.display = 'none';
      return;
    }
    if (card) card.style.display = '';

    updateDetailWidget(tz);
    detailInterval = setInterval(() => updateDetailWidget(tz), 1000);
  }

  /* ── Watchers ─────────────────────────────────────────────── */
  function watchDetailView() {
    const obs = new MutationObserver(() => {
      const view = document.getElementById('view-country-detail');
      if (view && !view.classList.contains('hidden')) {
        setTimeout(() => {
          const countryId = window.activeCountryIdForDetail;
          if (countryId) startDetailClock(countryId);
        }, 150);
      } else if (detailInterval) {
        clearInterval(detailInterval);
        detailInterval = null;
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