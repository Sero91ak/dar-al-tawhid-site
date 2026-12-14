/* KIDS SALAH STAGE V1 — five real prayer times, no fake/demo clock values.
   Keeps the established home hero and the listening-resume button intact. */
(function(){
"use strict";
const HOME=document.querySelector("#view-today");
const HERO=HOME&&HOME.querySelector(".hero");
if(!HERO||document.getElementById("kidsSalahStage"))return;
const STORE="darkids_kids_prayer_place_v1";
const CACHE="darkids_kids_prayer_days_v1";
const NAMES={fajr:"Fajr",dhuhr:"Dhuhr",asr:"ʿAṣr",maghrib:"Maghrib",isha:"ʿIshāʾ"};
const ORDER=["fajr","dhuhr","asr","maghrib","isha"];
const DAY_LABELS={fajr:"Morgengebet",dhuhr:"Mittagsgebet",asr:"Nachmittagsgebet",maghrib:"Abendgebet",isha:"Nachtgebet"};
const escapeHtml=value=>String(value==null?"":value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let place=null,days={},lastDay="",fetchTicket=0,lastFetch=0,lastAttempt=0;
try{place=JSON.parse(localStorage.getItem(STORE)||"null");}catch(_){}
if(!place||!Number.isFinite(+place.lat)||!Number.isFinite(+place.lon)||!place.tz)place=null;
try{if(place)new Intl.DateTimeFormat("en-GB",{timeZone:place.tz});}catch(_){place=null;}
if(place&&window.DARKidsLocalGeocode){const resolved=window.DARKidsLocalGeocode.normalizePlace(place);if(resolved!==place){place=resolved;try{localStorage.setItem(STORE,JSON.stringify(place))}catch(_){}}}
try{const saved=JSON.parse(localStorage.getItem(CACHE)||"{}");if(saved&&saved.placeKey===placeKey(place)&&saved.days)days=saved.days;}catch(_){}
const stage=document.createElement("section");
stage.className="kids-salah-stage";
stage.id="kidsSalahStage";
stage.setAttribute("aria-label","Gebetszeiten");
stage.innerHTML=
  '<div class="kids-salah-top"><span class="kids-salah-kicker">GEBETSZEITEN</span>'+
  '<button class="kids-salah-location" id="kidsSalahLocation" type="button" aria-label="Gebetsort einstellen"><span id="kidsSalahCity">Ort wählen</span></button></div>'+
  '<h2 class="kids-salah-heading">Zeit für <em>Ṣalāh</em></h2>'+
  '<div class="kids-salah-time-pair">'+
  '<div class="kids-salah-now"><span class="kids-salah-pair-label">AKTUELL</span>'+
  '<strong id="kidsSalahCurrentName">Noch kein Gebet</strong>'+
  '<time id="kidsSalahCurrentTime">--:--</time></div>'+
  '<span class="kids-salah-time-divider" aria-hidden="true"></span>'+
  '<div class="kids-salah-upcoming"><span class="kids-salah-pair-label">ALS NÄCHSTES</span>'+
  '<span class="kids-salah-name" id="kidsSalahName">Dein nächstes Gebet</span>'+
  '<time class="kids-salah-clock" id="kidsSalahClock">--:--</time></div></div>'+
  '<div class="kids-salah-next" aria-label="Nächstes Gebet beginnt in"><i class="kids-salah-beat" aria-hidden="true"></i>'+
  '<span id="kidsSalahNextText">Standort einstellen</span><strong class="kids-salah-countdown" id="kidsSalahCountdown" role="timer" aria-live="off"></strong></div>'+
  '<div class="kids-salah-progress" aria-hidden="true"><span id="kidsSalahProgress"></span></div>'+
  '<div class="kids-salah-five" id="kidsSalahFive" role="list" aria-label="Fünf tägliche Gebetszeiten">'+
  ORDER.map(key=>'<span class="kids-salah-slot" role="listitem" data-prayer="'+key+'"><span class="kids-salah-dot" aria-hidden="true"></span><span class="kids-salah-prayer">'+NAMES[key]+'</span><time>--:--</time></span>').join("")+
  '</div><button class="kids-salah-open-day" id="kidsSalahOpenDay" type="button">Alle Gebetszeiten ansehen <span aria-hidden="true">›</span></button>'+
  '<p class="kids-salah-status" id="kidsSalahStatus">Gebetszeiten passend zu deinem Ort.</p>';
/* A single illustrated home world: the salām + learning intro + prayer clock share
   one background, without a second isolated capsule. */
const salahWorld=document.createElement("div");
salahWorld.className="kids-salah-home-world";
HERO.parentNode.insertBefore(salahWorld,HERO);
salahWorld.append(HERO,stage);
if(navigator.connection?.saveData)salahWorld.classList.add("kids-salah-save-data");

/* KIDS_HOME_MEASURED_FIT_V1295
   The prayer CTA is fitted against the ACTUAL dock top, not a screenshot
   coordinate or an assumed device size. No scroll manipulation. Logo, salām,
   mosque picture, prayer controls and their DOM order remain unchanged. */
(function(){
 const dock=document.querySelector(".bottom-nav");
 const cta=stage.querySelector("#kidsSalahOpenDay");
 if(!dock||!cta)return;
 /* KIDS_HOME_COLD_START_AT_TOP_V1316
    Restore the approved ZERO-scroll opening, including WebKit's outer
    document scroll position. This only runs on a cold document creation:
    returning from an audiobook or restoring a tab's scroll is unaffected.
    Do not animate, jump after a delay or change the content geometry. */
 if(HOME.classList.contains("active")){
   const viewportScroll=document.scrollingElement;
   const appScroll=document.querySelector(".shell");
   if(viewportScroll&&viewportScroll.scrollTop>0)viewportScroll.scrollTop=0;
   if(appScroll&&appScroll.scrollTop>0)appScroll.scrollTop=0;
 }
 let queued=false,lastHeight=0,lastWidth=0;
 /* KIDS_HOME_GEOMETRY_LATCH_V1320
    Freeze the *approved first-paint layout* on navigation away from Today.
    Returning from another tab, restoring a PWA or opening the status bar must
    NEVER re-fit the hero against a temporarily moving bottom dock.
    Re-measure only on a genuine layout-width change (rotation/split-screen). */
 let lockedViewport=null;
 function viewportDimensions(){
   return {
     w:window.innerWidth||document.documentElement.clientWidth,
     h:window.visualViewport?.height||window.innerHeight||document.documentElement.clientHeight
   };
 }
 function lockGeometry(){
   if(lockedViewport||!lastHeight)return;
   lockedViewport=viewportDimensions();
 }
 // KIDS_HOME_TIGHT_LATCH_V1306: remember the viewport where compact mode started.
 // A 930px-high iPhone is not a rotation; ResizeObserver must not undo the
 // compact mode merely because the compact text makes its own space available.
 let tightViewport=null;
 function desiredHeroMax(w,h){
   if(w>=700)return h<=840?Math.min(390,Math.max(306,.43*h)):Math.min(525,Math.max(350,.50*h));
   return Math.min(430,Math.max(292,.50*h));
 }
 function fit(){
   queued=false;
   /* KIDS_HOME_SCROLL_FREEZE_V1305 */
   if(!HERO.isConnected||!HOME.classList.contains("active")||document.hidden)return;
   // The approved initial arrangement is fitted only at the top. Scrolling
   // moves the CTA relative to the fixed dock; using that moved rectangle as
   // an available-space signal would expand the hero while the user scrolls.
   // Layout is recalculated when the user returns to the top or the screen
   // dimensions change; no scrolling is triggered by this fitter.
   const mainShell=document.querySelector(".shell");
   const mainY=Math.max(0,Number(mainShell?.scrollTop)||0,
     Number(document.scrollingElement?.scrollTop)||0,Number(window.scrollY)||0);
   if(mainY>2)return;
   const {w,h}=viewportDimensions();
   if(lockedViewport){
     // Mobile browser chrome and iOS status-bar changes alter visualViewport.height,
     // but do not change the layout width. Never interpret those as a new device.
     if(Math.abs(w-lockedViewport.w)<44)return;
     // Genuine rotation or large split-view width change: allow a new one-time fit.
     lockedViewport=null;
     tightViewport=null;
     lastHeight=0;lastWidth=0;
     salahWorld.classList.remove("kids-home-fit-tight");
     HERO.style.removeProperty("--kids-home-measured-min");
     HERO.style.removeProperty("--kids-home-measured-target");
     HERO.style.removeProperty("--kids-home-preflight-cap");
   }
   const heroRect=HERO.getBoundingClientRect(),ctaRect=cta.getBoundingClientRect();
   const navRect=dock.getBoundingClientRect();
   if(!heroRect.height||!ctaRect.height||!navRect.height)return;
   const reference=desiredHeroMax(w,h);
   const mark=HERO.querySelector(".kids-wordmark");
   const copy=HERO.querySelector(".hero-copy");
   // Absolute logo and intro may not overlap even on the shortest display.
   const markBottom=mark?.getBoundingClientRect().bottom||heroRect.top;
   const introHeight=copy?.getBoundingClientRect().height||125;
   const contentMinimum=Math.ceil(Math.max(w>=700?306:292,markBottom-heroRect.top+introHeight+12));
   const safeMinimum=Math.min(560,contentMinimum);
   const gap=12;
   const free=navRect.top-gap-ctaRect.bottom;
   // The actual hero height also includes the native safe-area image bleed.
   // Calculate the target from the previously applied BASE height, not from
   // the inflated visible rectangle, to prevent cumulative startup drift.
   const nativeIos=document.documentElement.classList.contains("kids-ios-app")||
     document.documentElement.classList.contains("dar-ios-native-app");
   const bleedMargin=parseFloat(getComputedStyle(salahWorld).marginTop)||0;
   // The visible hero rectangle includes extra photo behind the device's
   // status bar. CSS adds that bleed back *after* the base target. Exclude
   // it when measuring, otherwise the initial fit grows or jumps on short
   // phones and landscape tablets.
   const bleedCompensation=w>=700
     ?Math.max(0,-bleedMargin)
     :(nativeIos?Math.max(0,-bleedMargin-46):0);
   // Always start from the height ACTUALLY painted now. In short viewports
   // the CSS preflight cap can be smaller than desiredHeroMax(), so using
   // 'reference' as the initial base caused the prayer CTA to drop down
   // again after the first layout pass.
   const actualBase=Math.max(0,heroRect.height-bleedCompensation);
   const availableBase=Math.round(actualBase+free);
   // A tall logo plus salām may demand more height than is available above
   // the physical navigation. Switch to the smaller *real* text geometry
   // before computing its safe minimum; never push the prayer CTA beneath
   // the bottom tabs merely to preserve generous heading whitespace.
   const tight=salahWorld.classList.contains("kids-home-fit-tight");
   if(!tight&&free< -4&&availableBase<safeMinimum-4){
     tightViewport={w,h};
     salahWorld.classList.add("kids-home-fit-tight");
     lastHeight=0;
     schedule();
     return;
   }
   // Keep compact geometry latched at its original viewport. Before this guard,
   // a tall iPhone met h>900 even without any device-size change: the condensed
   // layout created free space, so each ResizeObserver callback toggled the
   // class back and forth (15+ visible jumps/s). Only a materially LARGER real
   // viewport may release it; do not react to font, dock or countdown resize.
   if(tight&&!tightViewport)tightViewport={w,h};
   const grewSinceTight=tightViewport&&
     (w>tightViewport.w+96||h>tightViewport.h+120);
   if(tight&&grewSinceTight&&free>36&&availableBase>safeMinimum+90){
     salahWorld.classList.remove("kids-home-fit-tight");
     tightViewport=null;
     lastHeight=0;
     schedule();
     return;
   }
   const wanted=Math.max(safeMinimum,Math.min(reference,availableBase));
   // Very short devices remain vertically scrollable when even condensed
   // text and 44px touch targets cannot physically fit above the dock.
   if(Math.abs(lastHeight-wanted)>2||Math.abs(lastWidth-w)>1){
     HERO.style.setProperty("--kids-home-measured-min",safeMinimum+"px");
     HERO.style.setProperty("--kids-home-measured-target",wanted+"px");
     HERO.style.setProperty("--kids-home-preflight-cap","9999px");
     lastHeight=wanted;lastWidth=w;
     // The browser applies the CSS custom properties on the next frame.
     // Check the *painted* CTA/dock clearance again before declaring the
     // opening geometry stable, rather than trusting the pre-layout rect.
     schedule();
   }
 }
 function schedule(){
   if(queued)return;queued=true;
   requestAnimationFrame(()=>requestAnimationFrame(fit));
 }
 const ro=typeof ResizeObserver==="function"?new ResizeObserver(schedule):null;
 ro?.observe(stage);ro?.observe(dock);
 // Fonts, profile artwork and the CTA can change height after the first
 // frame without changing the stage/dock dimensions. Cover those too.
 ro?.observe(cta);
 const wordmark=HERO.querySelector(".kids-wordmark");
 const introduction=HERO.querySelector(".hero-copy");
 if(wordmark)ro?.observe(wordmark);
 if(introduction)ro?.observe(introduction);
 window.addEventListener("load",schedule,{once:true});
 window.addEventListener("resize",schedule,{passive:true});
 window.addEventListener("orientationchange",schedule,{passive:true});
 window.addEventListener("pageshow",schedule,{passive:true});
 window.visualViewport?.addEventListener("resize",schedule,{passive:true});
 document.addEventListener("visibilitychange",()=>{
   if(document.hidden)lockGeometry();
   else schedule();
 });
 // All five main tabs share the same scroll container. A return to Today
 // must reuse the original geometry instead of measuring a newly revealed
 // page while WebKit is restoring its scroll anchor.
 const homeVisibilityObserver=new MutationObserver(()=>{
   if(!HOME.classList.contains("active"))lockGeometry();
 });
 homeVisibilityObserver.observe(HOME,{attributes:true,attributeFilter:["class"]});
 document.addEventListener("click",e=>{
   const tab=e.target?.closest?.(".bottom-nav .nav-btn[data-target]");
   if(tab&&tab.dataset.target!=="today"&&HOME.classList.contains("active"))lockGeometry();
 },true);
 if(document.fonts?.ready)document.fonts.ready.then(schedule).catch(()=>{});
 // Run the first fit before the page is painted; preserve post-font updates.
 fit();
 schedule();
 setTimeout(schedule,450);
 // Allow fonts and the first two layout passes to settle once. Thereafter
 // do not let clocks, ResizeObserver or browser-toolbar changes move the hero.
 setTimeout(()=>{
   schedule();
   setTimeout(lockGeometry,160);
 },700);
})();

/* The old illustrated MP4 is deliberately suspended on the new photoreal scene.
   Keep its loader ready for a future photoreal Runway clip; avoid wasting bandwidth
   or double-layering mismatched architecture on the new art. */
const ENABLE_OLD_ILLUSTRATED_VIDEO=false;
/* Adobe static plate stays local; Runway ambient motion is also local after import.
   Low-power and reduced-motion users see the static high-contrast stage instead. */
if(ENABLE_OLD_ILLUSTRATED_VIDEO && !window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches && !navigator.connection?.saveData){
 const motion=document.createElement("video");
 motion.className="kids-salah-motion";motion.muted=true;motion.loop=true;motion.playsInline=true;
 motion.autoplay=true;motion.preload="none";motion.controls=false;
 motion.setAttribute("playsinline","");motion.setAttribute("muted","");motion.setAttribute("aria-hidden","true");
 motion.poster="/kids/assets/kids-salah-v1262/cinematic-still.jpg";
 motion.onerror=()=>{motion.remove();};
 salahWorld.insertBefore(motion,HERO);
 const startMotion=()=>{
  if(!motion.isConnected||document.hidden)return;
  if(!motion.src)motion.src="/kids/assets/kids-salah-v1262/cinematic-motion.mp4?v=1271";
  const p=motion.play();if(p&&typeof p.catch==="function")p.catch(()=>{});
 };
 const stopMotion=()=>{try{motion.pause();}catch(_){}};
 if("IntersectionObserver" in window){
  const observer=new IntersectionObserver(rows=>{
   if(rows[0]?.isIntersecting)startMotion();else stopMotion();
  },{threshold:.05});observer.observe(salahWorld);
 }else{startMotion();}
 document.addEventListener("visibilitychange",()=>{if(document.hidden)stopMotion();else if(stage.getBoundingClientRect().bottom>0)startMotion();});
}

const $=sel=>stage.querySelector(sel);
const city=$("#kidsSalahCity"),prayerName=$("#kidsSalahName"),clock=$("#kidsSalahClock");
const nextText=$("#kidsSalahNextText"),countdown=$("#kidsSalahCountdown");
const status=$("#kidsSalahStatus"),progress=$("#kidsSalahProgress");
const currentName=$("#kidsSalahCurrentName"),currentTime=$("#kidsSalahCurrentTime");

/* Keep all five time digits visible despite iOS font and viewport differences. */
let safeFitToken="",safeFitPending=false;
function safeFitPrayerDigits(force){
 const signature=[currentTime.textContent,clock.textContent,stage.clientWidth].join("|");
 if(!force&&safeFitToken===signature)return;
 safeFitToken=signature;
 if(safeFitPending)return;
 safeFitPending=true;
 requestAnimationFrame(()=>{
  safeFitPending=false;
  for(const time of [currentTime,clock]){
   time.style.removeProperty("font-size");
   if(!time.isConnected||!time.clientWidth)continue;
   const range=document.createRange();range.selectNodeContents(time);
   const available=Math.max(40,time.clientWidth-4);
   const measured=range.getBoundingClientRect().width;
   if(measured>available){
    const current=parseFloat(getComputedStyle(time).fontSize)||30;
    time.style.setProperty("font-size",Math.max(21,Math.floor(current*available/measured*0.95))+"px","important");
   }
  }
 });
}
window.addEventListener("resize",()=>{safeFitToken="";safeFitPrayerDigits(true);},{passive:true});

$("#kidsSalahLocation").addEventListener("click",openSettings);

/* Full-page daily schedule: a new immersive surface, not another nested home card. */
const dayPage=document.createElement("section");
dayPage.className="kids-salah-day";
dayPage.id="kidsSalahDailyPage";
dayPage.hidden=true;
dayPage.setAttribute("aria-label","Tagesgebetszeiten");
dayPage.innerHTML=
 '<div class="kids-salah-day-body"><header class="kids-salah-day-header kids-detail-appbar" data-kids-unified-header="v1287">'+
 '<button class="kids-salah-day-back kids-detail-dock-back" id="kidsSalahDayBack" type="button" aria-label="Zurück zur Startseite">'+
 '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg></button>'+
 '<div class="kids-detail-appbar-copy kids-salah-day-brand"><strong class="kids-detail-appbar-title">Gebetszeiten</strong><span class="kids-detail-appbar-subtitle">Unsere fünf Gebete · Heute</span></div></header>'+
 '<div class="kids-salah-day-hero" role="group" aria-label="Dein Gebetstag">'+
 '<div class="kids-salah-day-overline"><span class="kids-salah-day-spark" aria-hidden="true">✦</span> DEIN GEBETSTAG <span id="kidsSalahDayDate"></span></div>'+
 '<h2>Unsere fünf <em>Gebete</em></h2>'+
 '<p class="kids-salah-day-subtitle">Hier siehst du alle Gebetszeiten für heute.</p>'+
 '<div class="kids-salah-day-nextbox"><span>ALS NÄCHSTES</span><strong id="kidsSalahDayUpcomingName">Bitte warten …</strong><time id="kidsSalahDayUpcomingTime">--:--</time></div>'+
 '<div class="kids-salah-day-place"><span class="kids-salah-day-place-pin" aria-hidden="true"></span><strong id="kidsSalahDayCity">Dein Gebetsort</strong>'+
 '<button type="button" id="kidsSalahDayLocation">Ort ändern <span aria-hidden="true">›</span></button></div></div>'+
 '<div class="kids-salah-day-list" id="kidsSalahDayList" role="list" aria-label="Fünf Gebete heute"></div>'+
 '</div>';
document.body.appendChild(dayPage);
const dayList=dayPage.querySelector("#kidsSalahDayList");
let lastRenderedDaySignature="";
const dayCity=dayPage.querySelector("#kidsSalahDayCity");
const dayDateLabel=dayPage.querySelector("#kidsSalahDayDate");
const dayUpcomingName=dayPage.querySelector("#kidsSalahDayUpcomingName");
const dayUpcomingTime=dayPage.querySelector("#kidsSalahDayUpcomingTime");
const dayBack=dayPage.querySelector("#kidsSalahDayBack");
$("#kidsSalahOpenDay").addEventListener("click",()=>{
 dayPage.hidden=false;document.body.classList.add("kids-salah-day-open");
 dayPage.dataset.gender=document.querySelector(".app")?.dataset.gender||"boy";
 renderDay();dayPage.scrollTop=0;dayBack.focus();
});
dayBack.addEventListener("click",closeDay);
dayPage.querySelector("#kidsSalahDayLocation").addEventListener("click",()=>{
 closeDay();openSettings();
});
function closeDay(){
 dayPage.hidden=true;document.body.classList.remove("kids-salah-day-open");
 try{$("#kidsSalahOpenDay").focus({preventScroll:true})}catch(_){$("#kidsSalahOpenDay").focus()}
}
document.addEventListener("keydown",e=>{
 if(e.key==="Escape"&&!dayPage.hidden&&overlay.hidden)closeDay();
});
function renderDay(){
 if(dayPage.hidden)return;
 dayCity.textContent=place?.name||"Gebetsort einstellen";
 if(!place){dayUpcomingName.textContent="Ort wählen";dayUpcomingTime.textContent="--:--";dayDateLabel.textContent="";if(lastRenderedDaySignature!=="missing"){dayList.innerHTML='<p class="kids-salah-day-empty">Bitte wähle zuerst deinen Gebetsort.</p>';lastRenderedDaySignature="missing";}return;}
 let date;try{date=dateInZone(new Date(),place.tz);}catch(_){return;}
 const today=days[date];
 dayDateLabel.textContent=new Intl.DateTimeFormat("de-DE",{timeZone:place.tz,day:"numeric",month:"long"}).format(new Date());
 const all=[...entries(yesterday(date),days[yesterday(date)]),...entries(date,today),...entries(tomorrow(date),days[tomorrow(date)])];
 const now=Date.now(),previous=all.filter(i=>i.ts<=now).pop(),next=all.find(i=>i.ts>now);
 dayUpcomingName.textContent=next?(next.date!==date?"Morgen · ":"")+NAMES[next.key]:"Zeiten werden geladen";
 dayUpcomingTime.textContent=next?.time||"--:--";
 const sig=[date,placeKey(place),ORDER.map(key=>today?.times?.[key]?.time||"--:--").join(","),previous?.key,previous?.date,next?.key,next?.date].join("|");
 if(lastRenderedDaySignature===sig)return;
 lastRenderedDaySignature=sig;
 dayList.innerHTML=ORDER.map(key=>{
  const time=today?.times?.[key]?.time||"--:--";
  const current=previous?.key===key&&previous?.date===date;
  const following=next?.key===key&&next?.date===date;
  return '<div role="listitem" class="kids-salah-day-item'+(current?' is-current':following?' is-next':'')+'" data-prayer="'+key+'">'+
   '<span class="kids-salah-day-item-orb" aria-hidden="true"><img class="kids-salah-day-item-art" src="/kids/assets/kids-salah-v1272/'+key+'.png?v=1277" alt="" loading="eager" decoding="async" width="96" height="96"></span>'+
   '<div class="kids-salah-day-item-name"><strong>'+NAMES[key]+'</strong><small>'+
   (current?'AKTUELLES GEBET':following?'ALS NÄCHSTES':DAY_LABELS[key])+
   '</small></div><time>'+time+'</time></div>';
 }).join("");
}


const overlay=document.createElement("div");
overlay.className="kids-salah-overlay";overlay.hidden=true;
overlay.innerHTML=
 '<div class="kids-salah-dialog" role="dialog" aria-modal="true" aria-labelledby="kidsSalahModalTitle">'+
 '<button type="button" class="kids-salah-close" id="kidsSalahClose" aria-label="Schließen">Schließen</button>'+
 '<h2 id="kidsSalahModalTitle">Dein Gebetsort</h2>'+
 '<p>Damit deine Gebetszeiten stimmen, wähle deinen Ort. Bitte deine Eltern um Hilfe.</p>'+
 '<button type="button" class="kids-salah-primary" id="kidsSalahGps">Meinen Standort verwenden</button>'+
 '<label for="kidsSalahQuery">Oder Stadt suchen</label>'+
 '<input id="kidsSalahQuery" type="search" autocomplete="off" placeholder="z. B. Bonn, Berlin, Istanbul">'+
 '<div class="kids-salah-results" id="kidsSalahResults" aria-live="polite"></div>'+
 '<details><summary>Berechnung einstellen (für Eltern)</summary>'+
 '<label for="kidsSalahAngle">Fajr-/ʿIshāʾ-Winkel</label>'+
 '<select id="kidsSalahAngle"><option value="12">12°</option><option value="15">15°</option><option value="18">18°</option></select>'+
 '<label for="kidsSalahAsr">ʿAṣr-Berechnung</label>'+
 '<select id="kidsSalahAsr"><option value="1">Standard (Faktor 1)</option><option value="2">Ḥanafī (Faktor 2)</option></select>'+
 '<button class="kids-salah-primary" id="kidsSalahSaveMethod" type="button" style="margin-top:12px">Einstellungen speichern</button>'+
 '</details><p class="kids-salah-err" id="kidsSalahErr" role="status"></p></div>';
document.body.appendChild(overlay);
const dialog=overlay.querySelector(".kids-salah-dialog");
const q=overlay.querySelector("#kidsSalahQuery");
const results=overlay.querySelector("#kidsSalahResults");
const err=overlay.querySelector("#kidsSalahErr");
const angle=overlay.querySelector("#kidsSalahAngle");
const asr=overlay.querySelector("#kidsSalahAsr");
const appThemeRoot=document.querySelector(".app");
if(appThemeRoot && typeof MutationObserver!=="undefined"){
 new MutationObserver(()=>{
  const gender=appThemeRoot.dataset.gender||"boy";
  dayPage.dataset.gender=gender;overlay.dataset.gender=gender;
 }).observe(appThemeRoot,{attributes:true,attributeFilter:["data-gender"]});
}

let inputTimer=null,searchTicket=0;
overlay.querySelector("#kidsSalahClose").addEventListener("click",closeSettings);
overlay.addEventListener("click",e=>{if(e.target===overlay)closeSettings();});
document.addEventListener("keydown",e=>{if(!overlay.hidden&&e.key==="Escape")closeSettings();});
const gpsButton=overlay.querySelector("#kidsSalahGps");
let gpsAttempt=0,gpsWatchdog=null;
function resetGPS(){
 clearTimeout(gpsWatchdog);gpsWatchdog=null;
 gpsButton.disabled=false;gpsButton.textContent="Meinen Standort verwenden";
}
gpsButton.addEventListener("click",()=>{
 if(gpsButton.disabled)return;
 const ticket=++gpsAttempt;
 err.textContent="Standort wird ermittelt. Bitte erlaube den Zugriff, falls dein Gerät danach fragt.";
 gpsButton.disabled=true;gpsButton.textContent="Standort wird ermittelt …";
 const fail=(e)=>{
  if(ticket!==gpsAttempt)return;
  ++gpsAttempt;resetGPS();
  err.textContent=e?.code===1?"Standortzugriff ausgeschaltet oder nicht erlaubt. Bitte unter Eltern → Standort & Benachrichtigungen oder in den Geräteeinstellungen freigeben. Du kannst auch eine Stadt suchen.":"Standort konnte nicht ermittelt werden. Bitte erneut versuchen oder eine Stadt suchen.";
 };
 gpsWatchdog=setTimeout(()=>fail({code:3}),22000);
 try{
  if(!navigator.geolocation){fail({code:2});return;}
  const locate=window.DARKidsDevicePermissions?.locate||navigator.geolocation.getCurrentPosition.bind(navigator.geolocation);
  locate(pos=>{
   if(ticket!==gpsAttempt||overlay.hidden)return;
   const lat=+pos.coords.latitude.toFixed(3),lon=+pos.coords.longitude.toFixed(3);
   if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180){fail({code:2});return;}
   ++gpsAttempt;resetGPS();
   const tz=Intl.DateTimeFormat().resolvedOptions().timeZone||"Europe/Berlin";
   setPlace({lat,lon,tz,name:window.DARKidsLocalGeocode?.gpsName(lat,lon)||"Ort bestätigen",locationSource:"gps",cityApproximate:true,angle:place?.angle||12,asr:place?.asr||1});
   closeSettings();
  },fail,{enableHighAccuracy:false,timeout:15000,maximumAge:0});
 }catch(_){fail({code:2});}
});

function openSettings(){
 overlay.dataset.gender=document.querySelector(".app")?.dataset.gender||"boy";
 overlay.hidden=false;err.textContent="";results.innerHTML="";
 angle.value=String(place?.angle||12);asr.value=String(place?.asr||1);
 overlay.querySelector("#kidsSalahClose").focus();
}
function closeSettings(){++gpsAttempt;resetGPS();overlay.hidden=true;$("#kidsSalahLocation").focus();}
overlay.querySelector("#kidsSalahSaveMethod").addEventListener("click",()=>{
 if(!place){err.textContent="Wähle bitte zuerst deinen Gebetsort.";return;}
 setPlace({...place,angle:Number(angle.value),asr:Number(asr.value)});closeSettings();
});
q.addEventListener("input",()=>{
 clearTimeout(inputTimer);const text=q.value.trim();
 if(text.length<2){results.innerHTML="";return;}
 inputTimer=setTimeout(()=>searchCity(text),350);
});
async function searchCity(query){
 const request=++searchTicket;results.textContent="Suche Orte …";
 try{
  const url="https://geocoding-api.open-meteo.com/v1/search?name="+encodeURIComponent(query)+"&count=7&language=de&format=json";
  const response=await fetch(url);
  if(!response.ok)throw new Error("Search unavailable");
  const data=await response.json();
  if(request!==searchTicket)return;
  const rows=Array.isArray(data.results)?data.results:[];
  results.innerHTML="";
  if(!rows.length){results.textContent="Kein Ort gefunden. Bitte anders schreiben.";return;}
  rows.forEach(item=>{
   if(!Number.isFinite(+item.latitude)||!Number.isFinite(+item.longitude)||!item.timezone)return;
   const b=document.createElement("button");b.type="button";
   b.textContent=[item.name,item.admin1,item.country].filter(Boolean).join(", ");
   b.addEventListener("click",()=>{
    setPlace({lat:Number(item.latitude.toFixed(3)),lon:Number(item.longitude.toFixed(3)),tz:item.timezone,
      name:[item.name,item.country_code].filter(Boolean).join(", ")});
    closeSettings();
   });
   results.appendChild(b);
  });
 }catch(_){if(request===searchTicket)results.textContent="Die Ortssuche ist gerade nicht verfügbar. Nutze bitte den Standortknopf.";}
}
function placeKey(p){return p?[p.lat,p.lon,p.tz,p.angle||12,p.asr||1].join("|"):"";}
function setPlace(p){
 p=window.DARKidsLocalGeocode?.normalizePlace(p)||p;
 const changed=placeKey(place)!==placeKey(p);
 place=p;
 try{localStorage.setItem(STORE,JSON.stringify(p));}catch(_){}
 if(changed){days={};lastFetch=0;lastAttempt=0;try{localStorage.removeItem(CACHE);}catch(_){}}
 draw();refresh();
 /* KIDS_PRAYER_V1: let the native app keep its on-device reminders on the same place. */
 try{window.dispatchEvent(new CustomEvent("dar-kids-prayer-place-changed",{detail:p}));}catch(_){}
}
/* KIDS_PRAYER_V1: the parent area can change the place; the home screen follows. */
window.addEventListener("dar-kids-prayer-place-set",e=>{
 const p=e&&e.detail;
 if(p&&Number.isFinite(+p.lat)&&Number.isFinite(+p.lon)&&p.tz&&(placeKey(p)!==placeKey(place)||p.name!==place?.name))setPlace(p);
});
function dateInZone(date,tz){
 const parts=new Intl.DateTimeFormat("en-GB",{timeZone:tz,year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(date);
 const get=t=>parts.find(p=>p.type===t)?.value||"";
 return get("year")+"-"+get("month")+"-"+get("day");
}
function tomorrow(date){
 const d=new Date(date+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+1);
 return d.toISOString().slice(0,10);
}
function yesterday(date){
 const d=new Date(date+"T12:00:00Z");d.setUTCDate(d.getUTCDate()-1);
 return d.toISOString().slice(0,10);
}
function prayerUtc(date,hm,tz){
 const match=/^(\d{1,2}):(\d{2})$/.exec(String(hm||""));if(!match)return NaN;
 const [y,m,d]=date.split("-").map(Number);
 const wanted=Date.UTC(y,m-1,d,+match[1],+match[2]);
 let actual=wanted;
 const formatter=new Intl.DateTimeFormat("en-GB",{timeZone:tz,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
 for(let n=0;n<3;n++){
  const parts=formatter.formatToParts(new Date(actual));
  const val=t=>Number(parts.find(p=>p.type===t)?.value||0);
  const visible=Date.UTC(val("year"),val("month")-1,val("day"),val("hour"),val("minute"));
  actual+=wanted-visible;
 }
 return actual;
}
function hhmm(seconds){
 const h=Math.floor(seconds/3600),m=Math.floor(seconds%3600/60),s=seconds%60;
 return [h,m,s].map(n=>String(n).padStart(2,"0")).join(":");
}
function entries(date,data){
 if(!data?.times)return[];
 return ORDER.map(key=>{
  const v=data.times[key]?.time;return{key,date,time:v,ts:prayerUtc(date,v,place.tz)};
 }).filter(p=>Number.isFinite(p.ts));
}
function draw(){
 city.textContent=place?.name?String(place.name).split(",")[0].trim():"Ort wählen";
 $("#kidsSalahLocation").title=place?.name||"Gebetsort auswählen";
 $("#kidsSalahLocation").setAttribute("aria-label",place?.name?"Gebetsort ändern: "+place.name:"Gebetsort auswählen");
 if(!place){currentName.textContent="Gebetsort wählen";currentTime.textContent="--:--";prayerName.textContent="Nächstes Gebet";clock.textContent="--:--";nextText.textContent="Standort einstellen";
  countdown.textContent="";status.textContent="Wähle deinen Ort für zuverlässige Gebetszeiten.";
  progress.style.width="0%";return;}
 let today;
 try{today=dateInZone(new Date(),place.tz);}catch(_){status.textContent="Zeitzone prüfen";return;}
 if(today!==lastDay){lastDay=today;lastFetch=0;}
 const now=Date.now(),list=[...entries(yesterday(today),days[yesterday(today)]),...entries(today,days[today]),...entries(tomorrow(today),days[tomorrow(today)])].sort((a,b)=>a.ts-b.ts);
 const todays=days[today];
 ORDER.forEach(key=>{
  const b=$("#kidsSalahFive").querySelector('[data-prayer="'+key+'"]');
  b.querySelector("time").textContent=todays?.times?.[key]?.time||"--:--";
  b.setAttribute("aria-current","false");
 });
 const previous=list.filter(p=>p.ts<=now).pop();
 currentName.textContent=previous?NAMES[previous.key]:"Wird geladen";
 currentTime.textContent=previous?.time||"--:--";
 const next=list.find(p=>p.ts>now);
 if(!next){
  prayerName.textContent="Gebetszeiten";clock.textContent="--:--";nextText.textContent="Nächstes Gebet wird geladen";
  countdown.textContent="";progress.style.width="0%";
  status.textContent=todays?"Die nächste Gebetszeit wird aktualisiert.":"Gebetszeiten werden geladen …";
  return;
 }
 const tomorrowPrayer=next.date!==today;
 prayerName.textContent=(tomorrowPrayer?"Morgen · ":"")+NAMES[next.key];
 clock.textContent=next.time;
 const remaining=Math.max(0,Math.ceil((next.ts-now)/1000));
 nextText.textContent="Beginnt in";
 countdown.textContent=hhmm(remaining);
 const b=$("#kidsSalahFive").querySelector('[data-prayer="'+next.key+'"]');
 if(!tomorrowPrayer&&b)b.setAttribute("aria-current","true");
 const start=previous?.ts||prayerUtc(today,"00:00",place.tz);
 const width=Math.max(0,Math.min(100,((now-start)/(next.ts-start))*100));
 progress.style.width=width.toFixed(2)+"%";
 status.textContent=""; // City remains visible in the prayer header; alerts remain visible.
 renderDay();
 safeFitPrayerDigits(false);
}
async function refresh(){
 if(!place)return;
 lastAttempt=Date.now();
 const ticket=++fetchTicket,now=new Date(),today=dateInZone(now,place.tz),tom=tomorrow(today),prev=yesterday(today);
 const stale=[prev,today,tom].filter(day=>!days[day]||days[day].date!==day||Date.now()-lastFetch>60*60*1000);
 if(!stale.length){draw();return;}
 let succeeded=false;
 await Promise.all(stale.map(async day=>{
  const params=new URLSearchParams({lat:String(place.lat),lon:String(place.lon),tz:place.tz,
   angle:String(place.angle||12),asr:String(place.asr||1),date:day});
  try{
   const response=await fetch("/api/prayer/times?"+params,{cache:"no-store"});
   if(!response.ok)throw new Error("prayer API unavailable");
   const data=await response.json();
   if(ticket!==fetchTicket)return;
   if(data.ok&&data.date===day&&data.times&&ORDER.every(k=>data.times[k]?.time)){
    days[day]=data;succeeded=true;
   }
  }catch(_){}
 }));
 if(ticket!==fetchTicket)return;
 if(succeeded){lastFetch=Date.now();try{localStorage.setItem(CACHE,JSON.stringify({placeKey:placeKey(place),days}));}catch(_){}}
 draw();
 renderDay();
 if(!days[today])status.textContent="Verbindung fehlt. Bitte später erneut versuchen.";
}
draw();
if(place)refresh();
// Keep the visible second-by-second countdown. Do not repaint the
// hidden Home screen or poll prayer data while the app is backgrounded.
let lastRefreshPoll=0;
setInterval(()=>{
 if(!place||document.hidden)return;
 if(HOME.classList.contains("active")||!dayPage.hidden)draw();
 const now=Date.now();
 if(now-lastRefreshPoll<30000)return;
 lastRefreshPoll=now;
 const current=dateInZone(new Date(),place.tz);
 if(now-lastAttempt>60*1000&&(current!==lastDay||!days[current]||now-lastFetch>65*60*1000))refresh();
},1000);
window.addEventListener("online",()=>{if(place)refresh();});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&place)refresh();});
})();
