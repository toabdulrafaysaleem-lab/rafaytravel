/* ============================================================
   Travel Trip — Emergency / SOS Quick Help v1.0
   Navbar mein "🆘 Emergency" link add karta hai — click karne
   par ek modal khulta hai jisme:
     - Selected country ke verified local emergency numbers
       (Police / Ambulance / Fire / General)
     - Travel Trip 24/7 Support number
     - Pakistan Embassy dhoondne ka direct link (MOFA)

   Emergency numbers reputable sources (Wikipedia's List of
   Emergency Telephone Numbers, embassy travel-safety pages)
   se verify kiye gaye hain. Phir bhi, arrival par hotel/local
   staff se confirm karne ki advice modal mein di gayi hai.

   Koi core file touch nahi hoti.

   INDEX.HTML mein </body> se pehle, app.js ke BAAD add karo:
   <script src="emergency-sos.js"></script>
   Aur </head> se pehle style.css ke BAAD:
   <link rel="stylesheet" href="emergency-sos.css">
   ============================================================ */

(function () {
  'use strict';

  const SUPPORT_PHONE = '+92 300 000 0000';
  const SUPPORT_WA_LINK = 'https://wa.me/923000000000';

  /* ── Verified emergency numbers per destination ──────────── */
  const EMERGENCY = {
    germany:       { flag: '🇩🇪', general: '112' },
    switzerland:   { flag: '🇨🇭', general: '112' },
    japan:         { flag: '🇯🇵', police: '110', ambulanceFire: '119' },
    canada:        { flag: '🇨🇦', general: '911' },
    unitedkingdom: { flag: '🇬🇧', general: '999', note: '112 also works' },
    unitedstates:  { flag: '🇺🇸', general: '911' },
    australia:     { flag: '🇦🇺', general: '000' },
    france:        { flag: '🇫🇷', general: '112' },
    italy:         { flag: '🇮🇹', general: '112' },
    spain:         { flag: '🇪🇸', general: '112' },
    turkey:        { flag: '🇹🇷', general: '112' },
    morocco:       { flag: '🇲🇦', police: '19', ambulanceFire: '15' },
    dubai:         { flag: '🇦🇪', police: '999', ambulance: '998', fire: '997' },
    singapore:     { flag: '🇸🇬', police: '999', ambulanceFire: '995' },
    thailand:      { flag: '🇹🇭', police: '191', ambulance: '1669' },
    bali:          { flag: '🇮🇩', general: '112', police: '110' },
    newzealand:    { flag: '🇳🇿', general: '111' },
    netherlands:   { flag: '🇳🇱', general: '112' },
    norway:        { flag: '🇳🇴', general: '112' },
    greece:        { flag: '🇬🇷', general: '112' },
    portugal:      { flag: '🇵🇹', general: '112' },
  };

  const COUNTRY_NAMES = {
    germany: 'Germany', switzerland: 'Switzerland', japan: 'Japan', canada: 'Canada',
    unitedkingdom: 'United Kingdom', unitedstates: 'United States', australia: 'Australia',
    france: 'France', italy: 'Italy', spain: 'Spain', turkey: 'Turkey', morocco: 'Morocco',
    dubai: 'Dubai (UAE)', singapore: 'Singapore', thailand: 'Thailand', bali: 'Bali (Indonesia)',
    newzealand: 'New Zealand', netherlands: 'Netherlands', norway: 'Norway', greece: 'Greece',
    portugal: 'Portugal',
  };

  /* ── Inject the navbar link (desktop + mobile drawer) ────── */
  function injectNavLink() {
    const navList = document.querySelector('.nav-links');
    const drawerList = document.querySelector('.drawer-links');

    if (navList && !document.getElementById('nav-sos-link')) {
      const li = document.createElement('li');
      li.innerHTML = `<a href="#" id="nav-sos-link" class="nav-link nav-sos-link">Emergency</a>`;
      navList.appendChild(li);
    }
    if (drawerList && !document.getElementById('drawer-sos-link')) {
      const li = document.createElement('li');
      li.innerHTML = `<a href="#" id="drawer-sos-link" class="drawer-link nav-sos-link">Emergency Help</a>`;
      drawerList.appendChild(li);
    }

    document.getElementById('nav-sos-link')?.addEventListener('click', (e) => { e.preventDefault(); openSosModal(); });
    document.getElementById('drawer-sos-link')?.addEventListener('click', (e) => { e.preventDefault(); openSosModal(); });
  }

  /* ── Build the modal shell (once) ─────────────────────────── */
  function buildModal() {
    if (document.getElementById('sos-overlay')) return;

    const options = Object.keys(EMERGENCY)
      .map(id => `<option value="${id}">${EMERGENCY[id].flag} ${COUNTRY_NAMES[id]}</option>`)
      .join('');

    const overlay = document.createElement('div');
    overlay.id = 'sos-overlay';
    overlay.className = 'hidden';
    overlay.innerHTML = `
      <div id="sos-modal">
        <button id="sos-close-btn" title="Close">&times;</button>
        <div class="sos-header">
          <h2>Emergency Help</h2>
          <p>Quick access to local emergency numbers and Travel Trip support — wherever you are.</p>
        </div>

        <label class="sos-select-label">Which destination are you asking about?
          <select id="sos-country-select">${options}</select>
        </label>

        <div id="sos-numbers-box"></div>

        <div class="sos-support-box">
          <h4>📞 Travel Trip 24/7 Support</h4>
          <p>For booking, visa, or travel emergencies, reach our team any time.</p>
          <div class="sos-support-actions">
            <a href="tel:${SUPPORT_PHONE.replace(/\s/g, '')}" class="sos-btn sos-btn-call">📞 Call ${SUPPORT_PHONE}</a>
            <a href="${SUPPORT_WA_LINK}" target="_blank" class="sos-btn sos-btn-wa">💬 WhatsApp Us</a>
          </div>
        </div>

        <div class="sos-embassy-box">
          <h4>🛂 Pakistan Embassy / Consulate</h4>
          <p>Lost your passport or need urgent consular help? Find the nearest Pakistani mission.</p>
          <a href="https://mofa.gov.pk/missions-abroad" target="_blank" class="sos-embassy-link">Find Embassy Contact →</a>
        </div>

        <p class="sos-disclaimer">⚠️ Numbers are compiled from public sources and are generally reliable, but please confirm with your hotel or local authorities on arrival, as they can change.</p>
      </div>
    `;
    document.body.appendChild(overlay);

    document.getElementById('sos-close-btn').addEventListener('click', closeSosModal);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeSosModal(); });
    document.getElementById('sos-country-select').addEventListener('change', (e) => renderNumbers(e.target.value));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSosModal(); });
  }

  function renderNumbers(countryId) {
    const box = document.getElementById('sos-numbers-box');
    const data = EMERGENCY[countryId];
    if (!box || !data) return;

    let rows = '';
    if (data.general) {
      rows += sosRow('🚨 General Emergency', data.general);
    }
    if (data.police) rows += sosRow('👮 Police', data.police);
    if (data.ambulance) rows += sosRow('🚑 Ambulance', data.ambulance);
    if (data.ambulanceFire) rows += sosRow('🚑🚒 Ambulance / Fire', data.ambulanceFire);
    if (data.fire) rows += sosRow('🚒 Fire', data.fire);

    box.innerHTML = `
      <div class="sos-numbers-card">
        <div class="sos-numbers-title">${data.flag} ${COUNTRY_NAMES[countryId]} — Emergency Numbers</div>
        ${rows}
        ${data.note ? `<div class="sos-note">ℹ️ ${data.note}</div>` : ''}
      </div>
    `;
  }

  function sosRow(label, number) {
    return `
      <a href="tel:${number}" class="sos-number-row">
        <span class="sos-number-label">${label}</span>
        <span class="sos-number-value">${number}</span>
      </a>
    `;
  }

  function openSosModal() {
    buildModal();

    // Default to the country currently being viewed, if any
    let defaultCountry = window.activeCountryIdForDetail;
    if (!defaultCountry || !EMERGENCY[defaultCountry]) defaultCountry = Object.keys(EMERGENCY)[0];

    const select = document.getElementById('sos-country-select');
    select.value = defaultCountry;
    renderNumbers(defaultCountry);

    document.getElementById('sos-overlay').classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    // Close the mobile drawer if it was open
    document.getElementById('mobile-drawer')?.classList.remove('active');
  }

  function closeSosModal() {
    const overlay = document.getElementById('sos-overlay');
    if (overlay) overlay.classList.add('hidden');
    document.body.style.overflow = '';
  }

  function init() {
    injectNavLink();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();