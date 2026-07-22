/* ============================================================
   Travel Trip — Performance Fix: MutationObserver Throttle
   ============================================================
   WAJAH: Is site mein 20+ alag scripts (mega-wow-animations,
   3d-animations, ultra-attract, wishlist, loyalty-points,
   community-photo-rating, waghera) — har ek apna khud ka
   MutationObserver chala raha hai, aur kai poori website
   (document.body, subtree: true) watch karte hain.

   Jab login/page-navigate hota hai, app.js bohot saari class
   changes ek saath karta hai (view switch, exit/enter animation,
   avatar update). Har class change par YE SAARE 20+ observers
   EK SAATH fire hote hain — aur kai apne callback ke andar
   poori document.querySelectorAll() dobara chalate hain. Ye
   hi "hang" aur "cheez do baar hona" ki asli wajah hai.

   FIX: Ye script window.MutationObserver ko globally patch
   karta hai taake HAR observer ka callback, chahe kitni bhi
   mutations ek saath aayein, sirf EK BAAR per animation frame
   chale (requestAnimationFrame se coalesce/batch hota hai) —
   na ke har individual mutation par alag se.

   Koi purani script ki functionality change nahi hoti, bas
   unko zaroorat se zyada baar chalne se roka jata hai.

   ⚠️ CRITICAL: Ye script index.html mein SABSE PEHLE load
   honi chahiye — data.js aur baaki saari scripts se BHI pehle,
   taake ye har MutationObserver ko wrap kar sake ussey pehle
   ke koi aur script apna observer bana le.

   INDEX.HTML mein </body> ke andar, SABSE PEHLI <script> tag
   ke tor par add karo (data.js se bhi upar):
   <script src="perf-mutation-throttle.js"></script>
   <script src="data.js"></script>
   <script src="app.js"></script>
   ... (baaki sab iske baad)
   ============================================================ */

(function () {
  'use strict';

  if (typeof window.MutationObserver !== 'function') return;
  if (window.__ttMutationThrottlePatched) return; // avoid double-patching
  window.__ttMutationThrottlePatched = true;

  const NativeMutationObserver = window.MutationObserver;

  window.MutationObserver = function (callback) {
    let pendingRecords = [];
    let frameScheduled = false;
    let lastObserverRef = null;

    function flush() {
      frameScheduled = false;
      if (pendingRecords.length === 0) return;
      const records = pendingRecords;
      pendingRecords = [];
      try {
        callback(records, lastObserverRef);
      } catch (err) {
        // Swallow errors from any single widget's observer so one
        // buggy script can never freeze/break every other script's
        // observers or the rest of the page.
        console.warn('[Travel Trip perf-fix] A background watcher had an error and was skipped:', err);
      }
    }

    const throttledCallback = function (records, observerRef) {
      lastObserverRef = observerRef;
      // Merge instead of letting the array grow unbounded across frames
      pendingRecords = pendingRecords.concat(records);
      if (!frameScheduled) {
        frameScheduled = true;
        requestAnimationFrame(flush);
      }
    };

    const instance = new NativeMutationObserver(throttledCallback);
    return instance;
  };
  window.MutationObserver.prototype = NativeMutationObserver.prototype;

})();