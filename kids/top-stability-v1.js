/* KIDS_TOP_STABILITY_V1 — the Home header can never end up under the status bar / Dynamic Island.
   1) Fixed top safe-area scrim in the theme colour; fades in only while Home is scrolled (invisible at rest).
   2) .shell scroll reset on app resume and on returning to Heute (small drifts only, never a reading position).
   3) Small swipe near the top settles back to 0.
   4) Re-locks the Home geometry when the safe-area inset changes after it was measured (0 -> 62 race).
   Same file is shipped on the web and injected by the iOS app (so it works without a web deploy). */
(function(){
  "use strict";
  if(window.__kidsTopFix)return;
  function R(){return document.documentElement}
  var api=window.__kidsTopFix={version:1};
  var probe=null,scrim=null,lockSa=null,relockTimer=0,settleTimer=0,touching=false,lastScrollAt=0,raf=0;

  function q(s){return document.querySelector(s)}
  function shellEl(){return q(".shell")}
  function ensureProbe(){
    if(probe&&probe.isConnected)return probe;
    var host=document.body||R();if(!host)return null;
    probe=document.createElement("div");
    probe.setAttribute("aria-hidden","true");
    probe.style.cssText="position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top,0px)";
    host.appendChild(probe);
    return probe;
  }
  function saTop(){
    var p=ensureProbe();if(!p)return null;
    var v=parseFloat(getComputedStyle(p).paddingTop);
    return isFinite(v)?v:0;
  }

  /* Remember which safe-area inset the Home geometry was measured with. */
  try{
    var sp=CSSStyleDeclaration.prototype.setProperty;
    CSSStyleDeclaration.prototype.setProperty=function(k){
      if(k==="--kids-home-title-top-fixed"){try{lockSa=saTop()}catch(_){}}
      return sp.apply(this,arguments);
    };
  }catch(_){}


  /* ---------- 0) ROOT CAUSE: Home top padding ----------
     html:not([data-view="today"]) .shell{padding-top:max(58px,env(safe-area-inset-top))!important} is what gives Home
     its approved top (the hero is pulled up by -(safe-top+8px) and the art runs under the status bar). At cold start
     data-view is still unset, so Home gets it. As soon as data-view becomes "today" (any tab switch and back,
     back navigation, resume) the rule stops matching, the generic .shell{padding-top:0!important} wins and the whole
     Home sits one safe-area higher (wordmark under the Dynamic Island). Give Home the same padding in both states. */
  function injectCss(){
    if(q("#kidsTopFixCss"))return true;
    var host=document.head||R();if(!host)return false;
    var st=document.createElement("style");st.id="kidsTopFixCss";
    st.textContent='html[data-view="today"] .shell{padding-top:max(58px,env(safe-area-inset-top,0px))!important}';
    host.appendChild(st);return true;
  }

  function homeActive(){var t=q("#view-today");return !!(t&&t.classList.contains("active"))}
  function homeVisible(){
    var sh=shellEl();if(!sh||document.hidden||!homeActive())return false;
    var el=document.elementFromPoint(Math.round((window.innerWidth||360)/2),Math.round((window.innerHeight||640)/2));
    return !!el&&(sh.contains(el)||el===sh);
  }
  function driftMax(){return Math.max(140,Math.round((window.innerHeight||700)*0.2))}

  /* ---------- 2) reset on resume / returning to Heute ---------- */
  function resetTop(maxY){
    var sh=shellEl();if(!sh||!homeVisible())return;
    var y=Number(sh.scrollTop)||0;
    if(y>1&&y<=maxY){try{sh.scrollTo({top:0,left:0,behavior:"auto"})}catch(_){sh.scrollTop=0}}
    var o=document.scrollingElement;
    if(o&&o!==sh&&(Number(o.scrollTop)||0)>1){try{window.scrollTo(0,0)}catch(_){}o.scrollTop=0}
    updateScrim();
  }
  api.resume=function(){
    resetTop(driftMax());checkSafeArea();
    setTimeout(function(){resetTop(driftMax());checkSafeArea()},350);
    setTimeout(function(){resetTop(driftMax())},1100);
  };

  /* ---------- 4) safe-area race ---------- */
  function relock(){
    clearTimeout(relockTimer);
    relockTimer=setTimeout(function(){
      try{window.dispatchEvent(new Event("orientationchange"))}catch(_){}
      setTimeout(function(){lockSa=saTop();updateScrim()},400);
    },120);
  }
  function checkSafeArea(){
    var s=saTop();if(s===null)return;
    if(lockSa===null){lockSa=s;return}
    if(Math.abs(s-lockSa)>0.5)relock();
  }

  /* ---------- 1) scrim ---------- */
  function themeColor(){
    var app=q(".app"),c="";
    try{
      var bg=getComputedStyle(app||document.body).backgroundImage||"";
      var m=bg.match(/rgba?\([^)]*\)/);if(m)c=m[0];
      if(!c){var b=getComputedStyle(app||document.body).backgroundColor;if(b&&b!=="rgba(0, 0, 0, 0)")c=b}
      if(!c){var b2=getComputedStyle(document.body).backgroundColor;if(b2&&b2!=="rgba(0, 0, 0, 0)")c=b2}
    }catch(_){}
    return c||"rgb(12,38,54)";
  }
  function ensureScrim(){
    if(scrim&&scrim.isConnected)return scrim;
    var host=document.body||R();if(!host)return null;
    if(!q("#kidsTopScrimStyle")){
      var st=document.createElement("style");st.id="kidsTopScrimStyle";
      st.textContent="#kidsTopScrim{position:fixed;left:0;right:0;top:0;height:calc(env(safe-area-inset-top,0px) + 10px);"+
        "pointer-events:none;z-index:9000;opacity:0;transition:opacity .14s linear;"+
        "background:linear-gradient(to bottom,var(--kids-scrim,#0c2636) 0,var(--kids-scrim,#0c2636) calc(100% - 10px),transparent 100%)}"+
        "#kidsTopScrim.on{opacity:1}";
      (document.head||R()).appendChild(st);
    }
    scrim=document.createElement("div");scrim.id="kidsTopScrim";scrim.setAttribute("aria-hidden","true");
    host.appendChild(scrim);
    return scrim;
  }
  function updateScrim(){
    var s=ensureScrim();if(!s)return;
    var sh=shellEl(),sa=saTop()||0;
    var on=!!sh&&sa>=1&&(Number(sh.scrollTop)||0)>1&&homeVisible();
    if(on)s.style.setProperty("--kids-scrim",themeColor());
    s.classList.toggle("on",on);
  }
  function queueUpdate(){
    if(raf)return;
    raf=requestAnimationFrame(function(){raf=0;updateScrim()});
  }

  /* ---------- 3) small swipe settles back to the top ---------- */
  function scheduleSettle(){
    clearTimeout(settleTimer);
    settleTimer=setTimeout(function(){
      if(touching||Date.now()-lastScrollAt<120){scheduleSettle();return}
      var sh=shellEl();if(!sh||!homeVisible())return;
      var y=Number(sh.scrollTop)||0;
      if(y>1&&y<=80){try{sh.scrollTo({top:0,left:0,behavior:"smooth"})}catch(_){sh.scrollTop=0}}
    },140);
  }

  function bind(){
    injectCss();
    var sh=shellEl();
    if(sh){
      sh.addEventListener("scroll",function(){lastScrollAt=Date.now();queueUpdate();if(!touching)scheduleSettle()},{passive:true});
    }
    document.addEventListener("touchstart",function(){touching=true},{passive:true,capture:true});
    document.addEventListener("touchend",function(){touching=false;lastScrollAt=Date.now();scheduleSettle()},{passive:true,capture:true});
    document.addEventListener("touchcancel",function(){touching=false;scheduleSettle()},{passive:true,capture:true});
    document.addEventListener("visibilitychange",function(){if(!document.hidden)api.resume()});
    window.addEventListener("pageshow",function(){api.resume()},{passive:true});
    window.addEventListener("focus",function(){api.resume()},{passive:true});
    window.addEventListener("resize",function(){checkSafeArea();queueUpdate()},{passive:true});
    if(window.visualViewport)window.visualViewport.addEventListener("resize",function(){checkSafeArea();queueUpdate()},{passive:true});
    window.addEventListener("load",function(){checkSafeArea();setTimeout(checkSafeArea,700);setTimeout(checkSafeArea,2000)});
    document.addEventListener("click",function(e){
      var tab=e.target&&e.target.closest&&e.target.closest('.bottom-nav .nav-btn[data-target="today"]');
      if(tab){setTimeout(function(){resetTop(1e6)},60);setTimeout(function(){resetTop(1e6)},960)}
    },true);
    var today=q("#view-today");
    if(today&&typeof MutationObserver==="function"){
      var was=today.classList.contains("active");
      new MutationObserver(function(){
        var now=today.classList.contains("active");
        if(now&&!was){setTimeout(function(){resetTop(driftMax())},60);setTimeout(function(){resetTop(driftMax())},960)}
        was=now;queueUpdate();
      }).observe(today,{attributes:true,attributeFilter:["class"]});
    }
    setInterval(function(){if(!document.hidden){checkSafeArea();queueUpdate()}},1500);
    checkSafeArea();updateScrim();
    if(R())R().setAttribute("data-kids-top-fix","1");
  }

  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bind,{once:true});
  else bind();
})();
