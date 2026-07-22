/* ============================================================
   Travel Trip — Blog Comments / Discussion Section v1.0
   Har blog article ke neeche ek discussion thread add karta hai:
   comment post karo, kisi comment ka reply do, apna comment
   delete karo. Pure localStorage based — koi core file touch
   nahi hoti.

   INDEX.HTML mein </body> se pehle, app.js ke BAAD add karo:
   <script src="blog-comments.js"></script>
   Aur </head> se pehle style.css ke BAAD:
   <link rel="stylesheet" href="blog-comments.css">
   ============================================================ */

(function () {
  'use strict';

  const STORAGE_KEY = 'tt-blog-comments';

  /* ── Storage helpers ─────────────────────────────────────── */
  function loadAll() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; }
    catch (e) { return {}; }
  }

  function saveAll(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function getComments(blogId) {
    const all = loadAll();
    return all[blogId] || [];
  }

  function getAuthorName() {
    if (window.STATE && window.STATE.currentUser && window.STATE.currentUser.name) {
      return window.STATE.currentUser.name;
    }
    return 'Anonymous Traveler';
  }

  function getAuthorId() {
    if (window.STATE && window.STATE.currentUser && window.STATE.currentUser.email) {
      return window.STATE.currentUser.email;
    }
    return null;
  }

  function addComment(blogId, text) {
    const all = loadAll();
    if (!all[blogId]) all[blogId] = [];
    all[blogId].unshift({
      id: 'c-' + Date.now(),
      author: getAuthorName(),
      authorId: getAuthorId(),
      text,
      time: new Date().toISOString(),
      replies: []
    });
    saveAll(all);
  }

  function addReply(blogId, commentId, text) {
    const all = loadAll();
    const list = all[blogId] || [];
    const comment = list.find(c => c.id === commentId);
    if (!comment) return;
    comment.replies.push({
      author: getAuthorName(),
      authorId: getAuthorId(),
      text,
      time: new Date().toISOString()
    });
    saveAll(all);
  }

  function deleteComment(blogId, commentId) {
    const all = loadAll();
    all[blogId] = (all[blogId] || []).filter(c => c.id !== commentId);
    saveAll(all);
  }

  function timeAgo(iso) {
    const diffMs = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return mins + ' min ago';
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return hrs + ' hr ago';
    const days = Math.floor(hrs / 24);
    if (days < 30) return days + (days === 1 ? ' day ago' : ' days ago');
    const months = Math.floor(days / 30);
    return months + (months === 1 ? ' month ago' : ' months ago');
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function initials(name) {
    return (name || '?').trim().charAt(0).toUpperCase();
  }

  /* ── Figure out which blog is currently open ─────────────── */
  function getCurrentBlogId() {
    const titleEl = document.getElementById('blog-title');
    if (!titleEl || !window.STATE || !window.STATE.blogs) return null;
    const titleText = titleEl.textContent.trim();
    const blog = window.STATE.blogs.find(b => b.title === titleText);
    return blog ? blog.id : null;
  }

  let currentSort = 'newest';

  /* ── Build the section shell (once) ──────────────────────── */
  function buildSection() {
    if (document.getElementById('tt-blogc-section')) return;

    const article = document.querySelector('.single-blog-post');
    if (!article) return;

    const section = document.createElement('div');
    section.id = 'tt-blogc-section';
    section.className = 'tt-blogc-section';
    section.innerHTML = `
      <h3 class="tt-blogc-heading">💬 Discussion <span id="tt-blogc-heading-count">(0)</span></h3>
      <p class="tt-blogc-helper">Share your thoughts, ask a question, or help a fellow traveler in the comments below.</p>

      <div class="tt-blogc-composer">
        <span class="tt-blogc-composer-avatar" id="tt-blogc-composer-avatar">?</span>
        <div class="tt-blogc-composer-body">
          <textarea id="tt-blogc-input" rows="2" maxlength="600" placeholder="Write a comment..."></textarea>
          <div class="tt-blogc-composer-row">
            <span class="tt-blogc-char-count" id="tt-blogc-char-count">0 / 600</span>
            <button id="tt-blogc-post-btn" disabled>Post Comment</button>
          </div>
        </div>
      </div>

      <div class="tt-blogc-sort-row">
        <span class="tt-blogc-count" id="tt-blogc-count-label">0 comments</span>
        <select id="tt-blogc-sort-select">
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>

      <div id="tt-blogc-list" class="tt-blogc-list"></div>
    `;

    article.appendChild(section);

    const input = document.getElementById('tt-blogc-input');
    const postBtn = document.getElementById('tt-blogc-post-btn');
    const charCount = document.getElementById('tt-blogc-char-count');

    input.addEventListener('input', () => {
      charCount.textContent = `${input.value.length} / 600`;
      postBtn.disabled = input.value.trim().length === 0;
    });

    postBtn.addEventListener('click', () => {
      const text = input.value.trim();
      if (!text) return;
      const blogId = getCurrentBlogId();
      if (!blogId) return;

      addComment(blogId, text);
      input.value = '';
      charCount.textContent = '0 / 600';
      postBtn.disabled = true;
      renderList(blogId);

      if (typeof showToast === 'function') showToast('✅ Comment posted!', 'success');
    });

    document.getElementById('tt-blogc-sort-select').addEventListener('change', (e) => {
      currentSort = e.target.value;
      const blogId = getCurrentBlogId();
      if (blogId) renderList(blogId);
    });
  }

  /* ── Render comments for the active blog ─────────────────── */
  function renderList(blogId) {
    const listEl = document.getElementById('tt-blogc-list');
    const countLabel = document.getElementById('tt-blogc-count-label');
    const headingCount = document.getElementById('tt-blogc-heading-count');
    const composerAvatar = document.getElementById('tt-blogc-composer-avatar');
    if (!listEl || !blogId) return;

    composerAvatar.textContent = initials(getAuthorName());

    let comments = getComments(blogId).slice();
    const totalCount = comments.reduce((sum, c) => sum + 1 + c.replies.length, 0);

    if (currentSort === 'oldest') {
      comments = comments.slice().reverse();
    }

    countLabel.textContent = totalCount === 1 ? '1 comment' : `${totalCount} comments`;
    headingCount.textContent = `(${totalCount})`;

    if (comments.length === 0) {
      listEl.innerHTML = `<p class="tt-blogc-empty">No comments yet — be the first to start the discussion!</p>`;
      return;
    }

    const myAuthorId = getAuthorId();

    listEl.innerHTML = comments.map(c => `
      <div class="tt-blogc-item" data-comment-id="${c.id}">
        <span class="tt-blogc-avatar">${initials(c.author)}</span>
        <div class="tt-blogc-body">
          <div class="tt-blogc-item-head">
            <span class="tt-blogc-author">${escapeHtml(c.author)}</span>
            <span class="tt-blogc-time">${timeAgo(c.time)}</span>
          </div>
          <p class="tt-blogc-text">${escapeHtml(c.text)}</p>
          <div class="tt-blogc-actions">
            <button class="tt-blogc-reply-btn" data-comment-id="${c.id}">↩ Reply</button>
            ${(myAuthorId && c.authorId === myAuthorId) ? `<button class="tt-blogc-delete-btn" data-comment-id="${c.id}">Delete</button>` : ''}
          </div>

          <div class="tt-blogc-reply-input-wrap hidden" id="tt-blogc-reply-wrap-${c.id}">
            <input type="text" class="tt-blogc-reply-input" placeholder="Write a reply...">
            <button class="tt-blogc-reply-send" data-comment-id="${c.id}">Send</button>
          </div>

          ${c.replies.length > 0 ? `
            <div class="tt-blogc-replies">
              ${c.replies.map(r => `
                <div class="tt-blogc-reply-item">
                  <span class="tt-blogc-reply-avatar">${initials(r.author)}</span>
                  <div class="tt-blogc-reply-text-wrap">
                    <span class="tt-blogc-reply-author">${escapeHtml(r.author)}</span>
                    <span class="tt-blogc-reply-text">${escapeHtml(r.text)}</span>
                    <span class="tt-blogc-reply-time">${timeAgo(r.time)}</span>
                  </div>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>
      </div>
    `).join('');

    // Reply toggle
    listEl.querySelectorAll('.tt-blogc-reply-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-comment-id');
        document.getElementById('tt-blogc-reply-wrap-' + id).classList.toggle('hidden');
      });
    });

    // Reply send
    listEl.querySelectorAll('.tt-blogc-reply-send').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-comment-id');
        const wrap = document.getElementById('tt-blogc-reply-wrap-' + id);
        const input = wrap.querySelector('.tt-blogc-reply-input');
        const text = input.value.trim();
        if (!text) return;

        addReply(blogId, id, text);
        renderList(blogId);

        if (typeof showToast === 'function') showToast('✅ Reply posted!', 'success');
      });
    });

    // Delete
    listEl.querySelectorAll('.tt-blogc-delete-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-comment-id');
        deleteComment(blogId, id);
        renderList(blogId);

        if (typeof showToast === 'function') showToast('🗑️ Comment deleted', 'info');
      });
    });
  }

  /* ── Reset composer + load comments whenever a blog opens ── */
  function refreshForCurrentBlog() {
    buildSection();

    const blogId = getCurrentBlogId();
    if (!blogId) return;

    const input = document.getElementById('tt-blogc-input');
    const postBtn = document.getElementById('tt-blogc-post-btn');
    const charCount = document.getElementById('tt-blogc-char-count');
    if (input) {
      input.value = '';
      charCount.textContent = '0 / 600';
      postBtn.disabled = true;
    }

    currentSort = 'newest';
    const sortSelect = document.getElementById('tt-blogc-sort-select');
    if (sortSelect) sortSelect.value = 'newest';

    renderList(blogId);
  }

  /* ── Watch for the Blog Detail view becoming visible ─────── */
  function watchBlogDetailView() {
    const obs = new MutationObserver(() => {
      const view = document.getElementById('view-blog-detail');
      if (view && !view.classList.contains('hidden')) {
        setTimeout(refreshForCurrentBlog, 150);
      }
    });
    obs.observe(document.getElementById('view-container') || document.body, {
      attributes: true, subtree: true, attributeFilter: ['class']
    });
  }

  function init() {
    watchBlogDetailView();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();