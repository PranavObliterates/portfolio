(function(){
  const ASPECT = 180 / 174; // width / height
  const MIN_W = 60;
  const MAX_W = 190;
  const EDGE_PAD = 8;
  const WALK_SPEED = 42; // px per second along top border

  function clamp(v, min, max){ return v < min ? min : v > max ? max : v; }

  function buildMissMinutesMarkup(){
    return (
      '<button class="mm-ctrl mm-resize" type="button" data-mm-resize aria-label="Resize Miss Minutes proportionally" title="Drag to resize">' +
        '<svg width="11" height="11" viewBox="0 0 12 12" aria-hidden="true">' +
          '<path d="M2 6V2h4M2.2 2.2L9.8 9.8M10 6v4H6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>' +
      '</button>' +
      '<button class="mm-ctrl mm-dismiss" type="button" data-mm-dismiss aria-label="Dismiss Miss Minutes" title="Dismiss">&times;</button>' +
      '<svg class="mm-svg mm-holo-flicker" viewBox="0 26 180 174" role="img" aria-label="Miss Minutes animated holographic clock showing current local time">' +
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
          '<linearGradient id="mm-shoe-grad" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#f28c2c"/>' +
            '<stop offset="100%" stop-color="#b8480c"/>' +
          '</linearGradient>' +
          '<pattern id="mm-scan" width="4" height="4" patternUnits="userSpaceOnUse">' +
            '<line x1="0" y1="1.5" x2="4" y2="1.5" stroke="#fff3dc" stroke-opacity="0.11" stroke-width="0.9"/>' +
          '</pattern>' +
          '<clipPath id="mm-face-clip"><ellipse cx="90" cy="88" rx="53" ry="55"/></clipPath>' +
        '</defs>' +

        /* Legs & retro orange shoes anchored flush at y = 200.0 */
        '<g class="mm-shoe-flip">' +
          '<g class="mm-leg-left">' +
            '<path d="M75 140 Q73 163 73 183" fill="none" stroke="#8a3309" stroke-width="5.2" stroke-linecap="round"/>' +
            '<path d="M75 140 Q73 163 73 183" fill="none" stroke="#e47a22" stroke-width="2.6" stroke-linecap="round"/>' +
            /* Left shoe: cyan holo ghost + orange 3D shoe with flat sole at y=200 */
            '<path d="M62 199.5 C61 192 64 185 74 184 C81 184 88 189 90 195.5 C90.6 198 89 199.5 86.5 199.5 Z" transform="translate(2.2,0)" fill="none" stroke="#5de6cf" stroke-opacity="0.55" stroke-width="1.4"/>' +
            '<path d="M62 199.5 C61 192 64 185 74 184 C81 184 88 189 90 195.5 C90.6 198 89 199.5 86.5 199.5 Z" fill="url(#mm-shoe-grad)" stroke="#5c2107" stroke-width="1.8" stroke-linejoin="round"/>' +
            '<path d="M63.5 198.2 L88.5 198.2" stroke="#f7d5a8" stroke-width="1.8" stroke-linecap="round"/>' +
            '<path d="M70 186.5 L77 186.5 M72 190 L79 190" stroke="#ffe5bd" stroke-width="1.4" stroke-linecap="round"/>' +
          '</g>' +
          '<g class="mm-leg-right">' +
            '<path d="M105 140 Q107 163 107 183" fill="none" stroke="#8a3309" stroke-width="5.2" stroke-linecap="round"/>' +
            '<path d="M105 140 Q107 163 107 183" fill="none" stroke="#e47a22" stroke-width="2.6" stroke-linecap="round"/>' +
            /* Right shoe: cyan holo ghost + orange 3D shoe with flat sole at y=200 */
            '<path d="M96 199.5 C95 192 98 185 108 184 C115 184 122 189 124 195.5 C124.6 198 123 199.5 120.5 199.5 Z" transform="translate(2.2,0)" fill="none" stroke="#5de6cf" stroke-opacity="0.55" stroke-width="1.4"/>' +
            '<path d="M96 199.5 C95 192 98 185 108 184 C115 184 122 189 124 195.5 C124.6 198 123 199.5 120.5 199.5 Z" fill="url(#mm-shoe-grad)" stroke="#5c2107" stroke-width="1.8" stroke-linejoin="round"/>' +
            '<path d="M97.5 198.2 L122.5 198.2" stroke="#f7d5a8" stroke-width="1.8" stroke-linecap="round"/>' +
            '<path d="M104 186.5 L111 186.5 M106 190 L113 190" stroke="#ffe5bd" stroke-width="1.4" stroke-linecap="round"/>' +
          '</g>' +
        '</g>' +

        /* Upper body group: arms + round 3D holographic clock face */
        '<g class="mm-body-group">' +
          /* Left slender arm with light-colored cartoon glove */
          '<g class="mm-arm-left">' +
            '<path d="M40 96 Q24 110 21 128" fill="none" stroke="#7c2c08" stroke-width="6.4" stroke-linecap="round"/>' +
            '<path d="M40 96 Q24 110 21 128" fill="none" stroke="#ef8528" stroke-width="3.6" stroke-linecap="round"/>' +
            /* Wrist cuff bands */
            '<path d="M18.5 123.5 L25.5 125.5 M17.8 126.8 L24.8 128.8" stroke="#f6eedc" stroke-width="1.8" stroke-linecap="round"/>' +
            /* Light-colored glove with subtle cyan holo rim */
            '<path d="M23 128 C27 130 27 138 23 142 C20 145 15 144 13 141 C11 143 8 142 8 138 C6 137 6 133 9 131 C7 128 10 124 14 127 C17 125 20 126 23 128 Z" transform="translate(1.5,0.6)" fill="none" stroke="#5de6cf" stroke-opacity="0.52" stroke-width="1.3"/>' +
            '<path d="M23 128 C27 130 27 138 23 142 C20 145 15 144 13 141 C11 143 8 142 8 138 C6 137 6 133 9 131 C7 128 10 124 14 127 C17 125 20 126 23 128 Z" fill="#f6efe0" stroke="#5b2208" stroke-width="1.6" stroke-linejoin="round"/>' +
          '</g>' +

          /* Right slender arm raised to wave with light-colored cartoon glove */
          '<g class="mm-arm-right">' +
            '<path d="M140 96 Q156 84 159 64" fill="none" stroke="#7c2c08" stroke-width="6.4" stroke-linecap="round"/>' +
            '<path d="M140 96 Q156 84 159 64" fill="none" stroke="#ef8528" stroke-width="3.6" stroke-linecap="round"/>' +
            /* Wrist cuff bands */
            '<path d="M155 68.5 L162.5 66.8 M154.2 65.2 L161.8 63.6" stroke="#f6eedc" stroke-width="1.8" stroke-linecap="round"/>' +
            /* Light-colored waving glove with subtle cyan holo rim */
            '<path d="M156 64 C153 60 154 53 158 50 C160 47 164 48 164 52 C167 49 171 51 169 55 C172 54 174 58 171 61 C173 63 170 67 165 66 C162 68 158 67 156 64 Z" transform="translate(1.6,0.4)" fill="none" stroke="#5de6cf" stroke-opacity="0.55" stroke-width="1.3"/>' +
            '<path d="M156 64 C153 60 154 53 158 50 C160 47 164 48 164 52 C167 49 171 51 169 55 C172 54 174 58 171 61 C173 63 170 67 165 66 C162 68 158 67 156 64 Z" fill="#f6efe0" stroke="#5b2208" stroke-width="1.6" stroke-linejoin="round"/>' +
          '</g>' +

          /* Retro holographic chromatic rim offsets + 3D clock rim thickness */
          '<ellipse cx="93.2" cy="88" rx="54.2" ry="56.2" fill="none" stroke="#5ce6d0" stroke-opacity="0.5" stroke-width="2.6"/>' +
          '<ellipse cx="87.6" cy="88.5" rx="54" ry="56" fill="none" stroke="#ff5e36" stroke-opacity="0.28" stroke-width="2"/>' +
          '<ellipse cx="92.2" cy="89.5" rx="54.5" ry="56.5" fill="#9c3808" stroke="#591e05" stroke-width="1.8"/>' +

          /* Main round warm-orange clock body */
          '<ellipse cx="90" cy="88" rx="53.5" ry="55.5" fill="url(#mm-face-grad)" stroke="url(#mm-rim-grad)" stroke-width="3"/>' +
          '<ellipse cx="90" cy="88" rx="50.5" ry="52.5" fill="none" stroke="#ffd28a" stroke-opacity="0.34" stroke-width="1.2"/>' +

          /* Subtle 3D top-left highlight & holographic scanlines */
          '<g clip-path="url(#mm-face-clip)">' +
            '<ellipse cx="73" cy="56" rx="28" ry="15" transform="rotate(-18 73 56)" fill="#ffe4b5" fill-opacity="0.22"/>' +
            '<rect x="34" y="30" width="112" height="116" fill="url(#mm-scan)"/>' +
          '</g>' +

          /* 12 Clock Ticks (prominent 12, 3, 6, 9 matching reference) */
          '<g stroke-linecap="round">' +
            '<line x1="90" y1="38" x2="90" y2="51" stroke="#5a2006" stroke-width="3.6"/>' +
            '<line x1="138" y1="88" x2="125" y2="88" stroke="#5a2006" stroke-width="3.6"/>' +
            '<line x1="90" y1="138" x2="90" y2="126" stroke="#5a2006" stroke-width="3.6"/>' +
            '<line x1="42" y1="88" x2="55" y2="88" stroke="#5a2006" stroke-width="3.6"/>' +
            '<line x1="115" y1="45" x2="110" y2="53" stroke="#6c2809" stroke-width="2.2"/>' +
            '<line x1="132" y1="63" x2="124" y2="68" stroke="#6c2809" stroke-width="2.2"/>' +
            '<line x1="132" y1="113" x2="124" y2="108" stroke="#6c2809" stroke-width="2.2"/>' +
            '<line x1="115" y1="131" x2="110" y2="123" stroke="#6c2809" stroke-width="2.2"/>' +
            '<line x1="65" y1="131" x2="70" y2="123" stroke="#6c2809" stroke-width="2.2"/>' +
            '<line x1="48" y1="113" x2="56" y2="108" stroke="#6c2809" stroke-width="2.2"/>' +
            '<line x1="48" y1="63" x2="56" y2="68" stroke="#6c2809" stroke-width="2.2"/>' +
            '<line x1="65" y1="45" x2="70" y2="53" stroke="#6c2809" stroke-width="2.2"/>' +
          '</g>' +

          /* Expressive eyebrows */
          '<path d="M60 63 Q70 57 79 62" fill="none" stroke="#571f06" stroke-width="2.2" stroke-linecap="round"/>' +
          '<path d="M101 62 Q110 57 120 63" fill="none" stroke="#571f06" stroke-width="2.2" stroke-linecap="round"/>' +

          /* Expressive large oval eyes with lashes */
          '<g class="mm-eyes">' +
            /* Left eyelashes */
            '<path d="M64 71 L59 64 M69 68 L67 60 M75 68 L76 61" fill="none" stroke="#4f1c06" stroke-width="1.9" stroke-linecap="round"/>' +
            /* Right eyelashes */
            '<path d="M105 68 L104 61 M111 68 L113 60 M116 71 L121 64" fill="none" stroke="#4f1c06" stroke-width="1.9" stroke-linecap="round"/>' +
            /* Left eye */
            '<ellipse cx="71" cy="84" rx="11.2" ry="15.8" fill="#fdf6e7" stroke="#541e07" stroke-width="2"/>' +
            '<ellipse cx="73" cy="85" rx="6.6" ry="11.2" fill="#3a1608"/>' +
            '<ellipse cx="70.6" cy="79.5" rx="2.3" ry="3.4" fill="#ffffff"/>' +
            /* Right eye */
            '<ellipse cx="109" cy="84" rx="11.2" ry="15.8" fill="#fdf6e7" stroke="#541e07" stroke-width="2"/>' +
            '<ellipse cx="107" cy="85" rx="6.6" ry="11.2" fill="#3a1608"/>' +
            '<ellipse cx="104.8" cy="79.5" rx="2.3" ry="3.4" fill="#ffffff"/>' +
          '</g>' +

          /* Warm friendly smile */
          '<path d="M77 109 Q90 119 103 109" fill="none" stroke="#4d1b06" stroke-width="2.6" stroke-linecap="round"/>' +
          '<path d="M80 110.5 Q90 116.5 100 110.5" fill="#fff4e0" fill-opacity="0.72"/>' +

          /* Working analog clock hands pivoted at exact clock center (90, 88) */
          '<g class="mm-clock-hands">' +
            '<g id="mm-hour-hand" transform="rotate(0 90 88)">' +
              '<path d="M90 92 L87.4 88 L88.6 64 L90 60 L91.4 64 L92.6 88 Z" fill="#2d0e03" stroke="#ffe4b5" stroke-width="1.15" stroke-linejoin="round"/>' +
            '</g>' +
            '<g id="mm-minute-hand" transform="rotate(0 90 88)">' +
              '<path d="M90 93 L88 88 L89 51 L90 47 L91 51 L92 88 Z" fill="#2d0e03" stroke="#ffe4b5" stroke-width="1.05" stroke-linejoin="round"/>' +
            '</g>' +
            '<g id="mm-second-hand" transform="rotate(0 90 88)">' +
              '<line x1="90" y1="98" x2="90" y2="44" stroke="#c82e18" stroke-width="1.6" stroke-linecap="round"/>' +
              '<circle cx="90" cy="46" r="1.7" fill="#c82e18"/>' +
            '</g>' +
            /* Center nose dot / clock pivot cap */
            '<circle cx="90" cy="88" r="3.6" fill="#c95610" stroke="#4f1b06" stroke-width="1.6"/>' +
            '<circle cx="89" cy="87" r="1.1" fill="#ffd9a0"/>' +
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

    let width = window.innerWidth <= 540 ? 78 : 96;
    let height = width / ASPECT;
    let posX = EDGE_PAD + 12;
    let posY = 0; // only used in 'free' mode (relative to card top)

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

    function syncMotionClasses(){
      const paused = isDragging || isResizing || isHoveredCtrl || reducedMotion;
      el.classList.toggle('is-paused', paused);
      el.classList.toggle('is-walking', mode === 'docked' && !reducedMotion && !isDragging && !isResizing);
      el.classList.toggle('is-facing-left', dir < 0);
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

      if(hourHand) hourHand.setAttribute('transform', 'rotate(' + hourDeg.toFixed(2) + ' 90 88)');
      if(minuteHand) minuteHand.setAttribute('transform', 'rotate(' + minDeg.toFixed(2) + ' 90 88)');
      if(secondHand) secondHand.setAttribute('transform', 'rotate(' + secDeg.toFixed(2) + ' 90 88)');

      const hh = String(h).padStart(2, '0');
      const mm = String(m).padStart(2, '0');
      const ss = String(s).padStart(2, '0');
      const timeStr = hh + ':' + mm + ':' + ss;
      if(el.dataset.localTime !== timeStr){
        el.dataset.localTime = timeStr;
        if(svgEl) svgEl.setAttribute('aria-label', 'Miss Minutes holographic clock showing local time ' + timeStr);
      }
    }

    // Main loop for walking along top border + live clock
    let lastTs = 0;
    let rafId = 0;
    function tick(ts){
      if(dismissed){ rafId = 0; return; }
      if(!lastTs) lastTs = ts;
      const dt = Math.min(0.08, (ts - lastTs) / 1000);
      lastTs = ts;

      updateClock();

      if(mode === 'docked' && !reducedMotion && !isDragging && !isResizing && !isHoveredCtrl){
        const cardW = card.clientWidth || 320;
        const minX = EDGE_PAD;
        const maxX = Math.max(minX, cardW - width - EDGE_PAD);
        if(maxX > minX + 1){
          posX += dir * WALK_SPEED * dt;
          if(posX >= maxX){
            posX = maxX;
            dir = -1;
            el.classList.add('is-facing-left');
          }else if(posX <= minX){
            posX = minX;
            dir = 1;
            el.classList.remove('is-facing-left');
          }
          el.style.left = posX.toFixed(2) + 'px';
        }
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

    // Pause subtly while hovering/focusing controls so buttons are easy to hit
    [dismissBtn, resizeBtn].forEach(function(btn){
      if(!btn) return;
      btn.addEventListener('pointerenter', function(){ isHoveredCtrl = true; syncMotionClasses(); });
      btn.addEventListener('pointerleave', function(){ isHoveredCtrl = false; syncMotionClasses(); });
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
      let rStartX = 0, rStartY = 0, rStartW = 0, rStartH = 0, rAnchorRight = 0, rAnchorBottom = 0, rPointerId = null;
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
        rStartH = height;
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
        // Pulling up-left grows; pushing down-right shrinks proportionally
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
          // Keep feet glued to top border (bottom: 100%) and anchor right edge naturally
          const maxX = Math.max(EDGE_PAD, cardW - width - EDGE_PAD);
          posX = clamp(rAnchorRight - width, EDGE_PAD, maxX);
          el.style.left = posX.toFixed(2) + 'px';
          el.style.bottom = '100%';
          el.style.top = 'auto';
        }else{
          // Keep bottom-right anchored in free mode
          posX = rAnchorRight - width;
          posY = rAnchorBottom - height;
          el.style.left = posX.toFixed(2) + 'px';
          el.style.top = posY.toFixed(2) + 'px';
        }
      });

      function endResize(e){
        if(!isResizing || (rPointerId !== null && e.pointerId !== rPointerId)) return;
        isResizing = false;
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
        // Prevent dragging off the viewport horizontally so no horizontal scroll is induced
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
