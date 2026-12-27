(function(){
  const ASPECT = 180 / 174; // width / height
  const MIN_W = 62;
  const MAX_W = 196;
  const EDGE_PAD = 8;
  const WALK_SPEED = 54; // px per second along top border

  function clamp(v, min, max){ return v < min ? min : v > max ? max : v; }

  // Build 16 radial marks matching the reference:
  // 4 prominent cardinal bars (12, 3, 6, 9) + 3 short radial ticks in each quadrant
  function buildRadialTicks(){
    const cx = 90, cy = 62, rx = 48.5, ry = 50.5;
    let out = '<g stroke-linecap="round">';
    // 4 cardinal bars (0, 90, 180, 270 deg)
    out += '<line x1="90" y1="12.5" x2="90" y2="26.5" stroke="#4f1c05" stroke-width="3.8"/>';
    out += '<line x1="138" y1="62" x2="124" y2="62" stroke="#4f1c05" stroke-width="3.8"/>';
    out += '<line x1="90" y1="111.5" x2="90" y2="98.5" stroke="#4f1c05" stroke-width="3.8"/>';
    out += '<line x1="42" y1="62" x2="56" y2="62" stroke="#4f1c05" stroke-width="3.8"/>';
    // 3 short radial lines in each of the 4 quadrants (22.5, 45, 67.5 deg offsets)
    const subOffsets = [22.5, 45, 67.5];
    for(let q = 0; q < 4; q++){
      for(let i = 0; i < subOffsets.length; i++){
        const deg = q * 90 + subOffsets[i];
        const rad = (deg - 90) * Math.PI / 180;
        const x1 = cx + Math.cos(rad) * rx;
        const y1 = cy + Math.sin(rad) * ry;
        const x2 = cx + Math.cos(rad) * (rx - 8.5);
        const y2 = cy + Math.sin(rad) * (ry - 8.8);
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
          '<linearGradient id="mm-rim-grad" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#ffc978"/>' +
            '<stop offset="50%" stop-color="#d96715"/>' +
            '<stop offset="100%" stop-color="#7c2805"/>' +
          '</linearGradient>' +
          '<linearGradient id="mm-boot-grad" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#f48e2c"/>' +
            '<stop offset="100%" stop-color="#be4c0d"/>' +
          '</linearGradient>' +
          '<pattern id="mm-scan" width="4" height="4" patternUnits="userSpaceOnUse">' +
            '<line x1="0" y1="1.5" x2="4" y2="1.5" stroke="#fff3dc" stroke-opacity="0.11" stroke-width="0.9"/>' +
          '</pattern>' +
          '<clipPath id="mm-face-clip"><ellipse cx="90" cy="62" rx="53" ry="55"/></clipPath>' +
        '</defs>' +

        /* Black legs & orange boots anchored flush at y = 174.0 */
        '<g id="mm-legs-dir">' +
          '<g id="mm-leg-left">' +
            /* Black leg */
            '<path d="M75 114 Q73 137 73 158" fill="none" stroke="#15110e" stroke-width="5.2" stroke-linecap="round"/>' +
            '<path d="M74.4 114 Q72.4 137 72.4 158" fill="none" stroke="#332b26" stroke-width="1.2" stroke-linecap="round"/>' +
            /* Orange boot with cyan holo rim & flat sole at y=174 */
            '<path d="M62 173.5 C61 166 64 159 74 158 C81 158 88 163 90 169.5 C90.6 172 89 173.5 86.5 173.5 Z" transform="translate(2.1,0)" fill="none" stroke="#5de6cf" stroke-opacity="0.55" stroke-width="1.4"/>' +
            '<path d="M62 173.5 C61 166 64 159 74 158 C81 158 88 163 90 169.5 C90.6 172 89 173.5 86.5 173.5 Z" fill="url(#mm-boot-grad)" stroke="#4c1b06" stroke-width="1.8" stroke-linejoin="round"/>' +
            '<path d="M63.5 172.2 L88.5 172.2" stroke="#f7d5a8" stroke-width="1.8" stroke-linecap="round"/>' +
            '<path d="M69.5 160.5 L77 160.5 M71.5 164 L79 164" stroke="#ffe5bd" stroke-width="1.4" stroke-linecap="round"/>' +
          '</g>' +
          '<g id="mm-leg-right">' +
            /* Black leg */
            '<path d="M105 114 Q107 137 107 158" fill="none" stroke="#15110e" stroke-width="5.2" stroke-linecap="round"/>' +
            '<path d="M104.4 114 Q106.4 137 106.4 158" fill="none" stroke="#332b26" stroke-width="1.2" stroke-linecap="round"/>' +
            /* Orange boot with cyan holo rim & flat sole at y=174 */
            '<path d="M96 173.5 C95 166 98 159 108 158 C115 158 122 163 124 169.5 C124.6 172 123 173.5 120.5 173.5 Z" transform="translate(2.1,0)" fill="none" stroke="#5de6cf" stroke-opacity="0.55" stroke-width="1.4"/>' +
            '<path d="M96 173.5 C95 166 98 159 108 158 C115 158 122 163 124 169.5 C124.6 172 123 173.5 120.5 173.5 Z" fill="url(#mm-boot-grad)" stroke="#4c1b06" stroke-width="1.8" stroke-linejoin="round"/>' +
            '<path d="M97.5 172.2 L122.5 172.2" stroke="#f7d5a8" stroke-width="1.8" stroke-linecap="round"/>' +
            '<path d="M103.5 160.5 L111 160.5 M105.5 164 L113 164" stroke="#ffe5bd" stroke-width="1.4" stroke-linecap="round"/>' +
          '</g>' +
        '</g>' +

        /* Upper body group: arms + round 3D holographic clock face */
        '<g id="mm-body">' +
          /* Left slender arm with 4-digit white cartoon glove (3 clearly separate fingers + 1 thumb) */
          '<g id="mm-arm-left">' +
            '<path d="M40 70 Q25 84 21 101" fill="none" stroke="#7c2c08" stroke-width="6.2" stroke-linecap="round"/>' +
            '<path d="M40 70 Q25 84 21 101" fill="none" stroke="#ef8528" stroke-width="3.5" stroke-linecap="round"/>' +
            /* Wrist cuff bands */
            '<path d="M18 96.5 L25.2 98.4 M17.3 99.6 L24.5 101.5" stroke="#f8f4ea" stroke-width="1.8" stroke-linecap="round"/>' +
            /* Left white glove: 1 distinct thumb + 3 clearly separated fingers */
            '<g id="mm-hand-left">' +
              '<path d="M22.5 101 C25.5 102.5 27.5 105.5 26 108 C24.6 110.2 22 109.2 20.8 107.6 L21.4 115.6 C21.6 118.2 18.2 119 17.5 116.4 L16.2 110.5 L14.5 117.6 C13.8 120.2 10.4 119.4 11.1 116.8 L12.9 109.8 L8.5 114.4 C6.6 116.4 4 114 6 111.8 L11.4 106.2 C10.4 103.5 12.2 100.8 15.8 100.4 C18.5 100 20.8 100.3 22.5 101 Z" transform="translate(1.4,0.5)" fill="none" stroke="#5de6cf" stroke-opacity="0.52" stroke-width="1.2"/>' +
              '<path d="M22.5 101 C25.5 102.5 27.5 105.5 26 108 C24.6 110.2 22 109.2 20.8 107.6 L21.4 115.6 C21.6 118.2 18.2 119 17.5 116.4 L16.2 110.5 L14.5 117.6 C13.8 120.2 10.4 119.4 11.1 116.8 L12.9 109.8 L8.5 114.4 C6.6 116.4 4 114 6 111.8 L11.4 106.2 C10.4 103.5 12.2 100.8 15.8 100.4 C18.5 100 20.8 100.3 22.5 101 Z" fill="#f8f4ea" stroke="#2c180f" stroke-width="1.5" stroke-linejoin="round"/>' +
            '</g>' +
          '</g>' +

          /* Right slender arm raised to wave with 4-digit white cartoon glove (3 clearly separate fingers + 1 thumb) */
          '<g id="mm-arm-right">' +
            '<path d="M140 70 Q156 57 158 37" fill="none" stroke="#7c2c08" stroke-width="6.2" stroke-linecap="round"/>' +
            '<path d="M140 70 Q156 57 158 37" fill="none" stroke="#ef8528" stroke-width="3.5" stroke-linecap="round"/>' +
            /* Wrist cuff bands */
            '<path d="M154.2 41.5 L161.8 40 M153.6 38.4 L161.2 36.8" stroke="#f8f4ea" stroke-width="1.8" stroke-linecap="round"/>' +
            /* Right waving white glove: 1 distinct inner thumb + 3 clearly separated upward fingers */
            '<g id="mm-hand-right">' +
              '<path d="M155.2 37 C151.6 35.8 148.4 33.4 149.4 30.8 C150.4 28.4 153.4 29.4 155 31.4 L154 22.8 C153.6 20 157.2 19.2 157.8 22 L159 28.4 L161.2 20.6 C162 17.8 165.6 18.8 164.8 21.6 L162.8 29.2 L167.8 24.4 C169.8 22.4 172.4 25 170.4 27.2 L164.4 33.2 C164.8 36.2 162.4 38.4 159.2 38.4 C157.4 38.4 156.2 37.8 155.2 37 Z" transform="translate(1.5,0.4)" fill="none" stroke="#5de6cf" stroke-opacity="0.55" stroke-width="1.2"/>' +
              '<path d="M155.2 37 C151.6 35.8 148.4 33.4 149.4 30.8 C150.4 28.4 153.4 29.4 155 31.4 L154 22.8 C153.6 20 157.2 19.2 157.8 22 L159 28.4 L161.2 20.6 C162 17.8 165.6 18.8 164.8 21.6 L162.8 29.2 L167.8 24.4 C169.8 22.4 172.4 25 170.4 27.2 L164.4 33.2 C164.8 36.2 162.4 38.4 159.2 38.4 C157.4 38.4 156.2 37.8 155.2 37 Z" fill="#f8f4ea" stroke="#2c180f" stroke-width="1.5" stroke-linejoin="round"/>' +
            '</g>' +
          '</g>' +

          /* Retro holographic chromatic rim offsets + 3D clock rim thickness */
          '<ellipse cx="93.2" cy="62" rx="54.2" ry="56.2" fill="none" stroke="#5ce6d0" stroke-opacity="0.5" stroke-width="2.6"/>' +
          '<ellipse cx="87.6" cy="62.5" rx="54" ry="56" fill="none" stroke="#ff5e36" stroke-opacity="0.28" stroke-width="2"/>' +
          '<ellipse cx="92.2" cy="63.5" rx="54.5" ry="56.5" fill="#9c3808" stroke="#591e05" stroke-width="1.8"/>' +

          /* Main round warm-orange clock body */
          '<ellipse cx="90" cy="62" rx="53.5" ry="55.5" fill="url(#mm-face-grad)" stroke="url(#mm-rim-grad)" stroke-width="3"/>' +
          '<ellipse cx="90" cy="62" rx="50.5" ry="52.5" fill="none" stroke="#ffd28a" stroke-opacity="0.34" stroke-width="1.2"/>' +

          /* Subtle 3D top-left highlight & holographic scanlines */
          '<g clip-path="url(#mm-face-clip)">' +
            '<ellipse cx="73" cy="30" rx="28" ry="15" transform="rotate(-18 73 30)" fill="#ffe4b5" fill-opacity="0.22"/>' +
            '<rect x="34" y="4" width="112" height="116" fill="url(#mm-scan)"/>' +
          '</g>' +

          /* 16 Radial clock marks: 4 cardinal bars + 3 short ticks per quadrant */
          buildRadialTicks() +

          /* Expressive eyebrows */
          '<path d="M59 38 Q70 32 80 37" fill="none" stroke="#4d1a05" stroke-width="2.2" stroke-linecap="round"/>' +
          '<path d="M100 37 Q110 32 121 38" fill="none" stroke="#4d1a05" stroke-width="2.2" stroke-linecap="round"/>' +

          /* Tall oval eyes with flatter horizontal lower edges & lashes matching reference */
          '<g class="mm-eyes">' +
            /* Left eyelashes (4 fanning upward) */
            '<path d="M62 47 L57 41 M67 44 L64 36.5 M72.5 43.5 L72 36 M77.5 45 L79.5 38.5" fill="none" stroke="#3c1404" stroke-width="1.8" stroke-linecap="round"/>' +
            /* Right eyelashes (4 fanning upward) */
            '<path d="M102.5 45 L100.5 38.5 M107.5 43.5 L108 36 M113 44 L116 36.5 M118 47 L123 41" fill="none" stroke="#3c1404" stroke-width="1.8" stroke-linecap="round"/>' +
            /* Left eye: tall rounded arch top, flat horizontal lower edge */
            '<path d="M59.2 68.5 C58.6 52 63 43.2 71 43.2 C79 43.2 83.4 52 82.8 68.5 C82.6 72.2 80.2 73.6 71 73.6 C61.8 73.6 59.4 72.2 59.2 68.5 Z" fill="#fdf6e7" stroke="#461805" stroke-width="2" stroke-linejoin="round"/>' +
            '<path d="M65.8 67.6 C65.4 55.6 68.2 49.4 73.2 49.4 C78.2 49.4 80.6 55.6 80.2 67.6 C80 70.6 78.2 71.8 73.2 71.8 C67.8 71.8 66 70.6 65.8 67.6 Z" fill="#2d1206"/>' +
            '<ellipse cx="70.2" cy="56.5" rx="2.2" ry="3.4" fill="#ffffff"/>' +
            /* Right eye: tall rounded arch top, flat horizontal lower edge */
            '<path d="M97.2 68.5 C96.6 52 101 43.2 109 43.2 C117 43.2 121.4 52 120.8 68.5 C120.6 72.2 118.2 73.6 109 73.6 C99.8 73.6 97.4 72.2 97.2 68.5 Z" fill="#fdf6e7" stroke="#461805" stroke-width="2" stroke-linejoin="round"/>' +
            '<path d="M99.8 67.6 C99.4 55.6 101.8 49.4 106.8 49.4 C111.8 49.4 114.6 55.6 114.2 67.6 C114 70.6 112.2 71.8 106.8 71.8 C101.8 71.8 100 70.6 99.8 67.6 Z" fill="#2d1206"/>' +
            '<ellipse cx="104.2" cy="56.5" rx="2.2" ry="3.4" fill="#ffffff"/>' +
          '</g>' +

          /* Warm friendly smile */
          '<path d="M77 83.5 Q90 93.5 103 83.5" fill="none" stroke="#451705" stroke-width="2.6" stroke-linecap="round"/>' +
          '<path d="M80 85 Q90 91 100 85" fill="#fff4e0" fill-opacity="0.74"/>' +

          /* Working analog clock hands pivoted at exact clock center (90, 62) */
          '<g class="mm-clock-hands">' +
            '<g id="mm-hour-hand" transform="rotate(0 90 62)">' +
              '<path d="M90 66 L87.4 62 L88.6 38 L90 34 L91.4 38 L92.6 62 Z" fill="#230c03" stroke="#ffe4b5" stroke-width="1.15" stroke-linejoin="round"/>' +
            '</g>' +
            '<g id="mm-minute-hand" transform="rotate(0 90 62)">' +
              '<path d="M90 67 L88 62 L89 25 L90 21 L91 25 L92 62 Z" fill="#230c03" stroke="#ffe4b5" stroke-width="1.05" stroke-linejoin="round"/>' +
            '</g>' +
            '<g id="mm-second-hand" transform="rotate(0 90 62)">' +
              '<line x1="90" y1="72" x2="90" y2="18" stroke="#c82e18" stroke-width="1.6" stroke-linecap="round"/>' +
              '<circle cx="90" cy="20" r="1.7" fill="#c82e18"/>' +
            '</g>' +
            /* Visibly BLACK button nose at center pivot */
            '<ellipse cx="90" cy="62" rx="4.4" ry="4.1" fill="#14100d" stroke="#000000" stroke-width="0.9"/>' +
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

    // Animation phase accumulators (in seconds) so motion pauses seamlessly without jumps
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
      // Unmistakable right-arm & hand wave + lively left-arm counter-wave
      const rWave = Math.sin(wavePhase * 7.2);
      const rArmDeg = -4 + rWave * 28; // sweeps -32deg to +24deg
      const rHandDeg = Math.sin(wavePhase * 7.2 - 0.55) * 22;
      const lWave = Math.sin(wavePhase * 5.2 + 0.9);
      const lArmDeg = 2 + lWave * 22;  // sweeps -20deg to +24deg
      const lHandDeg = Math.sin(wavePhase * 5.2 + 0.3) * 14;

      if(armRightG) armRightG.setAttribute('transform', 'rotate(' + rArmDeg.toFixed(2) + ' 140 70)');
      if(handRightG) handRightG.setAttribute('transform', 'rotate(' + rHandDeg.toFixed(2) + ' 158 37)');
      if(armLeftG) armLeftG.setAttribute('transform', 'rotate(' + lArmDeg.toFixed(2) + ' 40 70)');
      if(handLeftG) handLeftG.setAttribute('transform', 'rotate(' + lHandDeg.toFixed(2) + ' 21 101)');

      if(mode === 'docked'){
        // Clear walking stride: planted foot stays flush at y=174, swinging foot lifts cleanly
        const stride = Math.sin(walkPhase * 10.5);
        const lDeg = stride * 20;
        const rDeg = -stride * 20;
        const lLift = stride > 0 ? -stride * 3.8 : 0;
        const rLift = stride < 0 ? stride * 3.8 : 0;
        const bobY = -Math.abs(stride) * 2.4;
        const tilt = stride * 2.2;

        if(legLeftG) legLeftG.setAttribute('transform', 'translate(0 ' + lLift.toFixed(2) + ') rotate(' + lDeg.toFixed(2) + ' 75 114)');
        if(legRightG) legRightG.setAttribute('transform', 'translate(0 ' + rLift.toFixed(2) + ') rotate(' + rDeg.toFixed(2) + ' 105 114)');
        if(bodyG) bodyG.setAttribute('transform', 'translate(0 ' + bobY.toFixed(2) + ') rotate(' + tilt.toFixed(2) + ' 90 114)');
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
