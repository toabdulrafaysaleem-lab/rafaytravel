/* ============================================================
   Travel Trip — Travel ID Card Generator v1.0
   After booking is complete, the traveler's ID card is
   generated automatically — print it or download it
   ============================================================ */

(function () {
  'use strict';

  // ── Build Modal HTML ────────────────────────────────────────
  function buildModalHTML() {
    const overlay = document.createElement('div');
    overlay.id = 'tt-idcard-overlay';
    overlay.className = 'hidden';

    overlay.innerHTML = `
      <div id="tt-idcard-modal">
        <button id="tt-idcard-close-btn" title="Close">&times;</button>

        <div class="tt-modal-header">
          <h2>🪪 Your Travel ID Card Is Ready!</h2>
          <p>Print it or save as PDF — keep it with you on the trip</p>
        </div>

        <!-- THE PRINTABLE CARD -->
        <div id="tt-idcard-printable">
          <div class="tt-card-topstrip"></div>
          <div class="tt-card-inner">
            <div class="tt-card-watermark">TRAVEL TRIP</div>

            <!-- Header -->
            <div class="tt-card-header">
              <div class="tt-card-brand">
                <div class="brand-logo">Travel<span>Trip</span></div>
                <div class="brand-sub">Official Travel Document</div>
              </div>
              <div class="tt-card-type-badge" id="ttc-package-badge">Student Package</div>
            </div>

            <!-- Avatar + Name -->
            <div class="tt-card-main-row">
              <div class="tt-card-avatar" id="ttc-avatar">A</div>
              <div class="tt-card-traveler-info">
                <div class="tt-card-traveler-name" id="ttc-name">Traveler Name</div>
                <div class="tt-card-traveler-email" id="ttc-email">email@example.com</div>
                <div class="tt-card-booking-id" id="ttc-booking-id">TT-2026-0000</div>
              </div>
            </div>

            <hr class="tt-card-divider">

            <!-- Details Grid -->
            <div class="tt-card-details">
              <div class="tt-card-field">
                <div class="field-label">🌍 Destination</div>
                <div class="field-value accent" id="ttc-country">Germany</div>
              </div>
              <div class="tt-card-field">
                <div class="field-label">📅 Departure Date</div>
                <div class="field-value" id="ttc-date">2026-01-01</div>
              </div>
              <div class="tt-card-field">
                <div class="field-label">🏨 Hotel</div>
                <div class="field-value" id="ttc-hotel">Hotel Name</div>
              </div>
              <div class="tt-card-field">
                <div class="field-label">👥 Travelers</div>
                <div class="field-value" id="ttc-travelers">1 Guest</div>
              </div>
              <div class="tt-card-field full-width">
                <div class="field-label">📦 Package</div>
                <div class="field-value" id="ttc-package">Package Type</div>
              </div>
            </div>

            <!-- Status + Price -->
            <div class="tt-card-status-bar">
              <div class="tt-card-status-left">
                <div class="tt-card-status-dot pending" id="ttc-status-dot"></div>
                <span class="tt-card-status-text pending" id="ttc-status-text">Pending Verification</span>
              </div>
              <div class="tt-card-price" id="ttc-price">$0</div>
            </div>

            <!-- Barcode -->
            <div class="tt-card-barcode" id="ttc-barcode"></div>

            <!-- Bottom -->
            <div class="tt-card-bottom">
              <span class="bottom-text" id="ttc-issued">ISSUED: 2026-01-01 &nbsp;|&nbsp; traveltrip.com</span>
              <span class="tt-card-flag" id="ttc-flag">🌍</span>
            </div>
          </div>
          <div class="tt-card-bottomstrip"></div>
        </div>

        <!-- Action Buttons -->
        <div class="tt-idcard-actions">
          <button class="tt-btn-print" id="tt-btn-print-card">
            🖨️ Print Card
          </button>
          <button class="tt-btn-download" id="tt-btn-download-card">
            💾 Save PDF
          </button>
          <button class="tt-btn-close-card" id="tt-btn-close-card2">
            ✕ Close
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);
  }

  // ── Generate Barcode Bars ───────────────────────────────────
  function generateBarcode(bookingId) {
    const container = document.getElementById('ttc-barcode');
    if (!container) return;
    container.innerHTML = '';

    // Seed from booking ID for consistent pattern
    const seed = bookingId.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    const barCount = 42;

    for (let i = 0; i < barCount; i++) {
      const bar = document.createElement('span');
      // Pseudo-random height based on seed + position
      const h = 8 + ((seed * (i + 1) * 7) % 20);
      bar.style.height = h + 'px';
      // Vary width slightly
      bar.style.width = (i % 3 === 0) ? '3px' : '2px';
      bar.style.opacity = (i % 5 === 0) ? '0.6' : '0.35';
      container.appendChild(bar);
    }
  }

  // ── Populate Card with Booking Data ────────────────────────
  function populateCard(booking, userName) {
    // Avatar initial
    const initial = (userName || booking.userEmail || 'T').charAt(0).toUpperCase();
    document.getElementById('ttc-avatar').textContent = initial;

    // Name & email
    document.getElementById('ttc-name').textContent = userName || booking.userEmail.split('@')[0];
    document.getElementById('ttc-email').textContent = booking.userEmail;

    // Booking ID
    document.getElementById('ttc-booking-id').textContent = booking.id;

    // Package badge
    const pkgBadge = document.getElementById('ttc-package-badge');
    if (booking.packageType.toLowerCase().includes('student')) {
      pkgBadge.textContent = '🎓 Student Package';
    } else if (booking.packageType.toLowerCase().includes('family')) {
      pkgBadge.textContent = '👨‍👩‍👧 Family Package';
    } else {
      pkgBadge.textContent = '👥 Friends Package';
    }

    // Country + flag
    document.getElementById('ttc-country').textContent = booking.countryName;

    // Find country flag from window STATE if available
    let flag = '🌍';
    if (window.STATE && window.STATE.countries) {
      const c = window.STATE.countries.find(c => c.name === booking.countryName);
      if (c && c.flag) flag = c.flag;
    }
    document.getElementById('ttc-flag').textContent = flag;

    // Date — format nicely
    let dateStr = booking.departureDate;
    try {
      const d = new Date(booking.departureDate);
      dateStr = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch (e) {}
    document.getElementById('ttc-date').textContent = dateStr;

    // Hotel — shorten if too long
    let hotelShort = booking.hotelName;
    if (hotelShort.length > 32) hotelShort = hotelShort.substring(0, 30) + '…';
    document.getElementById('ttc-hotel').textContent = hotelShort;

    // Travelers
    document.getElementById('ttc-travelers').textContent =
      booking.travelers + (booking.travelers > 1 ? ' Guests' : ' Guest');

    // Package
    document.getElementById('ttc-package').textContent = booking.packageType;

    // Status
    const isConfirmed = booking.status === 'confirmed';
    const dotEl  = document.getElementById('ttc-status-dot');
    const textEl = document.getElementById('ttc-status-text');
    dotEl.className  = 'tt-card-status-dot' + (isConfirmed ? '' : ' pending');
    textEl.className = 'tt-card-status-text' + (isConfirmed ? '' : ' pending');
    textEl.textContent = isConfirmed ? '✅ Confirmed & Active' : '⏳ Pending Verification';

    // Price
    document.getElementById('ttc-price').textContent =
      '$' + (booking.totalPrice || 0).toLocaleString();

    // Issue date
    const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    document.getElementById('ttc-issued').textContent =
      `ISSUED: ${today}  |  traveltrip.com`;

    // Barcode
    generateBarcode(booking.id);
  }

  // ── Show ID Card Modal ──────────────────────────────────────
  function showIDCard(booking, userName) {
    const overlay = document.getElementById('tt-idcard-overlay');
    if (!overlay) return;

    populateCard(booking, userName);
    overlay.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  // ── Hide Modal ──────────────────────────────────────────────
  function hideIDCard() {
    const overlay = document.getElementById('tt-idcard-overlay');
    if (overlay) overlay.classList.add('hidden');
    document.body.style.overflow = '';
  }

  // ── Print Card ──────────────────────────────────────────────
  function printCard() {
    window.print();
  }

  // ── Download as PDF (via print dialog save as PDF) ─────────
  function downloadCard() {
    // Most modern browsers: print → Save as PDF
    // We show a small toast hint first
    if (typeof showToast === 'function') {
      showToast('💡 Print dialog mein "Save as PDF" select karo!', 'info');
    }
    setTimeout(() => window.print(), 600);
  }

  // ── Init ────────────────────────────────────────────────────
  function init() {
    buildModalHTML();

    // Close buttons
    document.getElementById('tt-idcard-close-btn').addEventListener('click', hideIDCard);
    document.getElementById('tt-btn-close-card2').addEventListener('click', hideIDCard);

    // Close on overlay backdrop click
    document.getElementById('tt-idcard-overlay').addEventListener('click', function (e) {
      if (e.target === this) hideIDCard();
    });

    // Print button
    document.getElementById('tt-btn-print-card').addEventListener('click', printCard);

    // Download button
    document.getElementById('tt-btn-download-card').addEventListener('click', downloadCard);

    // ── HOOK 1: After booking success (btn-pay-now click) ──
    // We intercept AFTER processSimulatedBooking runs (1.5s delay)
    document.addEventListener('click', function (e) {
      if (e.target.closest('#btn-pay-now')) {
        // Wait for booking to be saved to STATE
        setTimeout(() => {
          if (window.STATE && window.STATE.bookings && window.STATE.currentUser) {
            const userBookings = window.STATE.bookings.filter(
              b => b.userEmail === window.STATE.currentUser.email
            );
            const latest = userBookings[userBookings.length - 1];
            if (latest) {
              showIDCard(latest, window.STATE.currentUser.name);
            }
          }
        }, 1800); // after alert + navigateTo settle
      }
    });

    // ── HOOK 2: "Print ID Card" button on My Bookings page ──
    // We use event delegation since cards are rendered dynamically
    document.addEventListener('click', function (e) {
      const btn = e.target.closest('.tt-print-id-btn');
      if (!btn) return;
      const bookingId = btn.getAttribute('data-booking-id');
      if (!bookingId || !window.STATE) return;

      const booking = window.STATE.bookings.find(b => b.id === bookingId);
      if (booking) {
        showIDCard(booking, window.STATE.currentUser?.name || '');
      }
    });

    // ── HOOK 3: Patch renderUserBookings to add Print button ──
    // We use MutationObserver to add button after cards render
    const bookingsContainer = document.getElementById('user-bookings-container');
    if (bookingsContainer) {
      const obs = new MutationObserver(() => {
        document.querySelectorAll('.user-booking-card').forEach(card => {
          if (card.querySelector('.tt-print-id-btn')) return; // already added

          // Find booking ID from badge
          const badgeEl = card.querySelector('.badge-accent');
          if (!badgeEl) return;
          const bookingId = badgeEl.textContent.trim();
          if (!bookingId.startsWith('TT-')) return;

          // Create Print ID button
          const printBtn = document.createElement('button');
          printBtn.className = 'tt-print-id-btn';
          printBtn.setAttribute('data-booking-id', bookingId);
          printBtn.innerHTML = `
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="8" width="18" height="12" rx="2"/>
              <path d="M7 8V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v3"/>
              <line x1="7" y1="13" x2="7" y2="13"/>
            </svg>
            🪪 Print Travel ID Card
          `;

          // Add to left pane
          const leftPane = card.querySelector('.user-booking-card-left');
          if (leftPane) leftPane.appendChild(printBtn);
        });
      });

      obs.observe(bookingsContainer, { childList: true, subtree: true });
    }

    // ── ESC key to close ──
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') hideIDCard();
    });
  }

  // ── Run after DOM ready ─────────────────────────────────────
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Expose globally if needed
  window.ttShowIDCard = function (bookingId) {
    if (!window.STATE) return;
    const booking = window.STATE.bookings.find(b => b.id === bookingId);
    if (booking) showIDCard(booking, window.STATE.currentUser?.name || '');
  };

})();