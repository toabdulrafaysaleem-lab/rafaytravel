/* ============================================================
   Travel Trip — Secret Admin Access v1.0
   Admin button header se hata diya gaya hai — ab sirf
   neeche diye gaye 2 secret tariyon se admin panel khulega:

   1. KEYBOARD SHORTCUT: Ctrl + Shift + A
   2. URL HASH: website.com/index.html#admin-secret

   Normal users ko pata hi nahi chalega admin panel exist karta hai.
   ============================================================ */

(function () {
  'use strict';

  function openAdminModal() {
    const modal = document.getElementById('admin-auth-modal');
    if (modal) {
      modal.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
      const emailInput = document.getElementById('admin-login-email');
      if (emailInput) setTimeout(() => emailInput.focus(), 100);
    }
  }

  /* ── Method 1: Keyboard Shortcut — Ctrl + Shift + A ── */
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && e.key === 'A') {
      e.preventDefault();
      openAdminModal();
    }
  });

  /* ── Method 2: URL Hash — #admin-secret ── */
  function checkHash() {
    if (window.location.hash === '#admin-secret') {
      // Hash ko immediately clear karo taake URL mein show na ho
      history.replaceState(null, '', window.location.pathname);
      openAdminModal();
    }
  }

  // Check on page load
  checkHash();

  // Check on hash change (agar URL mein manually type karo)
  window.addEventListener('hashchange', checkHash);

  /* ── Method 3: Footer mein invisible click zone ──
     Footer ke copyright text pe 5 baar click karne se khulega
     (fallback method — bilkul invisible, koi bhi notice nahi karega) */
  let footerClickCount = 0;
  let footerClickTimer = null;

  document.addEventListener('click', (e) => {
    const footerText = e.target.closest('.footer-bottom p');
    if (!footerText) return;

    footerClickCount++;

    clearTimeout(footerClickTimer);
    footerClickTimer = setTimeout(() => {
      footerClickCount = 0;
    }, 3000); // 3 seconds mein 5 clicks

    if (footerClickCount >= 5) {
      footerClickCount = 0;
      clearTimeout(footerClickTimer);
      openAdminModal();
    }
  });

  /* ── Make sure old btn-admin-login-trigger still works
     (agar koi JS mein directly trigger kare) ── */
  document.addEventListener('DOMContentLoaded', () => {
    const oldBtn = document.getElementById('btn-admin-login-trigger');
    if (oldBtn) oldBtn.addEventListener('click', openAdminModal);
  });

})();