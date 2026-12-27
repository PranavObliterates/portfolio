(function(){
  const ASPECT = 180 / 174; // width / height
  const MIN_W = 62;
  const MAX_W = 196;
  const EDGE_PAD = 8;
  const WALK_SPEED = 64; // px per second along top border

  function clamp(v, min, max){ return v < min ? min : v > max ? max : v; }

  // Build 16 circular radial marks matching the reference:
  // 4 prominent cardinal bars (12, 3, 6, 9) + 3 short radial ticks in each quadrant
  function buildRadialTicks(){
    const cx = 90, cy = 62, rOut = 49.0;
    let out = '<g stroke-linecap="round">';
    // 4 cardinal bars (12, 3, 6, 9)
    out += '<line x1="90" y1="13" x2="90" y2="26.5" stroke="#4f1c05" stroke-width="3.8"/>';
    out += '<line x1="139" y1="62" x2="125.5" y2="62" stroke="#4f1c05" stroke-width="3.8"/>';
    out += '<line x1="90" y1="111" x2="90" y2="98" stroke="#4f1c05" stroke-width="3.8"/>';
    out += '<line x1="41" y1="62" x2="54.5" y2="62" stroke="#4f1c05" stroke-width="3.8"/>';
    // 3 short radial lines in each of the 4 quadrants (22.5, 45, 67.5 deg offsets)
    const subOffsets = [22.5, 45, 67.5];
    for(let q = 0; q < 4; q++){
      for(let i = 0; i < subOffsets.length; i++){
        const deg = q * 90 + subOffsets[i];
        const rad = (deg - 90) * Math.PI / 180;
        const x1 = cx + Math.cos(rad) * rOut;
        const y1 = cy + Math.sin(rad) * rOut;
        const x2 = cx + Math.cos(rad) * (rOut - 8.4);
        const y2 = cy + Math.sin(rad) * (rOut - 8.4);
        out += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="#662407" stroke-width="2.1"/>';
      }
    }
    out += '</g>';
    return out;
  }

  function buildMissMinutesMarkup(){
    return (
      '<button class="mm-ctrl mm-resize" type="button" data-mm-resize aria-label="Resize Miss Minutes proportionally" title="Drag to resize">' +
        '<svg width="11" height="11" viewBox="0 0 12 12" aria-hidden="true">' +
          '<path d="M2 6V2h4M2.2 2.2L9.8 9.8M10 6v4H6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>' +
      '</button>' +
      '<button class="mm-ctrl mm-dismiss" type="button" data-mm-dismiss aria-label="Dismiss Miss Minutes" title="Dismiss">&times;</button>' +
      '<svg class="mm-svg mm-holo-flicker" viewBox="0 0 180 174" role="img" aria-label="Miss Minutes animated holographic clock showing current local time">' +
        '<defs>' +
          '<radialGradient id="mm-face-grad" cx="38%" cy="32%" r="68%">' +
            '<stop offset="0%" stop-color="#ffb85c"/>' +
            '<stop offset="48%" stop-color="#f08322"/>' +
            '<stop offset="86%" stop-color="#d45c11"/>' +
            '<stop offset="100%" stop-color="#a83e08"/>' +
          '</radialGradient>' +
          '<linearGradient id="mm-boot-grad" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#f59230"/>' +
            '<stop offset="55%" stop-color="#de6a18"/>' +
            '<stop offset="100%" stop-color="#b5440b"/>' +
          '</linearGradient>' +
          '<pattern id="mm-scan" width="4" height="4" patternUnits="userSpaceOnUse">' +
            '<line x1="0" y1="1.5" x2="4" y2="1.5" stroke="#fff3dc" stroke-opacity="0.11" stroke-width="0.9"/>' +
          '</pattern>' +
          '<clipPath id="mm-face-clip"><circle cx="90" cy="62" r="53.2"/></clipPath>' +
        '</defs>' +

        /* Black legs & proper Miss Minutes-style orange ankle boots anchored flush at y = 174.0 */
        '<g id="mm-legs-dir">' +
          '<g id="mm-leg-left">' +
            /* Black leg */
            '<path d="M75 113 Q73 132 73 151" fill="none" stroke="#14100d" stroke-width="5.2" stroke-linecap="round"/>' +
            '<path d="M74.4 113 Q72.4 132 72.4 151" fill="none" stroke="#352d27" stroke-width="1.1" stroke-linecap="round"/>' +
            /* Left orange ankle boot: shaft + cuff + rounded toe + thick sole flush at y=174 */
            '<path d="M66 148 L79.5 148 L80.5 159.5 C86.5 161 91 164.5 91.5 169.8 C91.8 172.4 90.2 173.6 87.6 173.6 L66.2 173.6 C64.2 173.6 63.6 172.2 63.8 170 L65.2 159.5 Z" transform="translate(2.1,0)" fill="none" stroke="#5de6cf" stroke-opacity="0.56" stroke-width="1.4"/>' +
            '<path d="M66 148 L79.5 148 L80.5 159.5 C86.5 161 91 164.5 91.5 169.8 C91.8 172.4 90.2 173.6 87.6 173.6 L66.2 173.6 C64.2 173.6 63.6 172.2 63.8 170 L65.2 159.5 Z" fill="url(#mm-boot-grad)" stroke="#18110c" stroke-width="1.8" stroke-linejoin="round"/>' +
            /* Boot ankle cuff & strap/lace details + sole */
            '<rect x="64.8" y="147.2" width="15.8" height="4.4" rx="1.8" fill="#f7a84f" stroke="#18110c" stroke-width="1.3"/>' +
            '<path d="M68.5 156 L77.2 156 M68.8 160.2 L78.8 160.2" stroke="#ffe5bd" stroke-width="1.4" stroke-linecap="round"/>' +
            '<path d="M65 171.6 L90.2 171.6" stroke="#f7d5a8" stroke-width="1.9" stroke-linecap="round"/>' +
          '</g>' +
          '<g id="mm-leg-right">' +
            /* Black leg */
            '<path d="M105 113 Q107 132 107 151" fill="none" stroke="#14100d" stroke-width="5.2" stroke-linecap="round"/>' +
            '<path d="M104.4 113 Q106.4 132 106.4 151" fill="none" stroke="#352d27" stroke-width="1.1" stroke-linecap="round"/>' +
            /* Right orange ankle boot: shaft + cuff + rounded toe + thick sole flush at y=174 */
            '<path d="M100 148 L113.5 148 L114.5 159.5 C120.5 161 125 164.5 125.5 169.8 C125.8 172.4 124.2 173.6 121.6 173.6 L100.2 173.6 C98.2 173.6 97.6 172.2 97.8 170 L99.2 159.5 Z" transform="translate(2.1,0)" fill="none" stroke="#5de6cf" stroke-opacity="0.56" stroke-width="1.4"/>' +
            '<path d="M100 148 L113.5 148 L114.5 159.5 C120.5 161 125 164.5 125.5 169.8 C125.8 172.4 124.2 173.6 121.6 173.6 L100.2 173.6 C98.2 173.6 97.6 172.2 97.8 170 L99.2 159.5 Z" fill="url(#mm-boot-grad)" stroke="#18110c" stroke-width="1.8" stroke-linejoin="round"/>' +
            /* Boot ankle cuff & strap/lace details + sole */
            '<rect x="98.8" y="147.2" width="15.8" height="4.4" rx="1.8" fill="#f7a84f" stroke="#18110c" stroke-width="1.3"/>' +
            '<path d="M102.5 156 L111.2 156 M102.8 160.2 L112.8 160.2" stroke="#ffe5bd" stroke-width="1.4" stroke-linecap="round"/>' +
            '<path d="M99 171.6 L124.2 171.6" stroke="#f7d5a8" stroke-width="1.9" stroke-linecap="round"/>' +
          '</g>' +
        '</g>' +

        /* Upper body group: arms + true-circle 3D holographic clock face */
        '<g id="mm-body">' +
          /* Left slender arm with 4-digit white cartoon glove (3 clearly separate fingers + 1 thumb) */
          '<g id="mm-arm-left">' +
            '<path d="M39 70 Q24 84 21 101" fill="none" stroke="#18110c" stroke-width="6.2" stroke-linecap="round"/>' +
            '<path d="M39 70 Q24 84 21 101" fill="none" stroke="#ef8528" stroke-width="3.6" stroke-linecap="round"/>' +
            /* Wrist cuff bands */
            '<path d="M18 96.5 L25.2 98.4 M17.3 99.6 L24.5 101.5" stroke="#f8f4ea" stroke-width="1.8" stroke-linecap="round"/>' +
            /* Left white glove: 1 distinct thumb + 3 clearly separated fingers */
            '<g id="mm-hand-left">' +
              '<path d="M22.5 101 C25.5 102.5 27.5 105.5 26 108 C24.6 110.2 22 109.2 20.8 107.6 L21.4 115.6 C21.6 118.2 18.2 119 17.5 116.4 L16.2 110.5 L14.5 117.6 C13.8 120.2 10.4 119.4 11.1 116.8 L12.9 109.8 L8.5 114.4 C6.6 116.4 4 114 6 111.8 L11.4 106.2 C10.4 103.5 12.2 100.8 15.8 100.4 C18.5 100 20.8 100.3 22.5 101 Z" transform="translate(1.4,0.5)" fill="none" stroke="#5de6cf" stroke-opacity="0.52" stroke-width="1.2"/>' +
              '<path d="M22.5 101 C25.5 102.5 27.5 105.5 26 108 C24.6 110.2 22 109.2 20.8 107.6 L21.4 115.6 C21.6 118.2 18.2 119 17.5 116.4 L16.2 110.5 L14.5 117.6 C13.8 120.2 10.4 119.4 11.1 116.8 L12.9 109.8 L8.5 114.4 C6.6 116.4 4 114 6 111.8 L11.4 106.2 C10.4 103.5 12.2 100.8 15.8 100.4 C18.5 100 20.8 100.3 22.5 101 Z" fill="#f8f4ea" stroke="#18110c" stroke-width="1.5" stroke-linejoin="round"/>' +
            '</g>' +
          '</g>' +

          /* Right slender arm raised to wave with 4-digit white cartoon glove (3 clearly separate fingers + 1 thumb) */
          '<g id="mm-arm-right">' +
            '<path d="M141 70 Q157 57 159 37" fill="none" stroke="#18110c" stroke-width="6.2" stroke-linecap="round"/>' +
            '<path d="M141 70 Q157 57 159 37" fill="none" stroke="#ef8528" stroke-width="3.6" stroke-linecap="round"/>' +
            /* Wrist cuff bands */
            '<path d="M155.2 41.5 L162.8 40 M154.6 38.4 L162.2 36.8" stroke="#f8f4ea" stroke-width="1.8" stroke-linecap="round"/>' +
            /* Right waving white glove: 1 distinct inner thumb + 3 clearly separated upward fingers */
            '<g id="mm-hand-right">' +
              '<path d="M156.2 37 C152.6 35.8 149.4 33.4 150.4 30.8 C151.4 28.4 154.4 29.4 156 31.4 L155 22.8 C154.6 20 158.2 19.2 158.8 22 L160 28.4 L162.2 20.6 C163 17.8 166.6 18.8 165.8 21.6 L163.8 29.2 L168.8 24.4 C170.8 22.4 173.4 25 171.4 27.2 L165.4 33.2 C165.8 36.2 163.4 38.4 160.2 38.4 C158.4 38.4 157.2 37.8 156.2 37 Z" transform="translate(1.5,0.4)" fill="none" stroke="#5de6cf" stroke-opacity="0.55" stroke-width="1.2"/>' +
              '<path d="M156.2 37 C152.6 35.8 149.4 33.4 150.4 30.8 C151.4 28.4 154.4 29.4 156 31.4 L155 22.8 C154.6 20 158.2 19.2 158.8 22 L160 28.4 L162.2 20.6 C163 17.8 166.6 18.8 165.8 21.6 L163.8 29.2 L168.8 24.4 C170.8 22.4 173.4 25 171.4 27.2 L165.4 33.2 C165.8 36.2 163.4 38.4 160.2 38.4 C158.4 38.4 157.2 37.8 156.2 37 Z" fill="#f8f4ea" stroke="#18110c" stroke-width="1.5" stroke-linejoin="round"/>' +
            '</g>' +
          '</g>' +

          /* Retro holographic chromatic rim offsets + slight 3D circular rim thickness */
          '<circle cx="93.6" cy="62" r="54.6" fill="none" stroke="#5ce6d0" stroke-opacity="0.52" stroke-width="2.4"/>' +
          '<circle cx="87.8" cy="62.4" r="54.2" fill="none" stroke="#ff5e36" stroke-opacity="0.26" stroke-width="1.9"/>' +
          '<circle cx="92.4" cy="63.6" r="54.2" fill="#9c3808" stroke="#11100e" stroke-width="2"/>' +

          /* Proper TRUE CIRCLE warm-orange clock body with crisp BLACK outline */
          '<circle cx="90" cy="62" r="54" fill="url(#mm-face-grad)" stroke="#11100e" stroke-width="2.6"/>' +
          '<circle cx="90" cy="62" r="51.2" fill="none" stroke="#ffd28a" stroke-opacity="0.34" stroke-width="1.1"/>' +

          /* Subtle 3D top-left highlight & holographic scanlines */
          '<g clip-path="url(#mm-face-clip)">' +
            '<ellipse cx="73" cy="30" rx="28" ry="14" transform="rotate(-18 73 30)" fill="#ffe4b5" fill-opacity="0.22"/>' +
            '<rect x="34" y="6" width="112" height="112" fill="url(#mm-scan)"/>' +
          '</g>' +

          /* 16 Radial clock marks: 4 cardinal bars + 3 short ticks per quadrant */
          buildRadialTicks() +

          /* Tall oval eyes with flatter horizontal lower edges, positioned higher relative to 3 & 9 o'clock marks, with cute curved eyelashes attached (no separate eyebrow arches) */
          '<g class="mm-eyes">' +
            /* Left curved eyelashes attached directly to upper eye lid */
            '<path d="M62.5 42.5 Q59 38.5 56.5 36.8 M67.2 38.8 Q65.2 33.8 63.8 31.8 M72.4 37.8 Q72 32.8 72.2 30.8 M77.2 39.6 Q78.8 34.8 80.5 33.4" fill="none" stroke="#18110c" stroke-width="1.85" stroke-linecap="round"/>' +
            /* Right curved eyelashes attached directly to upper eye lid */
            '<path d="M102.8 39.6 Q101.2 34.8 99.5 33.4 M107.6 37.8 Q108 32.8 107.8 30.8 M112.8 38.8 Q114.8 33.8 116.2 31.8 M117.5 42.5 Q121 38.5 123.5 36.8" fill="none" stroke="#18110c" stroke-width="1.85" stroke-linecap="round"/>' +
            /* Left eye: tall oval top (y=37.5), flatter horizontal lower edge (y=67.5) */
            '<path d="M59.4 62.5 C58.8 46.2 63.2 37.5 71 37.5 C78.8 37.5 83.2 46.2 82.6 62.5 C82.4 66.2 80 67.5 71 67.5 C62 67.5 59.6 66.2 59.4 62.5 Z" fill="#fdf6e7" stroke="#1c120b" stroke-width="2" stroke-linejoin="round"/>' +
            '<path d="M65.8 61.8 C65.4 50 68.2 43.8 73.2 43.8 C78.2 43.8 80.6 50 80.2 61.8 C80 64.6 78.2 65.8 73.2 65.8 C67.8 65.8 66 64.6 65.8 61.8 Z" fill="#291006"/>' +
            '<ellipse cx="70.2" cy="50.6" rx="2.2" ry="3.4" fill="#ffffff"/>' +
            /* Right eye: tall oval top (y=37.5), flatter horizontal lower edge (y=67.5) */
            '<path d="M97.4 62.5 C96.8 46.2 101.2 37.5 109 37.5 C116.8 37.5 121.2 46.2 120.6 62.5 C120.4 66.2 118 67.5 109 67.5 C100 67.5 97.6 66.2 97.4 62.5 Z" fill="#fdf6e7" stroke="#1c120b" stroke-width="2" stroke-linejoin="round"/>' +
            '<path d="M99.8 61.8 C99.4 50 101.8 43.8 106.8 43.8 C111.8 43.8 114.6 50 114.2 61.8 C114 64.6 112.2 65.8 106.8 65.8 C101.8 65.8 100 64.6 99.8 61.8 Z" fill="#291006"/>' +
            '<ellipse cx="104.2" cy="50.6" rx="2.2" ry="3.4" fill="#ffffff"/>' +
          '</g>' +

          /* Warm friendly smile */
          '<path d="M77 79.5 Q90 89 103 79.5" fill="none" stroke="#2c1005" stroke-width="2.5" stroke-linecap="round"/>' +
          '<path d="M80 80.8 Q90 86.6 100 80.8" fill="#fff4e0" fill-opacity="0.74"/>' +

          /* Working analog clock hands pivoted at exact clock center (90, 62) */
          '<g class="mm-clock-hands">' +
            '<g id="mm-hour-hand" transform="rotate(0 90 62)">' +
              '<path d="M90 66 L87.4 62 L88.6 38 L90 34 L91.4 38 L92.6 62 Z" fill="#1e0b03" stroke="#ffe4b5" stroke-width="1.15" stroke-linejoin="round"/>' +
            '</g>' +
            '<g id="mm-minute-hand" transform="rotate(0 90 62)">' +
              '<path d="M90 67 L88 62 L89 25 L90 21 L91 25 L92 62 Z" fill="#1e0b03" stroke="#ffe4b5" stroke-width="1.05" stroke-linejoin="round"/>' +
            '</g>' +
            '<g id="mm-second-hand" transform="rotate(0 90 62)">' +
              '<line x1="90" y1="72" x2="90" y2="18" stroke="#c82e18" stroke-width="1.6" stroke-linecap="round"/>' +
              '<circle cx="90" cy="20" r="1.7" fill="#c82e18"/>' +
            '</g>' +
            /* Visibly BLACK button nose at center pivot */
            '<ellipse cx="90" cy="62" rx="4.4" ry="4.1" fill="#120f0d" stroke="#000000" stroke-width="0.9"/>' +
            '<ellipse cx="88.6" cy="60.6" rx="1.1" ry="0.9" fill="#52463e" opacity="0.65"/>' +
          '</g>' +
        '</g>' +
      '</svg>'
    );
  }

  function initMissMinutes(){
    const form = document.getElementById('contactForm');
    if(!form) return;
    const card = form.closest('.card');
    if(!card) return;
    card.classList.add('contact-form-card');

    const el = document.createElement('div');
    el.className = 'mm-companion is-walking';
    el.id = 'missMinutes';
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', 'Miss Minutes interactive clock companion');
    el.innerHTML = buildMissMinutesMarkup();
    card.appendChild(el);

    const hourHand = el.querySelector('#mm-hour-hand');
    const minuteHand = el.querySelector('#mm-minute-hand');
    const secondHand = el.querySelector('#mm-second-hand');
    const bodyG = el.querySelector('#mm-body');
    const armLeftG = el.querySelector('#mm-arm-left');
    const handLeftG = el.querySelector('#mm-hand-left');
    const armRightG = el.querySelector('#mm-arm-right');
    const handRightG = el.querySelector('#mm-hand-right');
    const legsDirG = el.querySelector('#mm-legs-dir');
    const legLeftG = el.querySelector('#mm-leg-left');
    const legRightG = el.querySelector('#mm-leg-right');
    const dismissBtn = el.querySelector('[data-mm-dismiss]');
    const resizeBtn = el.querySelector('[data-mm-resize]');
    const svgEl = el.querySelector('.mm-svg');

    const reduceQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    let reducedMotion = reduceQuery ? reduceQuery.matches : false;

    // State
    let mode = 'docked'; // 'docked' (walking along top border) | 'free' (placed anywhere by user)
    let dismissed = false;
    let isDragging = false;
    let isResizing = false;
    let isHoveredCtrl = false;
    let dir = 1; // 1 = right, -1 = left

    let width = window.innerWidth <= 540 ? 80 : 98;
    let height = width / ASPECT;
    let posX = EDGE_PAD + 12;
    let posY = 0; // only used in 'free' mode (relative to card top)

    // Animation phase accumulators (in seconds)
    let wavePhase = 0;
    let walkPhase = 0;

    function applySize(w){
      const cardW = card.clientWidth || 320;
      const maxAllowed = Math.min(MAX_W, Math.max(MIN_W, cardW - EDGE_PAD * 2));
      width = clamp(w, MIN_W, maxAllowed);
      height = width / ASPECT;
      el.style.width = width.toFixed(2) + 'px';
      el.style.height = height.toFixed(2) + 'px';
      if(mode === 'docked'){
        const maxX = Math.max(EDGE_PAD, cardW - width - EDGE_PAD);
        posX = clamp(posX, EDGE_PAD, maxX);
        el.style.left = posX.toFixed(2) + 'px';
        el.style.bottom = '100%';
        el.style.top = 'auto';
      }
    }

    function resetLimbPose(){
      if(bodyG) bodyG.setAttribute('transform', '');
      if(armLeftG) armLeftG.setAttribute('transform', '');
      if(handLeftG) handLeftG.setAttribute('transform', '');
      if(armRightG) armRightG.setAttribute('transform', '');
      if(handRightG) handRightG.setAttribute('transform', '');
      if(legLeftG) legLeftG.setAttribute('transform', '');
      if(legRightG) legRightG.setAttribute('transform', '');
    }

    function syncMotionClasses(){
      const paused = isDragging || isResizing || isHoveredCtrl || reducedMotion;
      el.classList.toggle('is-paused', paused);
      el.classList.toggle('is-walking', mode === 'docked' && !reducedMotion && !isDragging && !isResizing);
      el.classList.toggle('is-facing-left', dir < 0);
      el.dataset.mmState = reducedMotion ? 'reduced-motion' : (isDragging ? 'dragging' : (isResizing ? 'resizing' : (isHoveredCtrl ? 'paused-ctrl' : (mode === 'docked' ? 'walking' : 'free'))));
      if(legsDirG){
        legsDirG.setAttribute('transform', dir < 0 ? 'translate(180 0) scale(-1 1)' : '');
      }
      if(reducedMotion){
        resetLimbPose();
      }
    }

    // Accurate live local time clock hands
    function updateClock(){
      if(dismissed) return;
      const now = new Date();
      const h = now.getHours();
      const m = now.getMinutes();
      const s = now.getSeconds();
      const ms = now.getMilliseconds();
      const smoothS = reducedMotion ? s : (s + ms / 1000);
      const secDeg = smoothS * 6;
      const minDeg = (m + s / 60) * 6;
      const hourDeg = ((h % 12) + m / 60 + s / 3600) * 30;

      if(hourHand) hourHand.setAttribute('transform', 'rotate(' + hourDeg.toFixed(2) + ' 90 62)');
      if(minuteHand) minuteHand.setAttribute('transform', 'rotate(' + minDeg.toFixed(2) + ' 90 62)');
      if(secondHand) secondHand.setAttribute('transform', 'rotate(' + secDeg.toFixed(2) + ' 90 62)');

      const hh = String(h).padStart(2, '0');
      const mm = String(m).padStart(2, '0');
      const ss = String(s).padStart(2, '0');
      const timeStr = hh + ':' + mm + ':' + ss;
      if(el.dataset.localTime !== timeStr){
        el.dataset.localTime = timeStr;
        if(svgEl) svgEl.setAttribute('aria-label', 'Miss Minutes holographic clock showing local time ' + timeStr);
      }
    }

    // Explicit JS-driven SVG transforms for unmistakable waving and border walking
    function applyAnimatedPose(){
      // Unmistakable raised right-arm & hand wave + lively left-arm counter-wave
      const rWave = Math.sin(wavePhase * 7.8);
      const rArmDeg = -3 + rWave * 31; // sweeps -34deg to +28deg
      const rHandDeg = Math.sin(wavePhase * 7.8 - 0.5) * 28;
      const lWave = Math.sin(wavePhase * 5.4 + 0.9);
      const lArmDeg = 2 + lWave * 22;
      const lHandDeg = Math.sin(wavePhase * 5.4 + 0.3) * 14;

      if(armRightG) armRightG.setAttribute('transform', 'rotate(' + rArmDeg.toFixed(2) + ' 141 70)');
      if(handRightG) handRightG.setAttribute('transform', 'rotate(' + rHandDeg.toFixed(2) + ' 159 37)');
      if(armLeftG) armLeftG.setAttribute('transform', 'rotate(' + lArmDeg.toFixed(2) + ' 39 70)');
      if(handLeftG) handLeftG.setAttribute('transform', 'rotate(' + lHandDeg.toFixed(2) + ' 21 101)');

      if(mode === 'docked'){
        // Clear walking stride: planted boot stays flush at y=174, swinging boot lifts cleanly
        const stride = Math.sin(walkPhase * 11.2);
        const lDeg = stride * 23;
        const rDeg = -stride * 23;
        const lLift = stride > 0 ? -stride * 4.4 : 0;
        const rLift = stride < 0 ? stride * 4.4 : 0;
        const bobY = -Math.abs(stride) * 2.6;
        const tilt = stride * 2.4;

        if(legLeftG) legLeftG.setAttribute('transform', 'translate(0 ' + lLift.toFixed(2) + ') rotate(' + lDeg.toFixed(2) + ' 75 113)');
        if(legRightG) legRightG.setAttribute('transform', 'translate(0 ' + rLift.toFixed(2) + ') rotate(' + rDeg.toFixed(2) + ' 105 113)');
        if(bodyG) bodyG.setAttribute('transform', 'translate(0 ' + bobY.toFixed(2) + ') rotate(' + tilt.toFixed(2) + ' 90 113)');
      }else{
        if(legLeftG) legLeftG.setAttribute('transform', '');
        if(legRightG) legRightG.setAttribute('transform', '');
        if(bodyG) bodyG.setAttribute('transform', '');
      }
    }

    // Main loop for walking along top border + waving + live clock
    let lastTs = 0;
    let rafId = 0;
    function tick(ts){
      if(dismissed){ rafId = 0; return; }
      if(!lastTs) lastTs = ts;
      const dt = Math.min(0.08, (ts - lastTs) / 1000);
      lastTs = ts;

      updateClock();

      const interacting = isDragging || isResizing || isHoveredCtrl;
      if(!reducedMotion && !interacting){
        wavePhase += dt;
        if(mode === 'docked'){
          walkPhase += dt;
          const cardW = card.clientWidth || 320;
          const minX = EDGE_PAD;
          const maxX = Math.max(minX, cardW - width - EDGE_PAD);
          if(maxX > minX + 1){
            posX += dir * WALK_SPEED * dt;
            if(posX >= maxX){
              posX = maxX;
              dir = -1;
              syncMotionClasses();
            }else if(posX <= minX){
              posX = minX;
              dir = 1;
              syncMotionClasses();
            }
            el.style.left = posX.toFixed(2) + 'px';
          }
        }
        applyAnimatedPose();
      }
      rafId = requestAnimationFrame(tick);
    }

    // Reduced motion listener
    if(reduceQuery){
      const onReduceChange = function(e){
        reducedMotion = e.matches;
        syncMotionClasses();
        updateClock();
      };
      if(reduceQuery.addEventListener) reduceQuery.addEventListener('change', onReduceChange);
      else if(reduceQuery.addListener) reduceQuery.addListener(onReduceChange);
    }

    // Pause while hovering/focusing controls so buttons are easy to hit
    [dismissBtn, resizeBtn].forEach(function(btn){
      if(!btn) return;
      btn.addEventListener('pointerenter', function(e){ if(e.pointerType === 'mouse'){ isHoveredCtrl = true; syncMotionClasses(); } });
      btn.addEventListener('pointerleave', function(){ isHoveredCtrl = false; syncMotionClasses(); });
      btn.addEventListener('pointercancel', function(){ isHoveredCtrl = false; syncMotionClasses(); });
      btn.addEventListener('focus', function(){ isHoveredCtrl = true; syncMotionClasses(); });
      btn.addEventListener('blur', function(){ isHoveredCtrl = false; syncMotionClasses(); });
    });
    window.addEventListener('blur', function(){
      if(isHoveredCtrl){ isHoveredCtrl = false; syncMotionClasses(); }
    });

    // Dismiss with cross
    if(dismissBtn){
      dismissBtn.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
      dismissBtn.addEventListener('click', function(e){
        e.stopPropagation();
        dismissed = true;
        if(rafId){ cancelAnimationFrame(rafId); rafId = 0; }
        el.classList.add('is-dismissed');
        el.setAttribute('aria-hidden', 'true');
      });
    }

    // Proportional resize via top-left handle
    if(resizeBtn){
      let rStartX = 0, rStartY = 0, rStartW = 0, rAnchorRight = 0, rAnchorBottom = 0, rPointerId = null;
      resizeBtn.addEventListener('pointerdown', function(e){
        e.stopPropagation();
        e.preventDefault();
        isResizing = true;
        el.classList.add('is-resizing');
        syncMotionClasses();
        rPointerId = e.pointerId;
        rStartX = e.clientX;
        rStartY = e.clientY;
        rStartW = width;
        rAnchorRight = posX + width;
        if(mode === 'free'){
          rAnchorBottom = posY + height;
        }
        try{ resizeBtn.setPointerCapture(e.pointerId); }catch(_){}
      });

      resizeBtn.addEventListener('pointermove', function(e){
        if(!isResizing || e.pointerId !== rPointerId) return;
        e.preventDefault();
        const dx = e.clientX - rStartX;
        const dy = e.clientY - rStartY;
        const delta = (-dx - dy) * 0.55;
        const cardW = card.clientWidth || 320;
        const maxAllowed = Math.min(MAX_W, Math.max(MIN_W, cardW - EDGE_PAD * 2));
        const newW = clamp(rStartW + delta, MIN_W, maxAllowed);
        const newH = newW / ASPECT;
        width = newW;
        height = newH;
        el.style.width = width.toFixed(2) + 'px';
        el.style.height = height.toFixed(2) + 'px';

        if(mode === 'docked'){
          const maxX = Math.max(EDGE_PAD, cardW - width - EDGE_PAD);
          posX = clamp(rAnchorRight - width, EDGE_PAD, maxX);
          el.style.left = posX.toFixed(2) + 'px';
          el.style.bottom = '100%';
          el.style.top = 'auto';
        }else{
          posX = rAnchorRight - width;
          posY = rAnchorBottom - height;
          el.style.left = posX.toFixed(2) + 'px';
          el.style.top = posY.toFixed(2) + 'px';
        }
      });

      function endResize(e){
        if(!isResizing || (rPointerId !== null && e.pointerId !== rPointerId)) return;
        isResizing = false;
        isHoveredCtrl = false;
        el.classList.remove('is-resizing');
        try{ resizeBtn.releasePointerCapture(rPointerId); }catch(_){}
        rPointerId = null;
        syncMotionClasses();
      }
      resizeBtn.addEventListener('pointerup', endResize);
      resizeBtn.addEventListener('pointercancel', endResize);
    }

    // Free drag with mouse or touch (never snaps back to a floating lane)
    let dStartX = 0, dStartY = 0, dOrigX = 0, dOrigY = 0, dMoved = false, dPointerId = null;
    el.addEventListener('pointerdown', function(e){
      if(e.target.closest('.mm-ctrl')) return;
      if(e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      isDragging = true;
      dMoved = false;
      dPointerId = e.pointerId;
      el.classList.add('is-dragging');
      syncMotionClasses();

      const cardRect = card.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      dStartX = e.clientX;
      dStartY = e.clientY;
      dOrigX = elRect.left - cardRect.left;
      dOrigY = elRect.top - cardRect.top;
      try{ el.setPointerCapture(e.pointerId); }catch(_){}
    });

    el.addEventListener('pointermove', function(e){
      if(!isDragging || e.pointerId !== dPointerId) return;
      e.preventDefault();
      const dx = e.clientX - dStartX;
      const dy = e.clientY - dStartY;
      if(!dMoved && (Math.abs(dx) > 3 || Math.abs(dy) > 3)){
        dMoved = true;
        mode = 'free';
        el.style.bottom = 'auto';
      }
      if(dMoved){
        posX = dOrigX + dx;
        posY = dOrigY + dy;
        const cardRect = card.getBoundingClientRect();
        const minViewportX = -cardRect.left + 4;
        const maxViewportX = (window.innerWidth - cardRect.left) - width - 4;
        if(maxViewportX >= minViewportX){
          posX = clamp(posX, minViewportX, maxViewportX);
        }
        el.style.left = posX.toFixed(2) + 'px';
        el.style.top = posY.toFixed(2) + 'px';
      }
    });

    function endDrag(e){
      if(!isDragging || (dPointerId !== null && e.pointerId !== dPointerId)) return;
      isDragging = false;
      el.classList.remove('is-dragging');
      try{ el.releasePointerCapture(dPointerId); }catch(_){}
      dPointerId = null;
      syncMotionClasses();
    }
    el.addEventListener('pointerup', endDrag);
    el.addEventListener('pointercancel', endDrag);

    // Keep docked bounds clean on viewport resize
    window.addEventListener('resize', function(){
      if(dismissed) return;
      if(mode === 'docked'){
        applySize(width);
      }
    });

    // Initial setup
    applySize(width);
    syncMotionClasses();
    updateClock();
    rafId = requestAnimationFrame(tick);
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', initMissMinutes, { once: true });
  }else{
    initMissMinutes();
  }
})();
