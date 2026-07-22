/* ============================================================
   Travel Trip — Visa Issuance System v1.0
   Lets Admin issue a visa (with visa number, issue/expiry date,
   status) against any confirmed booking. Travelers can then see
   their visa status on the "My Bookings" page. Pure front-end,
   stored in localStorage — self-contained, does not modify any
   existing core files.
   ============================================================ */

(function () {
  'use strict';

  const STORAGE_KEY = 'tt-visa-records';

  // ── Storage helpers ──────────────────────────────────────────
  function loadVisas() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; }
    catch (e) { return {}; }
  }
  function saveVisas(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }
  function getVisa(bookingId) {
    return loadVisas()[bookingId] || null;
  }
  function setVisa(bookingId, record) {
    const all = loadVisas();
    all[bookingId] = record;
    saveVisas(all);
  }

  function generateVisaNumber(countryName) {
    const code = (countryName || 'TT').replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase();
    const rand = Math.floor(100000 + Math.random() * 900000);
    return `VISA-${code}-${rand}`;
  }

  function todayISO() {
    return new Date().toISOString().split('T')[0];
  }
  function addMonthsISO(dateStr, months) {
    const d = new Date(dateStr);
    d.setMonth(d.getMonth() + months);
    return d.toISOString().split('T')[0];
  }

  /* ============================================================
     ADMIN SIDE — inject "Visa Requests" tab + pane
  ============================================================ */
  function injectAdminVisaTab() {
    const tabsWrap = document.querySelector('.admin-tabs');
    const contentWrap = document.querySelector('.admin-content .container');
    if (!tabsWrap || !contentWrap || document.getElementById('admin-tab-visas')) return;

    // Tab button
    const tabBtn = document.createElement('button');
    tabBtn.className = 'admin-tab';
    tabBtn.id = 'admin-tab-visas';
    tabBtn.setAttribute('data-admin-tab', 'visas');
    tabBtn.textContent = '🛂 Visa Requests';
    tabsWrap.appendChild(tabBtn);

    tabBtn.addEventListener('click', () => {
      document.querySelectorAll('.admin-tab').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.admin-tab-pane').forEach(p => p.classList.remove('active'));
      tabBtn.classList.add('active');
      document.getElementById('admin-pane-visas').classList.add('active');
      renderAdminVisaTable();
    });

    // Pane
    const pane = document.createElement('div');
    pane.id = 'admin-pane-visas';
    pane.className = 'admin-tab-pane';
    pane.innerHTML = `
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Booking ID</th>
              <th>Traveler</th>
              <th>Destination</th>
              <th>Package</th>
              <th>Visa Status</th>
              <th>Visa Number</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody id="admin-visas-tbody"></tbody>
        </table>
      </div>
    `;
    contentWrap.appendChild(pane);
  }

  function renderAdminVisaTable() {
    const tbody = document.getElementById('admin-visas-tbody');
    if (!tbody || !window.STATE) return;

    const confirmedBookings = (window.STATE.bookings || []).filter(b => b.status === 'confirmed');

    if (confirmedBookings.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:var(--text-muted);">No confirmed bookings yet — visas can be issued once a booking is approved.</td></tr>`;
      return;
    }

    tbody.innerHTML = confirmedBookings.map(b => {
      const visa = getVisa(b.id);
      const statusBadge = !visa
        ? `<span class="status-badge pending">NOT ISSUED</span>`
        : visa.status === 'issued'
          ? `<span class="status-badge confirmed">✅ ISSUED</span>`
          : visa.status === 'rejected'
            ? `<span class="status-badge" style="background:rgba(239,68,68,0.12); color:#ef4444;">❌ REJECTED</span>`
            : `<span class="status-badge pending">⏳ PROCESSING</span>`;

      const actionBtn = !visa || visa.status !== 'issued'
        ? `<button class="btn btn-primary" style="padding:0.35rem 0.75rem; font-size:0.75rem;" onclick="ttOpenVisaModal('${b.id}')">Issue Visa</button>`
        : `<button class="btn btn-outline" style="padding:0.35rem 0.75rem; font-size:0.75rem;" onclick="ttOpenVisaModal('${b.id}')">Edit / Revoke</button>`;

      return `
        <tr>
          <td style="font-weight:700;">${b.id}</td>
          <td>${b.userEmail}</td>
          <td>${b.countryName}</td>
          <td>${b.packageType}</td>
          <td>${statusBadge}</td>
          <td>${visa ? visa.visaNumber : '—'}</td>
          <td>${actionBtn}</td>
        </tr>
      `;
    }).join('');
  }

  /* ============================================================
     ADMIN MODAL — Issue / Edit Visa
  ============================================================ */
  function buildVisaModal() {
    if (document.getElementById('tt-visa-overlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'tt-visa-overlay';
    overlay.className = 'hidden';
    overlay.innerHTML = `
      <div id="tt-visa-modal">
        <button id="tt-visa-close" title="Close">&times;</button>
        <h2>🛂 Issue Visa</h2>
        <p id="tt-visa-sub" class="tt-visa-sub"></p>

        <label class="tt-visa-label">Visa Status
          <select id="tt-visa-status">
            <option value="processing">⏳ Processing</option>
            <option value="issued">✅ Issued</option>
            <option value="rejected">❌ Rejected</option>
          </select>
        </label>

        <label class="tt-visa-label">Visa Number
          <input type="text" id="tt-visa-number">
        </label>

        <div class="tt-visa-date-row">
          <label class="tt-visa-label">Issue Date
            <input type="date" id="tt-visa-issue-date">
          </label>
          <label class="tt-visa-label">Expiry Date
            <input type="date" id="tt-visa-expiry-date">
          </label>
        </div>

        <label class="tt-visa-label">Admin Notes (optional)
          <textarea id="tt-visa-notes" rows="2" placeholder="Any remarks for the traveler..."></textarea>
        </label>

        <div class="tt-visa-actions">
          <button id="tt-visa-save-btn" class="btn btn-primary">Save Visa Record</button>
          <button id="tt-visa-cancel-btn" class="btn btn-outline">Cancel</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    document.getElementById('tt-visa-close').addEventListener('click', closeVisaModal);
    document.getElementById('tt-visa-cancel-btn').addEventListener('click', closeVisaModal);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeVisaModal(); });
    document.getElementById('tt-visa-save-btn').addEventListener('click', saveVisaFromModal);
  }

  let activeVisaBookingId = null;

  window.ttOpenVisaModal = function (bookingId) {
    buildVisaModal();
    activeVisaBookingId = bookingId;

    const booking = (window.STATE.bookings || []).find(b => b.id === bookingId);
    if (!booking) return;

    document.getElementById('tt-visa-sub').textContent =
      `${booking.userEmail} — ${booking.countryName} (${booking.packageType}) — Booking ${booking.id}`;

    const existing = getVisa(bookingId);
    document.getElementById('tt-visa-status').value = existing ? existing.status : 'processing';
    document.getElementById('tt-visa-number').value = existing ? existing.visaNumber : generateVisaNumber(booking.countryName);
    document.getElementById('tt-visa-issue-date').value = existing ? existing.issueDate : todayISO();
    document.getElementById('tt-visa-expiry-date').value = existing ? existing.expiryDate : addMonthsISO(todayISO(), 6);
    document.getElementById('tt-visa-notes').value = existing ? (existing.notes || '') : '';

    document.getElementById('tt-visa-overlay').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  };

  function closeVisaModal() {
    const overlay = document.getElementById('tt-visa-overlay');
    if (overlay) overlay.classList.add('hidden');
    document.body.style.overflow = '';
    activeVisaBookingId = null;
  }

  function saveVisaFromModal() {
    if (!activeVisaBookingId) return;

    const record = {
      status: document.getElementById('tt-visa-status').value,
      visaNumber: document.getElementById('tt-visa-number').value.trim(),
      issueDate: document.getElementById('tt-visa-issue-date').value,
      expiryDate: document.getElementById('tt-visa-expiry-date').value,
      notes: document.getElementById('tt-visa-notes').value.trim(),
      updatedAt: new Date().toISOString()
    };

    setVisa(activeVisaBookingId, record);
    closeVisaModal();
    renderAdminVisaTable();

    if (typeof showToast === 'function') {
      showToast('🛂 Visa record saved successfully', 'success');
    }
  }

  /* ============================================================
     USER SIDE — show visa status on "My Bookings" cards
  ============================================================ */
  function injectVisaStatusOnUserBookings() {
    const container = document.getElementById('user-bookings-container');
    if (!container) return;

    container.querySelectorAll('.user-booking-card').forEach(card => {
      if (card.querySelector('.tt-visa-status-chip')) return; // already injected

      const badgeEl = card.querySelector('.badge-accent');
      if (!badgeEl) return;
      const bookingId = badgeEl.textContent.trim();
      if (!bookingId.startsWith('TT-')) return;

      const visa = getVisa(bookingId);
      const chip = document.createElement('div');
      chip.className = 'tt-visa-status-chip';

      if (!visa) {
        chip.innerHTML = `<span class="tt-visa-chip not-issued">🛂 Visa: Not Yet Applied</span>`;
      } else if (visa.status === 'issued') {
        chip.innerHTML = `
          <span class="tt-visa-chip issued">✅ Visa Issued — ${visa.visaNumber}</span>
          <button class="tt-visa-view-btn" data-booking-id="${bookingId}">View Visa Details</button>
        `;
      } else if (visa.status === 'rejected') {
        chip.innerHTML = `<span class="tt-visa-chip rejected">❌ Visa Rejected${visa.notes ? ' — ' + escapeHtml(visa.notes) : ''}</span>`;
      } else {
        chip.innerHTML = `<span class="tt-visa-chip processing">⏳ Visa Processing</span>`;
      }

      const leftPane = card.querySelector('.user-booking-card-left');
      if (leftPane) leftPane.appendChild(chip);
    });

    container.querySelectorAll('.tt-visa-view-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const bookingId = btn.getAttribute('data-booking-id');
        showVisaDetailsToUser(bookingId);
      });
    });
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function showVisaDetailsToUser(bookingId) {
    const visa = getVisa(bookingId);
    const booking = (window.STATE.bookings || []).find(b => b.id === bookingId);
    if (!visa || !booking) return;

    alert(
      `🛂 Visa Details\n\n` +
      `Destination: ${booking.countryName}\n` +
      `Visa Number: ${visa.visaNumber}\n` +
      `Status: ${visa.status.toUpperCase()}\n` +
      `Issue Date: ${visa.issueDate}\n` +
      `Expiry Date: ${visa.expiryDate}\n` +
      (visa.notes ? `Notes: ${visa.notes}\n` : '')
    );
  }

  /* ============================================================
     OBSERVERS — auto-inject when relevant views become visible
  ============================================================ */
  function watchAdminView() {
    const obs = new MutationObserver(() => {
      const adminView = document.getElementById('view-admin');
      if (adminView && !adminView.classList.contains('hidden')) {
        injectAdminVisaTab();
      }
    });
    obs.observe(document.getElementById('view-container') || document.body, {
      attributes: true, subtree: true, attributeFilter: ['class']
    });
  }

  function watchUserBookingsView() {
    const obs = new MutationObserver(() => {
      const bookingsView = document.getElementById('view-bookings') || document.getElementById('user-bookings-container');
      if (bookingsView) injectVisaStatusOnUserBookings();
    });
    obs.observe(document.getElementById('view-container') || document.body, {
      childList: true, subtree: true
    });
  }

  function init() {
    injectAdminVisaTab();
    watchAdminView();
    watchUserBookingsView();
    injectVisaStatusOnUserBookings();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();