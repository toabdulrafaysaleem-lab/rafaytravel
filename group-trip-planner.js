/* ============================================================
   Travel Trip — Live Group Trip Planner v1.0
   When planning a family/friends trip, create a shareable
   "Trip Room". All group members can come to the same link and
   vote on countries and hotels — all on one board, with live
   updates (BroadcastChannel + storage events for same-device/
   cross-tab sync, and polling to simulate cross-device sync,
   since there's no backend).
   ============================================================ */

(function () {
  'use strict';

  const STORAGE_PREFIX = 'tt-trip-room-';
  const CHANNEL_NAME = 'tt-trip-room-channel';
  let bc = null;
  try { bc = new BroadcastChannel(CHANNEL_NAME); } catch (e) { bc = null; }

  let currentRoomId = null;
  let pollTimer = null;

  // ── Room data shape ──
  // { id, name, createdAt, options: [{id, label, flag, votes: {voterName: 1}}], comments: [{author, text, time}] }

  function loadRoom(roomId) {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_PREFIX + roomId)) || null;
    } catch (e) { return null; }
  }

  function saveRoom(room) {
    localStorage.setItem(STORAGE_PREFIX + room.id, JSON.stringify(room));
    if (bc) {
      try { bc.postMessage({ type: 'update', roomId: room.id }); } catch (e) {}
    }
  }

  function genRoomId() {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  }

  function createRoom(name, optionCountries) {
    const room = {
      id: genRoomId(),
      name: name || 'Our Group Trip',
      createdAt: Date.now(),
      options: optionCountries.map(c => ({
        id: c.id, label: c.name, flag: c.flag, votes: {}
      })),
      comments: [],
    };
    saveRoom(room);
    return room;
  }

  // ── Voter identity (persisted locally per browser) ──
  function getVoterName() {
    let name = localStorage.getItem('tt-trip-voter-name');
    if (!name && window.STATE && window.STATE.currentUser) {
      name = window.STATE.currentUser.name;
      localStorage.setItem('tt-trip-voter-name', name);
    }
    return name;
  }

  function setVoterName(name) {
    localStorage.setItem('tt-trip-voter-name', name);
  }

  // ── Modal Shell ──
  function buildModal() {
    if (document.getElementById('tt-trip-overlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'tt-trip-overlay';
    overlay.className = 'hidden';
    overlay.innerHTML = `
      <div id="tt-trip-modal">
        <button id="tt-trip-close" title="Close">&times;</button>
        <div id="tt-trip-body"></div>
      </div>
    `;
    document.body.appendChild(overlay);

    document.getElementById('tt-trip-close').addEventListener('click', hideModal);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) hideModal(); });
  }

  function showModal() {
    buildModal();
    document.getElementById('tt-trip-overlay').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    renderEntryScreen();
  }

  function hideModal() {
    const overlay = document.getElementById('tt-trip-overlay');
    if (overlay) overlay.classList.add('hidden');
    document.body.style.overflow = '';
    stopPolling();
  }

  // ── Entry screen: create new room OR join existing via code ──
  function renderEntryScreen() {
    const body = document.getElementById('tt-trip-body');
    const hashRoomId = getRoomIdFromHash();

    body.innerHTML = `
      <div class="tt-trip-header">
        <h2>🗳️ Live Group Trip Planner</h2>
        <p>Choose a destination together with family or friends — vote on a shareable board.</p>
      </div>

      <div class="tt-trip-entry-grid">
        <div class="tt-trip-entry-card">
          <h4>✨ Create a New Trip Room</h4>
          <input type="text" id="tt-trip-name-input" placeholder="Trip name (e.g. Eid Family Trip)">
          <div id="tt-trip-country-picker"></div>
          <button id="tt-trip-create-btn" class="tt-trip-primary-btn">Create Room &rarr;</button>
        </div>

        <div class="tt-trip-entry-card">
          <h4>🔗 Join an Existing Room</h4>
          <input type="text" id="tt-trip-join-input" placeholder="Room Code (e.g. AB12CD)" value="${hashRoomId || ''}">
          <input type="text" id="tt-trip-join-name" placeholder="Your name">
          <button id="tt-trip-join-btn" class="tt-trip-secondary-btn">Join Room &rarr;</button>
        </div>
      </div>
    `;

    renderCountryPicker();

    document.getElementById('tt-trip-create-btn').addEventListener('click', handleCreateRoom);
    document.getElementById('tt-trip-join-btn').addEventListener('click', handleJoinRoom);

    // Auto-join if a room code is in URL hash
    if (hashRoomId && loadRoom(hashRoomId)) {
      const existingName = getVoterName();
      if (existingName) {
        joinAndShowBoard(hashRoomId);
      }
    }
  }

  let selectedCountryIds = new Set();

  function renderCountryPicker() {
    const picker = document.getElementById('tt-trip-country-picker');
    if (!picker || !window.STATE || !window.STATE.countries) return;

    selectedCountryIds = new Set();
    const countries = window.STATE.countries.slice(0, 20);

    picker.innerHTML = `
      <p class="tt-trip-picker-label">Which countries should be the options? (select 3-6)</p>
      <div class="tt-trip-picker-chips">
        ${countries.map(c => `
          <button class="tt-trip-picker-chip" data-id="${c.id}">${c.flag} ${c.name}</button>
        `).join('')}
      </div>
    `;

    picker.querySelectorAll('.tt-trip-picker-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const id = chip.getAttribute('data-id');
        if (selectedCountryIds.has(id)) {
          selectedCountryIds.delete(id);
          chip.classList.remove('selected');
        } else {
          if (selectedCountryIds.size >= 6) return;
          selectedCountryIds.add(id);
          chip.classList.add('selected');
        }
      });
    });
  }

  function handleCreateRoom() {
    const nameInput = document.getElementById('tt-trip-name-input');
    const tripName = nameInput.value.trim() || 'Our Group Trip';

    if (selectedCountryIds.size < 2) {
      if (typeof showToast === 'function') {
        showToast('⚠️ Select at least 2 countries!', 'error');
      }
      return;
    }

    const selected = window.STATE.countries.filter(c => selectedCountryIds.has(c.id));
    const room = createRoom(tripName, selected);

    // Ask creator's name
    let voterName = getVoterName();
    if (!voterName) {
      voterName = prompt('Your name? (so your vote can be identified)') || 'Trip Organizer';
      setVoterName(voterName);
    }

    joinAndShowBoard(room.id);
  }

  function handleJoinRoom() {
    const codeInput = document.getElementById('tt-trip-join-input');
    const nameInput = document.getElementById('tt-trip-join-name');
    const code = codeInput.value.trim().toUpperCase();
    const voterName = nameInput.value.trim();

    if (!code || !loadRoom(code)) {
      if (typeof showToast === 'function') {
        showToast('❌ Room code not found — please check it.', 'error');
      }
      return;
    }

    if (!voterName) {
      if (typeof showToast === 'function') {
        showToast('⚠️ Enter your name to join.', 'error');
      }
      return;
    }

    setVoterName(voterName);
    joinAndShowBoard(code);
  }

  function getRoomIdFromHash() {
    const match = window.location.hash.match(/trip-room=([A-Z0-9]+)/i);
    return match ? match[1].toUpperCase() : null;
  }

  function joinAndShowBoard(roomId) {
    currentRoomId = roomId;
    window.location.hash = 'trip-room=' + roomId;
    renderBoard(roomId);
    startPolling(roomId);
  }

  // ── Voting Board ──
  function renderBoard(roomId) {
    const room = loadRoom(roomId);
    const body = document.getElementById('tt-trip-body');
    if (!room) {
      body.innerHTML = `<p class="tt-trip-error">Room not found.</p>`;
      return;
    }

    const voterName = getVoterName() || 'Anonymous';
    const shareUrl = window.location.origin + window.location.pathname + '#trip-room=' + room.id;

    const totalVotes = room.options.reduce((sum, o) => sum + Object.keys(o.votes).length, 0);
    const sortedOptions = [...room.options].sort((a, b) => Object.keys(b.votes).length - Object.keys(a.votes).length);
    const leaderId = totalVotes > 0 ? sortedOptions[0].id : null;

    body.innerHTML = `
      <div class="tt-trip-board-header">
        <div>
          <h2>${room.name}</h2>
          <p class="tt-trip-room-code">Room Code: <strong>${room.id}</strong> &bull; Voting as <strong>${voterName}</strong></p>
        </div>
        <button id="tt-trip-share-btn" class="tt-trip-share-btn">🔗 Copy Share Link</button>
      </div>

      <div class="tt-trip-options-list">
        ${sortedOptions.map(opt => {
          const voteCount = Object.keys(opt.votes).length;
          const pct = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0;
          const hasVoted = !!opt.votes[voterName];
          const isLeader = opt.id === leaderId && totalVotes > 0;
          return `
            <div class="tt-trip-option ${isLeader ? 'leading' : ''}">
              <div class="tt-trip-option-top">
                <span class="tt-trip-option-label">${opt.flag} ${opt.label} ${isLeader ? '<span class="tt-trip-crown">👑</span>' : ''}</span>
                <span class="tt-trip-option-count">${voteCount} vote${voteCount !== 1 ? 's' : ''}</span>
              </div>
              <div class="tt-trip-bar-track">
                <div class="tt-trip-bar-fill" style="width:${pct}%"></div>
              </div>
              <button class="tt-trip-vote-btn ${hasVoted ? 'voted' : ''}" data-option-id="${opt.id}">
                ${hasVoted ? '✔ Voted' : '👍 Vote'}
              </button>
            </div>
          `;
        }).join('')}
      </div>

      <div class="tt-trip-comments-section">
        <h4>💬 Group Discussion</h4>
        <div class="tt-trip-comments-feed" id="tt-trip-comments-feed">
          ${room.comments.length === 0
            ? '<p class="tt-trip-empty">No comments yet — start the discussion!</p>'
            : room.comments.map(c => `
                <div class="tt-trip-comment">
                  <span class="tt-trip-comment-author">${c.author}:</span>
                  <span class="tt-trip-comment-text">${escapeHtml(c.text)}</span>
                </div>
              `).join('')
          }
        </div>
        <div class="tt-trip-comment-input-row">
          <input type="text" id="tt-trip-comment-input" placeholder="Share your thoughts...">
          <button id="tt-trip-comment-send">Send</button>
        </div>
      </div>

      <button id="tt-trip-leave-btn" class="tt-trip-leave-btn">&larr; New Room / Leave</button>
    `;

    // Vote handlers
    body.querySelectorAll('.tt-trip-vote-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        toggleVote(room.id, btn.getAttribute('data-option-id'), voterName);
      });
    });

    // Share button
    document.getElementById('tt-trip-share-btn').addEventListener('click', () => {
      copyToClipboard(shareUrl);
      if (typeof showToast === 'function') {
        showToast('🔗 Link copy ho gaya — group ko bhej do!', 'success');
      }
    });

    // Comment send
    document.getElementById('tt-trip-comment-send').addEventListener('click', () => {
      const input = document.getElementById('tt-trip-comment-input');
      const text = input.value.trim();
      if (!text) return;
      const r = loadRoom(room.id);
      r.comments.push({ author: voterName, text, time: Date.now() });
      saveRoom(r);
      input.value = '';
      renderBoard(room.id);
    });

    document.getElementById('tt-trip-comment-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') document.getElementById('tt-trip-comment-send').click();
    });

    // Leave
    document.getElementById('tt-trip-leave-btn').addEventListener('click', () => {
      stopPolling();
      window.location.hash = '';
      renderEntryScreen();
    });
  }

  function toggleVote(roomId, optionId, voterName) {
    const room = loadRoom(roomId);
    if (!room) return;
    const opt = room.options.find(o => o.id === optionId);
    if (!opt) return;

    if (opt.votes[voterName]) {
      delete opt.votes[voterName];
    } else {
      // Remove this voter's vote from other options first (one vote per person)
      room.options.forEach(o => { delete o.votes[voterName]; });
      opt.votes[voterName] = 1;
    }

    saveRoom(room);
    renderBoard(roomId);
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }

  // ── Live sync: poll localStorage + listen to BroadcastChannel ──
  function startPolling(roomId) {
    stopPolling();
    pollTimer = setInterval(() => {
      const overlay = document.getElementById('tt-trip-overlay');
      if (overlay && !overlay.classList.contains('hidden') && currentRoomId === roomId) {
        renderBoard(roomId);
      }
    }, 4000);
  }

  function stopPolling() {
    if (pollTimer) clearInterval(pollTimer);
    pollTimer = null;
  }

  if (bc) {
    bc.onmessage = (e) => {
      if (e.data && e.data.type === 'update' && e.data.roomId === currentRoomId) {
        const overlay = document.getElementById('tt-trip-overlay');
        if (overlay && !overlay.classList.contains('hidden')) {
          renderBoard(currentRoomId);
        }
      }
    };
  }

  window.addEventListener('storage', (e) => {
    if (e.key && e.key.startsWith(STORAGE_PREFIX) && currentRoomId) {
      const overlay = document.getElementById('tt-trip-overlay');
      if (overlay && !overlay.classList.contains('hidden')) {
        renderBoard(currentRoomId);
      }
    }
  });

  // ── Floating Trigger Button ──
  function injectTriggerButton() {
    if (document.getElementById('tt-trip-fab')) return;

    const btn = document.createElement('button');
    btn.id = 'tt-trip-fab';
    btn.title = 'Group Trip Planner — vote together!';
    btn.innerHTML = `
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
        <circle cx="9" cy="7" r="4"/>
        <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
        <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
      </svg>
      <span class="tt-trip-fab-label">Plan Together</span>
    `;
    btn.addEventListener('click', showModal);
    document.body.appendChild(btn);
  }

  function init() {
    // injectTriggerButton(); // "Plan Together" floating button permanently removed

    // If URL already has a room hash on load, open the planner directly
    if (getRoomIdFromHash()) {
      setTimeout(() => {
        if (loadRoom(getRoomIdFromHash())) showModal();
      }, 1200);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();