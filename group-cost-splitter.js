/* ============================================================
   Travel Trip — Group Cost Splitter v1.0
   Friends Package tab ke andar, group total price ko
   automatically members ke hisab se divide karta hai — kitne
   log ja rahe hain daalo, per-person share turant dikh jata hai.

   Package price country switch karne par ya tab switch karne
   par live update hota hai — koi core file touch nahi hoti.

   INDEX.HTML mein </body> se pehle, app.js ke BAAD add karo:
   <script src="group-cost-splitter.js"></script>
   Aur </head> se pehle style.css ke BAAD:
   <link rel="stylesheet" href="group-cost-splitter.css">
   ============================================================ */

(function () {
  'use strict';

  let currentCount = 4; // sensible default for a "friends" trip
  const MIN_COUNT = 2;
  const MAX_COUNT = 20;

  function getFriendsPrice() {
    const el = document.querySelector('#pkg-content-friends .price-value');
    if (!el) return null;
    const num = parseFloat(el.textContent.replace(/[^\d.]/g, ''));
    return isNaN(num) ? null : num;
  }

  function injectSplitter() {
    const pane = document.getElementById('pkg-content-friends');
    if (!pane || document.getElementById('tt-split-card')) { refreshSplitter(); return; }

    const card = document.createElement('div');
    card.id = 'tt-split-card';
    card.className = 'tt-split-card';
    card.innerHTML = `
      <div class="tt-split-title">🧮 Group Cost Splitter</div>
      <p class="tt-split-helper">Splitting the trip with friends? See exactly what each person owes.</p>

      <div class="tt-split-control-row">
        <span class="tt-split-label">How many people?</span>
        <div class="tt-split-stepper">
          <button class="tt-split-step-btn" id="tt-split-minus" type="button">−</button>
          <input type="number" id="tt-split-count-input" min="${MIN_COUNT}" max="${MAX_COUNT}" value="${currentCount}">
          <button class="tt-split-step-btn" id="tt-split-plus" type="button">+</button>
        </div>
      </div>

      <div class="tt-split-result">
        <span class="tt-split-result-label">Each person pays</span>
        <span class="tt-split-result-value" id="tt-split-per-person">$0</span>
      </div>

      <div class="tt-split-breakdown" id="tt-split-breakdown"></div>
    `;
    pane.appendChild(card);

    document.getElementById('tt-split-minus').addEventListener('click', () => changeCount(-1));
    document.getElementById('tt-split-plus').addEventListener('click', () => changeCount(1));
    document.getElementById('tt-split-count-input').addEventListener('input', (e) => {
      let val = parseInt(e.target.value, 10);
      if (isNaN(val)) return;
      if (val < MIN_COUNT) val = MIN_COUNT;
      if (val > MAX_COUNT) val = MAX_COUNT;
      currentCount = val;
      renderResult();
    });

    renderResult();
  }

  function changeCount(delta) {
    let val = currentCount + delta;
    if (val < MIN_COUNT) val = MIN_COUNT;
    if (val > MAX_COUNT) val = MAX_COUNT;
    currentCount = val;
    const input = document.getElementById('tt-split-count-input');
    if (input) input.value = val;
    renderResult();
  }

  function renderResult() {
    const total = getFriendsPrice();
    const perPersonEl = document.getElementById('tt-split-per-person');
    const breakdownEl = document.getElementById('tt-split-breakdown');
    if (!perPersonEl || !breakdownEl) return;

    if (total == null) {
      perPersonEl.textContent = '—';
      breakdownEl.innerHTML = '';
      return;
    }

    const perPerson = total / currentCount;
    perPersonEl.textContent = '$' + perPerson.toLocaleString(undefined, { maximumFractionDigits: 2 });

    let chips = '';
    for (let i = 1; i <= currentCount; i++) {
      chips += `<span class="tt-split-person-chip">Person ${i}: <span>$${perPerson.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span></span>`;
    }
    breakdownEl.innerHTML = chips;

    const minusBtn = document.getElementById('tt-split-minus');
    const plusBtn = document.getElementById('tt-split-plus');
    if (minusBtn) minusBtn.disabled = currentCount <= MIN_COUNT;
    if (plusBtn) plusBtn.disabled = currentCount >= MAX_COUNT;
  }

  function refreshSplitter() {
    // Called whenever the country/detail view re-renders so the
    // total price stays in sync with the currently viewed country
    renderResult();
  }

  /* ── Watchers ── */
  function watchDetailView() {
    const obs = new MutationObserver(() => {
      const view = document.getElementById('view-country-detail');
      if (view && !view.classList.contains('hidden')) {
        setTimeout(injectSplitter, 200);
      }
    });
    obs.observe(document.getElementById('view-container') || document.body, {
      attributes: true, subtree: true, attributeFilter: ['class']
    });

    // Also refresh when switching to the Friends package tab specifically
    document.addEventListener('click', (e) => {
      if (e.target.closest('.pkg-tab[data-tab="friends"]')) {
        setTimeout(() => { injectSplitter(); refreshSplitter(); }, 60);
      }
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