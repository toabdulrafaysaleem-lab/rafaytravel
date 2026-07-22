/**
 * Travel Trip — Pro-Level 3D Animations Engine
 * Uses Three.js for globe + starfield, pure CSS3D for card effects
 * Include AFTER app.js:  <script src="3d-animations.js"></script>
 */

(function () {
  'use strict';

  /* ============================================================
     UTILITY: Wait for DOM + optional Three.js load
  ============================================================ */

  function onReady(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  /* ============================================================
     1. THREE.JS LOADER — Load from CDN dynamically
  ============================================================ */

  function loadThreeJS(callback) {
    if (window.THREE) return callback();
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
    script.onload = callback;
    script.onerror = () => console.warn('TravelTrip 3D: Three.js could not be loaded. 3D globe will be skipped.');
    document.head.appendChild(script);
  }

  /* ============================================================
     2. HERO 3D GLOBE (Three.js Wireframe Globe with Dots)
  ============================================================ */

  function initGlobe() {
    // Create canvas in hero section
    const hero = document.querySelector('.hero');
    if (!hero || !window.THREE) return;

    // Wrapper
    const wrapper = document.createElement('div');
    wrapper.className = 'tt-globe-wrapper';

    const canvas = document.createElement('canvas');
    canvas.id = 'tt-globe-canvas';
    wrapper.appendChild(canvas);
    hero.appendChild(wrapper);

    const W = canvas.offsetWidth || 440;
    const H = canvas.offsetHeight || 440;

    // Scene
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
    camera.position.z = 2.5;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W, H);
    renderer.setClearColor(0x000000, 0);

    // — Globe wireframe sphere
    const sphereGeo = new THREE.SphereGeometry(1, 32, 32);
    const sphereMat = new THREE.MeshBasicMaterial({
      color: 0x64ffda,
      wireframe: true,
      transparent: true,
      opacity: 0.12,
    });
    const globe = new THREE.Mesh(sphereGeo, sphereMat);
    scene.add(globe);

    // — Solid inner sphere (dark ocean)
    const innerGeo = new THREE.SphereGeometry(0.98, 32, 32);
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0x0a192f,
      transparent: true,
      opacity: 0.6,
    });
    const innerSphere = new THREE.Mesh(innerGeo, innerMat);
    scene.add(innerSphere);

    // — Outer glow sphere
    const glowGeo = new THREE.SphereGeometry(1.05, 32, 32);
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0x64ffda,
      transparent: true,
      opacity: 0.04,
      side: THREE.BackSide,
    });
    const glowSphere = new THREE.Mesh(glowGeo, glowMat);
    scene.add(glowSphere);

    // — Latitude / Longitude grid lines
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x0ea5e9,
      transparent: true,
      opacity: 0.18,
    });

    // Latitude circles (parallels)
    for (let lat = -75; lat <= 75; lat += 25) {
      const points = [];
      const phi = THREE.MathUtils.degToRad(lat);
      const r = Math.cos(phi);
      for (let i = 0; i <= 64; i++) {
        const theta = (i / 64) * Math.PI * 2;
        points.push(new THREE.Vector3(
          r * Math.cos(theta),
          Math.sin(phi),
          r * Math.sin(theta)
        ));
      }
      const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
      scene.add(new THREE.Line(lineGeo, lineMat));
    }

    // Longitude circles (meridians)
    for (let lon = 0; lon < 180; lon += 30) {
      const points = [];
      const theta = THREE.MathUtils.degToRad(lon);
      for (let i = 0; i <= 64; i++) {
        const phi = (i / 64) * Math.PI * 2;
        points.push(new THREE.Vector3(
          Math.cos(phi) * Math.cos(theta),
          Math.sin(phi),
          Math.cos(phi) * Math.sin(theta)
        ));
      }
      const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
      scene.add(new THREE.Line(lineGeo, lineMat));
    }

    // — City dots (major travel destinations)
    const cities = [
      { lat: 51.5, lon: -0.1 },    // London
      { lat: 48.8, lon: 2.35 },   // Paris
      { lat: 52.5, lon: 13.4 },   // Berlin
      { lat: 35.7, lon: 139.7 },  // Tokyo
      { lat: 40.7, lon: -74.0 },  // New York
      { lat: 25.2, lon: 55.3 },   // Dubai
      { lat: -33.9, lon: 18.4 },  // Cape Town
      { lat: 1.3, lon: 103.8 },   // Singapore
      { lat: 28.6, lon: 77.2 },   // Delhi
      { lat: 41.0, lon: 29.0 },   // Istanbul
      { lat: 55.75, lon: 37.6 },  // Moscow
      { lat: -34.6, lon: -58.4 }, // Buenos Aires
      { lat: 19.4, lon: -99.1 },  // Mexico City
      { lat: 30.0, lon: 31.2 },   // Cairo
      { lat: 24.9, lon: 67.0 },   // Karachi
    ];

    const dotGeo = new THREE.SphereGeometry(0.025, 8, 8);
    const dotMat = new THREE.MeshBasicMaterial({ color: 0x64ffda });
    const dotMat2 = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });

    cities.forEach((city, i) => {
      const phi = THREE.MathUtils.degToRad(90 - city.lat);
      const theta = THREE.MathUtils.degToRad(city.lon + 180);
      const dot = new THREE.Mesh(dotGeo, i % 3 === 0 ? dotMat2 : dotMat);
      dot.position.setFromSphericalCoords(1.02, phi, theta);
      scene.add(dot);

      // Pulse ring around each city
      const ringGeo = new THREE.RingGeometry(0.03, 0.04, 16);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x64ffda,
        transparent: true,
        opacity: 0.5,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.copy(dot.position);
      ring.lookAt(0, 0, 0);
      ring.userData.baseOpacity = 0.5;
      ring.userData.phase = i * 0.4;
      scene.add(ring);
    });

    // — Ambient light arc (equator glow)
    const arcPoints = [];
    for (let i = 0; i <= 128; i++) {
      const t = (i / 128) * Math.PI * 2;
      arcPoints.push(new THREE.Vector3(Math.cos(t), 0, Math.sin(t)));
    }
    const arcGeo = new THREE.BufferGeometry().setFromPoints(arcPoints);
    const arcMat = new THREE.LineBasicMaterial({
      color: 0x64ffda,
      transparent: true,
      opacity: 0.35,
    });
    scene.add(new THREE.Line(arcGeo, arcMat));

    // Auto-rotation + mouse interaction
    let rotY = 0;
    let rotX = 0.15;
    let isDragging = false;
    let prevMouse = { x: 0, y: 0 };
    let autoRotate = true;

    canvas.style.cursor = 'grab';

    canvas.addEventListener('mousedown', e => {
      isDragging = true;
      autoRotate = false;
      prevMouse = { x: e.clientX, y: e.clientY };
      canvas.style.cursor = 'grabbing';
    });

    window.addEventListener('mouseup', () => {
      isDragging = false;
      canvas.style.cursor = 'grab';
      // Resume auto-rotate after 3s of inactivity
      setTimeout(() => { autoRotate = true; }, 3000);
    });

    window.addEventListener('mousemove', e => {
      if (!isDragging) return;
      const dx = e.clientX - prevMouse.x;
      const dy = e.clientY - prevMouse.y;
      rotY += dx * 0.008;
      rotX += dy * 0.005;
      rotX = Math.max(-0.5, Math.min(0.5, rotX));
      prevMouse = { x: e.clientX, y: e.clientY };
    });

    // Touch support
    canvas.addEventListener('touchstart', e => {
      isDragging = true;
      autoRotate = false;
      prevMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    });
    canvas.addEventListener('touchmove', e => {
      if (!isDragging) return;
      const dx = e.touches[0].clientX - prevMouse.x;
      const dy = e.touches[0].clientY - prevMouse.y;
      rotY += dx * 0.008;
      prevMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    });
    canvas.addEventListener('touchend', () => {
      isDragging = false;
      setTimeout(() => { autoRotate = true; }, 3000);
    });

    let t = 0;
    function animate() {
      requestAnimationFrame(animate);
      t += 0.016;

      if (autoRotate) {
        rotY += 0.003;
      }

      globe.rotation.y = rotY;
      globe.rotation.x = rotX;
      innerSphere.rotation.y = rotY;
      innerSphere.rotation.x = rotX;
      glowSphere.rotation.y = rotY + 0.01;

      // Pulse city rings
      scene.children.forEach(obj => {
        if (obj.userData.baseOpacity !== undefined) {
          obj.material.opacity = obj.userData.baseOpacity *
            (0.4 + 0.6 * Math.abs(Math.sin(t + obj.userData.phase)));
          obj.rotation.z += 0.01;
        }
      });

      // Sync all children with globe rotation
      scene.children.forEach(obj => {
        if (obj !== globe && obj !== innerSphere && obj !== glowSphere &&
            obj.userData.baseOpacity === undefined) {
          obj.rotation.y = rotY;
          obj.rotation.x = rotX;
        }
      });

      renderer.render(scene, camera);
    }

    animate();

    // Resize handler
    const resizeObs = new ResizeObserver(() => {
      const s = canvas.offsetWidth;
      renderer.setSize(s, s);
    });
    resizeObs.observe(wrapper);
  }

  /* ============================================================
     3. THREE.JS STARFIELD BACKGROUND
  ============================================================ */

  function initStarfield() {
    const hero = document.querySelector('.hero');
    if (!hero || !window.THREE) return;

    const canvas = document.createElement('canvas');
    canvas.id = 'tt-starfield-canvas';
    hero.querySelector('.hero-bg').prepend(canvas);

    const W = hero.offsetWidth;
    const H = hero.offsetHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, W / H, 0.1, 1000);
    camera.position.z = 400;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
    renderer.setPixelRatio(1); // Performance
    renderer.setSize(W, H);
    renderer.setClearColor(0x000000, 0);

    // Star particles
    const count = 1200;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    const palette = [
      [1, 1, 1],
      [0.39, 1, 0.85],  // accent
      [0.055, 0.647, 0.914], // sky
      [1, 0.73, 0.14],   // gold
    ];

    for (let i = 0; i < count; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * 2000;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 1200;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 800 - 200;

      const col = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3]     = col[0];
      colors[i * 3 + 1] = col[1];
      colors[i * 3 + 2] = col[2];

      sizes[i] = Math.random() * 2.5 + 0.5;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const mat = new THREE.PointsMaterial({
      size: 1.5,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      sizeAttenuation: true,
    });

    const stars = new THREE.Points(geo, mat);
    scene.add(stars);

    let mouseX = 0, mouseY = 0;
    document.addEventListener('mousemove', e => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 0.5;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 0.3;
    });

    let t = 0;
    function animate() {
      requestAnimationFrame(animate);
      t += 0.005;

      stars.rotation.y = t * 0.05 + mouseX * 0.3;
      stars.rotation.x = mouseY * 0.2;

      // Twinkling: vary opacity
      mat.opacity = 0.65 + 0.15 * Math.sin(t * 2);

      renderer.render(scene, camera);
    }

    animate();

    window.addEventListener('resize', () => {
      const w = hero.offsetWidth;
      const h = hero.offsetHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
  }

  /* ============================================================
     4. MOUSE-REACTIVE 3D TILT ENGINE
     Applies to .tt-tilt elements
  ============================================================ */

  function initTiltEffect() {
    const MAX_TILT = 15;
    const elements = [];

    function applyTilt(el) {
      // Add shine overlay
      if (!el.querySelector('.tt-tilt-shine')) {
        const shine = document.createElement('div');
        shine.className = 'tt-tilt-shine';
        el.style.position = el.style.position || 'relative';
        el.appendChild(shine);
      }

      el.addEventListener('mousemove', e => {
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = (e.clientX - cx) / (rect.width / 2);
        const dy = (e.clientY - cy) / (rect.height / 2);

        const rx = -dy * MAX_TILT;
        const ry = dx * MAX_TILT;

        el.style.transform = `
          perspective(${(el.dataset.perspective || 800)}px)
          rotateX(${rx}deg)
          rotateY(${ry}deg)
          translateZ(${el.dataset.z || 15}px)
          scale(1.02)
        `;
        el.style.boxShadow = `
          ${-ry * 1.5}px ${rx * 1.5}px 40px rgba(0,0,0,0.4),
          0 0 20px rgba(100,255,218,0.08)
        `;

        // Update shine position
        const shine = el.querySelector('.tt-tilt-shine');
        if (shine) {
          const sx = ((e.clientX - rect.left) / rect.width) * 100;
          const sy = ((e.clientY - rect.top) / rect.height) * 100;
          shine.style.setProperty('--shine-x', sx + '%');
          shine.style.setProperty('--shine-y', sy + '%');
        }
      });

      el.addEventListener('mouseleave', () => {
        el.style.transform = `perspective(${el.dataset.perspective || 800}px) rotateX(0) rotateY(0) translateZ(0) scale(1)`;
        el.style.boxShadow = '';
        const shine = el.querySelector('.tt-tilt-shine');
        if (shine) shine.style.opacity = '0';
      });
    }

    // Watch DOM for new .tt-tilt elements
    function scanTiltElements() {
      document.querySelectorAll('.tt-tilt:not([data-tilt-init])').forEach(el => {
        el.setAttribute('data-tilt-init', '1');
        applyTilt(el);
        elements.push(el);
      });
    }

    scanTiltElements();

    // Re-scan when view changes (SPA navigation)
    const obs = new MutationObserver(scanTiltElements);
    obs.observe(document.body, { childList: true, subtree: true });
  }

  /* ============================================================
     5. INJECT 3D FLOATING CARDS INTO HERO
  ============================================================ */

  function injectHeroFloatingCards() {
    const hero = document.querySelector('.hero');
    if (!hero) return;

    const cards = [
      {
        cls: 'card-left',
        icon: '✈️',
        strong: '50+ Destinations',
        span: 'Worldwide Coverage',
      },
      {
        cls: 'card-bottom',
        icon: '⭐',
        strong: '4.9 Rating',
        span: '10,000+ Happy Clients',
      },
    ];

    cards.forEach(c => {
      const div = document.createElement('div');
      div.className = `tt-floating-card-3d ${c.cls}`;
      div.innerHTML = `
        <div class="card-icon">${c.icon}</div>
        <div class="card-text">
          <strong>${c.strong}</strong>
          <span>${c.span}</span>
        </div>
      `;
      hero.appendChild(div);
    });
  }

  /* ============================================================
     6. 3D SCROLL-REVEAL OBSERVER
  ============================================================ */

  function init3DScrollReveal() {
    const options = { threshold: 0.15, rootMargin: '0px 0px -50px 0px' };

    const obs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('tt-3d-visible');
          obs.unobserve(entry.target);
        }
      });
    }, options);

    function scan() {
      document.querySelectorAll('.tt-3d-section-reveal:not([data-3d-obs]), .tt-3d-card-reveal:not([data-3d-obs])')
        .forEach(el => {
          el.setAttribute('data-3d-obs', '1');
          obs.observe(el);
        });
    }

    scan();

    // Re-scan on SPA nav
    const mutObs = new MutationObserver(scan);
    mutObs.observe(document.body, { childList: true, subtree: true });
  }

  /* ============================================================
     7. AUTO-APPLY 3D CLASSES TO EXISTING CARDS
  ============================================================ */

  function autoApply3DClasses() {
    function applyToCards() {
      // Tilt on package/country/blog cards
      document.querySelectorAll(
        '.package-card:not([data-3d]), .country-card:not([data-3d]), .blog-card:not([data-3d])'
      ).forEach(el => {
        el.setAttribute('data-3d', '1');
        el.classList.add('tt-tilt');
        el.setAttribute('data-perspective', '700');
        el.setAttribute('data-z', '12');
      });

      // 3D reveal on card grids
      document.querySelectorAll(
        '.destinations-grid > *, .packages-grid > *, .blogs-grid > *:not([data-3d-card])'
      ).forEach(el => {
        if (!el.hasAttribute('data-3d-card')) {
          el.setAttribute('data-3d-card', '1');
          el.classList.add('tt-3d-card-reveal');
        }
      });

      // Section-level 3D reveal
      document.querySelectorAll(
        '.featured-banner:not([data-3d-sec]), .stats-section:not([data-3d-sec]), .tt-testimonials-section:not([data-3d-sec])'
      ).forEach(el => {
        el.setAttribute('data-3d-sec', '1');
        el.classList.add('tt-3d-section-reveal');
      });
    }

    applyToCards();

    // Re-apply when new content loads (SPA)
    const obs = new MutationObserver(applyToCards);
    obs.observe(document.body, { childList: true, subtree: true });
  }

  /* ============================================================
     8. 3D DESTINATION PINS SECTION
  ============================================================ */

  function injectDestinationPins() {
    // Look for stats section to place pins above
    const statsSection = document.querySelector('.stats-section');
    if (!statsSection) return;

    const pinSection = document.createElement('section');
    pinSection.className = 'tt-pins-section section-padding';
    pinSection.style.cssText = `
      background: var(--bg-secondary);
      overflow: hidden;
    `;

    const destinations = [
      { emoji: '🗼', name: 'Paris' },
      { emoji: '🏯', name: 'Tokyo' },
      { emoji: '🗽', name: 'New York' },
      { emoji: '🕌', name: 'Istanbul' },
      { emoji: '🏰', name: 'Prague' },
      { emoji: '🌅', name: 'Dubai' },
      { emoji: '🎭', name: 'Vienna' },
      { emoji: '🦁', name: 'Nairobi' },
    ];

    pinSection.innerHTML = `
      <div class="container">
        <div class="section-header">
          <div>
            <span class="subtitle">Pin Your Dream</span>
            <h2 class="section-title">Featured Stops</h2>
          </div>
        </div>
        <div class="tt-pins-grid" style="
          display: flex;
          flex-wrap: wrap;
          gap: 2rem 3rem;
          justify-content: center;
          padding: 2rem 0;
        ">
          ${destinations.map(d => `
            <div class="tt-3d-pin">
              <div class="tt-3d-pin-head"><span>${d.emoji}</span></div>
              <div class="tt-3d-pin-label">${d.name}</div>
              <div class="tt-3d-pin-shadow"></div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    statsSection.parentNode.insertBefore(pinSection, statsSection);
  }

  /* ============================================================
     9. 3D ROTATING CUBE ACCENT (Stats Section)
  ============================================================ */

  function injectStatsCube() {
    const statsSection = document.querySelector('.stats-section');
    if (!statsSection) return;

    const cubeWrapper = document.createElement('div');
    cubeWrapper.style.cssText = `
      display: flex;
      justify-content: center;
      margin-bottom: 2.5rem;
    `;
    cubeWrapper.innerHTML = `
      <div class="tt-cube-3d">
        <div class="tt-cube-face front">✈️</div>
        <div class="tt-cube-face back">🌍</div>
        <div class="tt-cube-face right">🏨</div>
        <div class="tt-cube-face left">🎓</div>
        <div class="tt-cube-face top">⭐</div>
        <div class="tt-cube-face bottom">🗺️</div>
      </div>
    `;

    const container = statsSection.querySelector('.container');
    if (container) container.prepend(cubeWrapper);
  }

  /* ============================================================
     10. PARALLAX MOUSE-MOVE HERO DEPTH LAYERS
  ============================================================ */

  function initHeroParallax3D() {
    const hero = document.querySelector('.hero');
    if (!hero) return;

    const heroBg = hero.querySelector('.hero-bg-img');
    const heroContent = hero.querySelector('.hero-content');

    let targetX = 0, targetY = 0;
    let currentX = 0, currentY = 0;
    let rafId = null;

    hero.addEventListener('mousemove', e => {
      const rect = hero.getBoundingClientRect();
      targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    });

    hero.addEventListener('mouseleave', () => {
      targetX = 0;
      targetY = 0;
    });

    function update() {
      currentX += (targetX - currentX) * 0.06;
      currentY += (targetY - currentY) * 0.06;

      if (heroBg) {
        heroBg.style.transform = `
          scale(1.08)
          translate(${currentX * -12}px, ${currentY * -8}px)
        `;
      }

      if (heroContent) {
        heroContent.style.transform = `
          translate(${currentX * 6}px, ${currentY * 4}px)
        `;
      }

      rafId = requestAnimationFrame(update);
    }

    update();
  }

  /* ============================================================
     11. 3D SCROLL-DRIVEN HEADER DEPTH
  ============================================================ */

  function initHeaderDepth() {
    const header = document.getElementById('main-header');
    if (!header) return;

    let lastScroll = 0;

    window.addEventListener('scroll', () => {
      const scroll = window.scrollY;
      const delta = scroll - lastScroll;

      // Subtle 3D tilt on fast scroll
      const tilt = Math.min(Math.max(delta * 0.05, -2), 2);
      header.style.transform = `perspective(600px) rotateX(${tilt}deg)`;
      header.style.transformOrigin = 'top center';

      // Reset after scroll stops
      clearTimeout(header._resetTimer);
      header._resetTimer = setTimeout(() => {
        header.style.transform = 'perspective(600px) rotateX(0deg)';
      }, 200);

      lastScroll = scroll;
    }, { passive: true });
  }

  /* ============================================================
     12. BOOT SEQUENCE
  ============================================================ */

  onReady(() => {
    // Small delay to let the main app.js run first
    setTimeout(() => {
      // CSS-only 3D (no Three.js needed)
      injectHeroFloatingCards();
      autoApply3DClasses();
      init3DScrollReveal();
      initTiltEffect();
      // injectDestinationPins(); // Featured Stops pins removed
      // injectStatsCube(); // Cube removed
      initHeroParallax3D();
      initHeaderDepth();

      // Three.js effects
      loadThreeJS(() => {
        initStarfield();
        initGlobe();
      });

      console.log('🌍 Travel Trip 3D Animations Engine: Active');
    }, 500);
  });

})();