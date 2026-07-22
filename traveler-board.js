/* ============================================================
   Travel Trip — Ask a Real Traveler (Local Connect Board) v1.0
   A mini community board on every country page: tips from
   people who've already traveled there, and you can post new
   questions and get answers. Pure localStorage based.
   ============================================================ */

(function () {
  'use strict';

  const STORAGE_KEY = 'tt-traveler-board';

  // ── Seed starter content so the board doesn't look empty ──
  const SEED_POSTS = {
    germany: [
      { id: 'seed-de-1', author: 'Hassan M.', type: 'tip', text: 'Make sure you keep proof of the blocked account with you during university registration — it gets checked!', replies: [{ author: 'Travel Trip Team', text: 'Good tip — we recommend the same, keep it in your documents folder.' }], time: '2 weeks ago' },
      { id: 'seed-de-2', author: 'Ayesha K.', type: 'question', text: "What's the weather like in Munich in November?", replies: [{ author: 'Bilal R.', text: 'Quite cold, -2 to 5°C. Definitely bring a heavy jacket.' }], time: '1 month ago' },
    ],
    japan: [
      { id: 'seed-jp-1', author: 'Sara T.', type: 'tip', text: 'Buy the JR Pass online in advance, the line at the airport is long.', replies: [], time: '3 weeks ago' },
    ],
    thailand: [
      { id: 'seed-th-1', author: 'Usman A.', type: 'tip', text: 'Download the Grab app — local transport becomes very easy.', replies: [{ author: 'Fatima N.', text: "Exactly right, and it's cheaper than a taxi too!" }], time: '1 week ago' },
    ],
  };

  function loadBoard() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch (e) { return {}; }
  }

  function saveBoard(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function getCountryPosts(countryId) {
    const board = loadBoard();
    if (!board[countryId]) {
      board[countryId] = SEED_POSTS[countryId] ? [...SEED_POSTS[countryId]] : [];
      saveBoard(board);
    }
    return board[countryId];
  }

  function addPost(countryId, type, text, author) {
    const board = loadBoard();
    if (!board[countryId]) board[countryId] = SEED_POSTS[countryId] ? [...SEED_POSTS[countryId]] : [];
    board[countryId].unshift({
      id: 'post-' + Date.now(),
      author: author || 'Anonymous Traveler',
      type,
      text,
      replies: [],
      time: 'Just now',
    });
    saveBoard(board);
  }

  function addReply(countryId, postId, text, author) {
    const board = loadBoard();
    const posts = board[countryId] || [];
    const post = posts.find(p => p.id === postId);
    if (post) {
      post.replies.push({ author: author || 'Anonymous', text });
      saveBoard(board);
    }
  }

  // ── Build the section ──
  function buildSection() {
    if (document.getElementById('tt-board-section')) return;

    const rightPane = document.querySelector('.detail-right-pane');
    if (!rightPane) return;

    const section = document.createElement('div');
    section.id = 'tt-board-section';
    section.className = 'tt-board-card';
    section.innerHTML = `
      <h3 class="section-subheading">🗣️ Ask a Real Traveler</h3>
      <p class="tt-board-helper">Read tips from people who've already been there, or ask your own question — the community will answer.</p>

      <div class="tt-board-composer">
        <textarea id="tt-board-input" rows="2" placeholder="Share a tip or ask a question..."></textarea>
        <div class="tt-board-composer-row">
          <select id="tt-board-type-select">
            <option value="question">❓ Question</option>
            <option value="tip">💡 Tip</option>
          </select>
          <button id="tt-board-post-btn">Post</button>
        </div>
      </div>

      <div id="tt-board-feed"></div>
    `;

    rightPane.appendChild(section);

    document.getElementById('tt-board-post-btn').addEventListener('click', handlePost);
  }

  function handlePost() {
    const input = document.getElementById('tt-board-input');
    const typeSel = document.getElementById('tt-board-type-select');
    const text = input.value.trim();
    if (!text) return;

    const countryId = window.activeCountryIdForDetail || getCurrentCountryId();
    if (!countryId) return;

    let authorName = 'Anonymous Traveler';
    if (window.STATE && window.STATE.currentUser && window.STATE.currentUser.name) {
      authorName = window.STATE.currentUser.name;
    }

    addPost(countryId, typeSel.value, text, authorName);
    input.value = '';
    renderFeed(countryId);

    if (typeof showToast === 'function') {
      showToast('✅ Posted! The community can see it.', 'success');
    }
  }

  function getCurrentCountryId() {
    // Fallback: try reading the title text for a hint, else null
    return window.activeCountryIdForDetail || null;
  }

  function renderFeed(countryId) {
    const feed = document.getElementById('tt-board-feed');
    if (!feed) return;

    const posts = getCountryPosts(countryId);

    if (posts.length === 0) {
      feed.innerHTML = `<p class="tt-board-empty">No posts yet — share the first tip or question!</p>`;
      return;
    }

    feed.innerHTML = posts.map(post => `
      <div class="tt-board-post" data-post-id="${post.id}">
        <div class="tt-board-post-head">
          <span class="tt-board-avatar">${post.author.charAt(0).toUpperCase()}</span>
          <div class="tt-board-post-meta">
            <span class="tt-board-author">${post.author}</span>
            <span class="tt-board-time">${post.time}</span>
          </div>
          <span class="tt-board-type-badge ${post.type}">${post.type === 'tip' ? '💡 Tip' : '❓ Question'}</span>
        </div>
        <p class="tt-board-text">${escapeHtml(post.text)}</p>

        ${post.replies.length > 0 ? `
          <div class="tt-board-replies">
            ${post.replies.map(r => `
              <div class="tt-board-reply">
                <span class="tt-board-reply-author">${r.author}:</span>
                <span class="tt-board-reply-text">${escapeHtml(r.text)}</span>
              </div>
            `).join('')}
          </div>
        ` : ''}

        <button class="tt-board-reply-btn" data-post-id="${post.id}">↩ Reply</button>
        <div class="tt-board-reply-input-wrap hidden" id="reply-wrap-${post.id}">
          <input type="text" placeholder="Write your reply..." class="tt-board-reply-input">
          <button class="tt-board-reply-send" data-post-id="${post.id}">Send</button>
        </div>
      </div>
    `).join('');

    feed.querySelectorAll('.tt-board-reply-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-post-id');
        const wrap = document.getElementById('reply-wrap-' + id);
        wrap.classList.toggle('hidden');
      });
    });

    feed.querySelectorAll('.tt-board-reply-send').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-post-id');
        const wrap = document.getElementById('reply-wrap-' + id);
        const input = wrap.querySelector('.tt-board-reply-input');
        const text = input.value.trim();
        if (!text) return;

        let authorName = 'Anonymous Traveler';
        if (window.STATE && window.STATE.currentUser && window.STATE.currentUser.name) {
          authorName = window.STATE.currentUser.name;
        }

        addReply(countryId, id, text, authorName);
        renderFeed(countryId);
      });
    });
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // Watch for country-detail view becoming visible
  const obs = new MutationObserver(() => {
    const detailView = document.getElementById('view-country-detail');
    if (detailView && !detailView.classList.contains('hidden')) {
      buildSection();
      // Slight delay so activeCountryIdForDetail is set by app.js
      setTimeout(() => {
        const countryId = window.activeCountryIdForDetail;
        if (countryId) renderFeed(countryId);
      }, 150);
    }
  });

  function init() {
    obs.observe(document.getElementById('view-container') || document.body, {
      attributes: true, subtree: true, attributeFilter: ['class']
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
