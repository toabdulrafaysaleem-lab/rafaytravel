/* ============================================================
   Travel Trip — College Tag Fix
   Germany card ke university tags click karne par
   Germany country detail page khulta hai + universities section
   pe automatically scroll hota hai.

   INDEX.HTML mein </body> se pehle add karo:
   <script src="college-tag-fix.js"></script>
   ============================================================ */

(function () {
  'use strict';

  /* College name → Germany data.js college name mapping */
  const COLLEGE_MAP = {
    'TUM Munich':            'Technical University of Munich (TUM)',
    'LMU Munich':            'Ludwig Maximilian University Munich (LMU)',
    'Heidelberg University': 'Heidelberg University',
    'Humboldt Berlin':       'Humboldt University of Berlin',
  };

  /* ── CSS: tags ko clickable look dena ── */
  const style = document.createElement('style');
  style.textContent = `
    .germany-colleges-mini .college-tag {
      cursor: pointer !important;
      transition: background 0.22s ease, color 0.22s ease,
                  transform 0.22s cubic-bezier(0.34,1.56,0.64,1),
                  box-shadow 0.22s ease !important;
      position: relative;
    }

    .germany-colleges-mini .college-tag:hover {
      background: var(--accent-color, #64ffda) !important;
      color: #020c1b !important;
      transform: translateY(-3px) scale(1.06) !important;
      box-shadow: 0 6px 20px rgba(100,255,218,0.35) !important;
    }

    .germany-colleges-mini .college-tag:active {
      transform: scale(0.96) !important;
    }

    /* Tooltip-style hint on first visit */
    .germany-colleges-mini .college-tag::after {
      content: '🔗 Click to view';
      position: absolute;
      bottom: 110%;
      left: 50%;
      transform: translateX(-50%) translateY(6px);
      background: rgba(10,25,47,0.95);
      color: #64ffda;
      font-size: 0.62rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      padding: 4px 9px;
      border-radius: 8px;
      border: 1px solid rgba(100,255,218,0.25);
      white-space: nowrap;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.2s ease, transform 0.2s ease;
      z-index: 9999;
    }

    .germany-colleges-mini .college-tag:hover::after {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }

    /* Highlight effect on college-card after navigation */
    .college-card.tt-highlight {
      animation: ttCollegeHighlight 1.8s ease forwards;
      border-color: rgba(100,255,218,0.6) !important;
    }

    @keyframes ttCollegeHighlight {
      0%   { box-shadow: 0 0 0 0 rgba(100,255,218,0.6);
             background: rgba(100,255,218,0.12); }
      40%  { box-shadow: 0 0 0 12px rgba(100,255,218,0); }
      100% { box-shadow: none; background: ''; }
    }
  `;
  document.head.appendChild(style);

  /* ── Main click handler ── */
  function handleCollegeTagClick(e) {
    const tag = e.target.closest('.germany-colleges-mini .college-tag');
    if (!tag) return;

    e.preventDefault();
    e.stopPropagation();

    const tagText      = tag.textContent.trim();
    const collegeName  = COLLEGE_MAP[tagText] || tagText;

    /* Step 1: Germany country detail kholna */
    if (typeof openCountryDetail === 'function') {
      openCountryDetail('germany');
    } else if (typeof navigateTo === 'function') {
      navigateTo('country-detail');
    }

    /* Step 2: Universities section pe scroll + highlight */
    function scrollToColleges() {
      const container = document.getElementById('country-colleges-container');
      if (!container || container.classList.contains('hidden')) return;

      /* Scroll to universities section */
      setTimeout(() => {
        container.scrollIntoView({ behavior: 'smooth', block: 'start' });

        /* Step 3: Specific university card highlight karna */
        setTimeout(() => {
          const allCards = document.querySelectorAll('.college-card');
          allCards.forEach(card => {
            const h5 = card.querySelector('h5');
            if (h5 && h5.textContent.trim() === collegeName) {
              card.classList.add('tt-highlight');
              card.scrollIntoView({ behavior: 'smooth', block: 'center' });
              setTimeout(() => card.classList.remove('tt-highlight'), 2000);
            }
          });
        }, 400);
      }, 120);
    }

    /* Country detail render hone ka wait (navigateTo async hai) */
    let tries = 0;
    const poller = setInterval(() => {
      tries++;
      const container = document.getElementById('country-colleges-container');
      const isVisible = container && !container.classList.contains('hidden');
      if (isVisible || tries > 20) {
        clearInterval(poller);
        scrollToColleges();
      }
    }, 120);
  }

  /* ── Attach listener (event delegation) ── */
  document.addEventListener('click', handleCollegeTagClick, true);

  /* ── Also attach after any DOM mutation (dynamic content) ── */
  const obs = new MutationObserver(() => {
    document.querySelectorAll('.germany-colleges-mini .college-tag:not([data-clickable])')
      .forEach(tag => {
        tag.setAttribute('data-clickable', '1');
        tag.setAttribute('title', 'Click to view university details');
        tag.setAttribute('role', 'button');
        tag.setAttribute('tabindex', '0');
        /* Keyboard support */
        tag.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') tag.click();
        });
      });
  });
  obs.observe(document.body, { childList: true, subtree: true });

  /* Run immediately too */
  document.querySelectorAll('.germany-colleges-mini .college-tag').forEach(tag => {
    tag.setAttribute('data-clickable', '1');
    tag.setAttribute('title', 'Click to view university details');
    tag.setAttribute('role', 'button');
    tag.setAttribute('tabindex', '0');
    tag.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') tag.click();
    });
  });

  console.log('%c✅ College Tag Fix Active — University tags ab clickable hain!',
    'color:#64ffda; font-size:12px; font-weight:bold; background:#020c1b; padding:3px 8px; border-radius:4px;');

})();