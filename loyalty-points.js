/* ============================================================
   Travel Trip — Loyalty Points System v1.0
   Har confirmed booking par points milte hain (price ke hisab
   se), jo tier unlock karte hain (Bronze -> Silver -> Gold ->
   Platinum), aur points ko discount coupons mein redeem kiya
   ja sakta hai jo agli booking par apply hote hain.

   Points earn hote hain jab koi booking "confirmed" ho jati hai
   (booking flow already app.js mein hai — hum sirf naye
   bookings ko detect karte hain aur points award karte hain,
   koi core file touch nahi hoti).

   INDEX.HTML mein </body> se pehle, app.js ke BAAD add karo:
   <script src="loyalty-points.js"></script>
   Aur </head> se pehle style.css ke BAAD:
   <link rel="stylesheet" href="loyalty-points.css">
   ============================================================ */

(function () {
  'use strict';

  const STORAGE_KEY = 'tt-loyalty-accounts'; // { email: { points, history: [], redeemedCodes: [] } }
  const POINTS_PER_DOLLAR = 1; // 1 point per $1 spent
  const CHECK_INTERVAL_MS = 15 * 1000;

  const TIERS = [
    { key: 'bronze',   label: 'Bronze',   min: 0,    icon: '🥉' },
    { key: 'silver',   label: 'Silver',   min: 500,  icon: '🥈' },
    { key: 'gold',     label: 'Gold',     min: 1500, icon: '🥇' },
    { key: 'platinum', label: 'Platinum', min: 3500, icon: '💎' },
  ];

  const REDEMPTIONS = [
    { cost: 300, percent: 5 },
    { cost: 600, percent: 10 },
    { cost: 1200, percent: 20 },
  ];

  /* ── Storage helpers ── */
  function loadAll() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; }
    catch (e) { return {}; }
  }
  function saveAll(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }
  function getOwnerKey() {
    if (window.STATE && window.STATE.currentUser && window.STATE.currentUser.email) {
      return window.STATE.currentUser.email;
    }
    return null;
  }
  function getAccount(email) {
    const all = loadAll();
    if (!all[email]) {
      all[email] = { points: 0, lifetimePoints: 0, history: [], processedBookingIds: [] };
      saveAll(all);
    }
    return all[email];
  }
  function saveAccount(email, account) {
    const all = loadAll();
    all[email] = account;
    saveAll(all);
  }

  function getTier(lifetimePoints) {
    let tier = TIERS[0];
    for (const t of TIERS) { if (lifetimePoints >= t.min) tier = t; }
    return tier;
  }
  function getNextTier(lifetimePoints) {
    return TIERS.find(t => t.min > lifetimePoints) || null;
  }

  function addPoints(email, amount, reason) {
    const account = getAccount(email);
    account.points += amount;
    if (amount > 0) account.lifetimePoints += amount;
    account.history.unshift({ amount, reason, date: new Date().toISOString() });
    account.history = account.history.slice(0, 30);
    saveAccount(email, account);
    return account;
  }

  /* ============================================================
     AWARD POINTS ON NEW CONFIRMED BOOKINGS
     Watches window.STATE.bookings for bookings belonging to the
     current user that haven't been credited yet.
  ============================================================ */
  function checkForNewBookings() {
    const email = getOwnerKey();
    if (!email || !window.STATE || !Array.isArray(window.STATE.bookings)) return;

    const account = getAccount(email);
    const myBookings = window.STATE.bookings.filter(b => b.userEmail === email);
    let changed = false;

    myBookings.forEach(b => {
      if (account.processedBookingIds.includes(b.id)) return;
      // Only award once a booking has a usable total price
      const price = parseFloat(String(b.totalPrice || 0).replace(/,/g, ''));
      if (!price || price <= 0) return;

      const earned = Math.round(price * POINTS_PER_DOLLAR);
      account.points += earned;
      account.lifetimePoints += earned;
      account.processedBookingIds.push(b.id);
      account.history.unshift({ amount: earned, reason: `Booking ${b.id} (${b.countryName || ''})`, date: new Date().toISOString() });
      account.history = account.history.slice(0, 30);
      changed = true;

      if (typeof showToast === 'function') {
        showToast(`🎉 +${earned} loyalty points earned!`, 'success');
      }
    });

    if (changed) {
      saveAccount(email, account);
      updateHeaderChip();
      if (isPanelOpen()) renderPanel();
    }
  }

  /* ============================================================
     HEADER CHIP
  ============================================================ */
  function injectHeaderChip() {
    const actionsWrap = document.querySelector('.header-actions');
    const email = getOwnerKey();
    if (!email) {
      document.getElementById('tt-loyalty-btn')?.remove();
      return;
    }
    if (actionsWrap && !document.getElementById('tt-loyalty-btn')) {
      const btn = document.createElement('button');
      btn.id = 'tt-loyalty-btn';
      btn.innerHTML = `<span class="tt-loyalty-icon">🏆</span><span id="tt-loyalty-btn-count">0</span>`;
      btn.addEventListener('click', openPanel);
      actionsWrap.prepend(btn);
    }

    const drawerList = document.querySelector('.drawer-links');
    if (drawerList && !document.getElementById('drawer-loyalty-link')) {
      const li = document.createElement('li');
      li.innerHTML = `<a href="#" id="drawer-loyalty-link" class="drawer-link">🏆 Loyalty Points <span id="tt-loyalty-drawer-count" class="tt-loyalty-drawer-badge">0</span></a>`;
      drawerList.appendChild(li);
      document.getElementById('drawer-loyalty-link').addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('mobile-drawer')?.classList.remove('active');
        openPanel();
      });
    }

    updateHeaderChip();
  }

  function updateHeaderChip() {
    const email = getOwnerKey();
    const points = email ? getAccount(email).points : 0;
    const countEl = document.getElementById('tt-loyalty-btn-count');
    if (countEl) countEl.textContent = points.toLocaleString();
    const drawerCountEl = document.getElementById('tt-loyalty-drawer-count');
    if (drawerCountEl) drawerCountEl.textContent = points.toLocaleString();
  }

  /* ============================================================
     PANEL
  ============================================================ */
  function buildPanel() {
    if (document.getElementById('tt-loyalty-overlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'tt-loyalty-overlay';
    overlay.className = 'hidden';
    overlay.innerHTML = `
      <div id="tt-loyalty-modal">
        <button class="tt-loyalty-close-btn" id="tt-loyalty-close">&times;</button>
        <div id="tt-loyalty-body"></div>
      </div>
    `;
    document.body.appendChild(overlay);

    document.getElementById('tt-loyalty-close').addEventListener('click', closePanel);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closePanel(); });
  }

  function isPanelOpen() {
    const overlay = document.getElementById('tt-loyalty-overlay');
    return overlay && !overlay.classList.contains('hidden');
  }

  function openPanel() {
    const email = getOwnerKey();
    if (!email) {
      if (typeof showToast === 'function') showToast('⚠️ Please login to view your loyalty points.', 'error');
      if (typeof openAuthModal === 'function') openAuthModal();
      return;
    }
    buildPanel();
    renderPanel();
    document.getElementById('tt-loyalty-overlay').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }
  function closePanel() {
    const overlay = document.getElementById('tt-loyalty-overlay');
    if (overlay) overlay.classList.add('hidden');
    document.body.style.overflow = '';
  }

  function renderPanel() {
    const email = getOwnerKey();
    if (!email) return;
    const account = getAccount(email);
    const tier = getTier(account.lifetimePoints);
    const nextTier = getNextTier(account.lifetimePoints);

    let progressPct = 100;
    let progressText = `Top tier reached — you're Platinum! 💎`;
    if (nextTier) {
      const prevMin = tier.min;
      progressPct = Math.round(((account.lifetimePoints - prevMin) / (nextTier.min - prevMin)) * 100);
      progressText = `${nextTier.min - account.lifetimePoints} points to ${nextTier.label} ${nextTier.icon}`;
    }

    const body = document.getElementById('tt-loyalty-body');
    body.innerHTML = `
      <div class="tt-loyalty-hero">
        <div class="tt-loyalty-hero-label">Your Balance</div>
        <div class="tt-loyalty-hero-points">${account.points.toLocaleString()} pts</div>
        <div class="tt-loyalty-hero-sub">Earn 1 point for every $1 you spend</div>
        <div class="tt-loyalty-tier-row">
          <span class="tt-loyalty-tier-badge ${tier.key}">${tier.icon} ${tier.label} Member</span>
        </div>
      </div>

      <div class="tt-loyalty-progress-wrap">
        <div class="tt-loyalty-progress-track">
          <div class="tt-loyalty-progress-fill" style="width:${progressPct}%"></div>
        </div>
        <div class="tt-loyalty-progress-text">${progressText}</div>
      </div>

      <div class="tt-loyalty-section-title">🎁 Redeem for a Discount Coupon</div>
      <div class="tt-loyalty-redeem-grid" id="tt-loyalty-redeem-grid"></div>
      <div id="tt-loyalty-code-result"></div>

      <div class="tt-loyalty-section-title" style="margin-top:1.2rem;">📜 Recent Activity</div>
      <div class="tt-loyalty-history" id="tt-loyalty-history"></div>
    `;

    const redeemGrid = document.getElementById('tt-loyalty-redeem-grid');
    REDEMPTIONS.forEach(r => {
      const card = document.createElement('div');
      card.className = 'tt-loyalty-redeem-card';
      const canAfford = account.points >= r.cost;
      card.innerHTML = `
        <div class="tt-loyalty-redeem-discount">${r.percent}% OFF</div>
        <div class="tt-loyalty-redeem-cost">${r.cost.toLocaleString()} points</div>
        <button class="tt-loyalty-redeem-btn" ${canAfford ? '' : 'disabled'} data-cost="${r.cost}" data-percent="${r.percent}">
          ${canAfford ? 'Redeem' : 'Not enough'}
        </button>
      `;
      redeemGrid.appendChild(card);
    });

    redeemGrid.querySelectorAll('.tt-loyalty-redeem-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const cost = parseInt(btn.getAttribute('data-cost'), 10);
        const percent = parseInt(btn.getAttribute('data-percent'), 10);
        redeemPoints(cost, percent);
      });
    });

    const historyWrap = document.getElementById('tt-loyalty-history');
    if (account.history.length === 0) {
      historyWrap.innerHTML = `<div class="tt-loyalty-empty">No activity yet — book a trip to start earning points!</div>`;
    } else {
      historyWrap.innerHTML = account.history.map(h => `
        <div class="tt-loyalty-history-item">
          <span>${escapeHtml(h.reason)}</span>
          <span class="amt ${h.amount >= 0 ? 'positive' : 'negative'}">${h.amount >= 0 ? '+' : ''}${h.amount}</span>
        </div>
      `).join('');
    }
  }

  function redeemPoints(cost, percent) {
    const email = getOwnerKey();
    if (!email) return;
    const account = getAccount(email);
    if (account.points < cost) return;

    account.points -= cost;
    account.history.unshift({ amount: -cost, reason: `Redeemed for ${percent}% off coupon`, date: new Date().toISOString() });
    account.history = account.history.slice(0, 30);
    saveAccount(email, account);

    const code = `LOYAL${percent}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

    // Register this as a real usable coupon if the site's coupon system exists
    if (window.STATE && Array.isArray(window.STATE.coupons)) {
      window.STATE.coupons.push({ code, discountPercent: percent, active: true, oneTime: true });
      try { localStorage.setItem('travel-trip-coupons', JSON.stringify(window.STATE.coupons)); } catch (e) {}
    }

    document.getElementById('tt-loyalty-code-result').innerHTML = `
      <div class="tt-loyalty-code-box">
        <code>${code}</code>
        <p>Apply this code at checkout for ${percent}% off your next booking!</p>
      </div>
    `;

    updateHeaderChip();
    renderPanel();
    // Re-inject the code box after re-render clears it
    setTimeout(() => {
      document.getElementById('tt-loyalty-code-result').innerHTML = `
        <div class="tt-loyalty-code-box">
          <code>${code}</code>
          <p>Apply this code at checkout for ${percent}% off your next booking!</p>
        </div>
      `;
    }, 0);

    if (typeof showToast === 'function') showToast(`🎟️ Coupon ${code} created!`, 'success');
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str || '';
    return div.innerHTML;
  }

  /* ============================================================
     INIT
  ============================================================ */
  function init() {
    injectHeaderChip();
    checkForNewBookings();
    setInterval(checkForNewBookings, CHECK_INTERVAL_MS);

    // Instant trigger right after a booking is placed (no need to wait for the poll)
    document.addEventListener('click', (e) => {
      if (e.target.closest('#btn-pay-now')) {
        setTimeout(checkForNewBookings, 1200);
        setTimeout(checkForNewBookings, 2500); // second pass in case state saves slightly later
      }
    });

    // Re-inject/refresh chip on login/logout — app.js's updateAuthUI() toggles
    // style.display on #auth-buttons / #user-profile-menu rather than adding
    // or removing child nodes, so we must watch style attribute changes
    // (subtree) instead of childList, or the chip would only ever appear
    // after a full page reload post-login.
    const actionsWrap = document.querySelector('.header-actions');
    if (actionsWrap) {
      const obs = new MutationObserver(() => {
        injectHeaderChip();
      });
      obs.observe(actionsWrap, { childList: true, attributes: true, attributeFilter: ['style'], subtree: true });
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) checkForNewBookings();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();