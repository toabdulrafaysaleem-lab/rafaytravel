/* ============================================================
   Travel Trip — Small Bubble Cursor (Fixed & Working)
   Self-healing: if any other script clears/replaces document.body
   content and removes #tt-bubble, this automatically re-attaches
   it instead of silently staying gone.
   ============================================================ */
(function () {
  'use strict';

  // Touch-only devices pe skip
  if (window.matchMedia('(pointer: coarse)').matches &&
      !window.matchMedia('(pointer: fine)').matches) return;

  let bubble = null;
  let lastX = -100, lastY = -100;

  function ensureBubble() {
    // Agar bubble already DOM mein maujood hai, kuch mat karo
    if (bubble && document.body.contains(bubble)) return bubble;

    // Purana orphan bubble (agar koi ho) hata do
    const existing = document.getElementById('tt-bubble');
    if (existing && existing !== bubble) existing.remove();

    // Naya bubble div banao
    bubble = document.createElement('div');
    bubble.id = 'tt-bubble';
    bubble.style.left = lastX + 'px';
    bubble.style.top  = lastY + 'px';
    document.body.appendChild(bubble);
    return bubble;
  }

  function init() {
    ensureBubble();

    // Mouse move pe seedha position update
    document.addEventListener('mousemove', function (e) {
      lastX = e.clientX;
      lastY = e.clientY;
      const el = ensureBubble();
      el.style.left = lastX + 'px';
      el.style.top  = lastY + 'px';
    }, { passive: true });

    // Clickable elements pe hover — thora bara ho
    const hoverSel = 'a, button, .btn, .country-card, .package-card, .nav-link, .pkg-tab, .filter-badge, input, select';
    document.addEventListener('mouseover', function (e) {
      if (e.target.closest(hoverSel)) ensureBubble().classList.add('tt-bubble-hover');
    }, { passive: true });
    document.addEventListener('mouseout', function (e) {
      if (e.target.closest(hoverSel)) ensureBubble().classList.remove('tt-bubble-hover');
    }, { passive: true });

    // Page se bahar jaye to hide
    document.addEventListener('mouseleave', function () {
      ensureBubble().style.opacity = '0';
    });
    document.addEventListener('mouseenter', function () {
      ensureBubble().style.opacity = '1';
    });

    // Self-healing watch: agar koi aur script body ko clear/replace kare
    // aur #tt-bubble hat jaye, use turant wapas laga do.
    const healer = new MutationObserver(() => {
      if (!bubble || !document.body.contains(bubble)) {
        ensureBubble();
      }
    });
    healer.observe(document.body, { childList: true });

    // Extra safety net: periodically confirm bubble is still attached
    setInterval(() => {
      if (!bubble || !document.body.contains(bubble)) ensureBubble();
    }, 2000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Fallback in case DOMContentLoaded already fired before this script
  // was attached (e.g. injected late by another script)
  window.addEventListener('load', ensureBubble);

})();