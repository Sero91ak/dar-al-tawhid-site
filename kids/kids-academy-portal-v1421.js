/* TAWḤĪD KIDS — V1422.
 * The Academy remains in its same-origin iframe, WITH the real Kids dock.
 * Reuse the one existing five-tab navigation; never clone tabs or reload Home.
 * Academy fills the viewport; its inner scroll end clears the real measured dock.
 * Child profiles and lesson progress are never rewritten by navigation.
 */
(function(){
"use strict";
if(window.DARKidsAcademyPortalV1421)return;
var modal=null,frame=null,trigger=null,ready=false,closingTimer=null,previousTab=null,resizeObserver=null,openToken=0;
var GAP=8;
// V1438: the previously approved full-height Academy remains unchanged
// except while a child is explicitly typing with an on-screen keyboard.
var academyTextInputFocused=false;
function one(selector,root){return(root||document).querySelector(selector)}
function dock(){return one(".app > .bottom-nav")||one(".bottom-nav")}
function dockClearance(){
 var nav=dock(),rect=nav&&nav.getBoundingClientRect();
 var viewportHeight=window.innerHeight||document.documentElement.clientHeight||0;
 return rect&&rect.height>0 ? Math.max(96,Math.ceil(viewportHeight-rect.top+GAP)) : 128;
}
var focusSafeProbe=null,focusSafeObserver=null;
function measureFocusSafeArea(root){
 if(!frame||!root)return;
 if(!focusSafeProbe){
  focusSafeProbe=document.createElement("span");
  focusSafeProbe.setAttribute("aria-hidden","true");
  focusSafeProbe.style.cssText="position:fixed;inset:auto;top:0;left:0;display:block;width:0;height:0;box-sizing:content-box;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)";
  document.body.append(focusSafeProbe);
  if(typeof ResizeObserver==="function"){
   focusSafeObserver=new ResizeObserver(function(){requestAnimationFrame(measure)});
   focusSafeObserver.observe(focusSafeProbe,{box:"border-box"});
  }
 }
 var cs=getComputedStyle(focusSafeProbe),rect=frame.getBoundingClientRect();
 var visual=window.visualViewport;
 var viewportWidth=document.documentElement.clientWidth||window.innerWidth;
 var viewportHeight=window.innerHeight||document.documentElement.clientHeight;
 var ua=navigator.userAgent||"";
 var nativeApple=!!(window.DAR_IOS_NATIVE_APP||window.DAR_OFFICIAL_IOS_APP||/DarAlTawhidKids-iOS/i.test(ua));
 var safeTop=parseFloat(cs.paddingTop)||0,safeLeft=parseFloat(cs.paddingLeft)||0,safeRight=parseFloat(cs.paddingRight)||0,safeBottom=parseFloat(cs.paddingBottom)||0;
 // An embedded iOS document can report zero while the native status bar is visible.
 if(nativeApple&&viewportHeight>viewportWidth&&safeTop===0)safeTop=viewportWidth>=600?28:59;
 var visibleTop=Math.max(0,visual?.offsetTop||0),visibleLeft=Math.max(0,visual?.offsetLeft||0);
 var visibleBottom=Math.min(viewportHeight,visibleTop+(visual?.height||viewportHeight));
 var visibleRight=Math.min(viewportWidth,visibleLeft+(visual?.width||viewportWidth));
 var navRect=dock()?.getBoundingClientRect();
 var bottomLimit=Math.min(visibleBottom,viewportHeight-safeBottom,navRect&&navRect.height>0?navRect.top:viewportHeight);
 var values={
  "--kids-focus-safe-top":Math.max(0,Math.max(safeTop,visibleTop)-rect.top),
  "--kids-focus-safe-left":Math.max(0,Math.max(safeLeft,visibleLeft)-rect.left),
  "--kids-focus-safe-right":Math.max(0,rect.right-Math.min(viewportWidth-safeRight,visibleRight)),
  "--kids-focus-safe-bottom":Math.max(0,rect.bottom-bottomLimit),
  "--kids-focus-viewport-height":rect.height
 };
 if(rect.height>0)for(var key in values)root.style.setProperty(key,Math.ceil(values[key])+"px");
}
function measure(){
 if(!modal||modal.hidden)return;
 // One full-viewport Academy canvas. The real floating dock stays on top;
 // the iframe's OWN scrollports reserve the dock only at their scroll end.
 // Never shorten the iframe itself, or the underlying Kids page leaks below it.
 var viewportHeight=window.innerHeight||document.documentElement.clientHeight||0;
 var clearance=dockClearance();
 var visual=window.visualViewport;
 var visibleHeight=visual&&Number(visual.height)>0?Number(visual.height):viewportHeight;
 var keyboardVisible=academyTextInputFocused&&visibleHeight<viewportHeight-110;
 // Preserve the approved full-screen expression for the design guard.
 modal.style.setProperty("--kids-academy-portal-height",Math.max(220,viewportHeight)+"px");
 if(keyboardVisible)modal.style.setProperty("--kids-academy-portal-height",Math.max(220,Math.min(viewportHeight,visibleHeight))+"px");
 try{
   var root=frame&&frame.contentDocument&&frame.contentDocument.documentElement;
   if(root){root.style.setProperty("--kids-academy-dock-clearance",clearance+"px");measureFocusSafeArea(root);}
 }catch(_){}
}
function selectLearn(){
 var nav=dock(),learn=one(".kids-academy-tab",nav);
 if(!learn)return;
 previousTab=one(".nav-btn.active",nav)||null;
 nav.querySelectorAll(".nav-btn").forEach(function(button){
   button.classList.toggle("active",button===learn);
 });
 learn.setAttribute("aria-current","page");
}
function restorePrevious(){
 var nav=dock(),learn=one(".kids-academy-tab",nav);
 if(!nav)return;
 var previous=previousTab&&previousTab.isConnected?previousTab:null;
 if(previous){
   nav.querySelectorAll(".nav-btn").forEach(function(button){button.classList.toggle("active",button===previous)});
 }else if(learn){
   learn.classList.remove("active");
 }
 if(learn)learn.removeAttribute("aria-current");
 previousTab=null;
}
function create(){
 if(modal)return modal;
 var nav=dock();
 if(!nav||!nav.parentNode)return null;
 modal=document.createElement("section");
 modal.id="kidsAcademyPortal";
 modal.className="kids-academy-portal";
 // Navigation remains interactive and outside this region; don't use aria-modal.
 modal.setAttribute("role","region");
 modal.setAttribute("aria-label","Meine Lernakademie");
 modal.hidden=true;
 // The viewport height is measured from the existing dock (never force full-screen).
 modal.style.setProperty("transform","none","important");
 modal.style.setProperty("transition","opacity 220ms cubic-bezier(.22,.75,.22,1)","important");
 var exit=document.createElement("button");
 exit.type="button";
 exit.className="kids-academy-portal-cancel";
 exit.setAttribute("aria-label","Zur Kinderwelt");
 exit.textContent="‹";
 exit.addEventListener("click",function(){close(false)});
 var loading=document.createElement("div");
 loading.className="kids-academy-portal-loading";
 loading.setAttribute("aria-hidden","true");
 loading.textContent="Lernakademie";
 loading.style.fontSize="15px";
 frame=document.createElement("iframe");
 frame.id="kidsAcademyPortalFrame";
 frame.title="Lernakademie";
 frame.loading="eager";
 frame.setAttribute("allow","microphone; autoplay");
 frame.addEventListener("load",function(){
   ready=true;
   if(modal.hidden||modal.style.pointerEvents==="none")pauseFrame();
   measure();
   requestAnimationFrame(function(){if(modal)modal.classList.add("is-ready")});
 });
 modal.append(frame,loading,exit);
 // Critical: sibling of the SAME existing dock, in the SAME .app stacking context.
 // In particular, never append to body: that would hide the bottom navigation.
 nav.parentNode.insertBefore(modal,nav);
 if(typeof ResizeObserver==="function"){
   resizeObserver=new ResizeObserver(function(){requestAnimationFrame(measure)});
   resizeObserver.observe(nav);
 }
 return modal;
}
function open(event){
 if(event&&typeof event.preventDefault==="function")event.preventDefault();
 if(!create())return;
 // The existing Lernen tab is also the accessible recovery/controls entry.
 if(event&&window.DARKidsFocusLearning?.snapshot().locked&&!modal.hidden){
   try{
    var focusFrame=frame?.contentWindow?.DARKidsAcademyFocusFrame;
    if(focusFrame)focusFrame.openSetup();else window.DARKidsFocusLearning.requestAction("stop");
   }catch(_){window.DARKidsFocusLearning.requestAction("stop");}
   return;
 }
 trigger=(event&&event.currentTarget)||one(".kids-academy-tab");
 var girl=one(".app")?.getAttribute("data-gender")==="girl";
 modal.dataset.gender=girl?"girl":"boy";
 if(closingTimer){clearTimeout(closingTimer);closingTimer=null}
 modal.style.pointerEvents="";
 var wasOpen=!modal.hidden&&modal.classList.contains("is-open");
 if(!wasOpen)window.DARKidsLearningAudio?.leaveForAcademy?.();
 var token=++openToken;
 modal.hidden=false;
 document.documentElement.classList.add("kids-academy-portal-active");
 document.body.classList.add("kids-academy-portal-active");
 if(!wasOpen)selectLearn();
 measure();
 if(!wasOpen){
   modal.classList.remove("is-open");
   requestAnimationFrame(function(){
     requestAnimationFrame(function(){
       if(token===openToken&&modal&&!modal.hidden)modal.classList.add("is-open");
     });
   });
 }
 if(!frame.getAttribute("src")){
   frame.src="/kids/akademie/index.html?kidsPortal=1&dockClearance="+dockClearance()+"&edgeScroll=1428";
 }else if(ready){
   try{frame.contentWindow.postMessage({type:"DAR_KIDS_ACADEMY_RESUME_V1421"},location.origin)}catch(_){}
 }
}
function pauseFrame(){
 try{frame?.contentWindow?.stopAll?.()}catch(_){}
 try{frame?.contentWindow?.postMessage({type:"DAR_KIDS_ACADEMY_PAUSE_V1421"},location.origin)}catch(_){}
}
function close(keepNewTab){
 if(window.DARKidsFocusLearning?.snapshot().locked){
   try{
    var focusFrame=frame?.contentWindow?.DARKidsAcademyFocusFrame;
    if(focusFrame)focusFrame.openSetup();else window.DARKidsFocusLearning.requestAction("stop");
   }catch(_){window.DARKidsFocusLearning.requestAction("stop");}
   return;
 }
 if(!modal||modal.hidden)return;
 ++openToken;
 academyTextInputFocused=false;
 pauseFrame();
 modal.classList.remove("is-open");
 modal.style.pointerEvents="none";
 if(keepNewTab){
   one(".kids-academy-tab",dock())?.removeAttribute("aria-current");
   previousTab=null;
 }else restorePrevious();
 if(closingTimer)clearTimeout(closingTimer);
 closingTimer=setTimeout(function(){
   if(modal.classList.contains("is-open"))return;
   modal.hidden=true;
   modal.style.pointerEvents="";
   document.documentElement.classList.remove("kids-academy-portal-active");
   document.body.classList.remove("kids-academy-portal-active");
   if(!keepNewTab)try{trigger?.focus({preventScroll:true})}catch(_){}
   closingTimer=null;
 },220);
}
function init(){
 var triggers=document.querySelectorAll("[data-academy-open]");
 if(!triggers.length)return;
 triggers.forEach(function(button){
   button.addEventListener("click",open,button.tagName==="A");
 });
 // The underlying global tabs stay clickable while the Academy is visible.
 // The original handlers then select Today/Hören/Du'a/Eltern normally.
 document.addEventListener("click",function(event){
   if(!modal||modal.hidden||modal.style.pointerEvents==="none")return;
   var button=event.target.closest(".bottom-nav .nav-btn");
   if(button&& !button.classList.contains("kids-academy-tab")){
     if(window.DARKidsFocusLearning?.snapshot().locked){event.preventDefault();event.stopImmediatePropagation();return;}
     close(true);
   }
 },true);
 window.addEventListener("message",function(event){
   if(event.origin!==location.origin||!frame||event.source!==frame.contentWindow)return;
   // Trust only our already origin-checked Academy iframe.
   if(event.data&&event.data.type==="DAR_KIDS_ACADEMY_INPUT_V1438"){
     academyTextInputFocused=event.data.focused===true;
     measure();
     return;
   }
   if(event.data&&event.data.type==="DAR_KIDS_ACADEMY_CLOSE_V1421"){
     if(window.DARKidsFocusLearning?.snapshot().locked)return;
     var goHome=event.data.goHome===true;
     close(goHome);
     if(goHome)one('.bottom-nav .nav-btn[data-target="today"]')?.click();
   }
 });
 window.addEventListener("resize",measure,{passive:true});
 window.addEventListener("orientationchange",function(){requestAnimationFrame(measure)},{passive:true});
 window.visualViewport?.addEventListener("resize",measure,{passive:true});
 window.visualViewport?.addEventListener("scroll",measure,{passive:true});
 document.addEventListener("keydown",function(event){
   if(event.key==="Escape"&&modal&&!modal.hidden){event.preventDefault();close(false)}
 });
 window.DARKidsAcademyPortalV1421=Object.freeze({open,close,measure});
 if(["dar-al-tawhid.de","www.dar-al-tawhid.de","dar-al-tawhid-kids-creator.sero91ak.workers.dev"].includes(location.hostname)&&new URLSearchParams(location.search).get("focusAcademy")==="1"){
   requestAnimationFrame(function(){open();});
 }
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});
else init();
})();