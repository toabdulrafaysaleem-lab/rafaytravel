/* ============================================================
   Travel Trip — Currency Converter (USD ⇄ PKR) v1.0
   Toggles all displayed "$" prices on the site between USD
   and an approximate PKR equivalent. Pure front-end, no API —
   uses a fixed approximate exchange rate.
   ============================================================ */

(function () {
  'use strict';

  // Approximate exchange rate (1 USD ≈ this many PKR)
  const USD_TO_PKR_RATE = 280;

  const STORAGE_KEY = 'tt-currency';
  let currentCurrency = localStorage.getItem(STORAGE_KEY) || 'USD';

  // Matches things like $1,200  $899  $3,400.50  $1,200+
  const PRICE_REGEX = /\$\s?[\d,]+(?:\.\d{1,2})?\+?/g;

  function usdMatchToPkr(match) {
    const hasPlus = match.trim().endsWith('+');
    const num = parseFloat(match.replace(/[^\d.]/g, ''));
    if (isNaN(num)) return match;
    const pkr = Math.round(num * USD_TO_PKR_RATE);
    return 'Rs ' + pkr.toLocaleString() + (hasPlus ? '+' : '');
  }

  // Walk all text nodes under root and convert/restore $ prices
  function applyCurrencyToRoot(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const text = node.__ttOriginal !== undefined ? node.__ttOriginal : node.nodeValue;
        if (!text || text.indexOf('$') === -1) return NodeFilter.FILTER_SKIP;
        const parent = node.parentElement;
        if (parent && parent.closest('script, style, #tt-currency-toggle')) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });

    const nodes = [];
    let n;
    while ((n = walker.nextNode())) nodes.push(n);

    nodes.forEach(node => {
      if (node.__ttOriginal === undefined) node.__ttOriginal = node.nodeValue;
      if (currentCurrency === 'PKR') {
        node.nodeValue = node.__ttOriginal.replace(PRICE_REGEX, usdMatchToPkr);
      } else {
        node.nodeValue = node.__ttOriginal;
      }
    });
  }

  function applyCurrencyEverywhere() {
    applyCurrencyToRoot(document.body);
  }

  function updateToggleLabel() {
    const label = document.getElementById('tt-currency-label');
    if (!label) return;
    label.textContent = currentCurrency === 'USD' ? '🇺🇸 USD' : '🇵🇰 PKR';
  }

  function toggleCurrency() {
    currentCurrency = currentCurrency === 'USD' ? 'PKR' : 'USD';
    localStorage.setItem(STORAGE_KEY, currentCurrency);
    updateToggleLabel();
    applyCurrencyEverywhere();
    if (typeof showToast === 'function') {
      showToast(
        currentCurrency === 'PKR'
          ? '💱 Prices now shown in PKR (approx.)'
          : '💱 Prices now shown in USD',
        'info'
      );
    }
  }

  // Re-apply currency whenever new dynamic content renders
  // (country cards, hotel cards, package tabs, blog cards, etc.)
  function watchDynamicContent() {
    let pending = false;
    const observer = new MutationObserver((mutations) => {
      // Ignore mutations that are just our own text-node edits
      const hasNewElements = mutations.some(m => m.addedNodes && m.addedNodes.length > 0);
      if (!hasNewElements || pending) return;
      pending = true;
      requestAnimationFrame(() => {
        applyCurrencyEverywhere();
        pending = false;
      });
    });

    observer.observe(document.getElementById('view-container') || document.body, {
      childList: true,
      subtree: true
    });
  }

  function init() {
    const btn = document.getElementById('tt-currency-toggle');
    if (btn) btn.addEventListener('click', toggleCurrency);

    updateToggleLabel();
    applyCurrencyEverywhere();
    watchDynamicContent();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();