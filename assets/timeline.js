(function(){
  function clamp(v,min,max){return v<min?min:v>max?max:v;}

  // Monotonic uneven speed curve: mimics analog CRT plotter progression
  function analogEase(t){
    t=clamp(t,0,1);
    if(t<=0||t>=1)return t;
    const base=t<0.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
    const ripple=0.024*Math.sin(t*Math.PI*5)-0.012*Math.sin(t*Math.PI*9);
    return clamp(base+ripple*Math.sin(t*Math.PI),0,1);
  }

  /* =========================================================================
     CONTACT PAGE: TVA Chrono Monitor in-screen branching timeline clip
     - No autoplay on load or on form focus (idle until user acts)
     - Starts once when visitor begins typing in Name (does not restart per key)
     - Bottom monitor buttons play/replay from the beginning
     - Under prefers-reduced-motion: user-triggered playback uses a calm,
       linear, ripple-free left-to-right progression so replay stays
       perceptible; pressing Escape settles immediately to the static final
       state without changing system settings.
     ========================================================================= */
  function initContactClip(){
    const panel=document.querySelector('[data-trace-clip]');
    if(!panel)return;

    const specs=[
      {id:'tc-main-glow',start:0.0,dur:1.55},
      {id:'tc-main',start:0.0,dur:1.55},
      {id:'tc-u1',start:0.42,dur:1.15},
      {id:'tc-u1f',start:0.95,dur:0.85},
      {id:'tc-d1',start:0.48,dur:1.1},
      {id:'tc-u2',start:0.68,dur:1.2},
      {id:'tc-d2',start:0.74,dur:1.15},
      {id:'tc-d2f',start:1.25,dur:0.85},
      {id:'tc-u3',start:0.98,dur:1.25},
      {id:'tc-u3f',start:1.55,dur:0.85},
      {id:'tc-d3',start:1.05,dur:1.2},
      {id:'tc-d3f',start:1.62,dur:0.85},
      {id:'tc-u4',start:1.28,dur:1.25},
      {id:'tc-u4f',start:1.85,dur:0.85},
      {id:'tc-d4',start:1.34,dur:1.25},
      {id:'tc-d4f',start:1.92,dur:0.85},
      {id:'tc-u5',start:1.65,dur:1.25},
      {id:'tc-u5f',start:2.22,dur:0.85},
      {id:'tc-d5',start:1.72,dur:1.25},
      {id:'tc-d5f',start:2.28,dur:0.85},
      {id:'tc-u6',start:2.02,dur:1.2},
      {id:'tc-u6f',start:2.55,dur:0.85},
      {id:'tc-d6',start:2.1,dur:1.2},
      {id:'tc-d6f',start:2.62,dur:0.85},
      {id:'tc-u7',start:2.42,dur:1.15},
      {id:'tc-d7',start:2.48,dur:1.15},
      {id:'tc-u8',start:2.78,dur:1.05},
      {id:'tc-d8',start:2.82,dur:1.05}
    ];

    const tracks=[];
    specs.forEach(sp=>{
      const node=panel.querySelector('#'+sp.id);
      if(node){
        const len=Math.max(1,node.getTotalLength());
        tracks.push({el:node,len:len,start:sp.start,dur:sp.dur});
      }
    });
    if(!tracks.length)return;

    const knobEls=Array.from(panel.querySelectorAll('.tva-knob'));
    const alertEl=panel.querySelector('.trace-alert');
    const replayBtns=Array.from(panel.querySelectorAll('[data-trace-replay]'));
    const nameInput=document.getElementById('contact-name');

    const reduceQuery=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):null;
    let reducedMotion=reduceQuery?reduceQuery.matches:false;

    const NORMAL_DURATION=4400;
    const REDUCED_DURATION=2600;
    const ALERT_AT=3.95; // normalized to 4.4s timeline seconds; shows after branches finish growing
    let rafId=0;
    let startTime=0;
    let hasTriggeredByName=false;
    let playCount=0;

    function setDash(path,len,progress){
      const p=clamp(progress,0,1);
      if(p<=0.001){
        path.style.opacity='0';
        path.style.strokeDasharray=len.toFixed(1);
        path.style.strokeDashoffset=len.toFixed(1);
        return;
      }
      path.style.opacity='';
      path.style.strokeDasharray=len.toFixed(1);
      path.style.strokeDashoffset=(len*(1-p)).toFixed(1);
    }

    function renderFrame(timelineMs,isReduced){
      const s=timelineMs/1000;
      for(let i=0;i<tracks.length;i++){
        const t=tracks[i];
        const raw=clamp((s-t.start)/t.dur,0,1);
        const p=isReduced?raw:analogEase(raw);
        setDash(t.el,t.len,p);
      }
      if(alertEl)alertEl.classList.toggle('is-visible',s>=ALERT_AT);
    }

    function showStaticFinal(){
      if(rafId){cancelAnimationFrame(rafId);rafId=0;}
      renderFrame(NORMAL_DURATION,true);
      panel.dataset.traceState='static';
    }

    function play(){
      playCount+=1;
      panel.dataset.tracePlays=String(playCount);
      if(rafId){cancelAnimationFrame(rafId);rafId=0;}

      const isReduced=reducedMotion;
      const runDuration=isReduced?REDUCED_DURATION:NORMAL_DURATION;
      panel.dataset.traceMotion=isReduced?'reduced':'normal';
      panel.dataset.traceState='playing';
      startTime=0;
      renderFrame(0,isReduced);

      function tick(now){
        if(!startTime)startTime=now;
        const elapsed=now-startTime;
        if(elapsed>=runDuration){
          renderFrame(NORMAL_DURATION,isReduced);
          panel.dataset.traceState='complete';
          rafId=0;
          return;
        }
        const scaledMs=(elapsed/runDuration)*NORMAL_DURATION;
        renderFrame(scaledMs,isReduced);
        rafId=requestAnimationFrame(tick);
      }
      rafId=requestAnimationFrame(tick);
    }

    function pulseKnob(idx){
      if(reducedMotion)return;
      const knob=knobEls[idx]||knobEls[1]||knobEls[0];
      if(!knob)return;
      knob.classList.remove('is-pressed');
      void knob.getBoundingClientRect();
      knob.classList.add('is-pressed');
      setTimeout(()=>knob.classList.remove('is-pressed'),200);
    }

    // Start once when the visitor begins typing their name (not on focus, not restarted per keystroke)
    if(nameInput){
      nameInput.addEventListener('input',()=>{
        if(hasTriggeredByName)return;
        if(nameInput.value.trim().length>0){
          hasTriggeredByName=true;
          play();
        }
      });
    }

    // Bottom monitor buttons always play/replay from the beginning
    replayBtns.forEach((btn,idx)=>{
      const knob=knobEls[idx]||knobEls[1]||knobEls[0];
      if(knob){
        btn.addEventListener('pointerenter',()=>knob.classList.add('is-hover'));
        btn.addEventListener('pointerleave',()=>knob.classList.remove('is-hover'));
        btn.addEventListener('focus',()=>knob.classList.add('is-hover'));
        btn.addEventListener('blur',()=>knob.classList.remove('is-hover'));
      }
      btn.addEventListener('click',e=>{
        e.preventDefault();
        e.stopPropagation();
        pulseKnob(idx);
        play();
      });
    });

    // Accessible reduced-motion escape hatch: Escape settles any running trace to static final state
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&panel.dataset.traceState==='playing'){
        showStaticFinal();
      }
    });

    if(reduceQuery){
      const onReduceChange=e=>{
        reducedMotion=e.matches;
        panel.dataset.traceMotion=reducedMotion?'reduced':'normal';
      };
      if(reduceQuery.addEventListener)reduceQuery.addEventListener('change',onReduceChange);
      else if(reduceQuery.addListener)reduceQuery.addListener(onReduceChange);
    }

    // Initial state: idle (do not autoplay on load or form focus)
    renderFrame(0,reducedMotion);
    panel.dataset.traceMotion=reducedMotion?'reduced':'normal';
    panel.dataset.traceState='idle';
    panel.dataset.tracePlays='0';
  }

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',initContactClip,{once:true});
  }else{
    initContactClip();
  }
})();
