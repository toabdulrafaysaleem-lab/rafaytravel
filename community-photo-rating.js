/* ============================================================
   Travel Trip — Community Post Rating v1.0
   Community post banate waqt (photo/text ke saath) user ek
   1-5 star rating bhi de sakta hai apne trip experience ko —
   jo post card par ek chhota badge ki tarah dikhta hai.

   Photo upload feature pehle se maujood hai (community-image-upload) —
   ye sirf rating add karta hai, koi core file touch nahi hoti.

   INDEX.HTML mein </body> se pehle, app.js ke BAAD add karo:
   <script src="community-photo-rating.js"></script>
   Aur </head> se pehle style.css ke BAAD:
   <link rel="stylesheet" href="community-photo-rating.css">
   ============================================================ */

(function () {
  'use strict';

  const RATINGS_KEY = 'tt-community-ratings'; // { postId: rating(1-5) }
  let pendingRating = 0;

  function loadRatings() {
    try { return JSON.parse(localStorage.getItem(RATINGS_KEY)) || {}; }
    catch (e) { return {}; }
  }
  function saveRatings(r) {
    localStorage.setItem(RATINGS_KEY, JSON.stringify(r));
  }
  function loadCommunityPosts() {
    try { return JSON.parse(localStorage.getItem('travel-trip-community-posts')) || []; }
    catch (e) { return []; }
  }

  /* ── Star picker in the composer ── */
  function injectStarPicker() {
    if (document.getElementById('tt-rating-picker')) return;
    const textarea = document.getElementById('community-post-text');
    if (!textarea) return;

    const wrap = document.createElement('div');
    wrap.id = 'tt-rating-picker';
    wrap.className = 'tt-rating-picker';
    wrap.innerHTML = `
      <span class="tt-rating-label">Rate your trip:</span>
      <span class="tt-rating-stars" id="tt-rating-stars">
        ${[1, 2, 3, 4, 5].map(n => `<span class="tt-star" data-val="${n}">★</span>`).join('')}
      </span>
      <span class="tt-rating-hint" id="tt-rating-hint">(optional)</span>
    `;
    textarea.insertAdjacentElement('afterend', wrap);

    wrap.querySelectorAll('.tt-star').forEach(star => {
      star.addEventListener('click', () => {
        const val = parseInt(star.getAttribute('data-val'), 10);
        pendingRating = (pendingRating === val) ? 0 : val; // click same star again to clear
        highlightStars(pendingRating);
      });
      star.addEventListener('mouseenter', () => highlightStars(parseInt(star.getAttribute('data-val'), 10)));
    });
    wrap.addEventListener('mouseleave', () => highlightStars(pendingRating));
  }

  function highlightStars(val) {
    const wrap = document.getElementById('tt-rating-picker');
    if (!wrap) return;
    wrap.querySelectorAll('.tt-star').forEach(s => {
      s.classList.toggle('active', parseInt(s.getAttribute('data-val'), 10) <= val);
    });
    const hint = document.getElementById('tt-rating-hint');
    if (hint) hint.textContent = val > 0 ? `${val} star${val === 1 ? '' : 's'}` : '(optional)';
  }

  function resetStarPicker() {
    pendingRating = 0;
    highlightStars(0);
  }

  /* ── Capture the rating right after a post is created ──
     The core "Post" click handler runs synchronously (save + re-render),
     and is registered once on page load — our listener, registered after
     it, always fires right after, with the new post already saved. */
  function attachPostCapture() {
    const btn = document.getElementById('btn-community-post');
    if (!btn || btn.dataset.ttRatingBound) return;
    btn.dataset.ttRatingBound = '1';

    btn.addEventListener('click', () => {
      if (!window.STATE || !window.STATE.currentUser) return;
      if (pendingRating <= 0) return; // no rating chosen, nothing to attach

      const capturedRating = pendingRating;
      const email = window.STATE.currentUser.email;
      const posts = loadCommunityPosts();
      const ratings = loadRatings();

      const candidate = posts
        .filter(p => p.authorEmail === email && !ratings[p.id])
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];

      if (candidate) {
        ratings[candidate.id] = capturedRating;
        saveRatings(ratings);
        renderRatingBadges();
      }
      resetStarPicker();
    });
  }

  /* ── Show rating badges on rendered post cards ── */
  function renderRatingBadges() {
    const ratings = loadRatings();
    document.querySelectorAll('.community-post-card').forEach(card => {
      if (card.dataset.ttRatingApplied === '1') return;
      const postId = card.getAttribute('data-post-id');
      const rating = postId ? ratings[postId] : null;
      if (!rating) return;

      card.dataset.ttRatingApplied = '1';
      const badge = document.createElement('div');
      badge.className = 'tt-post-rating-badge';
      badge.innerHTML = '⭐'.repeat(rating) + `<span class="tt-rating-num">${rating}.0 trip rating</span>`;

      const head = card.querySelector('.community-post-head');
      if (head) head.insertAdjacentElement('afterend', badge);
      else card.prepend(badge);
    });
  }

  function watchFeed() {
    const feed = document.getElementById('community-feed');
    if (!feed) return;
    const obs = new MutationObserver(() => renderRatingBadges());
    obs.observe(feed, { childList: true, subtree: true });
    renderRatingBadges();
  }

  function init() {
    injectStarPicker();
    attachPostCapture();
    watchFeed();

    // In case the community view/feed is (re)built later, keep re-checking cheaply
    const containerObs = new MutationObserver(() => {
      injectStarPicker();
      attachPostCapture();
    });
    containerObs.observe(document.getElementById('view-container') || document.body, {
      childList: true, subtree: true
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();