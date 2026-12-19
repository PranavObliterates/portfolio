(function(){
  if(!('IntersectionObserver' in window))return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const targets=document.querySelectorAll('.section, .stats');
  if(!targets.length)return;
  document.documentElement.classList.add('reveal-ready');
  const observer=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  },{rootMargin:'0px 0px -8% 0px',threshold:0.08});
  targets.forEach(el=>observer.observe(el));
})();
