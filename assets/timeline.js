(function(){
  const SVG_NS='http://www.w3.org/2000/svg';
  const reducedMQ=window.matchMedia('(prefers-reduced-motion: reduce)');
  const isReduced=()=>reducedMQ.matches;

  function clamp(v,min,max){return v<min?min:v>max?max:v;}

  // Monotonic uneven speed curve: mimics analog plotter hesitation and acceleration
  function analogEase(t){
    t=clamp(t,0,1);
    if(t<=0||t>=1)return t;
    const base=t<0.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
    const ripple=0.028*Math.sin(t*Math.PI*5)-0.015*Math.sin(t*Math.PI*9);
    return clamp(base+ripple*Math.sin(t*Math.PI),0,1);
  }

  // Deterministic pseudo-random wobble so lines look hand-plotted without shimmering
  function jitter(seed){
    const x=Math.sin(seed*12.9898+78.233)*43758.5453;
    return (x-Math.floor(x))*2-1;
  }

  function el(tag,attrs){
    const node=document.createElementNS(SVG_NS,tag);
    for(const k in attrs)node.setAttribute(k,String(attrs[k]));
    return node;
  }

  function wobblyVerticalPath(x,y0,y1,amp,step,seedBase){
    const pts=[];
    const count=Math.max(4,Math.round((y1-y0)/step));
    for(let i=0;i<=count;i++){
      const ratio=i/count;
      const y=y0+(y1-y0)*ratio;
      const edgeFade=(i===0||i===count)?0.3:1;
      const dx=jitter(seedBase+i*1.7)*amp*edgeFade;
      pts.push([x+dx,y]);
    }
    let d='M'+pts[0][0].toFixed(1)+' '+pts[0][1].toFixed(1);
    for(let i=1;i<pts.length;i++){
      const prev=pts[i-1],cur=pts[i];
      const mx=((prev[0]+cur[0])/2).toFixed(1);
      const my=((prev[1]+cur[1])/2).toFixed(1);
      d+=' Q'+prev[0].toFixed(1)+' '+prev[1].toFixed(1)+' '+mx+' '+my;
    }
    const last=pts[pts.length-1];
    d+=' L'+last[0].toFixed(1)+' '+last[1].toFixed(1);
    return d;
  }

  function organicCurve(points){
    if(points.length<2)return '';
    let d='M'+points[0][0].toFixed(1)+' '+points[0][1].toFixed(1);
    for(let i=1;i<points.length-1;i++){
      const p=points[i],n=points[i+1];
      const mx=((p[0]+n[0])/2).toFixed(1);
      const my=((p[1]+n[1])/2).toFixed(1);
      d+=' Q'+p[0].toFixed(1)+' '+p[1].toFixed(1)+' '+mx+' '+my;
    }
    const last=points[points.length-1];
    d+=' L'+last[0].toFixed(1)+' '+last[1].toFixed(1);
    return d;
  }

  /* =========================================================================
     1. LANDING PAGE: Scroll-linked analog margin timeline + hidden Easter egg
     ========================================================================= */
  function initLandingTimeline(){
    const flow=document.querySelector('[data-timeline-flow]');
    const rail=flow&&flow.querySelector('.tl-rail');
    const svg=rail&&rail.querySelector('.tl-svg');
    const eggBtn=flow&&flow.querySelector('.tl-egg-btn');
    const eggTip=eggBtn&&eggBtn.querySelector('.tl-egg-tip');
    if(!flow||!rail||!svg||!eggBtn||!eggTip)return;

    let branches=[];
    let spinePath=null;
    let spineLen=0;
    let eggBranchPath=null;
    let eggNodeGroup=null;
    let eggOpen=false;
    let eggPinned=false;
    let rafId=0;

    function setEggState(open,pinned){
      eggOpen=open;
      eggPinned=Boolean(open&&pinned);
      eggBtn.dataset.open=open?'true':'false';
      eggBtn.setAttribute('aria-expanded',open?'true':'false');
      if(eggBranchPath)eggBranchPath.classList.toggle('is-active',open);
      if(eggNodeGroup)eggNodeGroup.classList.toggle('is-active',open);
    }

    eggBtn.addEventListener('pointerenter',e=>{
      if(e.pointerType==='mouse')setEggState(true,eggPinned);
    });
    eggBtn.addEventListener('pointerleave',e=>{
      if(e.pointerType==='mouse'&&!eggPinned&&document.activeElement!==eggBtn){
        setEggState(false,false);
      }
    });
    eggBtn.addEventListener('focus',()=>setEggState(true,eggPinned));
    eggBtn.addEventListener('blur',()=>{
      if(!eggPinned)setEggState(false,false);
    });
    eggBtn.addEventListener('click',e=>{
      e.preventDefault();
      e.stopPropagation();
      setEggState(!eggOpen,!eggOpen);
    });
    document.addEventListener('click',e=>{
      if(eggOpen&&!eggBtn.contains(e.target))setEggState(false,false);
    });
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&eggOpen){
        setEggState(false,false);
        eggBtn.focus();
      }
    });

    function build(){
      const flowRect=flow.getBoundingClientRect();
      const railRect=rail.getBoundingClientRect();
      const W=Math.max(24,Math.round(railRect.width));
      const H=Math.max(300,Math.round(flow.offsetHeight));
      const mobile=window.innerWidth<=760;

      svg.setAttribute('viewBox','0 0 '+W+' '+H);
      svg.setAttribute('width',String(W));
      svg.setAttribute('height',String(H));
      while(svg.firstChild)svg.removeChild(svg.firstChild);

      branches=[];
      eggBranchPath=null;
      eggNodeGroup=null;

      // Measure divider positions relative to flow top
      const sections=Array.from(flow.querySelectorAll(':scope > .section'));
      const contactBand=flow.querySelector(':scope > .contact-band');
      const dividers=[];
      sections.forEach(sec=>{
        if(!sec.classList.contains('contact-band')){
          dividers.push(Math.round(sec.offsetTop+sec.offsetHeight));
        }
      });

      const yStart=10;
      const yEnd=contactBand?Math.round(contactBand.offsetTop+28):H-24;
      const spineX=mobile?7:18;
      const leftLimitX=mobile?2:5;
      const rightX=W-18;
      const rightLimitX=W-5;

      // Faint unnamed dashed limit lines
      svg.appendChild(el('path',{
        class:'tl-limit',
        d:wobblyVerticalPath(leftLimitX,yStart,yEnd,0.7,48,11)
      }));
      if(!mobile&&W>480){
        svg.appendChild(el('path',{
          class:'tl-limit',
          d:wobblyVerticalPath(rightLimitX,yStart+24,yEnd-16,0.8,56,29)
        }));
      }

      // Faint ghost amber ink track + active amber spine
      const spineD=wobblyVerticalPath(spineX,yStart,yEnd,mobile?0.9:1.6,42,3);
      svg.appendChild(el('path',{class:'tl-spine-ghost',d:spineD}));
      spinePath=el('path',{class:'tl-spine',d:spineD});
      svg.appendChild(spinePath);
      spineLen=spinePath.getTotalLength();

      // Start and end amber nodes
      svg.appendChild(el('circle',{class:'tl-node-amber',cx:spineX,cy:yStart,r:2.6}));
      svg.appendChild(el('circle',{class:'tl-node-amber',cx:spineX,cy:yEnd,r:2.8}));

      // Visual junction spurs into each existing .section::after divider
      const contentInset=Math.max(12,Math.round(flowRect.left-railRect.left));
      dividers.forEach((dy,idx)=>{
        const jx=spineX+jitter(50+idx)*1.1;
        svg.appendChild(el('circle',{class:'tl-node-amber',cx:jx.toFixed(1),cy:dy,r:2.8}));
        if(!mobile){
          const spurEnd=Math.min(contentInset+26,W-20);
          svg.appendChild(el('path',{
            class:'tl-spur',
            d:organicCurve([[jx,dy],[jx+(spurEnd-jx)*0.45,dy+jitter(60+idx)*1.8],[spurEnd,dy]])
          }));
          if(W>480){
            const rStart=Math.max(W-contentInset-22,spineX+40);
            svg.appendChild(el('path',{
              class:'tl-spur',
              d:organicCurve([[rStart,dy],[rStart+(rightX-rStart)*0.55,dy+jitter(70+idx)*1.6],[rightX,dy]])
            }));
            svg.appendChild(el('circle',{class:'tl-node-amber',cx:rightX,cy:dy,r:2.3}));
          }
        }else{
          svg.appendChild(el('path',{
            class:'tl-spur',
            d:organicCurve([[jx,dy],[jx+8,dy-0.8],[jx+16,dy]])
          }));
        }
      });

      // Helper to register an animated scroll-linked green branch
      function addBranch(pts,opts){
        const d=organicCurve(pts);
        const path=el('path',{
          class:'tl-branch'+(opts.secondary?' tl-branch-sub':'')+(opts.egg?' tl-branch-egg':''),
          d:d
        });
        svg.appendChild(path);
        const len=path.getTotalLength();
        const tip=pts[pts.length-1];
        const nodeG=el('g',{class:'tl-node-wrap'});
        if(opts.egg){
          nodeG.appendChild(el('circle',{class:'tl-node-ring',cx:tip[0].toFixed(1),cy:tip[1].toFixed(1),r:6.5}));
          nodeG.appendChild(el('circle',{class:'tl-node-green tl-node-egg',cx:tip[0].toFixed(1),cy:tip[1].toFixed(1),r:3.2}));
          eggBranchPath=path;
          eggNodeGroup=nodeG;
          eggBtn.style.left=(tip[0]+(railRect.left-flowRect.left)).toFixed(1)+'px';
          eggBtn.style.top=tip[1].toFixed(1)+'px';
          eggBtn.dataset.side=opts.side||'left';
        }else{
          nodeG.appendChild(el('circle',{class:'tl-node-green',cx:tip[0].toFixed(1),cy:tip[1].toFixed(1),r:opts.secondary?2:2.5}));
        }
        svg.appendChild(nodeG);
        branches.push({
          path:path,
          len:len,
          node:nodeG,
          yTrigger:pts[0][1]+(tip[1]-pts[0][1])*0.35,
          span:opts.span||240,
          delay:opts.delay||0
        });
      }

      const d0=dividers[0]||Math.round(H*0.24);
      const d1=dividers[1]||Math.round(H*0.58);
      const d2=dividers[2]||Math.round(H*0.82);

      if(mobile){
        // Slim single-edge timeline for phones: stays strictly inside outer gutter
        addBranch([
          [spineX,Math.round(d0*0.42)],
          [spineX+2.5,Math.round(d0*0.42)+24],
          [spineX+5.5,Math.round(d0*0.42)+50]
        ],{span:220});

        // Hidden Easter egg node on middle mobile micro-branch
        const eggY=Math.round(d0+(d1-d0)*0.42);
        addBranch([
          [spineX,eggY-34],
          [spineX+3,eggY-12],
          [spineX+6,eggY+10]
        ],{span:230,egg:true,side:'left'});

        addBranch([
          [spineX,Math.round(d1+(d2-d1)*0.45)],
          [spineX+2.5,Math.round(d1+(d2-d1)*0.45)+24],
          [spineX+5,Math.round(d1+(d2-d1)*0.45)+50]
        ],{span:220,secondary:true});
      }else{
        // Desktop asymmetric organic branches in left & right margins
        const lReach=Math.min(26,Math.max(14,contentInset-6));

        // Branch 1 (left, upper TryHackMe area)
        const b1y=Math.round(yStart+(d0-yStart)*0.26);
        addBranch([
          [spineX,b1y],
          [spineX-7.5,b1y+28],
          [spineX-11.5,b1y+66],
          [spineX-8.5,b1y+102]
        ],{span:240});

        // Branch 2 (right margin, descending from divider 0)
        if(W>480){
          addBranch([
            [rightX,d0],
            [rightX-5,d0+36],
            [rightX-11,d0+84],
            [rightX-7,d0+134]
          ],{span:270});
          // Small asymmetric sub-fork off Branch 2
          addBranch([
            [rightX-8,d0+62],
            [rightX+3,d0+86],
            [rightX+7.5,d0+112]
          ],{span:210,secondary:true,delay:0.12});
        }

        // Branch 3 (left, Selected Work — hosts the hidden Easter egg node)
        const b3y=Math.round(d0+(d1-d0)*0.34);
        addBranch([
          [spineX,b3y],
          [spineX+lReach*0.42,b3y+26],
          [spineX+lReach*0.78,b3y+64],
          [spineX+lReach*0.65,b3y+98]
        ],{span:260,egg:true,side:'left'});

        // Branch 4 (left, lower Selected Work -> outward left drift)
        const b4y=Math.round(d0+(d1-d0)*0.68);
        addBranch([
          [spineX,b4y],
          [spineX-6,b4y+24],
          [spineX-12.5,b4y+58],
          [spineX-10,b4y+92]
        ],{span:250,secondary:true});

        // Branch 5 (right margin, descending from divider 1 into Currently section)
        if(W>480){
          addBranch([
            [rightX,d1],
            [rightX+4.5,d1+32],
            [rightX+9,d1+78],
            [rightX+5.5,d1+122]
          ],{span:260});
        }

        // Branch 6 (left, approaching Contact band)
        const b6y=Math.round(d1+(d2-d1)*0.52);
        addBranch([
          [spineX,b6y],
          [spineX+lReach*0.35,b6y+24],
          [spineX+lReach*0.58,b6y+56]
        ],{span:230});
      }

      updateScroll();
    }

    function updateScroll(){
      rafId=0;
      const reduced=isReduced();
      if(reduced){
        if(spinePath){
          spinePath.style.strokeDasharray='none';
          spinePath.style.strokeDashoffset='0';
        }
        branches.forEach(b=>{
          b.path.style.strokeDasharray='none';
          b.path.style.strokeDashoffset='0';
          b.node.style.opacity='1';
        });
        return;
      }

      const flowRect=flow.getBoundingClientRect();
      const vh=window.innerHeight||800;

      // Spine leads gently ahead of viewport center
      if(spinePath){
        const leadY=(vh*0.76)-flowRect.top;
        const spineProgress=clamp(leadY/Math.max(1,flowRect.height),0,1);
        spinePath.style.strokeDasharray=spineLen.toFixed(1);
        spinePath.style.strokeDashoffset=(spineLen*(1-analogEase(spineProgress))).toFixed(1);
      }

      branches.forEach(b=>{
        const screenY=flowRect.top+b.yTrigger;
        const startY=vh*0.92;
        const endY=vh*0.34;
        const raw=clamp((startY-screenY)/Math.max(120,startY-endY)-b.delay,0,1);
        const eased=analogEase(raw);
        b.path.style.strokeDasharray=b.len.toFixed(1);
        b.path.style.strokeDashoffset=(b.len*(1-eased)).toFixed(1);
        b.node.style.opacity=eased>0.82?String(clamp((eased-0.82)/0.18,0,1)):'0';
      });
    }

    function onScroll(){
      if(!rafId)rafId=requestAnimationFrame(updateScroll);
    }

    build();
    window.addEventListener('scroll',onScroll,{passive:true});
    window.addEventListener('resize',build,{passive:true});
    if('ResizeObserver' in window){
      const ro=new ResizeObserver(()=>build());
      ro.observe(flow);
    }
    if(reducedMQ.addEventListener)reducedMQ.addEventListener('change',updateScroll);
  }

  /* =========================================================================
     2. CONTACT PAGE: 6.0s retro 3D orange TV forward-only breakout clip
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
      const el=panel.querySelector('#'+sp.id);
      if(el)tracks.push({el,len:el.getTotalLength(),start:sp.start,dur:sp.dur});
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

    function showStaticFinal(){
      if(rafId){cancelAnimationFrame(rafId);rafId=0;}
      renderFrame(DURATION);
    }

    function play(){
      if(isReduced()){
        showStaticFinal();
        return;
      }
      if(rafId)cancelAnimationFrame(rafId);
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

    replayBtns.forEach((btn,idx)=>{
      btn.addEventListener('click',()=>{
        hasPlayed=true;
        const dial=dials[idx]||dials[0];
        if(dial){
          dial.classList.add('is-turning');
          setTimeout(()=>dial.classList.remove('is-turning'),300);
        }
        play();
      });
    });

    if(isReduced()){
      showStaticFinal();
    }else if('IntersectionObserver' in window){
      renderFrame(0);
      const io=new IntersectionObserver(entries=>{
        entries.forEach(entry=>{
          if(entry.isIntersecting&&!hasPlayed){
            hasPlayed=true;
            play();
            io.unobserve(panel);
          }
        });
      },{threshold:0.3});
      io.observe(panel);
    }else{
      hasPlayed=true;
      play();
    }

    if(reducedMQ.addEventListener){
      reducedMQ.addEventListener('change',()=>{
        if(isReduced())showStaticFinal();
      });
    }
  }

  initLandingTimeline();
  initContactClip();
})();
