/* ============================================================
   Travel Trip — Community Section: Advanced Upgrade v1.0
   Community page ko naye features deta hai (koi core file
   touch nahi hoti, sab self-contained hai):

     1. 🔍 Search bar        — post text / author / destination
     2. ↕️  Sort              — Newest / Most Liked / Most Commented
     3. 🔥 Trending chips     — top destinations, click to filter
     4. 💬 Comments           — reply thread under every post
     5. 😍 Extra reactions    — Love it / Inspiring / Wow (heart already existed)
     6. 🖼️  Image lightbox     — click a photo to view full-screen
     7. 🔗 Share              — Web Share API (or copy-link fallback)
     8. ✅ Verified Traveler  — badge if the author actually booked
                                 (confirmed) that destination

   INDEX.HTML mein </body> se pehle, app.js ke BAAD add karo:
   <script src="community-advanced.js"></script>
   ============================================================ */

(function () {
  'use strict';

  const COMMENTS_KEY  = 'travel-trip-community-comments';
  const REACTIONS_KEY = 'travel-trip-community-reactions';
  const EXTRA_EMOJIS  = { love: '😍', wow: '✈️', clap: '👏' };

  let currentSearch = '';
  let currentSort   = 'newest';
  let suppressReorder = false;

  /* ── Storage helpers ─────────────────────────────────────── */
  function loadJSON(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; }
    catch (e) { return fallback; }
  }
  function saveJSON(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  }
  function getComments(postId) {
    const all = loadJSON(COMMENTS_KEY, {});
    return all[postId] || [];
  }
  function addComment(postId, comment) {
    const all = loadJSON(COMMENTS_KEY, {});
    if (!all[postId]) all[postId] = [];
    all[postId].push(comment);
    saveJSON(COMMENTS_KEY, all);
  }
  function getReactions(postId) {
    const all = loadJSON(REACTIONS_KEY, {});
    return all[postId] || {};
  }
  function toggleReaction(postId, emojiKey, email) {
    const all = loadJSON(REACTIONS_KEY, {});
    if (!all[postId]) all[postId] = {};
    if (!all[postId][emojiKey]) all[postId][emojiKey] = [];
    const idx = all[postId][emojiKey].indexOf(email);
    if (idx > -1) all[postId][emojiKey].splice(idx, 1);
    else all[postId][emojiKey].push(email);
    saveJSON(REACTIONS_KEY, all);
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str || '';
    return div.innerHTML;
  }
  function timeAgoSafe(iso) {
    if (typeof timeAgo === 'function') return timeAgo(iso);
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    return mins < 1 ? 'Just now' : mins < 60 ? mins + 'm ago' : Math.floor(mins / 60) + 'h ago';
  }
  function getCommunityPosts() {
    try { return JSON.parse(localStorage.getItem('travel-trip-community-posts')) || []; }
    catch (e) { return []; }
  }
  function currentUser() {
    return (window.STATE && window.STATE.currentUser) ? window.STATE.currentUser : null;
  }

  /* ── Lightbox ─────────────────────────────────────────────── */
  function buildLightbox() {
    if (document.getElementById('tt-community-lightbox')) return;
    const box = document.createElement('div');
    box.id = 'tt-community-lightbox';
    box.className = 'hidden';
    box.innerHTML = `<span id="tt-lightbox-close">&times;</span><img id="tt-lightbox-img" alt="Travel photo">`;
    document.body.appendChild(box);
    box.addEventListener('click', () => box.classList.add('hidden'));
  }
  function openLightbox(src) {
    buildLightbox();
    document.getElementById('tt-lightbox-img').src = src;
    document.getElementById('tt-community-lightbox').classList.remove('hidden');
  }

  /* ── Toolbar: search + sort + trending ───────────────────── */
  function buildToolbar() {
    if (document.getElementById('tt-community-toolbar')) return;
    const filterRow = document.querySelector('.community-filter-row');
    if (!filterRow) return;

    const toolbar = document.createElement('div');
    toolbar.id = 'tt-community-toolbar';
    toolbar.innerHTML = `
      <div class="tt-community-search-row">
        <input type="text" id="tt-community-search" placeholder="🔍 Search stories, travelers, destinations...">
        <select id="tt-community-sort">
          <option value="newest">🕒 Newest</option>
          <option value="liked">❤️ Most Liked</option>
          <option value="commented">💬 Most Commented</option>
        </select>
      </div>
      <div class="tt-community-trending" id="tt-community-trending"></div>
    `;
    filterRow.parentNode.insertBefore(toolbar, filterRow);

    document.getElementById('tt-community-search').addEventListener('input', (e) => {
      currentSearch = e.target.value.trim().toLowerCase();
      applyFilters();
    });
    document.getElementById('tt-community-sort').addEventListener('change', (e) => {
      currentSort = e.target.value;
      applyFilters();
    });
  }

  function renderTrending() {
    const wrap = document.getElementById('tt-community-trending');
    if (!wrap) return;
    const posts = getCommunityPosts();
    const counts = {};
    posts.forEach(p => { if (p.countryTag) counts[p.countryTag] = (counts[p.countryTag] || 0) + 1; });
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);

    if (top.length === 0) { wrap.innerHTML = ''; return; }

    wrap.innerHTML = `<span class="tt-trending-label">🔥 Trending:</span>` + top.map(([name, count]) => `
      <button class="tt-trending-chip" data-country="${escapeHtml(name)}">${escapeHtml(name)} <span>${count}</span></button>
    `).join('');

    wrap.querySelectorAll('.tt-trending-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const sel = document.getElementById('community-filter-country');
        if (!sel) return;
        sel.value = chip.getAttribute('data-country');
        sel.dispatchEvent(new Event('change'));
        wrap.querySelectorAll('.tt-trending-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
      });
    });
  }

  /* ── Enhance each post card with the new UI ──────────────── */
  function enhanceCard(card) {
    if (card.dataset.ttAdvanced === '1') { refreshCardDynamic(card); return; }
    card.dataset.ttAdvanced = '1';

    const postId = card.getAttribute('data-post-id');
    const posts = getCommunityPosts();
    const post = posts.find(p => p.id === postId);
    if (!post) return;

    /* Verified traveler badge */
    if (post.countryTag && window.STATE && Array.isArray(window.STATE.bookings)) {
      const verified = window.STATE.bookings.some(b =>
        b.userEmail === post.authorEmail && b.countryName === post.countryTag && b.status === 'confirmed'
      );
      if (verified) {
        const meta = card.querySelector('.community-post-author');
        if (meta && !meta.querySelector('.tt-verified-badge')) {
          meta.insertAdjacentHTML('beforeend', ' <span class="tt-verified-badge" title="Actually traveled here">✅</span>');
        }
      }
    }

    /* Image lightbox */
    const img = card.querySelector('.community-post-img');
    if (img) {
      img.style.cursor = 'zoom-in';
      img.addEventListener('click', () => openLightbox(img.src));
    }

    /* Reaction bar + comment toggle + share, appended after existing actions row */
    const actionsRow = card.querySelector('.community-post-actions');
    if (actionsRow && !card.querySelector('.tt-reaction-bar')) {
      const reactions = getReactions(postId);
      const email = currentUser() ? currentUser().email : null;

      const reactionBtns = Object.entries(EXTRA_EMOJIS).map(([key, emoji]) => {
        const list = reactions[key] || [];
        const mine = email && list.includes(email);
        return `<button class="tt-reaction-btn ${mine ? 'active' : ''}" data-emoji-key="${key}" data-post-id="${postId}">${emoji} <span>${list.length}</span></button>`;
      }).join('');

      actionsRow.insertAdjacentHTML('afterend', `
        <div class="tt-reaction-bar">${reactionBtns}</div>
        <div class="tt-post-extra-actions">
          <button class="tt-comment-toggle-btn" data-post-id="${postId}">💬 <span class="tt-comment-count">${getComments(postId).length}</span> Comments</button>
          <button class="tt-share-btn" data-post-id="${postId}">🔗 Share</button>
        </div>
        <div class="tt-comments-wrap hidden" id="tt-comments-${postId}"></div>
      `);
    }

    attachCardEvents(card, postId);
  }

  function refreshCardDynamic(card) {
    // Update comment counter if comments changed elsewhere
    const postId = card.getAttribute('data-post-id');
    const countEl = card.querySelector('.tt-comment-count');
    if (countEl) countEl.textContent = getComments(postId).length;
  }

  function attachCardEvents(card, postId) {
    card.querySelectorAll('.tt-reaction-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const user = currentUser();
        if (!user) { if (typeof openAuthModal === 'function') openAuthModal('login'); return; }
        toggleReaction(postId, btn.getAttribute('data-emoji-key'), user.email);
        // Re-render just this button's count/state
        const reactions = getReactions(postId)[btn.getAttribute('data-emoji-key')] || [];
        const mine = reactions.includes(user.email);
        btn.classList.toggle('active', mine);
        btn.querySelector('span').textContent = reactions.length;
      });
    });

    const commentToggle = card.querySelector('.tt-comment-toggle-btn');
    if (commentToggle) {
      commentToggle.addEventListener('click', () => {
        const wrap = document.getElementById('tt-comments-' + postId);
        if (!wrap) return;
        const willOpen = wrap.classList.contains('hidden');
        wrap.classList.toggle('hidden');
        if (willOpen) renderComments(postId, wrap);
      });
    }

    const shareBtn = card.querySelector('.tt-share-btn');
    if (shareBtn) {
      shareBtn.addEventListener('click', () => {
        const shareData = {
          title: 'Travel Trip — Traveler Story',
          text: 'Check out this travel story on Travel Trip!',
          url: window.location.href.split('#')[0] + '#community'
        };
        if (navigator.share) {
          navigator.share(shareData).catch(() => {});
        } else {
          navigator.clipboard?.writeText(shareData.url).then(() => {
            if (typeof showToast === 'function') showToast('🔗 Link copied to clipboard!', 'success');
            else alert('Link copied: ' + shareData.url);
          });
        }
      });
    }
  }

  function renderComments(postId, wrap) {
    const comments = getComments(postId);
    const user = currentUser();

    wrap.innerHTML = `
      <div class="tt-comments-list">
        ${comments.length === 0
          ? '<p class="tt-no-comments">No comments yet — be the first to reply!</p>'
          : comments.map(c => `
            <div class="tt-comment-item">
              <span class="tt-comment-avatar">${escapeHtml((c.authorName || 'A').charAt(0).toUpperCase())}</span>
              <div class="tt-comment-body">
                <span class="tt-comment-author">${escapeHtml(c.authorName)}</span>
                <span class="tt-comment-text">${escapeHtml(c.text)}</span>
                <span class="tt-comment-time">${timeAgoSafe(c.createdAt)}</span>
              </div>
            </div>
          `).join('')
        }
      </div>
      ${user ? `
        <div class="tt-comment-input-row">
          <input type="text" class="tt-comment-input" placeholder="Write a reply..." maxlength="240">
          <button class="tt-comment-send-btn">Send</button>
        </div>
      ` : `<p class="tt-comment-login-note">👋 <a href="#" class="tt-comment-login-link">Sign in</a> to join the conversation.</p>`}
    `;

    const sendBtn = wrap.querySelector('.tt-comment-send-btn');
    const input = wrap.querySelector('.tt-comment-input');
    if (sendBtn && input) {
      const send = () => {
        const text = input.value.trim();
        if (!text) return;
        addComment(postId, { authorName: user.name, authorEmail: user.email, text, createdAt: new Date().toISOString() });
        input.value = '';
        renderComments(postId, wrap);
        const card = document.querySelector(`.community-post-card[data-post-id="${postId}"]`);
        const countEl = card && card.querySelector('.tt-comment-count');
        if (countEl) countEl.textContent = getComments(postId).length;
      };
      sendBtn.addEventListener('click', send);
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') send(); });
    }

    const loginLink = wrap.querySelector('.tt-comment-login-link');
    if (loginLink) {
      loginLink.addEventListener('click', (e) => {
        e.preventDefault();
        if (typeof openAuthModal === 'function') openAuthModal('login');
      });
    }
  }

  /* ── Search filter + sort reorder over currently rendered cards ── */
  function applyFilters() {
    const feedEl = document.getElementById('community-feed');
    if (!feedEl) return;
    const posts = getCommunityPosts();
    const cards = Array.from(feedEl.querySelectorAll('.community-post-card'));
    if (cards.length === 0) return;

    let visibleCount = 0;
    cards.forEach(card => {
      const postId = card.getAttribute('data-post-id');
      const post = posts.find(p => p.id === postId);
      const haystack = [
        post?.text || '',
        post?.authorName || '',
        post?.countryTag || ''
      ].join(' ').toLowerCase();
      const match = !currentSearch || haystack.includes(currentSearch);
      card.style.display = match ? '' : 'none';
      if (match) visibleCount++;
    });

    let noResultsEl = document.getElementById('tt-community-no-results');
    if (visibleCount === 0 && currentSearch) {
      if (!noResultsEl) {
        noResultsEl = document.createElement('p');
        noResultsEl.id = 'tt-community-no-results';
        noResultsEl.className = 'tt-community-no-results';
        feedEl.parentNode.insertBefore(noResultsEl, feedEl.nextSibling);
      }
      noResultsEl.textContent = `No stories match "${currentSearch}" — try a different search.`;
    } else if (noResultsEl) {
      noResultsEl.remove();
    }

    if (currentSort !== 'newest') {
      const sorted = cards.slice().sort((a, b) => {
        const pa = posts.find(p => p.id === a.getAttribute('data-post-id'));
        const pb = posts.find(p => p.id === b.getAttribute('data-post-id'));
        if (!pa || !pb) return 0;
        if (currentSort === 'liked') {
          return (pb.likes?.length || 0) - (pa.likes?.length || 0);
        }
        if (currentSort === 'commented') {
          return getComments(pb.id).length - getComments(pa.id).length;
        }
        return 0;
      });
      suppressReorder = true;
      sorted.forEach(card => feedEl.appendChild(card));
    }
  }

  /* ── Observe the feed and re-enhance whenever it re-renders ── */
  function watchFeed() {
    const feedEl = document.getElementById('community-feed');
    if (!feedEl) return;

    const observer = new MutationObserver(() => {
      if (suppressReorder) { suppressReorder = false; return; }
      requestAnimationFrame(() => {
        feedEl.querySelectorAll('.community-post-card').forEach(enhanceCard);
        renderTrending();
        applyFilters();
      });
    });
    observer.observe(feedEl, { childList: true });

    // Run once immediately in case posts are already rendered
    feedEl.querySelectorAll('.community-post-card').forEach(enhanceCard);
  }

  /* ── Watch for the Community view becoming visible ───────── */
  function watchView() {
    const obs = new MutationObserver(() => {
      const view = document.getElementById('view-community');
      if (view && !view.classList.contains('hidden')) {
        buildToolbar();
        buildLightbox();
        renderTrending();
        watchFeed();
      }
    });
    obs.observe(document.getElementById('view-container') || document.body, {
      attributes: true, subtree: true, attributeFilter: ['class']
    });

    // In case Community is already the active view on load
    const view = document.getElementById('view-community');
    if (view && !view.classList.contains('hidden')) {
      buildToolbar();
      buildLightbox();
      renderTrending();
      watchFeed();
    }
  }

  function init() {
    watchView();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();