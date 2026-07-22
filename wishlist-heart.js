/* ============================================================
   Travel Trip — Wishlist / Save for Later v1.0
   User bina booking kiye countries (ya kisi specific package —
   Student/Family/Friends) ko save kar sakta hai:
     - Har country card (grid mein) par ek ❤️ heart icon hota hai
     - Country detail page par har package ke price ke saath
       "🤍 Save this package" chip hota hai
   Header mein ek ❤️ icon (badge ke saath) se poori saved list
   dekhi ja sakti hai — remove ya seedha country pe jump kiya
   ja sakta hai.

   Pure localStorage based, per logged-in user scoped (guest
   fallback). Koi core file touch nahi hoti.

   INDEX.HTML mein </body> se pehle, app.js ke BAAD add karo:
   <script src="wishlist.js"></script>
   Aur </head> se pehle style.css ke BAAD:
   <link rel="stylesheet" href="wishlist.css">
   ============================================================ */

(function () {
  'use strict';

  const STORAGE_KEY = 'tt-wishlist';

  const PKG_META = {
    student: { label: 'Student Package', icon: '🎓' },
    family:  { label: 'Family Package',  icon: '👨‍👩‍👧‍👦' },
    friends: { label: 'Friends Package', icon: '👥' },
  };

  /* ── Owner scoping ── */
  function getOwnerKey() {
    if (window.STATE && window.STATE.currentUser && window.STATE.currentUser.email) {
      return window.STATE.currentUser.email;
    }
    return 'guest-device';
  }

  /* ── Storage helpers ── */
  function loadAll() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch (e) { return []; }
  }
  function saveAll(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }
  function loadMine() {
    const owner = getOwnerKey();
    return loadAll().filter(w => w.ownerKey === owner);
  }

  function makeId(countryId, packageType) {
    return 'wish-' + countryId + (packageType ? '-' + packageType : '-general');
  }

  function isSaved(countryId, packageType) {
    const owner = getOwnerKey();
    const id = makeId(countryId, packageType);
    return loadAll().some(w => w.ownerKey === owner && w.id === id);
  }

  function getCountry(countryId) {
    if (!window.STATE || !window.STATE.countries) return null;
    return window.STATE.countries.find(c => c.id === countryId) || null;
  }

  function parsePrice(val) {
    if (val === undefined || val === null) return null;
    const n = parseFloat(String(val).replace(/,/g, ''));
    return isNaN(n) ? null : n;
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str || '';
    return div.innerHTML;
  }

  function heartSVG() {
    return `<svg viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
  }

  /* ── Toggle core (used by both card heart + package heart) ── */
  function toggleWishlist(countryId, packageType) {
    const owner = getOwnerKey();
    const country = getCountry(countryId);
    if (!country) return false;

    const id = makeId(countryId, packageType);
    const all = loadAll();
    const existingIdx = all.findIndex(w => w.ownerKey === owner && w.id === id);

    if (existingIdx > -1) {
      all.splice(existingIdx, 1);
      saveAll(all);
      updateBadge();
      if (typeof showToast === 'function') showToast('💔 Removed from wishlist', 'info');
      return false;
    }

    let price = null;
    if (packageType) {
      const pkg = country[packageType + 'Package'];
      if (pkg) price = parsePrice(pkg.price);
    } else {
      price = parsePrice(country.studentPackage ? country.studentPackage.price : null);
    }

    all.push({
      id,
      ownerKey: owner,
      countryId,
      countryName: country.name,
      flag: country.flag,
      image: country.image,
      packageType: packageType || null,
      price,
      addedAt: Date.now(),
    });
    saveAll(all);
    updateBadge();
    if (typeof showToast === 'function') showToast('❤️ Saved to wishlist!', 'success');
    return true;
  }

  /* ============================================================
     NOTE: Grid-card hearts (on destinations/home country cards)
     were intentionally removed per request — wishlist saving is
     still available from the country detail page's package rows.
  ============================================================ */

  /* ============================================================
     PACKAGE-LEVEL HEART (country detail pricing rows)
  ============================================================ */
  function injectPackageHearts() {
    Object.keys(PKG_META).forEach(pkgType => {
      const pane = document.getElementById('pkg-content-' + pkgType);
      if (!pane) return;
      const pricingEl = pane.querySelector('.pkg-pricing');
      if (!pricingEl || pricingEl.querySelector('.tt-wishlist-pkg-heart')) return;

      const btn = document.createElement('button');
      btn.className = 'tt-wishlist-pkg-heart';
      btn.setAttribute('data-pkg', pkgType);
      btn.innerHTML = `${heartSVG()}<span class="tt-wishlist-pkg-label">Save</span>`;

      btn.addEventListener('click', () => {
        const countryId = window.activeCountryIdForDetail;
        if (!countryId) return;
        const nowSaved = toggleWishlist(countryId, pkgType);
        setPkgHeartState(btn, nowSaved);
      });

      pricingEl.appendChild(btn);
    });
    refreshPackageHeartsState();
  }

  function setPkgHeartState(btn, saved) {
    btn.classList.toggle('tt-wishlist-active', saved);
    const label = btn.querySelector('.tt-wishlist-pkg-label');
    if (label) label.textContent = saved ? 'Saved' : 'Save';
  }

  function refreshPackageHeartsState() {
    const countryId = window.activeCountryIdForDetail;
    if (!countryId) return;
    document.querySelectorAll('.tt-wishlist-pkg-heart').forEach(btn => {
      const pkgType = btn.getAttribute('data-pkg');
      setPkgHeartState(btn, isSaved(countryId, pkgType));
    });
  }

  function watchCountryDetailView() {
    const obs = new MutationObserver(() => {
      const view = document.getElementById('view-country-detail');
      if (view && !view.classList.contains('hidden')) {
        setTimeout(() => {
          injectPackageHearts();
          refreshPackageHeartsState();
        }, 200);
      }
    });
    obs.observe(document.getElementById('view-container') || document.body, {
      attributes: true, subtree: true, attributeFilter: ['class']
    });
  }

  /* ============================================================
     HEADER ICON + BADGE
  ============================================================ */
  function injectHeaderButton() {
    const actionsWrap = document.querySelector('.header-actions');
    if (actionsWrap && !document.getElementById('tt-wishlist-btn')) {
      const btn = document.createElement('button');
      btn.id = 'tt-wishlist-btn';
      btn.title = 'My Wishlist';
      btn.innerHTML = `
        ${heartSVG()}
        <span id="tt-wishlist-badge" class="hidden">0</span>
      `;
      btn.addEventListener('click', openPanel);

      // Sit next to the alert bell if present, else next to theme toggle
      const bellBtn = document.getElementById('tt-alert-bell-btn');
      const themeBtn = document.getElementById('theme-toggle');
      if (bellBtn) bellBtn.insertAdjacentElement('afterend', btn);
      else if (themeBtn) themeBtn.insertAdjacentElement('afterend', btn);
      else actionsWrap.prepend(btn);
    }

    const drawerList = document.querySelector('.drawer-links');
    if (drawerList && !document.getElementById('drawer-wishlist-link')) {
      const li = document.createElement('li');
      li.innerHTML = `<a href="#" id="drawer-wishlist-link" class="drawer-link">❤️ My Wishlist <span id="tt-wishlist-drawer-badge" class="tt-wishlist-drawer-badge hidden">0</span></a>`;
      drawerList.appendChild(li);
      document.getElementById('drawer-wishlist-link').addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('mobile-drawer')?.classList.remove('active');
        openPanel();
      });
    }

    updateBadge();
  }

  function updateBadge() {
    const count = loadMine().length;
    const btn = document.getElementById('tt-wishlist-btn');
    const badge = document.getElementById('tt-wishlist-badge');
    if (btn) btn.classList.toggle('has-items', count > 0);
    if (badge) {
      badge.textContent = count > 9 ? '9+' : String(count);
      badge.classList.toggle('hidden', count === 0);
    }
    const drawerBadge = document.getElementById('tt-wishlist-drawer-badge');
    if (drawerBadge) {
      drawerBadge.textContent = count > 9 ? '9+' : String(count);
      drawerBadge.classList.toggle('hidden', count === 0);
    }
  }

  /* ============================================================
     WISHLIST PANEL
  ============================================================ */
  function buildPanel() {
    if (document.getElementById('tt-wishlist-overlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'tt-wishlist-overlay';
    overlay.className = 'hidden';
    overlay.innerHTML = `
      <div id="tt-wishlist-modal">
        <button class="tt-wishlist-close-btn" id="tt-wishlist-close">&times;</button>
        <div class="tt-wishlist-header">
          <h2>❤️ My Wishlist</h2>
          <p>Destinations and packages you've saved to think over.</p>
        </div>
        <div id="tt-wishlist-body"></div>
      </div>
    `;
    document.body.appendChild(overlay);

    document.getElementById('tt-wishlist-close').addEventListener('click', closePanel);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closePanel(); });
  }

  function openPanel() {
    buildPanel();
    renderPanel();
    document.getElementById('tt-wishlist-overlay').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closePanel() {
    const overlay = document.getElementById('tt-wishlist-overlay');
    if (overlay) overlay.classList.add('hidden');
    document.body.style.overflow = '';
  }

  function renderPanel() {
    const body = document.getElementById('tt-wishlist-body');
    if (!body) return;

    const items = loadMine().sort((a, b) => b.addedAt - a.addedAt);

    if (items.length === 0) {
      body.innerHTML = `
        <div class="tt-wishlist-empty">
          <span>💔</span>
          No saved destinations yet. Tap the heart on any country card, or "Save this package" on a country's page.
        </div>
      `;
      return;
    }

    let html = `<div class="tt-wishlist-grid">`;
    html += items.map(renderWishlistCard).join('');
    html += `</div>`;
    html += `<button class="tt-wishlist-clear-btn" id="tt-wishlist-clear-btn">🗑️ Clear Wishlist</button>`;
    body.innerHTML = html;

    body.querySelectorAll('.tt-wishlist-item-remove').forEach(btn => {
      btn.addEventListener('click', () => {
        removeItem(btn.getAttribute('data-id'));
      });
    });
    body.querySelectorAll('.tt-wishlist-item-view').forEach(btn => {
      btn.addEventListener('click', () => {
        const countryId = btn.getAttribute('data-country-id');
        closePanel();
        if (typeof openCountryDetail === 'function') openCountryDetail(countryId);
      });
    });

    const clearBtn = document.getElementById('tt-wishlist-clear-btn');
    if (clearBtn) clearBtn.addEventListener('click', clearMine);
  }

  function renderWishlistCard(w) {
    // Re-fetch live price if possible, fall back to stored snapshot
    let livePrice = w.price;
    const country = getCountry(w.countryId);
    if (country && w.packageType && country[w.packageType + 'Package']) {
      livePrice = parsePrice(country[w.packageType + 'Package'].price);
    }
    const meta = w.packageType ? PKG_META[w.packageType] : null;

    return `
      <div class="tt-wishlist-item">
        <img class="tt-wishlist-item-img" src="${w.image}" alt="${escapeHtml(w.countryName)}">
        <div class="tt-wishlist-item-body">
          <div class="tt-wishlist-item-title">
            <span>${w.flag} ${escapeHtml(w.countryName)}</span>
            <button class="tt-wishlist-item-remove" data-id="${w.id}" title="Remove">✕</button>
          </div>
          ${meta ? `<span class="tt-wishlist-item-pkg">${meta.icon} ${meta.label}</span>` : ''}
          ${livePrice != null ? `<span class="tt-wishlist-item-price">From $${livePrice.toLocaleString()}</span>` : ''}
          <div class="tt-wishlist-item-actions">
            <button class="tt-wishlist-item-view" data-country-id="${w.countryId}">View →</button>
          </div>
        </div>
      </div>
    `;
  }

  function removeItem(id) {
    const owner = getOwnerKey();
    const all = loadAll();
    const filtered = all.filter(w => !(w.ownerKey === owner && w.id === id));
    saveAll(filtered);
    renderPanel();
    updateBadge();
    refreshAllHeartStates();
  }

  function clearMine() {
    const owner = getOwnerKey();
    const all = loadAll();
    const filtered = all.filter(w => w.ownerKey !== owner);
    saveAll(filtered);
    renderPanel();
    updateBadge();
    refreshAllHeartStates();
    if (typeof showToast === 'function') showToast('🗑️ Wishlist cleared', 'info');
  }

  function refreshAllHeartStates() {
    refreshPackageHeartsState();
  }

  /* ============================================================
     INIT
  ============================================================ */
  function init() {
    injectHeaderButton();
    watchCountryDetailView();

    // Re-inject header button if header re-renders (login/logout toggles
    // style.display rather than adding/removing children, so watch style
    // attribute changes too, not just childList)
    const actionsWrap = document.querySelector('.header-actions');
    if (actionsWrap) {
      const headerObs = new MutationObserver(() => {
        if (!document.getElementById('tt-wishlist-btn')) injectHeaderButton();
      });
      headerObs.observe(actionsWrap, { childList: true, attributes: true, attributeFilter: ['style'], subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();