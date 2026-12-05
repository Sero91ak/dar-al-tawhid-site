/* Resolve the actual visible WebView viewport after rotation, fold changes, or browser chrome resize. */
(() => {
  "use strict";
  const root=document.documentElement;
  let scheduled=false;
  function syncViewport(){
    scheduled=false;
    const viewport=window.visualViewport;
    const height=Math.max(1,Math.round(viewport?.height||root.clientHeight||window.innerHeight||1));
    const width=Math.max(1,Math.round(viewport?.width||root.clientWidth||window.innerWidth||1));
    root.style.setProperty("--kids-viewport-height",height+"px");
    root.style.setProperty("--kids-viewport-width",width+"px");
    root.dataset.viewportOrientation=width>height?"landscape":"portrait";
  }
  function schedule(){if(scheduled)return;scheduled=true;requestAnimationFrame(syncViewport)}
  syncViewport();
  window.addEventListener("resize",schedule,{passive:true});
  window.addEventListener("orientationchange",()=>setTimeout(schedule,80),{passive:true});
  window.visualViewport?.addEventListener("resize",schedule,{passive:true});
})();
