/* ============================================================
   Travel Trip — Live Currency Exchange Rate Widget v1.0
   Har country ke Detail page par live exchange rate dikhata
   hai: 1 USD aur 1 PKR us country ki local currency (Euro,
   Yen, Dirham, etc.) mein kitne ke barabar hain.

   Free, no-API-key endpoint use karta hai:
   https://open.er-api.com/v6/latest/USD (ExchangeRate-API
   open access — daily updated, attribution required).

   Koi core file touch nahi hoti.

   INDEX.HTML mein </body> se pehle, app.js ke BAAD add karo:
   <script src="country-currency.js"></script>
   Aur </head> se pehle style.css ke BAAD:
   <link rel="stylesheet" href="country-currency.css">
   ============================================================ */

(function () {
  'use strict';

  const API_URL = 'https://open.er-api.com/v6/latest/USD';
  const CACHE_MS = 30 * 60 * 1000; // reuse fetched rates for 30 minutes

  /* ── Country → Currency code + display info ─────────────── */
  const CURRENCIES = {
    germany:       { code: 'EUR', name: 'Euro',              symbol: '€' },
    switzerland:   { code: 'CHF', name: 'Swiss Franc',       symbol: 'CHF' },
    japan:         { code: 'JPY', name: 'Japanese Yen',      symbol: '¥' },
    canada:        { code: 'CAD', name: 'Canadian Dollar',   symbol: 'C$' },
    unitedkingdom: { code: 'GBP', name: 'British Pound',     symbol: '£' },
    unitedstates:  { code: 'USD', name: 'US Dollar',         symbol: '$' },
    australia:     { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
    france:        { code: 'EUR', name: 'Euro',              symbol: '€' },
    italy:         { code: 'EUR', name: 'Euro',              symbol: '€' },
    spain:         { code: 'EUR', name: 'Euro',              symbol: '€' },
    turkey:        { code: 'TRY', name: 'Turkish Lira',      symbol: '₺' },
    morocco:       { code: 'MAD', name: 'Moroccan Dirham',   symbol: 'DH' },
    dubai:         { code: 'AED', name: 'UAE Dirham',        symbol: 'AED' },
    singapore:     { code: 'SGD', name: 'Singapore Dollar',  symbol: 'S$' },
    thailand:      { code: 'THB', name: 'Thai Baht',         symbol: '฿' },
    bali:          { code: 'IDR', name: 'Indonesian Rupiah', symbol: 'Rp' },
    newzealand:    { code: 'NZD', name: 'NZ Dollar',         symbol: 'NZ$' },
    netherlands:   { code: 'EUR', name: 'Euro',              symbol: '€' },
    norway:        { code: 'NOK', name: 'Norwegian Krone',   symbol: 'kr' },
    greece:        { code: 'EUR', name: 'Euro',              symbol: '€' },
    portugal:      { code: 'EUR', name: 'Euro',              symbol: '€' },
  };

  let cachedRates = null;
  let cachedAt = 0;
  let fetchPromise = null;

  function getRates() {
    const now = Date.now();
    if (cachedRates && (now - cachedAt) < CACHE_MS) {
      return Promise.resolve(cachedRates);
    }
    if (fetchPromise) return fetchPromise;

    fetchPromise = fetch(API_URL)
      .then(res => { if (!res.ok) throw new Error('Bad response'); return res.json(); })
      .then(data => {
        if (data.result !== 'success' || !data.rates) throw new Error('Bad data');
        cachedRates = data.rates;
        cachedAt = Date.now();
        fetchPromise = null;
        return cachedRates;
      })
      .catch(err => {
        fetchPromise = null;
        throw err;
      });
    return fetchPromise;
  }

  /* ── Number formatting helpers ───────────────────────────── */
  function formatUsdAmount(value) {
    if (value >= 1000) return value.toLocaleString(undefined, { maximumFractionDigits: 0 });
    if (value >= 1) return value.toLocaleString(undefined, { maximumFractionDigits: 2 });
    return value.toLocaleString(undefined, { maximumFractionDigits: 4 });
  }

  // Scales the PKR base (1 / 100 / 1,000) so the resulting local-currency number is readable
  function formatPkrLine(pkrToLocal) {
    let base = 1;
    if (pkrToLocal < 0.01) base = 1000;
    else if (pkrToLocal < 1) base = 100;
    return { base, value: pkrToLocal * base };
  }

  /* ── Build widget shell (once) ───────────────────────────── */
  function buildWidget() {
    if (document.getElementById('country-currency-card')) return;

    const anchor = document.getElementById('country-cuisine-card')
      || document.getElementById('country-localtime-card')
      || document.getElementById('weather-widget-card');
    if (!anchor) return;

    const card = document.createElement('div');
    card.id = 'country-currency-card';
    card.className = 'currency-widget-card';
    card.innerHTML = `
      <h3 class="section-subheading">💱 Live Exchange Rate</h3>
      <div id="currency-widget-loading" class="currency-widget-loading">
        <div class="currency-spinner"></div>
        <span>Fetching live exchange rate&hellip;</span>
      </div>
      <div id="currency-widget-content" class="currency-widget-content hidden">
        <div class="currency-rate-row">
          <span class="currency-rate-label">1 USD</span>
          <span class="currency-rate-eq">=</span>
          <span class="currency-rate-value" id="currency-usd-value">--</span>
        </div>
        <div class="currency-rate-row">
          <span class="currency-rate-label" id="currency-pkr-label">100 PKR</span>
          <span class="currency-rate-eq">=</span>
          <span class="currency-rate-value" id="currency-pkr-value">--</span>
        </div>
        <div class="currency-widget-footer">
          <span id="currency-updated-at">--</span>
          <button id="currency-refresh-btn" title="Refresh rate">↻ Refresh</button>
        </div>
      </div>
      <div id="currency-widget-error" class="currency-widget-error hidden">
        ⚠️ Couldn't load live exchange rate right now.
        <button id="currency-retry-btn">Retry</button>
      </div>
    `;
    anchor.insertAdjacentElement('afterend', card);

    document.getElementById('currency-refresh-btn')?.addEventListener('click', () => {
      cachedRates = null; // force a fresh fetch
      const countryId = window.activeCountryIdForDetail;
      if (countryId) loadRate(countryId);
    });
    document.getElementById('currency-retry-btn')?.addEventListener('click', () => {
      cachedRates = null;
      const countryId = window.activeCountryIdForDetail;
      if (countryId) loadRate(countryId);
    });
  }

  function showState(state) {
    const loading = document.getElementById('currency-widget-loading');
    const content = document.getElementById('currency-widget-content');
    const error   = document.getElementById('currency-widget-error');
    if (!loading || !content || !error) return;
    loading.classList.toggle('hidden', state !== 'loading');
    content.classList.toggle('hidden', state !== 'content');
    error.classList.toggle('hidden', state !== 'error');
  }

  function loadRate(countryId) {
    buildWidget();
    const card = document.getElementById('country-currency-card');
    const currency = CURRENCIES[countryId];
    if (!card) return;

    if (!currency) { card.style.display = 'none'; return; }
    card.style.display = '';
    showState('loading');

    getRates().then(rates => {
      const localRate = rates[currency.code];
      const pkrRate = rates['PKR'];
      if (!localRate || !pkrRate) throw new Error('Currency not supported');

      const pkrToLocal = localRate / pkrRate;
      const { base, value } = formatPkrLine(pkrToLocal);

      document.getElementById('currency-usd-value').textContent =
        `${currency.symbol} ${formatUsdAmount(localRate)} ${currency.code}`;
      document.getElementById('currency-pkr-label').textContent =
        `${base.toLocaleString()} PKR`;
      document.getElementById('currency-pkr-value').textContent =
        `${currency.symbol} ${formatUsdAmount(value)} ${currency.code}`;
      document.getElementById('currency-updated-at').textContent =
        'Updated ' + new Date(cachedAt).toLocaleString(undefined, { hour: '2-digit', minute: '2-digit', day: '2-digit', month: 'short' });

      showState('content');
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
          if (countryId) loadRate(countryId);
        }, 150);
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