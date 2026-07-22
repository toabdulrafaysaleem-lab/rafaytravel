/* ============================================================
   Travel Trip — Bubble Cursor Everywhere v1.0
   Purani bubble-cursor-small.js sirf chuninda elements (buttons,
   cards, nav-links) par hover-enlarge karti thi. Ye script uske
   saath milke kaam karta hai aur bubble ko HAR interactive
   element par react karwata hai — forms, inputs, textareas,
   selects, checkboxes, aur har naya widget (loyalty points,
   alerts panel, wishlist, AI chatbot, admin forms, review forms,
   coupon input, checkout form, waghera) — literally har form,
   har cheez.

   bubble-cursor-small.js ko REPLACE nahi karta — usi ke saath
   load hota hai aur uske missed selectors ko cover karta hai.

   INDEX.HTML mein </body> se pehle, bubble-cursor-small.js ke
   BAAD add karo:
   <script src="bubble-cursor-everywhere.js"></script>
   Aur </head> se pehle, color-theme.css ke baad:
   <link rel="stylesheet" href="bubble-cursor-everywhere.css">
   ============================================================ */

(function () {
  'use strict';

  // Touch-only devices pe skip (same rule as bubble-cursor-small.js)
  if (window.matchMedia('(pointer: coarse)').matches &&
      !window.matchMedia('(pointer: fine)').matches) return;

  // Broad selector — literally every interactive/typeable element site-wide
  const EVERYTHING_SEL = [
    'a', 'button', '[role="button"]', '[onclick]',
    'input', 'select', 'textarea', 'label',
    '.btn', '.nav-link', '.filter-badge', '.pkg-tab',
    '.country-card', '.package-card', '.hotel-card', '.blog-card',
    '.perfume-card', '.community-post-card',
    '.tt-star', '.tt-rating-stars span',
    'form', '.form-group', '[contenteditable="true"]'
  ].join(', ');

  function getBubble() {
    return document.getElementById('tt-bubble');
  }

  function enlarge(e) {
    if (!e.target.closest(EVERYTHING_SEL)) return;
    const bubble = getBubble();
    if (bubble) bubble.classList.add('tt-bubble-hover');
  }

  function shrink(e) {
    if (!e.target.closest(EVERYTHING_SEL)) return;
    const bubble = getBubble();
    if (bubble) bubble.classList.remove('tt-bubble-hover');
  }

  function init() {
    // Delegated listeners on document — works for all current AND
    // future dynamically-added elements (modals, forms, widgets)
    document.addEventListener('mouseover', enlarge, { passive: true });
    document.addEventListener('mouseout', shrink, { passive: true });

    // Belt-and-braces: if the bubble ever gets removed by some other
    // script wiping a big chunk of the DOM, nudge it back into place.
    setInterval(() => {
      if (!getBubble() && document.body) {
        const bubble = document.createElement('div');
        bubble.id = 'tt-bubble';
        document.body.appendChild(bubble);
      }
    }, 2500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();