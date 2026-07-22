/* ============================================================
   Travel Trip — Admin Hide
   Index.html mein </body> se pehle add karo:
   <script src="admin-hide.js"></script>
   ============================================================ */
(function () {
  'use strict';

  // Admin button & nav links CSS se hide karo
  var style = document.createElement('style');
  style.textContent = [
    '#btn-admin-login-trigger { display: none !important; }',
    'body:not(.tt-admin-authed) .admin-link-wrapper { display: none !important; }',
    'body:not(.tt-admin-authed) .admin-nav          { display: none !important; }'
  ].join('\n');
  document.head.appendChild(style);

  // Secret: footer copyright pe 5 click = admin modal khulta hai
  var clicks = 0, timer = null;
  document.addEventListener('click', function (e) {
    if (!e.target.closest('footer p, .footer-bottom p')) return;
    clicks++;
    clearTimeout(timer);
    timer = setTimeout(function () { clicks = 0; }, 3000);
    if (clicks >= 5) {
      clicks = 0;
      var modal = document.getElementById('admin-auth-modal');
      if (modal) {
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
        var inp = document.getElementById('admin-login-email');
        if (inp) setTimeout(function () { inp.focus(); }, 100);
      }
    }
  });

})();