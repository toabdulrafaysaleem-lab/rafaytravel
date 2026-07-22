/* ============================================================
   Travel Trip — Price Drop & Deadline Alerts v1.0
   User kisi country ke package (Student/Family/Friends) par
   alert laga sakta hai:
     1) Price Drop Alert — jab package price current price se
        girta hai (ya user ke set kiye hue target price tak
        pahunchta hai), notification milta hai.
     2) Deadline Alert — koi bhi apni application/travel
        deadline set kar sakta hai, aur X din pehle reminder
        milta hai.

   Bell icon header mein add hota hai (badge ke saath), jahan
   se saare active/triggered alerts dekhe ja sakte hain.

   Koi core file touch nahi hoti — bas price ko live STATE se
   periodically re-check karta hai. Agar site ka data.js/prices
   future mein update hon, returning users ko turant pata chal
   jayega.

   Koi backend/email nahi hai (pure front-end project) — isliye
   notifications in-app hote hain (toast + bell panel), localStorage
   mein persist hote hain, tab band/dobara khulne par bhi yaad
   rehte hain.

   INDEX.HTML mein </body> se pehle, app.js ke BAAD add karo:
   <script src="price-deadline-alerts.js"></script>
   Aur </head> se pehle style.css ke BAAD:
   <link rel="stylesheet" href="price-deadline-alerts.css">
   ============================================================ */

(function () {
  'use strict';

  const STORAGE_KEY = 'tt-price-deadline-alerts';
  const CHECK_INTERVAL_MS = 60 * 1000; // demo-friendly; real backend would push updates instead
  const DEFAULT_REMINDER_DAYS = 7;

  const PKG_META = {
    student: { label: 'Student Package', icon: '🎓' },
    family:  { label: 'Family Package',  icon: '👨‍👩‍👧‍👦' },
    friends: { label: 'Friends Package', icon: '👥' },
  };

  /* ── Owner scoping (per logged-in user, else device-local guest) ── */
  function getOwnerKey() {
    if (window.STATE && window.STATE.currentUser && window.STATE.currentUser.email) {
      return window.STATE.currentUser.email;
    }
    return 'guest-device';
  }

  /* ── Storage helpers ── */
  function loadAllAlerts() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch (e) { return []; }
  }
  function saveAllAlerts(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }
  function loadMyAlerts() {
    const owner = getOwnerKey();
    return loadAllAlerts().filter(a => a.ownerKey === owner);
  }

  /* ── Helpers ── */
  function parsePrice(val) {
    if (val === undefined || val === null) return null;
    const n = parseFloat(String(val).replace(/,/g, ''));
    return isNaN(n) ? null : n;
  }

  function getCountry(countryId) {
    if (!window.STATE || !window.STATE.countries) return null;
    return window.STATE.countries.find(c => c.id === countryId) || null;
  }

  function getPackagePrice(country, pkgType) {
    if (!country) return null;
    const pkg = country[pkgType + 'Package'];
    if (!pkg) return null;
    return parsePrice(pkg.price);
  }

  function todayISO() {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d.toISOString().split('T')[0];
  }

  function daysBetween(fromDateObj, toDateObj) {
    return Math.round((toDateObj - fromDateObj) / 86400000);
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str || '';
    return div.innerHTML;
  }

  /* ============================================================
     CHECK ENGINE — price drops + deadline reminders
  ============================================================ */
  function checkAllAlerts() {
    const all = loadAllAlerts();
    let changed = false;
    const newlyTriggered = [];

    all.forEach(a => {
      if (!a.active) return;

      const country = getCountry(a.countryId);
      if (!country) return;
      const currentPrice = getPackagePrice(country, a.packageType);

      /* ── Price watch ── */
      if (a.watchPrice && currentPrice != null) {
        a.lastSeenPrice = currentPrice;
        if (!a.priceTriggered) {
          const droppedBelowBaseline = currentPrice < a.baselinePrice;
          const hitTarget = a.targetPrice != null && currentPrice <= a.targetPrice;
          if (droppedBelowBaseline || hitTarget) {
            a.priceTriggered = true;
            a.priceTriggeredPrice = currentPrice;
            a.unread = true;
            changed = true;
            newlyTriggered.push({ type: 'price', alert: a });
          }
        }
      }

      /* ── Deadline watch ── */
      if (a.deadlineDate) {
        const today = new Date(); today.setHours(0, 0, 0, 0);
        const deadline = new Date(a.deadlineDate + 'T00:00:00');
        const daysLeft = daysBetween(today, deadline);
        a.daysLeft = daysLeft;

        if (daysLeft < 0) {
          if (a.deadlineStatus !== 'expired') {
            a.deadlineStatus = 'expired';
            a.unread = true;
            changed = true;
            newlyTriggered.push({ type: 'expired', alert: a });
          }
        } else if (daysLeft <= (a.reminderDays || DEFAULT_REMINDER_DAYS)) {
          const tISO = todayISO();
          if (a.deadlineNotifiedDate !== tISO) {
            a.deadlineNotifiedDate = tISO;
            a.deadlineStatus = 'reminder';
            a.unread = true;
            changed = true;
            newlyTriggered.push({ type: 'deadline', alert: a });
          }
        } else {
          a.deadlineStatus = 'watching';
        }
      }
    });

    if (changed) saveAllAlerts(all);
    if (newlyTriggered.length) {
      newlyTriggered.forEach(showTriggerToast);
      updateBadge();
      if (isPanelOpen()) renderPanel();
      ringBell();
    }
    return all;
  }

  function showTriggerToast({ type, alert }) {
    if (typeof showToast !== 'function') return;
    const meta = PKG_META[alert.packageType] || { label: alert.packageType, icon: '📦' };
    if (type === 'price') {
      showToast(`🎉 Price drop! ${alert.flag} ${alert.countryName} ${meta.label} is now $${alert.priceTriggeredPrice.toLocaleString()}`, 'success');
    } else if (type === 'deadline') {
      const d = alert.daysLeft;
      showToast(`⏰ Reminder: ${alert.flag} ${alert.countryName} deadline in ${d} day${d === 1 ? '' : 's'}`, 'info');
    } else if (type === 'expired') {
      showToast(`⌛ Deadline passed for your ${alert.flag} ${alert.countryName} alert`, 'info');
    }
  }

  /* ============================================================
     BELL ICON + BADGE
  ============================================================ */
  function injectBell() {
    const actionsWrap = document.querySelector('.header-actions');
    if (actionsWrap && !document.getElementById('tt-alert-bell-btn')) {
      const btn = document.createElement('button');
      btn.id = 'tt-alert-bell-btn';
      btn.title = 'Price & Deadline Alerts';
      btn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
        </svg>
        <span id="tt-alert-badge" class="hidden">0</span>
      `;
      btn.addEventListener('click', openPanel);
      const themeBtn = document.getElementById('theme-toggle');
      if (themeBtn) themeBtn.insertAdjacentElement('afterend', btn);
      else actionsWrap.prepend(btn);
    }

    const drawerList = document.querySelector('.drawer-links');
    if (drawerList && !document.getElementById('drawer-alert-link')) {
      const li = document.createElement('li');
      li.innerHTML = `<a href="#" id="drawer-alert-link" class="drawer-link">🔔 My Alerts <span id="tt-alert-drawer-badge" class="tt-alert-drawer-badge hidden">0</span></a>`;
      drawerList.appendChild(li);
      document.getElementById('drawer-alert-link').addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('mobile-drawer')?.classList.remove('active');
        openPanel();
      });
    }

    updateBadge();
  }

  function updateBadge() {
    const count = loadMyAlerts().filter(a => a.unread).length;
    const badge = document.getElementById('tt-alert-badge');
    if (badge) {
      badge.textContent = count > 9 ? '9+' : String(count);
      badge.classList.toggle('hidden', count === 0);
    }
    const drawerBadge = document.getElementById('tt-alert-drawer-badge');
    if (drawerBadge) {
      drawerBadge.textContent = count > 9 ? '9+' : String(count);
      drawerBadge.classList.toggle('hidden', count === 0);
    }
  }

  function ringBell() {
    const btn = document.getElementById('tt-alert-bell-btn');
    if (!btn) return;
    btn.classList.remove('ringing');
    void btn.offsetWidth; // restart animation
    btn.classList.add('ringing');
  }

  /* ============================================================
     TRIGGER CARD on Country Detail page
  ============================================================ */
  function injectTriggerCard() {
    if (document.getElementById('tt-alert-trigger-card')) {
      refreshTriggerCardState();
      return;
    }
    const anchor = document.querySelector('.packages-container');
    if (!anchor) return;

    const card = document.createElement('div');
    card.id = 'tt-alert-trigger-card';
    card.className = 'tt-alert-trigger-card';
    card.innerHTML = `
      <div class="tt-alert-trigger-text">
        <h4>🔔 Never miss a deal</h4>
        <p>Get notified if this package's price drops, or set a reminder for your application/travel deadline.</p>
      </div>
      <button id="tt-alert-trigger-btn" class="tt-alert-trigger-btn">🔔 Set Alert</button>
    `;
    anchor.insertAdjacentElement('afterend', card);

    document.getElementById('tt-alert-trigger-btn').addEventListener('click', () => {
      const countryId = window.activeCountryIdForDetail;
      if (!countryId) return;
      const activeTab = document.querySelector('.pkg-tab.active');
      const pkgType = activeTab ? activeTab.getAttribute('data-tab') : 'student';
      openCreateModal(countryId, PKG_META[pkgType] ? pkgType : 'student');
    });

    refreshTriggerCardState();
  }

  function refreshTriggerCardState() {
    const btn = document.getElementById('tt-alert-trigger-btn');
    if (!btn) return;
    const countryId = window.activeCountryIdForDetail;
    const activeTab = document.querySelector('.pkg-tab.active');
    const pkgType = activeTab ? activeTab.getAttribute('data-tab') : 'student';
    const hasAlert = loadMyAlerts().some(a => a.countryId === countryId && a.packageType === pkgType && a.active);
    btn.classList.toggle('tt-alert-active', hasAlert);
    btn.textContent = hasAlert ? '🔔 Alert Active — Manage' : '🔔 Set Alert';
  }

  /* ============================================================
     CREATE ALERT MODAL
  ============================================================ */
  let formCountryId = null;

  function buildCreateModal() {
    if (document.getElementById('tt-alert-form-overlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'tt-alert-form-overlay';
    overlay.className = 'hidden';
    overlay.innerHTML = `
      <div id="tt-alert-form-modal">
        <button class="tt-alert-close-btn" id="tt-alert-form-close">&times;</button>
        <div class="tt-alert-header">
          <h2>🔔 Set Price & Deadline Alert</h2>
          <p>We'll watch this for you — you'll see a notification here and in the bell menu.</p>
        </div>

        <div class="tt-alert-pkg-select" id="tt-alert-pkg-select"></div>

        <div class="tt-alert-current-price">
          <span>Current price for this package</span>
          <strong id="tt-alert-current-price-val">$0</strong>
        </div>

        <div class="tt-alert-section">
          <label class="tt-alert-toggle-row">
            <input type="checkbox" id="tt-alert-watch-price" checked>
            <span>📉 Notify me if the price drops</span>
          </label>
          <div class="tt-alert-subfields" id="tt-alert-price-subfields">
            <label>Or only notify at/below a target price (optional)
              <input type="number" id="tt-alert-target-price" placeholder="e.g. 1000" min="0">
            </label>
          </div>
        </div>

        <div class="tt-alert-section">
          <label class="tt-alert-toggle-row">
            <input type="checkbox" id="tt-alert-watch-deadline">
            <span>📅 Remind me about a deadline</span>
          </label>
          <div class="tt-alert-subfields hidden" id="tt-alert-deadline-subfields">
            <div class="tt-alert-date-row">
              <label>Deadline date
                <input type="date" id="tt-alert-deadline-date">
              </label>
              <label>Remind me (days before)
                <input type="number" id="tt-alert-reminder-days" value="7" min="0" max="90">
              </label>
            </div>
          </div>
        </div>

        <button id="tt-alert-save-btn" class="tt-alert-save-btn">Save Alert</button>
      </div>
    `;
    document.body.appendChild(overlay);

    document.getElementById('tt-alert-form-close').addEventListener('click', closeCreateModal);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeCreateModal(); });

    document.getElementById('tt-alert-watch-price').addEventListener('change', (e) => {
      document.getElementById('tt-alert-price-subfields').classList.toggle('hidden', !e.target.checked);
    });
    document.getElementById('tt-alert-watch-deadline').addEventListener('change', (e) => {
      document.getElementById('tt-alert-deadline-subfields').classList.toggle('hidden', !e.target.checked);
    });

    document.getElementById('tt-alert-save-btn').addEventListener('click', handleSaveAlert);
  }

  let formSelectedPkg = 'student';

  function openCreateModal(countryId, pkgType) {
    buildCreateModal();
    formCountryId = countryId;
    formSelectedPkg = pkgType || 'student';

    const country = getCountry(countryId);
    if (!country) return;

    // Package chips
    const chipsWrap = document.getElementById('tt-alert-pkg-select');
    chipsWrap.innerHTML = Object.keys(PKG_META).map(key => `
      <button type="button" class="tt-alert-pkg-chip ${key === formSelectedPkg ? 'selected' : ''}" data-pkg="${key}">
        ${PKG_META[key].icon} ${PKG_META[key].label.replace(' Package', '')}
      </button>
    `).join('');
    chipsWrap.querySelectorAll('.tt-alert-pkg-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        formSelectedPkg = chip.getAttribute('data-pkg');
        chipsWrap.querySelectorAll('.tt-alert-pkg-chip').forEach(c => c.classList.remove('selected'));
        chip.classList.add('selected');
        updateFormPriceDisplay();
      });
    });

    // Reset fields
    document.getElementById('tt-alert-watch-price').checked = true;
    document.getElementById('tt-alert-price-subfields').classList.remove('hidden');
    document.getElementById('tt-alert-target-price').value = '';
    document.getElementById('tt-alert-watch-deadline').checked = false;
    document.getElementById('tt-alert-deadline-subfields').classList.add('hidden');
    document.getElementById('tt-alert-deadline-date').value = '';
    document.getElementById('tt-alert-deadline-date').min = todayISO();
    document.getElementById('tt-alert-reminder-days').value = 7;

    updateFormPriceDisplay();

    document.getElementById('tt-alert-form-overlay').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function updateFormPriceDisplay() {
    const country = getCountry(formCountryId);
    const price = getPackagePrice(country, formSelectedPkg);
    const el = document.getElementById('tt-alert-current-price-val');
    if (el) el.textContent = price != null ? `$${price.toLocaleString()}` : '—';
  }

  function closeCreateModal() {
    const overlay = document.getElementById('tt-alert-form-overlay');
    if (overlay) overlay.classList.add('hidden');
    document.body.style.overflow = '';
  }

  function handleSaveAlert() {
    const country = getCountry(formCountryId);
    if (!country) return;

    const watchPrice = document.getElementById('tt-alert-watch-price').checked;
    const targetPriceRaw = document.getElementById('tt-alert-target-price').value;
    const watchDeadline = document.getElementById('tt-alert-watch-deadline').checked;
    const deadlineDate = document.getElementById('tt-alert-deadline-date').value;
    const reminderDays = parseInt(document.getElementById('tt-alert-reminder-days').value, 10) || DEFAULT_REMINDER_DAYS;

    if (!watchPrice && !watchDeadline) {
      if (typeof showToast === 'function') showToast('⚠️ Turn on at least one alert type.', 'error');
      return;
    }
    if (watchDeadline && !deadlineDate) {
      if (typeof showToast === 'function') showToast('⚠️ Please pick a deadline date.', 'error');
      return;
    }

    const baselinePrice = getPackagePrice(country, formSelectedPkg);
    const all = loadAllAlerts();
    const owner = getOwnerKey();

    // Replace any existing alert for the same owner+country+package (avoid duplicates)
    const filtered = all.filter(a => !(a.ownerKey === owner && a.countryId === formCountryId && a.packageType === formSelectedPkg));

    const newAlert = {
      id: 'alert-' + Date.now(),
      ownerKey: owner,
      countryId: formCountryId,
      countryName: country.name,
      flag: country.flag,
      packageType: formSelectedPkg,
      active: true,
      watchPrice,
      baselinePrice,
      targetPrice: targetPriceRaw ? parseFloat(targetPriceRaw) : null,
      priceTriggered: false,
      priceTriggeredPrice: null,
      lastSeenPrice: baselinePrice,
      deadlineDate: watchDeadline ? deadlineDate : null,
      reminderDays: watchDeadline ? reminderDays : null,
      deadlineStatus: null,
      deadlineNotifiedDate: null,
      unread: false,
      createdAt: Date.now(),
    };

    filtered.push(newAlert);
    saveAllAlerts(filtered);

    closeCreateModal();
    refreshTriggerCardState();
    updateBadge();

    if (typeof showToast === 'function') showToast('✅ Alert saved — we\'ll let you know!', 'success');
  }

  /* ============================================================
     ALERTS PANEL (bell dropdown/modal)
  ============================================================ */
  function buildPanel() {
    if (document.getElementById('tt-alerts-panel-overlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'tt-alerts-panel-overlay';
    overlay.className = 'hidden';
    overlay.innerHTML = `
      <div id="tt-alerts-panel-modal">
        <button class="tt-alert-close-btn" id="tt-alerts-panel-close">&times;</button>
        <div class="tt-alert-header">
          <h2>🔔 My Alerts</h2>
          <p>Price drops and deadline reminders you're tracking.</p>
        </div>
        <div id="tt-alerts-panel-body"></div>
      </div>
    `;
    document.body.appendChild(overlay);

    document.getElementById('tt-alerts-panel-close').addEventListener('click', closePanel);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closePanel(); });
  }

  function isPanelOpen() {
    const overlay = document.getElementById('tt-alerts-panel-overlay');
    return overlay && !overlay.classList.contains('hidden');
  }

  function openPanel() {
    buildPanel();
    checkAllAlerts();
    renderPanel();
    document.getElementById('tt-alerts-panel-overlay').classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    // Mark everything read once opened, badge clears (items still show their triggered state)
    const all = loadAllAlerts();
    const owner = getOwnerKey();
    let changed = false;
    all.forEach(a => { if (a.ownerKey === owner && a.unread) { a.unread = false; changed = true; } });
    if (changed) saveAllAlerts(all);
    updateBadge();
  }

  function closePanel() {
    const overlay = document.getElementById('tt-alerts-panel-overlay');
    if (overlay) overlay.classList.add('hidden');
    document.body.style.overflow = '';
  }

  function alertStatusMeta(a) {
    // Returns { rowClass, priceChip, deadlineChip }
    let rowClass = '';
    let priceChip = '';
    let deadlineChip = '';

    if (a.watchPrice) {
      if (a.priceTriggered) {
        priceChip = `<span class="tt-alert-chip dropped">📉 Dropped to $${a.priceTriggeredPrice.toLocaleString()}</span>`;
        rowClass = 'tt-alert-hot';
      } else {
        priceChip = `<span class="tt-alert-chip watching">👀 Watching from $${a.baselinePrice != null ? a.baselinePrice.toLocaleString() : '—'}</span>`;
      }
    }

    if (a.deadlineDate) {
      if (a.deadlineStatus === 'expired') {
        deadlineChip = `<span class="tt-alert-chip expired">⌛ Deadline passed</span>`;
      } else if (a.daysLeft != null && a.daysLeft <= (a.reminderDays || DEFAULT_REMINDER_DAYS)) {
        deadlineChip = `<span class="tt-alert-chip due-soon">⏰ ${a.daysLeft} day${a.daysLeft === 1 ? '' : 's'} left</span>`;
        rowClass = 'tt-alert-urgent';
      } else {
        deadlineChip = `<span class="tt-alert-chip due-later">📅 ${a.daysLeft != null ? a.daysLeft + ' days left' : a.deadlineDate}</span>`;
      }
    }

    return { rowClass, priceChip, deadlineChip };
  }

  function renderPanel() {
    const body = document.getElementById('tt-alerts-panel-body');
    if (!body) return;

    const alerts = loadMyAlerts().sort((a, b) => b.createdAt - a.createdAt);

    if (alerts.length === 0) {
      body.innerHTML = `
        <div class="tt-alerts-empty">
          <span>🔕</span>
          No alerts yet. Open any country's page and tap <strong>"Set Alert"</strong> to start tracking a price or deadline.
        </div>
      `;
      return;
    }

    const needsAttention = alerts.filter(a => a.priceTriggered || a.deadlineStatus === 'reminder' || a.deadlineStatus === 'expired');
    const stillWatching = alerts.filter(a => !needsAttention.includes(a));

    let html = '';
    if (needsAttention.length) {
      html += `<div class="tt-alerts-group-title">🔴 Needs Attention</div><div class="tt-alerts-list">`;
      html += needsAttention.map(renderAlertItem).join('');
      html += `</div>`;
    }
    if (stillWatching.length) {
      html += `<div class="tt-alerts-group-title">🟢 Still Watching</div><div class="tt-alerts-list">`;
      html += stillWatching.map(renderAlertItem).join('');
      html += `</div>`;
    }
    html += `<button class="tt-alerts-clear-btn" id="tt-alerts-clear-btn">🗑️ Clear All Alerts</button>`;

    body.innerHTML = html;

    body.querySelectorAll('.tt-alert-remove-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        removeAlert(btn.getAttribute('data-id'));
      });
    });
    body.querySelectorAll('.tt-alert-view-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const countryId = btn.getAttribute('data-country-id');
        closePanel();
        if (typeof openCountryDetail === 'function') openCountryDetail(countryId);
      });
    });

    const clearBtn = document.getElementById('tt-alerts-clear-btn');
    if (clearBtn) clearBtn.addEventListener('click', clearAllMyAlerts);
  }

  function renderAlertItem(a) {
    const meta = PKG_META[a.packageType] || { label: a.packageType, icon: '📦' };
    const { rowClass, priceChip, deadlineChip } = alertStatusMeta(a);

    return `
      <div class="tt-alert-item ${rowClass}">
        <div class="tt-alert-item-head">
          <div>
            <div class="tt-alert-item-title">${a.flag} ${escapeHtml(a.countryName)}</div>
            <div class="tt-alert-item-pkg">${meta.icon} ${meta.label}</div>
          </div>
          <button class="tt-alert-remove-btn" data-id="${a.id}" title="Remove alert">✕</button>
        </div>
        ${priceChip ? `<div class="tt-alert-row">${priceChip}</div>` : ''}
        ${deadlineChip ? `<div class="tt-alert-row">${deadlineChip}</div>` : ''}
        <div class="tt-alert-item-actions">
          <button class="tt-alert-view-btn" data-country-id="${a.countryId}">View Country →</button>
        </div>
      </div>
    `;
  }

  function removeAlert(id) {
    const all = loadAllAlerts();
    const filtered = all.filter(a => a.id !== id);
    saveAllAlerts(filtered);
    renderPanel();
    updateBadge();
    refreshTriggerCardState();
  }

  function clearAllMyAlerts() {
    const owner = getOwnerKey();
    const all = loadAllAlerts();
    const filtered = all.filter(a => a.ownerKey !== owner);
    saveAllAlerts(filtered);
    renderPanel();
    updateBadge();
    refreshTriggerCardState();
    if (typeof showToast === 'function') showToast('🗑️ All alerts cleared', 'info');
  }

  /* ============================================================
     WATCHERS — inject when relevant views become visible
  ============================================================ */
  function watchCountryDetailView() {
    const obs = new MutationObserver(() => {
      const view = document.getElementById('view-country-detail');
      if (view && !view.classList.contains('hidden')) {
        setTimeout(injectTriggerCard, 200);
      }
    });
    obs.observe(document.getElementById('view-container') || document.body, {
      attributes: true, subtree: true, attributeFilter: ['class']
    });

    // Also refresh trigger-card label when switching between package tabs
    document.addEventListener('click', (e) => {
      if (e.target.closest('.pkg-tab')) {
        setTimeout(refreshTriggerCardState, 50);
      }
    });
  }

  function init() {
    injectBell();
    checkAllAlerts();
    watchCountryDetailView();

    setInterval(checkAllAlerts, CHECK_INTERVAL_MS);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) checkAllAlerts();
    });

    // Re-inject bell if header re-renders after login/logout (login toggles
    // style.display rather than adding/removing children — watch that too)
    const headerObs = new MutationObserver(() => {
      if (!document.getElementById('tt-alert-bell-btn')) injectBell();
    });
    const actionsWrap = document.querySelector('.header-actions');
    if (actionsWrap) headerObs.observe(actionsWrap, { childList: true, attributes: true, attributeFilter: ['style'], subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();