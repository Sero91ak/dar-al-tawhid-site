/* DĀR TAWḤĪD KIDS · player theme bridge v2.
   The story players (album player, mini player, follow reader) live outside `.app`,
   so they cannot inherit the boy / girl palette. This bridge copies the app's existing
   theme variables (--gold, --aqua, --kg1427-* …) from the active `.app` onto every
   player root and keeps them in sync when the profile (data-gender) changes while a
   player is open. No colour value is defined here. */
(() => {
  "use strict";
  if(window.DARKidsPlayerTheme)return;
  const VARS=["--gold","--aqua","--sand","--sage","--ink","--line","--card","--night","--deep","--blue",
    "--kg1427-canvas","--kg1427-paper","--kg1427-paper-raised","--kg1427-action-a","--kg1427-action-b",
    "--kg1427-line","--kg1427-text","--kg1427-subtext","--kg1427-gold"];
  const TARGETS=".kids-story-player,.kids-follow-reader,.kids-hoerwelt-tile";
  let queued=0,observedApp=null,appObserver=null;
  const app=()=>document.querySelector(".app");
  function gender(){const a=app();return a&&a.getAttribute("data-gender")==="girl"?"girl":"boy"}
  function apply(node,style,g){
    VARS.forEach(name=>{const v=style.getPropertyValue(name).trim();if(v)node.style.setProperty(name,v);else node.style.removeProperty(name)});
    if(node.getAttribute("data-kp-gender")!==g)node.setAttribute("data-kp-gender",g);
  }
  function sync(){
    queued=0;
    const a=app();if(!a)return;
    const style=getComputedStyle(a),g=gender();
    document.querySelectorAll(TARGETS).forEach(node=>apply(node,style,g));
    document.documentElement.setAttribute("data-kp-gender",g);
  }
  function schedule(){if(queued)return;queued=requestAnimationFrame?requestAnimationFrame(sync):setTimeout(sync,16)}
  function observe(){
    const a=app();
    if(a&&a!==observedApp){
      observedApp=a;
      if(appObserver)appObserver.disconnect();
      appObserver=new MutationObserver(schedule);
      appObserver.observe(a,{attributes:true,attributeFilter:["data-gender","data-age"]});
    }
  }
  function watchBody(){
    if(!document.body)return;
    new MutationObserver(list=>{
      for(const m of list)for(const n of m.addedNodes){if(n.nodeType===1&&n.matches&&n.matches(TARGETS)){observe();schedule();return}}
    }).observe(document.body,{childList:true});
  }
  if(document.body)watchBody();else document.addEventListener("DOMContentLoaded",watchBody,{once:true});
  window.addEventListener("storage",schedule);
  window.addEventListener("pageshow",schedule);
  document.addEventListener("DOMContentLoaded",()=>{observe();schedule()});
  observe();
  window.DARKidsPlayerTheme=Object.freeze({sync,gender,schedule});
})();
