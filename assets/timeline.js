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

    const knobs=panel.querySelector('#tva-knobs');
    const svg=panel.querySelector('.trace-svg');
    const alertEl=panel.querySelector('.trace-alert');
    const replayBtns=Array.from(panel.querySelectorAll('[data-trace-replay]'));

    const reduceQuery=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):null;
    let reducedMotion=reduceQuery?reduceQuery.matches:false;

    const DURATION=4400;
    const ALERT_AT=3.95; // show Nexus event detected after timeline branches finish growing
    let rafId=0;
    let startTime=0;
    let hasPlayed=false;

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

    function renderFrame(ms){
      const s=ms/1000;
      for(let i=0;i<tracks.length;i++){
        const t=tracks[i];
        const p=analogEase((s-t.start)/t.dur);
        setDash(t.el,t.len,p);
      }
      if(alertEl)alertEl.classList.toggle('is-visible',s>=ALERT_AT);
    }

    function showStaticFinal(){
      if(rafId){cancelAnimationFrame(rafId);rafId=0;}
      renderFrame(DURATION);
      panel.dataset.traceState='static';
    }

    function play(){
      if(reducedMotion){
        showStaticFinal();
        return;
      }
      if(rafId){cancelAnimationFrame(rafId);rafId=0;}
      startTime=0;
      panel.dataset.traceState='playing';
      renderFrame(0);
      function tick(now){
        if(!startTime)startTime=now;
        const elapsed=now-startTime;
        if(elapsed>=DURATION){
          renderFrame(DURATION);
          panel.dataset.traceState='complete';
          rafId=0;
          return;
        }
        renderFrame(elapsed);
        rafId=requestAnimationFrame(tick);
      }
      rafId=requestAnimationFrame(tick);
    }

    function triggerOnce(){
      if(hasPlayed)return;
      hasPlayed=true;
      play();
    }

    function pulseKnobs(){
      if(!knobs)return;
      knobs.classList.remove('is-pressed');
      void knobs.getBoundingClientRect();
      knobs.classList.add('is-pressed');
      setTimeout(()=>knobs.classList.remove('is-pressed'),220);
    }

    replayBtns.forEach(btn=>{
      if(knobs){
        btn.addEventListener('pointerenter',()=>knobs.classList.add('is-hover'));
        btn.addEventListener('pointerleave',()=>knobs.classList.remove('is-hover'));
        btn.addEventListener('focus',()=>knobs.classList.add('is-hover'));
        btn.addEventListener('blur',()=>knobs.classList.remove('is-hover'));
      }
      btn.addEventListener('click',e=>{
        e.preventDefault();
        hasPlayed=true;
        pulseKnobs();
        play();
      });
    });

    if(svg){
      svg.addEventListener('click',()=>{
        hasPlayed=true;
        pulseKnobs();
        play();
      });
    }

    if(reduceQuery){
      const onReduceChange=e=>{
        reducedMotion=e.matches;
        if(reducedMotion){
          showStaticFinal();
        }
      };
      if(reduceQuery.addEventListener)reduceQuery.addEventListener('change',onReduceChange);
      else if(reduceQuery.addListener)reduceQuery.addListener(onReduceChange);
    }

    if(reducedMotion){
      hasPlayed=true;
      showStaticFinal();
      return;
    }

    // Start hidden at frame 0, then play once visible
    renderFrame(0);
    panel.dataset.traceState='ready';
    const rect=panel.getBoundingClientRect();
    const vh=window.innerHeight||800;
    if(rect.top<vh*0.95&&rect.bottom>0){
      requestAnimationFrame(triggerOnce);
    }else if('IntersectionObserver' in window){
      const io=new IntersectionObserver(entries=>{
        entries.forEach(entry=>{
          if(entry.isIntersecting){
            triggerOnce();
            io.unobserve(panel);
          }
        });
      },{threshold:0.1});
      io.observe(panel);
    }else{
      requestAnimationFrame(triggerOnce);
    }
  }

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',initContactClip,{once:true});
  }else{
    initContactClip();
  }
})();
