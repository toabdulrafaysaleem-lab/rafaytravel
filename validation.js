/* ============================================================
   Travel Trip — COMPLETE VALIDATION ENGINE v1.0
   Real-time + submit validation for every form
   
   Add this right before </body> in INDEX.HTML:
   <script src="validation.js"></script>
   ============================================================ */

(function () {
  'use strict';

  /* ============================================================
     CSS — Error/Success field styles + shake animation
  ============================================================ */
  const css = document.createElement('style');
  css.textContent = `
    /* Field states */
    .tt-field-error input,
    .tt-field-error select,
    .tt-field-error textarea {
      border-color: #ef4444 !important;
      box-shadow: 0 0 0 3px rgba(239,68,68,0.15) !important;
      background: rgba(239,68,68,0.04) !important;
    }
    .tt-field-ok input,
    .tt-field-ok select,
    .tt-field-ok textarea {
      border-color: #10b981 !important;
      box-shadow: 0 0 0 3px rgba(16,185,129,0.12) !important;
    }

    /* Error message */
    .tt-err-msg {
      font-size: 0.75rem;
      color: #ef4444;
      margin-top: 4px;
      display: flex;
      align-items: center;
      gap: 4px;
      animation: ttErrFadeIn 0.25s ease;
    }
    @keyframes ttErrFadeIn {
      from { opacity:0; transform:translateY(-4px); }
      to   { opacity:1; transform:translateY(0); }
    }

    /* Checkmark for valid */
    .tt-field-ok .form-group-label::after,
    .tt-field-ok label::after {
      content: ' ✓';
      color: #10b981;
      font-size: 0.8rem;
      font-weight: 700;
    }

    /* Shake animation on submit error */
    @keyframes ttShake {
      0%,100%{ transform: translateX(0); }
      15%    { transform: translateX(-7px); }
      30%    { transform: translateX(7px); }
      45%    { transform: translateX(-5px); }
      60%    { transform: translateX(5px); }
      75%    { transform: translateX(-3px); }
      90%    { transform: translateX(3px); }
    }
    .tt-shake {
      animation: ttShake 0.45s cubic-bezier(0.36,0.07,0.19,0.97) both;
    }

    /* Password strength bar */
    #tt-pwd-strength-bar-wrap {
      margin-top: 6px;
      height: 4px;
      background: rgba(255,255,255,0.08);
      border-radius: 4px;
      overflow: hidden;
    }
    #tt-pwd-strength-bar {
      height: 100%;
      border-radius: 4px;
      transition: width 0.35s ease, background 0.35s ease;
      width: 0%;
    }
    #tt-pwd-strength-label {
      font-size: 0.7rem;
      margin-top: 4px;
      font-weight: 600;
      transition: color 0.3s ease;
    }

    /* Character counter */
    .tt-char-count {
      font-size: 0.68rem;
      color: var(--text-muted, #64748b);
      float: right;
      margin-top: 3px;
    }
    .tt-char-count.near  { color: #f59e0b; }
    .tt-char-count.over  { color: #ef4444; }

    /* Submit button loading spinner */
    .tt-btn-loading {
      position: relative;
      pointer-events: none;
      opacity: 0.8;
    }
    .tt-btn-loading::after {
      content: '';
      position: absolute;
      right: 14px;
      top: 50%;
      transform: translateY(-50%);
      width: 14px;
      height: 14px;
      border: 2px solid rgba(255,255,255,0.4);
      border-top-color: #fff;
      border-radius: 50%;
      animation: ttSpin 0.65s linear infinite;
    }
    @keyframes ttSpin { to { transform: translateY(-50%) rotate(360deg); } }

    /* Passport number format hint */
    .tt-format-hint {
      font-size: 0.68rem;
      color: var(--text-muted, #64748b);
      margin-top: 3px;
    }

    /* Card number auto spacing */
    #pay-card-number { letter-spacing: 0.1em; }
  `;
  document.head.appendChild(css);

  /* ============================================================
     UTILITY FUNCTIONS
  ============================================================ */
  const $ = (id) => document.getElementById(id);
  const emailRe  = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const phoneRe  = /^(\+92|0)(3\d{9}|[0-9]{9,10})$/;
  const passRe   = /^[A-Z]{2}\d{6,7}$/i;       // e.g. AB1234567

  function getWrap(input) {
    return input.closest('.form-group') || input.parentElement;
  }

  function setError(input, msg) {
    const wrap = getWrap(input);
    wrap.classList.remove('tt-field-ok');
    wrap.classList.add('tt-field-error');
    // Remove old msg
    wrap.querySelector('.tt-err-msg')?.remove();
    const el = document.createElement('div');
    el.className = 'tt-err-msg';
    el.innerHTML = `<span>⚠️</span><span>${msg}</span>`;
    input.after(el);
  }

  function setOk(input) {
    const wrap = getWrap(input);
    wrap.classList.remove('tt-field-error');
    wrap.classList.add('tt-field-ok');
    wrap.querySelector('.tt-err-msg')?.remove();
  }

  function clearState(input) {
    const wrap = getWrap(input);
    wrap.classList.remove('tt-field-error', 'tt-field-ok');
    wrap.querySelector('.tt-err-msg')?.remove();
  }

  function shake(el) {
    el.classList.remove('tt-shake');
    void el.offsetWidth; // reflow
    el.classList.add('tt-shake');
    setTimeout(() => el.classList.remove('tt-shake'), 500);
  }

  /* Validate single input, return true if valid */
  function validateInput(input, rules = {}) {
    const val = input.value.trim();

    if (rules.required && !val) {
      setError(input, rules.emptyMsg || 'This field cannot be left empty');
      return false;
    }
    if (!val) { clearState(input); return true; } // optional empty = ok

    if (rules.minLen && val.length < rules.minLen) {
      setError(input, `Minimum ${rules.minLen} characters required`);
      return false;
    }
    if (rules.maxLen && val.length > rules.maxLen) {
      setError(input, `Maximum ${rules.maxLen} characters allowed`);
      return false;
    }
    if (rules.email && !emailRe.test(val)) {
      setError(input, 'Enter a valid email — e.g. name@domain.com');
      return false;
    }
    if (rules.phone && !phoneRe.test(val.replace(/[\s-]/g, ''))) {
      setError(input, 'Enter a valid Pakistan number — e.g. +92 300 1234567');
      return false;
    }
    if (rules.passport && !passRe.test(val)) {
      setError(input, 'Passport format: 2 letters + 6-7 numbers — e.g. AB1234567');
      return false;
    }
    if (rules.pattern && !rules.pattern.test(val)) {
      setError(input, rules.patternMsg || 'Format is not correct');
      return false;
    }
    if (rules.custom) {
      const customErr = rules.custom(val);
      if (customErr) { setError(input, customErr); return false; }
    }
    setOk(input);
    return true;
  }

  /* Live (blur + input) validation */
  function liveValidate(input, rules) {
    input.addEventListener('blur', () => validateInput(input, rules));
    input.addEventListener('input', () => {
      if (getWrap(input).classList.contains('tt-field-error')) {
        validateInput(input, rules);
      }
    });
  }

  /* ============================================================
     PASSWORD STRENGTH METER
  ============================================================ */
  function initPasswordStrength(inputId) {
    const input = $(inputId);
    if (!input) return;

    const wrap = getWrap(input);
    const barWrap = document.createElement('div');
    barWrap.id = 'tt-pwd-strength-bar-wrap';
    barWrap.innerHTML = '<div id="tt-pwd-strength-bar"></div>';
    const label = document.createElement('div');
    label.id = 'tt-pwd-strength-label';

    input.after(label);
    input.after(barWrap);

    input.addEventListener('input', () => {
      const val = input.value;
      let score = 0;
      if (val.length >= 6)  score++;
      if (val.length >= 10) score++;
      if (/[A-Z]/.test(val)) score++;
      if (/[0-9]/.test(val)) score++;
      if (/[^A-Za-z0-9]/.test(val)) score++;

      const bar = $('tt-pwd-strength-bar');
      const lbl = $('tt-pwd-strength-label');
      const levels = [
        { w:'0%',   bg:'transparent', text:'',              color:'' },
        { w:'20%',  bg:'#ef4444',     text:'Weak 😟',     color:'#ef4444' },
        { w:'40%',  bg:'#f97316',     text:'A Bit Weak',  color:'#f97316' },
        { w:'60%',  bg:'#f59e0b',     text:'Okay 👌',  color:'#f59e0b' },
        { w:'80%',  bg:'#84cc16',     text:'Good ✓',    color:'#84cc16' },
        { w:'100%', bg:'#10b981',     text:'Very Strong 🔒', color:'#10b981' },
      ];
      const l = levels[score];
      bar.style.width = l.w;
      bar.style.background = l.bg;
      lbl.textContent = l.text;
      lbl.style.color = l.color;
    });
  }

  /* ============================================================
     SHOW/HIDE PASSWORD TOGGLE
  ============================================================ */
  function addShowHide(inputId, topPos) {
    const input = $(inputId);
    if (!input || input.dataset.showhide) return;
    input.dataset.showhide = '1';

    const eyeOpen = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:18px;height:18px;display:block;"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
    const eyeClosed = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:18px;height:18px;display:block;"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.innerHTML = eyeOpen;
    btn.style.cssText = `
      position:absolute; right:12px; top:${topPos || '50%'}; transform:translateY(-50%);
      background:none; border:none; cursor:pointer;
      color:var(--text-muted,#64748b);
      padding:0; display:flex; align-items:center; justify-content:center;
      transition: color 0.2s;
    `;
    btn.onmouseover = () => btn.style.color = 'var(--accent-color,#64ffda)';
    btn.onmouseout  = () => btn.style.color = 'var(--text-muted,#64748b)';

    const wrap = getWrap(input);
    wrap.style.position = 'relative';
    input.style.paddingRight = '42px';
    wrap.appendChild(btn);

    btn.addEventListener('click', () => {
      if (input.type === 'password') {
        input.type = 'text';
        btn.innerHTML = eyeClosed;
      } else {
        input.type = 'password';
        btn.innerHTML = eyeOpen;
      }
      input.focus();
    });
  }

  /* ============================================================
     CHARACTER COUNTER for textareas
  ============================================================ */
  function addCharCounter(textareaId, max) {
    const ta = $(textareaId);
    if (!ta) return;
    const counter = document.createElement('div');
    counter.className = 'tt-char-count';
    counter.textContent = `0 / ${max}`;
    ta.after(counter);
    ta.addEventListener('input', () => {
      const len = ta.value.length;
      counter.textContent = `${len} / ${max}`;
      counter.classList.toggle('near', len > max * 0.8 && len <= max);
      counter.classList.toggle('over', len > max);
    });
  }

  /* ============================================================
     CARD NUMBER AUTO FORMAT (4242 4242 4242 4242)
  ============================================================ */
  function initCardNumberFormat() {
    const input = document.querySelector('#pay-pane-card input[placeholder*="4242"]');
    if (!input) return;
    input.id = 'pay-card-number';
    input.maxLength = 19;
    input.addEventListener('input', () => {
      let val = input.value.replace(/\D/g, '').slice(0, 16);
      val = val.match(/.{1,4}/g)?.join(' ') || val;
      input.value = val;
    });
  }

  /* ============================================================
     EXPIRY DATE FORMAT MM/YY
  ============================================================ */
  function initExpiryFormat() {
    const input = document.querySelector('#pay-pane-card input[placeholder="MM/YY"]');
    if (!input) return;
    input.maxLength = 5;
    input.addEventListener('input', () => {
      let val = input.value.replace(/\D/g, '').slice(0, 4);
      if (val.length >= 3) val = val.slice(0,2) + '/' + val.slice(2);
      input.value = val;
    });
  }

  /* ============================================================
     PHONE NUMBER FORMAT
  ============================================================ */
  function initPhoneFormat(inputId) {
    const input = $(inputId);
    if (!input) return;
    // Add hint below
    const hint = document.createElement('div');
    hint.className = 'tt-format-hint';
    hint.textContent = '📱 Format: +92 300 1234567 ya 03001234567';
    input.after(hint);
  }

  /* ============================================================
     1. LOGIN FORM VALIDATION
  ============================================================ */
  function initLoginValidation() {
    const form = $('login-form');
    if (!form) return;

    const emailInput = $('login-email');
    const passInput  = $('login-password');

    addShowHide('login-password', 'calc(50% + 12px)');

    liveValidate(emailInput, {
      required: true,
      emptyMsg: 'Enter your email address',
      email: true,
    });
    liveValidate(passInput, {
      required: true,
      emptyMsg: 'Enter your password',
      minLen: 6,
    });

    // Override existing submit handler
    form.addEventListener('submit', (e) => {
      const v1 = validateInput(emailInput, { required:true, email:true, emptyMsg:'Enter email' });
      const v2 = validateInput(passInput,  { required:true, minLen:6, emptyMsg:'Enter your password' });
      if (!v1 || !v2) {
        e.stopImmediatePropagation();
        shake(form);
      }
    }, true); // capture = true (runs before app.js handler)
  }

  /* ============================================================
     2. SIGNUP FORM VALIDATION
  ============================================================ */
  function initSignupValidation() {
    const form = $('signup-form');
    if (!form) return;

    const nameInput  = $('signup-name');
    const emailInput = $('signup-email');
    const passInput  = $('signup-password');

    addShowHide('signup-password');
    initPasswordStrength('signup-password');

    liveValidate(nameInput, {
      required: true,
      emptyMsg: 'Enter your full name',
      minLen: 3,
      custom: (v) => /\d/.test(v) ? 'Name cannot contain numbers!' : null,
    });
    liveValidate(emailInput, {
      required: true,
      emptyMsg: 'Enter your email address',
      email: true,
    });
    liveValidate(passInput, {
      required: true,
      emptyMsg: 'Create a password',
      minLen: 6,
    });

    form.addEventListener('submit', (e) => {
      const v1 = validateInput(nameInput,  { required:true, minLen:3, emptyMsg:'Enter name', custom:(v)=>/\d/.test(v)?'Name cannot contain numbers!':null });
      const v2 = validateInput(emailInput, { required:true, email:true, emptyMsg:'Enter email' });
      const v3 = validateInput(passInput,  { required:true, minLen:6, emptyMsg:'Enter password (6+ characters)' });
      if (!v1 || !v2 || !v3) {
        e.stopImmediatePropagation();
        shake(form);
      }
    }, true);
  }

  /* ============================================================
     3. ADMIN LOGIN VALIDATION
  ============================================================ */
  function initAdminLoginValidation() {
    const form = $('admin-login-form');
    if (!form) return;

    const emailInput = $('admin-login-email');
    const passInput  = $('admin-login-password');

    addShowHide('admin-login-password', 'calc(50% + 12px)');

    liveValidate(emailInput, { required:true, email:true, emptyMsg:'Enter admin email' });
    liveValidate(passInput,  { required:true, minLen:6,   emptyMsg:'Enter admin password' });

    form.addEventListener('submit', (e) => {
      const v1 = validateInput(emailInput, { required:true, email:true, emptyMsg:'Enter admin email' });
      const v2 = validateInput(passInput,  { required:true, minLen:6,   emptyMsg:'Enter your password' });
      if (!v1 || !v2) {
        e.stopImmediatePropagation();
        shake(form);
      }
    }, true);
  }

  /* ============================================================
     4. CONTACT FORM VALIDATION
  ============================================================ */
  function initContactValidation() {
    const form = $('contact-form');
    if (!form) return;

    const nameInput    = $('contact-name');
    const emailInput   = $('contact-email');
    const phoneInput   = $('contact-phone');
    const messageInput = $('contact-message');

    initPhoneFormat('contact-phone');
    addCharCounter('contact-message', 500);

    liveValidate(nameInput, {
      required: true,
      emptyMsg: 'Enter your name',
      minLen: 3,
      custom: (v) => /\d/.test(v) ? 'Name cannot contain numbers' : null,
    });
    liveValidate(emailInput, {
      required: true,
      emptyMsg: 'Enter your email address',
      email: true,
    });
    liveValidate(phoneInput, {
      required: true,
      emptyMsg: 'Enter phone number',
      phone: true,
    });
    liveValidate(messageInput, {
      required: true,
      emptyMsg: 'Enter your message',
      minLen: 20,
      maxLen: 500,
    });

    form.addEventListener('submit', (e) => {
      const v1 = validateInput(nameInput,    { required:true, minLen:3, emptyMsg:'Enter name', custom:(v)=>/\d/.test(v)?'Name cannot contain numbers':null });
      const v2 = validateInput(emailInput,   { required:true, email:true, emptyMsg:'Enter email' });
      const v3 = validateInput(phoneInput,   { required:true, phone:true, emptyMsg:'Enter phone number' });
      const v4 = validateInput(messageInput, { required:true, minLen:20, maxLen:500, emptyMsg:'Enter message (20+ characters)' });

      if (!v1 || !v2 || !v3 || !v4) {
        e.stopImmediatePropagation();
        e.preventDefault();
        shake(form);
        // Scroll to first error
        form.querySelector('.tt-field-error input, .tt-field-error textarea')?.focus();
        return;
      }

      // Loading state on submit button
      const btn = form.querySelector('button[type="submit"]');
      if (btn) {
        const orig = btn.innerHTML;
        btn.classList.add('tt-btn-loading');
        btn.innerHTML = 'Sending...';
        setTimeout(() => {
          btn.classList.remove('tt-btn-loading');
          btn.innerHTML = orig;
          // Clear all field states after success
          [nameInput, emailInput, phoneInput, messageInput].forEach(clearState);
        }, 2000);
      }
    }, true);
  }

  /* ============================================================
     5. BOOKING FORM — STEP 1 VALIDATION
  ============================================================ */
  function initBookingStep1Validation() {
    const nextBtn = $('btn-step1-next');
    if (!nextBtn) return;

    nextBtn.addEventListener('click', (e) => {
      const dateInput = $('booking-date');
      const qtyInput  = $('booking-qty');
      let valid = true;

      // Date validation
      if (!dateInput.value) {
        setError(dateInput, 'Select departure date');
        shake(dateInput.closest('.form-group') || dateInput);
        valid = false;
      } else {
        const sel  = new Date(dateInput.value);
        const now  = new Date();
        now.setHours(0,0,0,0);
        if (sel <= now) {
          setError(dateInput, 'Date must be after today');
          valid = false;
        } else {
          setOk(dateInput);
        }
      }

      // Travelers qty
      const qty = parseInt(qtyInput.value);
      if (!qty || qty < 1) {
        setError(qtyInput, 'At least 1 traveler is required');
        valid = false;
      } else if (qty > 20) {
        setError(qtyInput, 'Cannot have more than 20 travelers in one booking');
        valid = false;
      } else {
        setOk(qtyInput);
      }

      if (!valid) {
        e.stopImmediatePropagation();
      }
    }, true);

    // Set min date = tomorrow
    const dateInput = $('booking-date');
    if (dateInput) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      dateInput.min = tomorrow.toISOString().split('T')[0];
      liveValidate(dateInput, {
        required: true,
        emptyMsg: 'Select departure date',
      });
    }
  }

  /* ============================================================
     6. BOOKING FORM — STEP 2 VALIDATION
  ============================================================ */
  function initBookingStep2Validation() {
    const nextBtn = $('btn-step2-next');
    if (!nextBtn) return;

    const nameInput     = $('traveler-name');
    const passportInput = $('traveler-passport');
    const phoneInput    = $('traveler-phone');

    // Passport format hint
    if (passportInput) {
      const hint = document.createElement('div');
      hint.className = 'tt-format-hint';
      hint.textContent = '📄 Format: 2 letters + 7 numbers — e.g. AB1234567';
      passportInput.after(hint);
    }

    if (phoneInput) initPhoneFormat('traveler-phone');

    if (nameInput) liveValidate(nameInput, {
      required: true,
      emptyMsg: 'Enter the name as on your passport',
      minLen: 3,
    });
    if (passportInput) liveValidate(passportInput, {
      required: true,
      emptyMsg: 'Enter passport number',
      passport: true,
    });
    if (phoneInput) liveValidate(phoneInput, {
      required: true,
      emptyMsg: 'Enter WhatsApp number',
      phone: true,
    });

    nextBtn.addEventListener('click', (e) => {
      const v1 = validateInput(nameInput,     { required:true, minLen:3, emptyMsg:'Enter name' });
      const v2 = validateInput(passportInput, { required:true, passport:true, emptyMsg:'Enter passport number' });
      const v3 = validateInput(phoneInput,    { required:true, phone:true, emptyMsg:'Enter WhatsApp number' });

      if (!v1 || !v2 || !v3) {
        e.stopImmediatePropagation();
        shake(nextBtn.closest('.booking-step') || nextBtn);
        // Focus first error
        document.querySelector('#booking-step-2 .tt-field-error input')?.focus();
      }
    }, true);
  }

  /* ============================================================
     7. BOOKING FORM — STEP 3 PAYMENT VALIDATION
  ============================================================ */
  function initBookingStep3Validation() {
    initCardNumberFormat();
    initExpiryFormat();

    const payBtn = $('btn-pay-now');
    if (!payBtn) return;

    payBtn.addEventListener('click', (e) => {
      const activePane = document.querySelector('.pay-pane.active');
      if (!activePane) return;

      const inputs = activePane.querySelectorAll('input');
      let valid = true;

      inputs.forEach(input => {
        if (!input.value.trim()) {
          setError(input, 'This field is required');
          valid = false;
        } else {
          // Card number
          if (input.placeholder?.includes('4242')) {
            const digits = input.value.replace(/\s/g, '');
            if (digits.length < 16) {
              setError(input, 'Enter a 16-digit card number');
              valid = false;
            } else setOk(input);
          }
          // Expiry
          else if (input.placeholder === 'MM/YY') {
            const parts = input.value.split('/');
            const mm = parseInt(parts[0]);
            const yy = parseInt(parts[1]);
            if (!parts[1] || mm < 1 || mm > 12 || yy < 25) {
              setError(input, 'Enter a valid expiry date (MM/YY)');
              valid = false;
            } else setOk(input);
          }
          // CVC
          else if (input.placeholder === '123') {
            if (input.value.length < 3) {
              setError(input, 'CVC must be 3 digits');
              valid = false;
            } else setOk(input);
          }
          // Mobile wallet
          else if (input.type === 'tel') {
            const v = input.value.replace(/[\s-]/g, '');
            if (!phoneRe.test(v)) {
              setError(input, 'Enter a valid mobile number — e.g. 03001234567');
              valid = false;
            } else setOk(input);
          }
        }
      });

      if (!valid) {
        e.stopImmediatePropagation();
        shake(activePane);
      }
    }, true);
  }

  /* ============================================================
     INIT ALL — after DOM ready
  ============================================================ */
  function initAll() {
    initLoginValidation();
    initSignupValidation();
    initAdminLoginValidation();
    addShowHide('forgot-new-password');
    addShowHide('forgot-confirm-password');
    initContactValidation();
    initBookingStep1Validation();
    initBookingStep2Validation();
    initBookingStep3Validation();

    // Re-init booking validations when modal opens (dynamic)
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-book-pkg]') || e.target.closest('.btn-book-package')) {
        setTimeout(() => {
          initBookingStep1Validation();
          initBookingStep2Validation();
          initBookingStep3Validation();
        }, 300);
      }
    }, { passive: true });

    console.log('%c✅ Travel Trip Validation Engine Active!',
      'color:#10b981; font-size:12px; font-weight:bold; background:#020c1b; padding:3px 8px; border-radius:4px;');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    setTimeout(initAll, 250);
  }

})();