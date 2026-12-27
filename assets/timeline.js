(function(){
  function clamp(v,min,max){return v<min?min:v>max?max:v;}

  // Monotonic uneven speed curve: mimics analog plotter hesitation and acceleration
  function analogEase(t){
    t=clamp(t,0,1);
    if(t<=0||t>=1)return t;
    const base=t<0.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
    const ripple=0.028*Math.sin(t*Math.PI*5)-0.015*Math.sin(t*Math.PI*9);
    return clamp(base+ripple*Math.sin(t*Math.PI),0,1);
  }

  /* =========================================================================
     CONTACT PAGE: 6.0s retro 3D orange TV forward-only breakout clip
     ========================================================================= */
  function initContactClip(){
    const panel=document.querySelector('[data-trace-clip]');
    if(!panel)return;

    const specs=[
      {id:'tc-main',start:0.0,dur:1.6},
      {id:'tc-u1-in',start:0.55,dur:0.85},
      {id:'tc-u1-out',start:1.38,dur:1.35},
      {id:'tc-u1-fork',start:2.15,dur:1.05},
      {id:'tc-d1-in',start:0.75,dur:0.9},
      {id:'tc-d1-out',start:1.62,dur:1.35},
      {id:'tc-d1-fork',start:2.4,dur:1.0},
      {id:'tc-u2-in',start:0.95,dur:1.05},
      {id:'tc-d2-in',start:1.15,dur:1.05},
      {id:'tc-u3-in',start:1.3,dur:1.4},
      {id:'tc-u3-out',start:2.68,dur:1.45},
      {id:'tc-u3-fork1',start:3.35,dur:1.15},
      {id:'tc-u3-fork2',start:3.8,dur:1.05},
      {id:'tc-d3-in',start:1.55,dur:1.1},
      {id:'tc-d3-out',start:2.62,dur:1.4},
      {id:'tc-d3-fork',start:3.45,dur:1.05},
      {id:'tc-u4-in',start:1.85,dur:1.0},
      {id:'tc-u4-out',start:2.82,dur:1.65},
      {id:'tc-u4-fork',start:3.8,dur:1.15},
      {id:'tc-mid-out1',start:2.1,dur:1.7},
      {id:'tc-mid-twig',start:3.1,dur:1.1},
      {id:'tc-d4-in',start:2.25,dur:0.95},
      {id:'tc-d4-out',start:3.18,dur:1.5}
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

    const dots=[
      {el:panel.querySelector('#tc-dot-1'),at:0.5},
      {el:panel.querySelector('#tc-dot-2'),at:1.25},
      {el:panel.querySelector('#tc-dot-3'),at:1.8},
      {el:panel.querySelector('#tc-dot-4'),at:2.05},
      {el:panel.querySelector('#tc-tip-1'),at:2.7},
      {el:panel.querySelector('#tc-tip-2'),at:4.1},
      {el:panel.querySelector('#tc-tip-3'),at:4.45},
      {el:panel.querySelector('#tc-tip-4'),at:3.75},
      {el:panel.querySelector('#tc-tip-5'),at:2.95},
      {el:panel.querySelector('#tc-tip-6'),at:4.0},
      {el:panel.querySelector('#tc-tip-7'),at:4.65}
    ];

    const reticles=[
      {el:panel.querySelector('#tc-reticle-1'),at:1.38},
      {el:panel.querySelector('#tc-reticle-2'),at:2.68},
      {el:panel.querySelector('#tc-reticle-3'),at:2.82},
      {el:panel.querySelector('#tc-reticle-4'),at:1.62},
      {el:panel.querySelector('#tc-reticle-5'),at:2.62}
    ];

    const led=panel.querySelector('#tc-led');
    const dials=Array.from(panel.querySelectorAll('.tv-dial'));
    const alertEl=panel.querySelector('.trace-alert');
    const replayBtns=Array.from(panel.querySelectorAll('[data-trace-replay]'));

    const DURATION=6000;
    let rafId=0;
    let startTime=0;
    let hasPlayed=false;

    function setDash(path,len,progress){
      const p=clamp(progress,0,1);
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
      for(let i=0;i<dots.length;i++){
        const d=dots[i];
        if(d.el)d.el.style.opacity=s>=d.at?'1':'0';
      }
      for(let i=0;i<reticles.length;i++){
        const r=reticles[i];
        if(r.el)r.el.style.opacity=s>=r.at?String(clamp((s-r.at)/0.28,0,1)):'0';
      }
      if(led)led.classList.toggle('is-alarm',s>=2.75);
      if(alertEl)alertEl.classList.toggle('is-visible',s>=3.35);
    }

    function play(){
      if(rafId){cancelAnimationFrame(rafId);rafId=0;}
      startTime=0;
      renderFrame(0);
      function tick(now){
        if(!startTime)startTime=now;
        const elapsed=now-startTime;
        if(elapsed>=DURATION){
          renderFrame(DURATION);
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

    replayBtns.forEach((btn,idx)=>{
      const dial=dials[idx]||dials[0];
      if(dial){
        btn.addEventListener('pointerenter',()=>dial.classList.add('is-hover'));
        btn.addEventListener('pointerleave',()=>dial.classList.remove('is-hover'));
        btn.addEventListener('focus',()=>dial.classList.add('is-hover'));
        btn.addEventListener('blur',()=>dial.classList.remove('is-hover'));
      }
      btn.addEventListener('click',e=>{
        e.preventDefault();
        hasPlayed=true;
        if(dial){
          dial.classList.remove('is-turning');
          void dial.getBoundingClientRect();
          dial.classList.add('is-turning');
          setTimeout(()=>dial.classList.remove('is-turning'),300);
        }
        play();
      });
    });

    // Start hidden at frame 0, then play once visible
    renderFrame(0);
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
