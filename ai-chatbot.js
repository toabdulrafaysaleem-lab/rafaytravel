/* ============================================================
   Travel Trip — AI Chat Assistant v1.0
   Captain Zafar (travel-buddy.js) ki jagah replace karta hai —
   ek proper conversational assistant jo visa, packages, hotels,
   booking, emergency jaise common sawaalon ka jawaab deta hai,
   aur seedha destinations/emergency/support tak navigate kar
   sakta hai. Site pure front-end hai (koi backend/LLM API nahi),
   isliye ye ek smart rule-based engine hai — natural typing
   feel, quick actions, aur session memory ke saath.

   ⚠️ IMPORTANT: index.html mein travel-buddy.js (Captain Zafar)
   ka <script> tag HATA dena — dono ek hi jagah (bottom-right)
   overlap karenge warna.

   INDEX.HTML mein </body> se pehle, app.js ke BAAD add karo:
   <script src="ai-chatbot.js"></script>
   Aur </head> se pehle style.css ke BAAD:
   <link rel="stylesheet" href="ai-chatbot.css">
   ============================================================ */

(function () {
  'use strict';

  const HISTORY_KEY = 'tt-ai-chat-history';

  const QUICK_REPLIES = [
    { label: '🌍 Explore Destinations', action: () => { if (typeof navigateTo === 'function') navigateTo('destinations'); closeChat(); } },
    { label: '💰 Packages & Pricing', reply: 'packages' },
    { label: '🛂 Visa Help', reply: 'visa' },
    { label: '🆘 Emergency', action: () => { document.getElementById('nav-sos-link')?.click(); closeChat(); } },
  ];

  const RULES = [
    { keys: ['visa', 'wiza'], reply: "We help with visa guidance for study-abroad destinations like Germany. Once you book, our team issues and tracks your visa status right on your 'My Bookings' page. Want country-specific requirements? Just tell me which country!\n\n(Visa ke liye — booking ke baad hum aapka visa issue aur track karte hain 'My Bookings' page par. Konsi country ke liye chahiye?)" },
    { keys: ['price', 'cost', 'fee', 'package', 'pricing', 'qeemat', 'keemat', 'kitna', 'kitne paise', 'rate', 'cheap', 'affordable', 'sasta'], reply: "We offer 3 package types: 🎓 Student, 👨‍👩‍👧 Family, and 👥 Friends — prices vary by destination. Open any country's page to see exact pricing.\n\n(Hamare 3 packages hain — Student, Family, Friends. Exact price dekhne ke liye kisi bhi country ka page kholein.)" },
    { keys: ['refund', 'cancel', 'cancellation', 'wapis', 'paisa wapis', 'cancel karna'], reply: "You can request a booking cancellation from 'My Bookings'. Our team reviews requests and processes refunds per our policy.\n\n(Booking cancel karne ke liye 'My Bookings' page se request bhejein, hamari team review kar ke refund process karegi.)" },
    { keys: ['hotel', 'stay', 'accommodation', 'rehne ki jaga', 'rehnay ki jga', 'hotel kahan'], reply: "Every destination page shows verified 5-star hotel options with rooms, pools, and direct booking contacts.\n\n(Har country ke page par verified 5-star hotels dikhte hain — rooms, pools, direct contact ke saath.)" },
    { keys: ['college', 'university', 'study', 'parhai', 'parhna', 'admission'], reply: "For study-abroad destinations like Germany 🇩🇪, we list partner universities right on the country page.\n\n(Study-abroad countries jaise Germany ke page par partner universities ki list milti hai.)" },
    { keys: ['book', 'booking', 'reserve', 'book karna', 'booking kaise'], reply: "To book: open any country → choose a package → pick your dates → confirm payment.\n\n(Booking karne ke liye: koi country kholein → package choose karein → dates select karein → payment confirm karein.)" },
    { keys: ['emergency', 'sos', 'help me', 'danger', 'madad', 'khatra'], reply: "If this is a real emergency, please tap the 🆘 Emergency link in the navbar right now for local emergency numbers and 24/7 support.\n\n(Agar asli emergency hai, to abhi navbar mein 🆘 Emergency link par tap karein.)" },
    { keys: ['currency', 'exchange', 'pkr', 'usd', 'paise', 'rupay'], reply: "Every country page shows live exchange rates — you can also toggle prices between USD and PKR using the navbar switch.\n\n(Har country page par live exchange rate milti hai, aur navbar se USD/PKR switch kar sakte hain.)" },
    { keys: ['contact', 'support', 'raabta', 'rabta'], reply: "You can reach our team via the Contact page for any questions.\n\n(Contact page se hamse rabta karein.)" },
    { keys: ['pack', 'packing', 'luggage', 'saman', 'samaan'], reply: "Open any country page and tap '🎒 Generate My Packing List' — it auto-builds a checklist based on your destination.\n\n(Kisi bhi country page par '🎒 Generate My Packing List' tap karein — automatic checklist ban jayegi.)" },
    { keys: ['hi', 'hello', 'hey', 'salam', 'assalam', 'aoa'], reply: "Hey! 👋 How can I help with your trip planning today?\n\n(Aapki trip planning mein kis tarah madad kar sakta hoon?)" },
    { keys: ['thank', 'thanks', 'shukriya', 'shukria'], reply: "You're very welcome! Safe travels! ✈️ (Khush safar!)" },
    { keys: ['who are you', 'your name', 'what are you', 'kon ho', 'kaun ho', 'tum kon'], reply: "I'm the Travel Trip AI Assistant — here to help you plan your trip! (Main Travel Trip ka AI Assistant hoon, trip planning mein madad ke liye.)" },
    { keys: ['explore', 'guide', 'plan', 'destination', 'country', 'trip', 'where to go', 'kahan jaun'], reply: "Head to the 'Destinations' page to explore all 20 countries with packages, hotels, and pricing — or tap 'Explore Destinations' below!\n\n(Destinations page par jayein — wahan 20 countries, packages, hotels, aur pricing sab mil jayega.)" },
  ];

  const BOT_SVG = '<svg viewBox="0 0 24 24"><rect x="4" y="8" width="16" height="12" rx="3"/><circle cx="9" cy="14" r="1.3" fill="#020c1b" stroke="none"/><circle cx="15" cy="14" r="1.3" fill="#020c1b" stroke="none"/><path d="M9 18h6" stroke-linecap="round"/><line x1="12" y1="8" x2="12" y2="4"/><circle cx="12" cy="3" r="1.4"/></svg>';

  function loadHistory() {
    try { return JSON.parse(sessionStorage.getItem(HISTORY_KEY)) || []; }
    catch (e) { return []; }
  }
  function saveHistory(list) {
    sessionStorage.setItem(HISTORY_KEY, JSON.stringify(list));
  }

  function buildWidget() {
    if (document.getElementById('tt-ai-bubble')) return;

    const bubble = document.createElement('button');
    bubble.id = 'tt-ai-bubble';
    bubble.title = 'Chat with Travel Trip AI';
    bubble.innerHTML = `${BOT_SVG}<span class="tt-ai-dot" id="tt-ai-dot"></span>`;
    document.body.appendChild(bubble);

    const win = document.createElement('div');
    win.id = 'tt-ai-window';
    win.className = 'hidden';
    win.innerHTML = `
      <div class="tt-ai-header">
        <div class="tt-ai-header-avatar">🤖</div>
        <div class="tt-ai-header-info">
          <div class="tt-ai-header-name">Travel Trip AI Assistant</div>
          <div class="tt-ai-header-status"><span class="tt-ai-pulse-dot"></span> Online now</div>
        </div>
        <button class="tt-ai-close-btn" id="tt-ai-close-btn">&times;</button>
      </div>
      <div class="tt-ai-messages" id="tt-ai-messages"></div>
      <div class="tt-ai-quick-replies" id="tt-ai-quick-replies"></div>
      <div class="tt-ai-input-row">
        <input type="text" id="tt-ai-input" placeholder="Ask me anything about your trip...">
        <button id="tt-ai-send-btn">➤</button>
      </div>
    `;
    document.body.appendChild(win);

    bubble.addEventListener('click', toggleChat);
    document.getElementById('tt-ai-close-btn').addEventListener('click', closeChat);
    document.getElementById('tt-ai-send-btn').addEventListener('click', sendUserMessage);
    document.getElementById('tt-ai-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') sendUserMessage();
    });

    renderQuickReplies();
    restoreOrGreet();
  }

  function restoreOrGreet() {
    const history = loadHistory();
    if (history.length === 0) {
      addMessage('bot', "Hi! I'm your Travel Trip AI Assistant 🤖✈️ Ask me about visas, packages, hotels, or bookings — in English or Roman Urdu! (Aap Urdu ya English, dono mein pooch sakte hain)", false);
    } else {
      history.forEach(m => addMessage(m.role, m.text, false));
    }
  }

  function renderQuickReplies() {
    const wrap = document.getElementById('tt-ai-quick-replies');
    wrap.innerHTML = '';
    QUICK_REPLIES.forEach(q => {
      const btn = document.createElement('button');
      btn.className = 'tt-ai-quick-btn';
      btn.textContent = q.label;
      btn.addEventListener('click', () => {
        addMessage('user', q.label);
        if (q.action) { q.action(); return; }
        respondTo(q.reply);
      });
      wrap.appendChild(btn);
    });
  }

  function toggleChat() {
    const win = document.getElementById('tt-ai-window');
    const isHidden = win.classList.contains('hidden');
    if (isHidden) {
      win.classList.remove('hidden');
      document.getElementById('tt-ai-dot')?.classList.add('hidden');
      document.getElementById('tt-ai-input')?.focus();
    } else {
      win.classList.add('hidden');
    }
  }
  function closeChat() {
    document.getElementById('tt-ai-window')?.classList.add('hidden');
  }

  function addMessage(role, text, persist) {
    const list = document.getElementById('tt-ai-messages');
    if (!list) return;
    const el = document.createElement('div');
    el.className = 'tt-ai-msg ' + (role === 'user' ? 'user' : 'bot');
    el.textContent = text;
    list.appendChild(el);
    list.scrollTop = list.scrollHeight;

    if (persist !== false) {
      const history = loadHistory();
      history.push({ role, text });
      saveHistory(history.slice(-40));
    }
  }

  function showTyping() {
    const list = document.getElementById('tt-ai-messages');
    const el = document.createElement('div');
    el.className = 'tt-ai-typing';
    el.id = 'tt-ai-typing-indicator';
    el.innerHTML = '<span></span><span></span><span></span>';
    list.appendChild(el);
    list.scrollTop = list.scrollHeight;
  }
  function hideTyping() {
    document.getElementById('tt-ai-typing-indicator')?.remove();
  }

  function levenshtein(a, b) {
    const m = a.length, n = b.length;
    if (m === 0) return n;
    if (n === 0) return m;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,      // deletion
          dp[i][j - 1] + 1,      // insertion
          dp[i - 1][j - 1] + cost // substitution
        );
      }
    }
    return dp[m][n];
  }

  function wordCloseToKeyword(word, keyword) {
    if (word.length < 3 || keyword.length < 3) return word === keyword;
    // allow more typo slack on longer words
    const threshold = keyword.length <= 5 ? 1 : 2;
    return levenshtein(word, keyword) <= threshold;
  }

  function matchRule(text) {
    const lower = text.toLowerCase().replace(/[^\w\s]/g, ' ');

    // 1) Fast pass: exact substring match (handles multi-word phrases like "book karna")
    for (const rule of RULES) {
      if (rule.keys.some(k => lower.includes(k))) return rule.reply;
    }

    // 2) Fuzzy pass: catches typos like "pakeges" -> "package"
    const words = lower.split(/\s+/).filter(Boolean);
    for (const rule of RULES) {
      for (const key of rule.keys) {
        if (key.includes(' ')) continue; // fuzzy match only makes sense for single words
        if (words.some(w => wordCloseToKeyword(w, key))) return rule.reply;
      }
    }

    return null;
  }

  function respondTo(userText) {
    showTyping();
    setTimeout(() => {
      hideTyping();
      const reply = matchRule(userText) ||
        "I'm not fully sure about that one yet — try a quick option below, or check the Contact page for more help.\n\n(Mujhe ye samajh nahi aaya — neeche koi option try karein, ya Contact page dekhein.)";
      addMessage('bot', reply);
    }, 500 + Math.random() * 450);
  }

  function sendUserMessage() {
    const input = document.getElementById('tt-ai-input');
    const text = input.value.trim();
    if (!text) return;
    addMessage('user', text);
    input.value = '';
    respondTo(text);
  }

  function init() {
    buildWidget();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();