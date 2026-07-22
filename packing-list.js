/* ============================================================
   Travel Trip — Smart Packing List Generator v1.0
   Auto packing checklist based on country + package type.
   Printable (reuses the same print system as the ID card).
   ============================================================ */

(function () {
  'use strict';

  // ── Base lists shared by everyone ──
  const BASE_ESSENTIALS = [
    'Valid Passport (6+ months validity)',
    'Printed + Digital Visa Copy',
    'Travel Insurance Documents',
    'Booking Confirmation / Travel ID Card',
    'Local Currency + 1 Credit/Debit Card',
    'Phone + Charger + Universal Power Adapter',
    'Basic First-Aid Kit & Personal Medicines',
  ];

  // ── Category-specific (study vs leisure) ──
  const CATEGORY_ITEMS = {
    study: [
      'Academic Transcripts & Degree Certificates (attested)',
      'Admission / Offer Letter (printed)',
      'Blocked Account / Financial Proof Documents',
      'Passport-size Photos (white background, 8-10 copies)',
      'Laptop + Charger + Backup Drive',
      'Formal Outfit (for university registration day)',
    ],
    leisure: [
      'Camera / GoPro + Extra Memory Cards',
      'Comfortable Walking Shoes',
      'Swimwear (if hotel/resort has pool access)',
      'Sunglasses & Sunscreen (SPF 50+)',
      'Daypack for City Tours',
    ],
  };

  // ── Package-type specific ──
  const PACKAGE_ITEMS = {
    student: [
      'Stationery / Notebook for orientation',
      'Reusable Water Bottle',
      'Light Snacks for Travel Day',
    ],
    family: [
      'Kids Entertainment (tablet, books, games)',
      'Extra Clothes for Children (2x normal)',
      'Family Travel Insurance Copies (each member)',
      'Stroller / Baby Carrier (if applicable)',
      'Printed Itinerary Copy for Each Adult',
    ],
    friends: [
      'Portable Power Bank (shared group charging)',
      'Group Itinerary (shared digital doc)',
      'Card Games / Travel Games for downtime',
      'Shared Group Expense Tracker App',
    ],
  };

  // ── Climate-based add-ons, inferred from country id ──
  const COLD_COUNTRIES = ['germany', 'switzerland', 'norway', 'netherlands', 'unitedkingdom', 'canada', 'newzealand'];
  const HOT_COUNTRIES  = ['thailand', 'bali', 'singapore', 'dubai', 'morocco', 'maldives'];

  const CLIMATE_ITEMS = {
    cold: [
      'Heavy Winter Jacket / Thermal Layers',
      'Gloves, Scarf & Woolen Cap',
      'Waterproof Boots',
    ],
    hot: [
      'Light Breathable Cotton Clothing',
      'Extra Sunscreen & Insect Repellent',
      'Wide-brim Hat / Cap',
    ],
    mild: [
      'Light Jacket for Evenings',
      'Mix of Layered Clothing',
    ],
  };

  function getClimateKey(countryId) {
    if (COLD_COUNTRIES.includes(countryId)) return 'cold';
    if (HOT_COUNTRIES.includes(countryId)) return 'hot';
    return 'mild';
  }

  // ── Build the master list for a country + package ──
  function buildPackingList(country, packageKey) {
    const items = [];
    let idCounter = 1;

    const pushAll = (arr, group) => {
      arr.forEach(text => {
        items.push({ id: 'pl-' + (idCounter++), text, group, checked: false });
      });
    };

    pushAll(BASE_ESSENTIALS, 'Essentials');
    pushAll(CATEGORY_ITEMS[country.category] || CATEGORY_ITEMS.leisure, 'Category-Specific');
    pushAll(PACKAGE_ITEMS[packageKey] || [], 'Package-Specific');
    pushAll(CLIMATE_ITEMS[getClimateKey(country.id)], 'Weather & Climate');

    // Study countries: visa docs always included even if leisure-marked
    if (country.colleges && country.colleges.length > 0 && country.category !== 'study') {
      pushAll(['University Application Documents (if applicable)'], 'Category-Specific');
    }

    return items;
  }

  // ── Storage key per country+package (persist checked state) ──
  function storageKey(countryId, packageKey) {
    return `tt-packing-${countryId}-${packageKey}`;
  }

  function loadChecked(countryId, packageKey) {
    try {
      return JSON.parse(localStorage.getItem(storageKey(countryId, packageKey))) || {};
    } catch (e) { return {}; }
  }

  function saveChecked(countryId, packageKey, checkedMap) {
    localStorage.setItem(storageKey(countryId, packageKey), JSON.stringify(checkedMap));
  }

  // ── Modal HTML ──
  function buildModal() {
    if (document.getElementById('tt-packing-overlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'tt-packing-overlay';
    overlay.className = 'hidden';
    overlay.innerHTML = `
      <div id="tt-packing-modal">
        <button id="tt-packing-close" title="Close">&times;</button>
        <div class="tt-packing-header">
          <h2>🎒 Smart Packing List</h2>
          <p id="tt-packing-subtitle">Auto-generated for your trip</p>
        </div>

        <div class="tt-packing-controls">
          <label>
            Package Type
            <select id="tt-packing-package-select">
              <option value="student">🎓 Student</option>
              <option value="family">👨‍👩‍👧 Family</option>
              <option value="friends">👥 Friends</option>
            </select>
          </label>
          <div class="tt-packing-progress-wrap">
            <div class="tt-packing-progress-track">
              <div class="tt-packing-progress-fill" id="tt-packing-progress-fill"></div>
            </div>
            <span id="tt-packing-progress-text">0 / 0 packed</span>
          </div>
        </div>

        <div id="tt-packing-list-body"></div>

        <div class="tt-packing-add-row">
          <input type="text" id="tt-packing-custom-input" placeholder="Add your own item...">
          <button id="tt-packing-add-btn">+ Add</button>
        </div>

        <div class="tt-packing-actions">
          <button id="tt-packing-print-btn">🖨️ Print Checklist</button>
          <button id="tt-packing-reset-btn">↺ Reset</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    document.getElementById('tt-packing-close').addEventListener('click', hideModal);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) hideModal(); });
    document.getElementById('tt-packing-package-select').addEventListener('change', (e) => {
      currentPackage = e.target.value;
      renderList();
    });
    document.getElementById('tt-packing-print-btn').addEventListener('click', () => window.print());
    document.getElementById('tt-packing-reset-btn').addEventListener('click', resetList);
    document.getElementById('tt-packing-add-btn').addEventListener('click', addCustomItem);
    document.getElementById('tt-packing-custom-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') addCustomItem();
    });
  }

  let currentCountry = null;
  let currentPackage = 'student';
  let currentItems = [];
  let checkedMap = {};

  function addCustomItem() {
    const input = document.getElementById('tt-packing-custom-input');
    const text = input.value.trim();
    if (!text) return;
    const id = 'custom-' + Date.now();
    currentItems.push({ id, text, group: 'Your Items', checked: false });
    checkedMap[id] = false;
    input.value = '';
    renderListBody();
    saveChecked(currentCountry.id, currentPackage, checkedMap);
  }

  function resetList() {
    checkedMap = {};
    currentItems = buildPackingList(currentCountry, currentPackage);
    saveChecked(currentCountry.id, currentPackage, checkedMap);
    renderListBody();
  }

  function renderList() {
    if (!currentCountry) return;
    currentItems = buildPackingList(currentCountry, currentPackage);
    checkedMap = loadChecked(currentCountry.id, currentPackage);

    document.getElementById('tt-packing-subtitle').textContent =
      `${currentCountry.flag} ${currentCountry.name} — auto-built for your trip`;

    renderListBody();
  }

  function renderListBody() {
    const body = document.getElementById('tt-packing-list-body');
    const groups = {};
    currentItems.forEach(item => {
      if (!groups[item.group]) groups[item.group] = [];
      groups[item.group].push(item);
    });

    let html = '';
    Object.entries(groups).forEach(([groupName, items]) => {
      html += `<div class="tt-packing-group"><h4>${groupName}</h4><ul>`;
      items.forEach(item => {
        const isChecked = !!checkedMap[item.id];
        html += `
          <li class="tt-packing-item ${isChecked ? 'checked' : ''}" data-id="${item.id}">
            <span class="tt-packing-check">${isChecked ? '✔' : ''}</span>
            <span class="tt-packing-text">${item.text}</span>
          </li>
        `;
      });
      html += `</ul></div>`;
    });

    body.innerHTML = html;

    body.querySelectorAll('.tt-packing-item').forEach(li => {
      li.addEventListener('click', () => {
        const id = li.getAttribute('data-id');
        checkedMap[id] = !checkedMap[id];
        li.classList.toggle('checked', checkedMap[id]);
        li.querySelector('.tt-packing-check').textContent = checkedMap[id] ? '✔' : '';
        saveChecked(currentCountry.id, currentPackage, checkedMap);
        updateProgress();
      });
    });

    updateProgress();
  }

  function updateProgress() {
    const total = currentItems.length;
    const done = currentItems.filter(i => checkedMap[i.id]).length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    const fill = document.getElementById('tt-packing-progress-fill');
    const text = document.getElementById('tt-packing-progress-text');
    if (fill) fill.style.width = pct + '%';
    if (text) text.textContent = `${done} / ${total} packed`;
  }

  function showModal(country, packageKey) {
    buildModal();
    currentCountry = country;
    currentPackage = packageKey || 'student';
    document.getElementById('tt-packing-package-select').value = currentPackage;
    renderList();
    document.getElementById('tt-packing-overlay').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function hideModal() {
    const overlay = document.getElementById('tt-packing-overlay');
    if (overlay) overlay.classList.add('hidden');
    document.body.style.overflow = '';
  }

  // ── Add the trigger button into the country-detail page ──
  function injectTriggerButton() {
    const target = document.querySelector('.famous-spot-card');
    if (!target || document.getElementById('tt-packing-trigger-btn')) return;

    const btn = document.createElement('button');
    btn.id = 'tt-packing-trigger-btn';
    btn.className = 'tt-packing-trigger-btn';
    btn.innerHTML = '🎒 Generate My Packing List';
    btn.addEventListener('click', () => {
      if (!window.activeCountryIdForDetail || !window.STATE) return;
      const country = window.STATE.countries.find(c => c.id === window.activeCountryIdForDetail);
      if (!country) return;

      // Determine current active package tab
      const activeTab = document.querySelector('.pkg-tab.active');
      const pkgKey = activeTab ? activeTab.getAttribute('data-tab') : 'student';
      showModal(country, pkgKey);
    });

    target.appendChild(btn);
  }

  // Watch for country-detail view becoming visible
  const obs = new MutationObserver(() => {
    const detailView = document.getElementById('view-country-detail');
    if (detailView && !detailView.classList.contains('hidden')) {
      injectTriggerButton();
    }
  });

  function init() {
    obs.observe(document.getElementById('view-container') || document.body, {
      attributes: true, subtree: true, attributeFilter: ['class']
    });
    injectTriggerButton();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
