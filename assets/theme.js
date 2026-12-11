/* Apply saved or system preference before rendering. */
(function(){let theme='light';try{const saved=localStorage.getItem('portfolio-theme');if(saved==='light'||saved==='dark')theme=saved;else if(window.matchMedia('(prefers-color-scheme: dark)').matches)theme='dark';}catch(_){}document.documentElement.dataset.theme=theme;})();
