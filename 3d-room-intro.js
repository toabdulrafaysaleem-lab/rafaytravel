/* ============================================================
   Travel Trip — PREMIUM 3D AVATAR ROOM INTRO v3
   Arrow Key Controlled Avatar + Interactive Stations
   Full guidance system — activates when the user reaches a station
   ============================================================ */

(function () {
  'use strict';

  /* ============================================================
     STATIONS — the info panel opens when the avatar reaches these
  ============================================================ */
  const STATIONS = [
    {
      id: 'station-globe',
      label: 'Destinations',
      emoji: '🌍',
      x: 12,        // floor position as % from left
      color: '#64ffda',
      nav: 'destinations',
      title: '20 Countries Await',
      desc: 'Germany, UAE, Japan, USA, UK and 15+ more destinations. Choose your dream destination.',
      badge: '20+ Countries',
      icon: '🌍',
    },
    {
      id: 'station-packages',
      label: 'Packages',
      emoji: '🎒',
      x: 29,
      color: '#a78bfa',
      nav: 'destinations',
      title: 'Premium Tour Packages',
      desc: 'Student visa packages, family world tours, friends adventures — all in one place. Budget-friendly and luxury options both.',
      badge: 'From $299',
      icon: '🎒',
    },
    {
      id: 'station-hotels',
      label: '5★ Hotels',
      emoji: '🏨',
      x: 46,
      color: '#fbbf24',
      nav: 'destinations',
      title: '5-Star Hotels',
      desc: 'From Burj Al Arab to Waldorf Astoria — 100+ premium hotels globally. Exclusive deals only on Travel Trip.',
      badge: '100+ Hotels',
      icon: '🏨',
    },
    {
      id: 'station-study',
      label: 'Study Abroad',
      emoji: '🎓',
      x: 63,
      color: '#34d399',
      nav: 'destinations',
      title: 'Study Abroad Programs',
      desc: 'Free tuition in Germany, scholarships in Canada — start your education journey. Get expert guidance.',
      badge: 'Free Consultation',
      icon: '🎓',
    },
    {
      id: 'station-contact',
      label: 'Contact',
      emoji: '📞',
      x: 80,
      color: '#fb923c',
      nav: 'contact',
      title: 'Talk to Our Experts',
      desc: 'WhatsApp, email, or a direct call — available 24/7. You can also meet us at the Karachi office.',
      badge: 'WhatsApp Now',
      icon: '📞',
    },
  ];

  /* ============================================================
     CSS INJECTION
  ============================================================ */
  function injectCSS() {
    if (document.getElementById('tt-room-v3-style')) return;
    const s = document.createElement('style');
    s.id = 'tt-room-v3-style';
    s.textContent = `

/* ===================================================
   ROOT OVERLAY
=================================================== */
#tt-room-v3 {
  position: fixed;
  inset: 0;
  z-index: 99999;
  background: radial-gradient(ellipse at 30% 20%, #051525 0%, #020a14 60%, #000 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  opacity: 0;
  transition: opacity 0.5s ease;
  font-family: 'Outfit', 'Inter', sans-serif;
  user-select: none;
}
#tt-room-v3.visible { opacity: 1; }
#tt-room-v3.exit {
  opacity: 0;
  transform: perspective(1200px) rotateX(6deg) scale(1.03);
  transition: opacity 0.5s ease, transform 0.5s cubic-bezier(0.4,0,1,1);
  pointer-events: none;
}

/* ===================================================
   STARS BACKGROUND
=================================================== */
#tt-v3-stars {
  position: absolute; inset: 0; pointer-events: none;
}
.tt-v3-star {
  position: absolute; border-radius: 50%; background: #fff;
  animation: v3StarTwinkle var(--d, 3s) ease-in-out var(--dl, 0s) infinite;
}
@keyframes v3StarTwinkle {
  0%,100%{ opacity:0; transform:scale(0.5); }
  50%    { opacity:var(--op,0.6); transform:scale(1); }
}

/* ===================================================
   HEADER
=================================================== */
#tt-v3-header {
  position: relative; z-index: 10;
  text-align: center;
  margin-bottom: 1rem;
  animation: v3SlideDown 0.7s cubic-bezier(0.34,1.2,0.64,1) 0.2s both;
}
@keyframes v3SlideDown {
  from { opacity:0; transform:translateY(-25px); }
  to   { opacity:1; transform:translateY(0); }
}
#tt-v3-header h1 {
  font-size: clamp(1.4rem, 3vw, 2.2rem);
  font-weight: 800;
  color: #e2f0ff;
  margin: 0 0 0.2rem;
  letter-spacing: -0.02em;
}
#tt-v3-header h1 span { color: #64ffda; }
#tt-v3-header p {
  font-size: clamp(0.7rem, 1.2vw, 0.85rem);
  color: rgba(180,210,255,0.55);
  margin: 0;
  letter-spacing: 0.05em;
}

/* ===================================================
   KEYS HINT BAR
=================================================== */
#tt-v3-keys {
  display: flex; gap: 0.5rem; align-items: center;
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(100,255,218,0.12);
  border-radius: 8px;
  padding: 0.4rem 0.9rem;
  margin-bottom: 0.8rem;
  z-index: 10; position: relative;
  animation: v3SlideDown 0.7s cubic-bezier(0.34,1.2,0.64,1) 0.4s both;
}
#tt-v3-keys span {
  font-size: 0.7rem;
  color: rgba(180,210,255,0.5);
  letter-spacing: 0.05em;
}
.tt-v3-key {
  display: inline-flex;
  align-items: center; justify-content: center;
  width: 22px; height: 22px;
  background: rgba(100,255,218,0.1);
  border: 1px solid rgba(100,255,218,0.25);
  border-radius: 4px;
  font-size: 0.65rem;
  color: #64ffda;
  font-weight: 600;
}

/* ===================================================
   ROOM PERSPECTIVE WRAPPER
=================================================== */
#tt-v3-room-wrap {
  perspective: 1200px;
  perspective-origin: 50% 35%;
  width: min(900px, 96vw);
  position: relative; z-index: 5;
  animation: v3RoomReveal 1s cubic-bezier(0.34,1.1,0.64,1) 0.5s both;
}
@keyframes v3RoomReveal {
  from { opacity:0; transform:translateY(30px) scale(0.95); }
  to   { opacity:1; transform:translateY(0) scale(1); }
}

/* ===================================================
   ROOM SCENE
=================================================== */
#tt-v3-room {
  width: 100%;
  height: clamp(260px, 40vw, 400px);
  position: relative;
  transform-style: preserve-3d;
  transform: rotateX(18deg);
  transition: transform 0.4s cubic-bezier(0.23,1,0.32,1);
}

/* WALLS */
.tt-v3-wall-back {
  position: absolute; width: 100%; height: 72%; top: 0; left: 0;
  background: linear-gradient(180deg, #07111f 0%, #0c1a30 100%);
  border-bottom: 1px solid rgba(100,255,218,0.08);
}
.tt-v3-wall-back::before {
  content: '';
  position: absolute; inset: 0;
  background-image:
    repeating-linear-gradient(0deg, transparent, transparent 39px, rgba(100,255,218,0.035) 39px, rgba(100,255,218,0.035) 40px),
    repeating-linear-gradient(90deg, transparent, transparent 39px, rgba(100,255,218,0.035) 39px, rgba(100,255,218,0.035) 40px);
}
.tt-v3-wall-left {
  position: absolute; width: 100px; height: 72%; top: 0; left: 0;
  background: linear-gradient(90deg, #030910 0%, #0a1525 100%);
  transform: rotateY(90deg); transform-origin: left center;
}
.tt-v3-wall-right {
  position: absolute; width: 100px; height: 72%; top: 0; right: 0;
  background: linear-gradient(270deg, #030910 0%, #0a1525 100%);
  transform: rotateY(-90deg); transform-origin: right center;
}
.tt-v3-floor {
  position: absolute; width: 100%; height: 220px; top: 72%; left: 0;
  background: #09162a;
  background-image:
    linear-gradient(rgba(100,255,218,0.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(100,255,218,0.04) 1px, transparent 1px);
  background-size: 50px 50px;
  transform: rotateX(-90deg); transform-origin: top center;
}
/* Floor shadow */
.tt-v3-floor::after {
  content: '';
  position: absolute; inset: 0;
  background: radial-gradient(ellipse at 50% 0%, rgba(100,255,218,0.05) 0%, transparent 70%);
}

/* WINDOW */
.tt-v3-window {
  position: absolute; top: 4%; left: 50%; transform: translateX(-50%);
  width: clamp(100px, 14vw, 145px);
  height: clamp(80px, 11vw, 115px);
  background: linear-gradient(135deg, rgba(0,100,220,0.35), rgba(0,50,150,0.5));
  border: 2px solid rgba(100,255,218,0.18);
  border-radius: 4px;
  box-shadow: inset 0 0 25px rgba(0,140,255,0.18), 0 0 16px rgba(0,140,255,0.08);
  display: flex; align-items: center; justify-content: center;
  font-size: clamp(2rem, 3.5vw, 2.8rem);
  overflow: hidden;
  animation: v3WinGlow 4s ease-in-out infinite;
}
@keyframes v3WinGlow {
  0%,100%{ box-shadow:inset 0 0 25px rgba(0,140,255,0.18),0 0 16px rgba(0,140,255,0.08); }
  50%    { box-shadow:inset 0 0 38px rgba(0,180,255,0.28),0 0 26px rgba(0,180,255,0.15); }
}
.tt-v3-win-h { position:absolute; width:100%; height:2px; top:50%; background:rgba(140,110,30,0.4); }
.tt-v3-win-v { position:absolute; height:100%; width:2px; left:50%; background:rgba(140,110,30,0.4); }

/* CEILING LIGHTS */
.tt-v3-lights {
  position: absolute; top: 1%; left: 0; width: 100%;
  display: flex; justify-content: space-around; padding: 0 8%;
  pointer-events: none;
}
.tt-v3-light {
  display: flex; flex-direction: column; align-items: center; gap: 0;
}
.tt-v3-light-body {
  width: 28px; height: 7px;
  background: rgba(255,245,200,0.15);
  border-radius: 3px 3px 0 0;
  border: 1px solid rgba(255,245,200,0.2);
}
.tt-v3-light-glow {
  width: 0; height: 0;
  border-left: 22px solid transparent;
  border-right: 22px solid transparent;
  border-top: 40px solid rgba(255,245,180,0.07);
  margin-top: 0;
  filter: blur(6px);
  animation: v3LightPulse 3s ease-in-out infinite;
}
@keyframes v3LightPulse {
  0%,100%{ opacity:0.7; }
  50%    { opacity:1; }
}

/* ===================================================
   STATIONS (Interactive objects on floor)
=================================================== */
.tt-v3-station {
  position: absolute;
  bottom: calc(28% + 2px);
  transform: translateX(-50%);
  display: flex; flex-direction: column; align-items: center;
  cursor: pointer;
  transition: transform 0.3s ease;
  z-index: 6;
}
.tt-v3-station:hover { transform: translateX(-50%) scale(1.08); }

/* Station object */
.tt-v3-station-obj {
  width: clamp(42px, 5.5vw, 60px);
  height: clamp(42px, 5.5vw, 60px);
  border-radius: 12px;
  display: flex; align-items: center; justify-content: center;
  font-size: clamp(1.4rem, 2.2vw, 2rem);
  border: 2px solid rgba(255,255,255,0.08);
  position: relative;
  background: rgba(255,255,255,0.05);
  transition: box-shadow 0.3s ease, border-color 0.3s ease;
}
.tt-v3-station.active .tt-v3-station-obj {
  border-color: var(--sc, #64ffda);
  box-shadow: 0 0 20px var(--sc, #64ffda), 0 0 40px rgba(100,255,218,0.15);
  animation: v3StationPulse 1.5s ease-in-out infinite;
}
@keyframes v3StationPulse {
  0%,100%{ box-shadow: 0 0 15px var(--sc, #64ffda), 0 0 30px rgba(100,255,218,0.12); }
  50%    { box-shadow: 0 0 28px var(--sc, #64ffda), 0 0 55px rgba(100,255,218,0.22); }
}

/* Ping ring under active station */
.tt-v3-station.active::before {
  content: '';
  position: absolute;
  bottom: -8px;
  left: 50%;
  transform: translateX(-50%);
  width: 40px; height: 8px;
  border-radius: 50%;
  background: radial-gradient(ellipse, var(--sc, #64ffda) 0%, transparent 70%);
  opacity: 0.5;
  animation: v3PingFloor 1.2s ease-out infinite;
}
@keyframes v3PingFloor {
  0%  { width:20px; opacity:0.6; }
  100%{ width:60px; opacity:0; }
}

/* Station label */
.tt-v3-station-label {
  margin-top: 5px;
  font-size: clamp(0.55rem, 0.9vw, 0.7rem);
  color: rgba(180,210,255,0.5);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  font-weight: 500;
  text-align: center;
  transition: color 0.3s ease;
}
.tt-v3-station.active .tt-v3-station-label {
  color: var(--sc, #64ffda);
  font-weight: 600;
}

/* ===================================================
   AVATAR
=================================================== */
#tt-v3-avatar {
  position: absolute;
  bottom: calc(28% - 2px);
  z-index: 8;
  width: clamp(28px, 4vw, 42px);
  transform: translateX(-50%);
  transition: left 0.22s cubic-bezier(0.4,0,0.2,1);
  filter: drop-shadow(0 4px 10px rgba(100,255,218,0.4));
  pointer-events: none;
}
#tt-v3-avatar.walking svg .av-body-grp {
  animation: avBounce 0.32s ease-in-out infinite;
}
#tt-v3-avatar.walking svg .av-leg-l {
  animation: avLegL 0.32s ease-in-out infinite;
}
#tt-v3-avatar.walking svg .av-leg-r {
  animation: avLegR 0.32s ease-in-out infinite;
}
#tt-v3-avatar.walking svg .av-arm-l {
  animation: avArmL 0.32s ease-in-out infinite;
}
#tt-v3-avatar.walking svg .av-arm-r {
  animation: avArmR 0.32s ease-in-out infinite;
}
@keyframes avBounce {
  0%,100%{ transform:translateY(0); }
  50%    { transform:translateY(-2.5px); }
}
@keyframes avLegL {
  0%,100%{ transform:rotate(-18deg) translateX(-1px); }
  50%    { transform:rotate(18deg) translateX(1px); }
}
@keyframes avLegR {
  0%,100%{ transform:rotate(18deg) translateX(1px); }
  50%    { transform:rotate(-18deg) translateX(-1px); }
}
@keyframes avArmL {
  0%,100%{ transform:rotate(20deg); }
  50%    { transform:rotate(-20deg); }
}
@keyframes avArmR {
  0%,100%{ transform:rotate(-20deg); }
  50%    { transform:rotate(20deg); }
}
#tt-v3-avatar.flipped svg { transform: scaleX(-1); }

/* Shadow under avatar */
#tt-v3-avatar::after {
  content: '';
  position: absolute;
  bottom: -3px; left: 50%;
  transform: translateX(-50%);
  width: 24px; height: 5px;
  background: radial-gradient(ellipse, rgba(100,255,218,0.3) 0%, transparent 70%);
  border-radius: 50%;
}

/* ===================================================
   INFO PANEL
=================================================== */
#tt-v3-panel {
  position: absolute; right: 0; top: 0; bottom: 0;
  width: clamp(200px, 24vw, 280px);
  background: rgba(5, 15, 30, 0.92);
  border-left: 1px solid rgba(100,255,218,0.12);
  padding: 1.5rem 1.2rem;
  display: flex; flex-direction: column; gap: 0.8rem;
  z-index: 20;
  transform: translateX(100%);
  transition: transform 0.4s cubic-bezier(0.34,1.1,0.64,1);
  backdrop-filter: blur(12px);
}
#tt-v3-panel.open { transform: translateX(0); }

.tt-v3-panel-icon {
  font-size: 2.4rem;
  text-align: center;
  animation: v3PanelIconPop 0.5s cubic-bezier(0.34,1.4,0.64,1) both;
}
@keyframes v3PanelIconPop {
  from{ transform:scale(0.5) rotate(-15deg); opacity:0; }
  to  { transform:scale(1) rotate(0); opacity:1; }
}
.tt-v3-panel-badge {
  display: inline-block;
  padding: 0.2rem 0.7rem;
  border-radius: 20px;
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  background: rgba(100,255,218,0.12);
  color: #64ffda;
  border: 1px solid rgba(100,255,218,0.25);
  text-align: center;
  width: fit-content;
  margin: 0 auto;
}
.tt-v3-panel-title {
  font-size: clamp(0.9rem, 1.5vw, 1.1rem);
  font-weight: 700;
  color: #e2f0ff;
  text-align: center;
  line-height: 1.3;
}
.tt-v3-panel-desc {
  font-size: 0.75rem;
  color: rgba(180,210,255,0.65);
  line-height: 1.6;
  text-align: center;
  flex: 1;
}
.tt-v3-panel-btn {
  display: block; width: 100%;
  padding: 0.65rem 1rem;
  border-radius: 8px;
  background: linear-gradient(135deg, #64ffda, #0ea5e9);
  color: #030c18;
  font-weight: 700;
  font-size: 0.8rem;
  border: none; cursor: pointer;
  text-align: center;
  letter-spacing: 0.04em;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  box-shadow: 0 4px 20px rgba(100,255,218,0.25);
}
.tt-v3-panel-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 30px rgba(100,255,218,0.4);
}

/* ===================================================
   SPEECH BUBBLE
=================================================== */
#tt-v3-bubble {
  position: absolute;
  background: rgba(10,25,50,0.95);
  border: 1px solid rgba(100,255,218,0.3);
  border-radius: 10px 10px 10px 2px;
  padding: 0.4rem 0.75rem;
  font-size: 0.72rem;
  color: #e2f0ff;
  white-space: nowrap;
  pointer-events: none;
  z-index: 9;
  bottom: calc(28% + clamp(30px,5vw,52px));
  opacity: 0;
  transform: translateY(6px) translateX(-50%);
  transition: opacity 0.25s ease, transform 0.25s ease;
  backdrop-filter: blur(8px);
  box-shadow: 0 4px 20px rgba(0,0,0,0.4);
}
#tt-v3-bubble.show {
  opacity: 1;
  transform: translateY(0) translateX(-50%);
}
#tt-v3-bubble::after {
  content:'';
  position:absolute; bottom:-6px; left:12px;
  border: 5px solid transparent;
  border-top-color: rgba(100,255,218,0.3);
  border-bottom: none;
}

/* ===================================================
   ENTER BUTTON
=================================================== */
#tt-v3-enter-btn {
  position: absolute; bottom: 1.5rem; left: 50%;
  transform: translateX(-50%);
  z-index: 30;
  padding: 0.75rem 2.5rem;
  border-radius: 50px;
  background: linear-gradient(135deg, #64ffda, #0ea5e9);
  color: #030c18;
  font-weight: 800;
  font-size: 0.9rem;
  letter-spacing: 0.05em;
  border: none; cursor: pointer;
  box-shadow: 0 6px 30px rgba(100,255,218,0.35), 0 0 0 0 rgba(100,255,218,0.4);
  animation: v3EnterPulse 2s ease-in-out infinite;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
#tt-v3-enter-btn:hover {
  transform: translateX(-50%) translateY(-3px);
  box-shadow: 0 10px 40px rgba(100,255,218,0.55);
  animation: none;
}
@keyframes v3EnterPulse {
  0%,100%{ box-shadow: 0 6px 30px rgba(100,255,218,0.35), 0 0 0 0 rgba(100,255,218,0.4); }
  50%    { box-shadow: 0 6px 30px rgba(100,255,218,0.35), 0 0 0 10px rgba(100,255,218,0); }
}

/* SKIP LINK */
#tt-v3-skip {
  position: absolute; top: 1rem; right: 1.2rem;
  font-size: 0.72rem; color: rgba(180,210,255,0.35);
  cursor: pointer; letter-spacing: 0.05em;
  border: none; background: none;
  transition: color 0.2s;
  z-index: 30;
}
#tt-v3-skip:hover { color: rgba(180,210,255,0.75); }

/* FLASH */
#tt-v3-flash {
  position: fixed; inset: 0; pointer-events: none;
  background: #64ffda; opacity: 0; z-index: 999999;
  transition: opacity 0.08s ease;
}
#tt-v3-flash.on { opacity: 0.18; }

/* ===================================================
   MOBILE CONTROLS
=================================================== */
#tt-v3-mobile-ctrl {
  display: none;
  position: absolute;
  bottom: 5.5rem; left: 50%;
  transform: translateX(-50%);
  gap: 0.5rem;
  z-index: 20;
}
@media (max-width: 700px) {
  #tt-v3-mobile-ctrl { display: flex; }
  #tt-v3-keys { display: none; }
}
.tt-v3-mob-btn {
  width: 44px; height: 44px;
  border-radius: 10px;
  background: rgba(100,255,218,0.1);
  border: 1px solid rgba(100,255,218,0.25);
  color: #64ffda; font-size: 1.1rem;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
  transition: background 0.15s;
  -webkit-tap-highlight-color: transparent;
}
.tt-v3-mob-btn:active { background: rgba(100,255,218,0.22); }

/* ===================================================
   RESPONSIVE
=================================================== */
@media (max-width: 600px) {
  #tt-v3-panel {
    position: fixed;
    bottom: 0; left: 0; right: 0; top: auto;
    width: 100%;
    border-left: none;
    border-top: 1px solid rgba(100,255,218,0.15);
    transform: translateY(100%);
    flex-direction: row;
    flex-wrap: wrap;
    gap: 0.6rem;
    padding: 1rem;
    max-height: 50vh;
    overflow-y: auto;
  }
  #tt-v3-panel.open { transform: translateY(0); }
  .tt-v3-panel-desc { font-size: 0.72rem; }
}
    `;
    document.head.appendChild(s);
  }

  /* ============================================================
     BUILD DOM
  ============================================================ */
  function buildRoom() {
    const overlay = document.createElement('div');
    overlay.id = 'tt-room-v3';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-label', 'Travel Trip Interactive Tour');

    // Stars
    overlay.innerHTML = `<div id="tt-v3-stars"></div>`;

    // Header
    const header = document.createElement('div');
    header.id = 'tt-v3-header';
    header.innerHTML = `
      <h1>Travel<span>Trip</span></h1>
      <p>Move with ARROW KEYS • Visit a Station • See the Details</p>
    `;
    overlay.appendChild(header);

    // Keys hint
    const keysDiv = document.createElement('div');
    keysDiv.id = 'tt-v3-keys';
    keysDiv.innerHTML = `
      <span class="tt-v3-key">←</span>
      <span class="tt-v3-key">→</span>
      <span style="margin-left:4px;">use arrow keys to move the avatar</span>
      <span style="margin: 0 8px; opacity:0.3">|</span>
      <span class="tt-v3-key">↵</span>
      <span>press Enter at a station</span>
    `;
    overlay.appendChild(keysDiv);

    // Room wrap
    const roomWrap = document.createElement('div');
    roomWrap.id = 'tt-v3-room-wrap';

    const room = document.createElement('div');
    room.id = 'tt-v3-room';

    // Walls
    room.innerHTML = `
      <div class="tt-v3-wall-back">
        <div class="tt-v3-window">
          🌄
          <div class="tt-v3-win-h"></div>
          <div class="tt-v3-win-v"></div>
        </div>
      </div>
      <div class="tt-v3-wall-left"></div>
      <div class="tt-v3-wall-right"></div>
      <div class="tt-v3-floor"></div>
      <div class="tt-v3-lights">
        <div class="tt-v3-light"><div class="tt-v3-light-body"></div><div class="tt-v3-light-glow"></div></div>
        <div class="tt-v3-light"><div class="tt-v3-light-body"></div><div class="tt-v3-light-glow"></div></div>
        <div class="tt-v3-light"><div class="tt-v3-light-body"></div><div class="tt-v3-light-glow"></div></div>
      </div>
    `;

    // Stations
    STATIONS.forEach(st => {
      const el = document.createElement('div');
      el.className = 'tt-v3-station';
      el.id = st.id;
      el.style.left = st.x + '%';
      el.style.setProperty('--sc', st.color);
      el.setAttribute('tabindex', '0');
      el.setAttribute('data-nav', st.nav);
      el.innerHTML = `
        <div class="tt-v3-station-obj">${st.emoji}</div>
        <div class="tt-v3-station-label">${st.label}</div>
      `;
      el.addEventListener('click', () => onStationActivate(st));
      room.appendChild(el);
    });

    // Avatar SVG
    const avatar = document.createElement('div');
    avatar.id = 'tt-v3-avatar';
    avatar.style.left = '8%';
    avatar.innerHTML = `
      <svg viewBox="0 0 40 64" xmlns="http://www.w3.org/2000/svg" style="width:100%">
        <g class="av-body-grp" transform-origin="20 32">
          <!-- Head -->
          <circle cx="20" cy="10" r="8" fill="#64ffda" opacity="0.95"/>
          <!-- Face -->
          <circle cx="17.5" cy="9.5" r="1.3" fill="#030c18"/>
          <circle cx="22.5" cy="9.5" r="1.3" fill="#030c18"/>
          <path d="M17 13 Q20 15 23 13" stroke="#030c18" stroke-width="1.2" fill="none" stroke-linecap="round"/>
          <!-- Body -->
          <rect x="13" y="19" width="14" height="17" rx="4" fill="#0ea5e9" opacity="0.9"/>
          <!-- Belt -->
          <rect x="13" y="31" width="14" height="2.5" rx="1" fill="rgba(100,255,218,0.4)"/>
        </g>
        <!-- Arms -->
        <g class="av-arm-l" transform-origin="13 22" style="transform:rotate(15deg)">
          <rect x="6" y="20" width="7" height="3" rx="1.5" fill="#0ea5e9" opacity="0.85"/>
        </g>
        <g class="av-arm-r" transform-origin="27 22" style="transform:rotate(-15deg)">
          <rect x="27" y="20" width="7" height="3" rx="1.5" fill="#0ea5e9" opacity="0.85"/>
        </g>
        <!-- Legs -->
        <g class="av-leg-l" transform-origin="17 37" style="transform:rotate(-12deg) translateX(-1px)">
          <rect x="13.5" y="36" width="6" height="14" rx="3" fill="#1e40af" opacity="0.9"/>
          <!-- Shoe -->
          <ellipse cx="16.5" cy="51" rx="5" ry="2.5" fill="#64ffda" opacity="0.8"/>
        </g>
        <g class="av-leg-r" transform-origin="23 37" style="transform:rotate(12deg) translateX(1px)">
          <rect x="20.5" y="36" width="6" height="14" rx="3" fill="#1e40af" opacity="0.9"/>
          <!-- Shoe -->
          <ellipse cx="23.5" cy="51" rx="5" ry="2.5" fill="#64ffda" opacity="0.8"/>
        </g>
      </svg>
    `;
    room.appendChild(avatar);

    // Speech bubble
    const bubble = document.createElement('div');
    bubble.id = 'tt-v3-bubble';
    room.appendChild(bubble);

    // Info panel
    const panel = document.createElement('div');
    panel.id = 'tt-v3-panel';
    panel.innerHTML = `
      <div class="tt-v3-panel-icon" id="tt-v3-panel-icon">✈️</div>
      <div class="tt-v3-panel-badge" id="tt-v3-panel-badge">Explore</div>
      <div class="tt-v3-panel-title" id="tt-v3-panel-title">Go to a Station</div>
      <div class="tt-v3-panel-desc" id="tt-v3-panel-desc">Use the arrow keys to move your avatar toward a station and view the details here.</div>
      <button class="tt-v3-panel-btn" id="tt-v3-panel-cta">Explore →</button>
    `;
    room.appendChild(panel);

    roomWrap.appendChild(room);
    overlay.appendChild(roomWrap);

    // Bottom enter button
    overlay.innerHTML += `
      <button id="tt-v3-enter-btn" data-nav="home">🚀 Enter Travel Trip</button>
      <button id="tt-v3-skip">Skip Intro →</button>
      <div id="tt-v3-flash"></div>
    `;

    // Mobile controls
    const mobileCtrl = document.createElement('div');
    mobileCtrl.id = 'tt-v3-mobile-ctrl';
    mobileCtrl.innerHTML = `
      <button class="tt-v3-mob-btn" id="tt-v3-mob-left">←</button>
      <button class="tt-v3-mob-btn" id="tt-v3-mob-enter">✓</button>
      <button class="tt-v3-mob-btn" id="tt-v3-mob-right">→</button>
    `;
    overlay.appendChild(mobileCtrl);

    return overlay;
  }

  /* ============================================================
     STARS
  ============================================================ */
  function buildStars() {
    const container = document.getElementById('tt-v3-stars');
    if (!container) return;
    for (let i = 0; i < 80; i++) {
      const star = document.createElement('div');
      star.className = 'tt-v3-star';
      const size = Math.random() * 2 + 1;
      star.style.cssText = `
        width:${size}px; height:${size}px;
        left:${Math.random()*100}%;
        top:${Math.random()*70}%;
        --d:${(Math.random()*3+2).toFixed(1)}s;
        --dl:${(Math.random()*4).toFixed(1)}s;
        --op:${(Math.random()*0.5+0.2).toFixed(2)};
      `;
      container.appendChild(star);
    }
  }

  /* ============================================================
     TILT ON MOUSE MOVE
  ============================================================ */
  function initTilt() {
    const wrap = document.getElementById('tt-v3-room-wrap');
    const room = document.getElementById('tt-v3-room');
    if (!wrap || !room) return;
    wrap.addEventListener('mousemove', e => {
      const r = wrap.getBoundingClientRect();
      const cx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const cy = ((e.clientY - r.top) / r.height - 0.5) * 2;
      room.style.transform = `rotateX(${16 - cy * 6}deg) rotateY(${cx * 9}deg)`;
    });
    wrap.addEventListener('mouseleave', () => {
      room.style.transform = 'rotateX(18deg) rotateY(0deg)';
    });
  }

  /* ============================================================
     AVATAR CONTROLLER
  ============================================================ */
  let avatarX = 8; // % from left
  let walkDir = 1;
  let walking = false;
  let walkRAF = null;
  let nearStationIdx = -1;

  const AVATAR_SPEED = 0.5; // % per frame
  const NEAR_THRESHOLD = 6; // % distance to snap

  function getAvatarEl() { return document.getElementById('tt-v3-avatar'); }
  function getBubbleEl() { return document.getElementById('tt-v3-bubble'); }

  function setAvatarPos(x) {
    avatarX = Math.max(4, Math.min(88, x));
    const el = getAvatarEl();
    if (el) el.style.left = avatarX + '%';
    checkNearStation();
  }

  function checkNearStation() {
    let nearest = -1, minDist = 999;
    STATIONS.forEach((st, i) => {
      const dist = Math.abs(avatarX - st.x);
      if (dist < minDist) { minDist = dist; nearest = i; }
    });
    if (minDist < NEAR_THRESHOLD) {
      if (nearStationIdx !== nearest) {
        nearStationIdx = nearest;
        onAvatarNearStation(STATIONS[nearest]);
      }
    } else {
      if (nearStationIdx !== -1) {
        nearStationIdx = -1;
        clearStationHighlight();
        hideBubble();
      }
    }
  }

  function onAvatarNearStation(st) {
    // Highlight station
    document.querySelectorAll('.tt-v3-station').forEach(el => el.classList.remove('active'));
    const el = document.getElementById(st.id);
    if (el) el.classList.add('active');
    // Show bubble
    showBubble(st.emoji + ' ' + st.title, avatarX);
    // Open panel
    openPanel(st);
  }

  function clearStationHighlight() {
    document.querySelectorAll('.tt-v3-station').forEach(el => el.classList.remove('active'));
    closePanel();
  }

  function showBubble(text, xPct) {
    const el = getBubbleEl();
    if (!el) return;
    el.textContent = text;
    el.style.left = Math.max(5, Math.min(70, xPct)) + '%';
    el.classList.add('show');
  }

  function hideBubble() {
    const el = getBubbleEl();
    if (el) el.classList.remove('show');
  }

  function openPanel(st) {
    const panel = document.getElementById('tt-v3-panel');
    const icon  = document.getElementById('tt-v3-panel-icon');
    const badge = document.getElementById('tt-v3-panel-badge');
    const title = document.getElementById('tt-v3-panel-title');
    const desc  = document.getElementById('tt-v3-panel-desc');
    const cta   = document.getElementById('tt-v3-panel-cta');
    if (!panel) return;
    if (icon)  { icon.textContent = st.icon; }
    if (badge) { badge.textContent = st.badge; badge.style.background = st.color + '22'; badge.style.color = st.color; badge.style.borderColor = st.color + '44'; }
    if (title) title.textContent = st.title;
    if (desc)  desc.textContent = st.desc;
    if (cta)   {
      cta.textContent = 'Explore ' + st.label + ' →';
      cta.style.background = `linear-gradient(135deg, ${st.color}, #0ea5e9)`;
      cta.onclick = () => doNavigate(st.nav);
    }
    panel.classList.add('open');
  }

  function closePanel() {
    const panel = document.getElementById('tt-v3-panel');
    if (panel) panel.classList.remove('open');
  }

  function onStationActivate(st) {
    doNavigate(st.nav);
  }

  /* ============================================================
     WALK TO TARGET
  ============================================================ */
  function startWalking(dir) {
    if (walking && walkDir === dir) return;
    stopWalking();
    walkDir = dir;
    walking = true;
    const el = getAvatarEl();
    if (el) {
      el.classList.add('walking');
      el.classList.toggle('flipped', dir < 0);
    }
    function step() {
      if (!walking) return;
      setAvatarPos(avatarX + AVATAR_SPEED * walkDir);
      walkRAF = requestAnimationFrame(step);
    }
    walkRAF = requestAnimationFrame(step);
  }

  function stopWalking() {
    walking = false;
    if (walkRAF) cancelAnimationFrame(walkRAF);
    const el = getAvatarEl();
    if (el) el.classList.remove('walking');
  }

  /* ============================================================
     KEYBOARD + MOBILE CONTROLS
  ============================================================ */
  function bindControls() {
    // Keyboard
    const keys = new Set();
    document.addEventListener('keydown', e => {
      if (!document.getElementById('tt-room-v3')) return;
      if (e.key === 'ArrowLeft')  { e.preventDefault(); keys.add('left');  startWalking(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); keys.add('right'); startWalking(1); }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (nearStationIdx >= 0) doNavigate(STATIONS[nearStationIdx].nav);
        else doNavigate('home');
      }
    });
    document.addEventListener('keyup', e => {
      if (e.key === 'ArrowLeft')  keys.delete('left');
      if (e.key === 'ArrowRight') keys.delete('right');
      if (!keys.has('left') && !keys.has('right')) stopWalking();
      else if (keys.has('left'))  startWalking(-1);
      else if (keys.has('right')) startWalking(1);
    });

    // Mobile buttons
    const mobL  = document.getElementById('tt-v3-mob-left');
    const mobR  = document.getElementById('tt-v3-mob-right');
    const mobEn = document.getElementById('tt-v3-mob-enter');

    function mobStart(dir) { startWalking(dir); }
    function mobStop()     { stopWalking(); }

    if (mobL) {
      mobL.addEventListener('touchstart', e => { e.preventDefault(); mobStart(-1); }, {passive:false});
      mobL.addEventListener('touchend',   mobStop);
      mobL.addEventListener('mousedown',  () => mobStart(-1));
      mobL.addEventListener('mouseup',    mobStop);
    }
    if (mobR) {
      mobR.addEventListener('touchstart', e => { e.preventDefault(); mobStart(1); }, {passive:false});
      mobR.addEventListener('touchend',   mobStop);
      mobR.addEventListener('mousedown',  () => mobStart(1));
      mobR.addEventListener('mouseup',    mobStop);
    }
    if (mobEn) {
      mobEn.addEventListener('click', () => {
        if (nearStationIdx >= 0) doNavigate(STATIONS[nearStationIdx].nav);
        else doNavigate('home');
      });
    }

    // Enter & skip buttons
    const enterBtn = document.getElementById('tt-v3-enter-btn');
    const skipBtn  = document.getElementById('tt-v3-skip');
    if (enterBtn) enterBtn.addEventListener('click', () => doNavigate('home'));
    if (skipBtn)  skipBtn.addEventListener('click',  () => doNavigate('home'));
  }

  /* ============================================================
     NAVIGATE
  ============================================================ */
  function doNavigate(view) {
    const flash = document.getElementById('tt-v3-flash');
    if (flash) { flash.classList.add('on'); setTimeout(() => flash.classList.remove('on'), 150); }
    stopWalking();
    const overlay = document.getElementById('tt-room-v3');
    if (overlay) {
      overlay.classList.add('exit');
      setTimeout(() => {
        overlay.remove();
        actualNavigate(view);
      }, 520);
    } else {
      actualNavigate(view);
    }
  }

  function actualNavigate(view) {
    if (typeof navigateTo === 'function') { navigateTo(view); return; }
    const link = document.querySelector(`[data-view="${view}"]`);
    if (link) { link.click(); return; }
    document.querySelectorAll('.page-view').forEach(v => v.classList.add('hidden'));
    const target = document.getElementById(`view-${view}`);
    if (target) target.classList.remove('hidden');
  }

  /* ============================================================
     INTRO WALK-IN SEQUENCE
  ============================================================ */
  function introWalkIn() {
    // Avatar starts from left edge, walks in
    avatarX = -5;
    const el = getAvatarEl();
    if (el) el.style.left = '-5%';

    setTimeout(() => {
      startWalking(1);
      // Stop at first station area
      const targetX = STATIONS[0].x;
      const checkInterval = setInterval(() => {
        if (avatarX >= targetX) {
          clearInterval(checkInterval);
          stopWalking();
          setTimeout(() => {
            onAvatarNearStation(STATIONS[0]);
            showBubble("👋 I'm your guide! Use the arrow keys to move!", avatarX);
          }, 300);
        }
      }, 50);
    }, 1200);
  }

  /* ============================================================
     SHOW INTRO
  ============================================================ */
  function showIntro() {
    if (document.getElementById('tt-room-v3')) return;
    injectCSS();
    const overlay = buildRoom();
    document.body.appendChild(overlay);

    requestAnimationFrame(() => requestAnimationFrame(() => {
      overlay.classList.add('visible');
    }));

    buildStars();
    initTilt();
    bindControls();
    introWalkIn();
  }

  /* ============================================================
     BOOT
  ============================================================ */
  function boot() {
    const preloader = document.getElementById('preloader');
    if (!preloader) { setTimeout(showIntro, 400); return; }

    const obs = new MutationObserver(() => {
      const style = getComputedStyle(preloader);
      const hidden =
        preloader.style.display === 'none' ||
        preloader.style.opacity === '0' ||
        preloader.classList.contains('hiding') ||
        style.display === 'none' ||
        style.opacity === '0';
      if (hidden) {
        obs.disconnect();
        setTimeout(showIntro, 200);
      }
    });
    obs.observe(preloader, { attributes: true, attributeFilter: ['style', 'class'] });
    setTimeout(() => {
      if (!document.getElementById('tt-room-v3')) showIntro();
    }, 5000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

})();