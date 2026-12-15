/* KIDS_IOS_PARENT_RATING_V1
   iOS-only parent App Store rating and recommendation.
   Shown on iOS, iPad, Android browser/PWA and the native shells.
   Hidden on desktop browsers that are not a touch kids surface.
   No review gating: rate, share and feedback stay visible together.
   External actions pass a short parent arithmetic gate first. */
(function(root){
"use strict";
var KEY="kids.iosParentRating.v1";
var MAX_PROMPTS=3;
var SNOOZE_MS=30*24*60*60*1000;
var REVIEW_URL="https://apps.apple.com/de/app/id6817062152?action=write-review";
var STORE_URL="https://apps.apple.com/de/app/taw%E1%B8%A5%C4%ABd-kids/id6817062152";
var SITE_URL="https://dar-al-tawhid.de/kids/";
var MAILTO="mailto:dar.al.tauhid91@gmail.com?subject=TAW%E1%B8%A4%C4%AAD%20KIDS%20%E2%80%93%20Idee%20%2F%20Feedback";
var SHARE_TEXT="As-salāmu ʿalaikum. TAWḤĪD KIDS wächst bi-idhnillāh mit neuen islamischen Lernbereichen und Geschichten für Kinder. Eine kurze Weiterempfehlung hilft anderen Familien.\n"+STORE_URL+"\n"+SITE_URL;

function blank(){return{days:[],completions:0,promptsShown:0,snoozeUntil:0,suppressed:false}}
function isAndroidSurface(env){
  var ua=String(env&&env.userAgent||"");
  if(env&&(env.androidApk===true||env.DAR_KIDS_ANDROID===true))return true;
  if(/TawhidKidsAndroid/i.test(ua))return true;
  if(/Android/i.test(ua))return true;
  return false;
}
function isIosKidsSurface(env){
  env=env||{};
  if(isAndroidSurface(env))return false;
  var ua=String(env.userAgent||"");
  if(env.DAR_KIDS_IOS_APP===true||env.DAR_IOS_NATIVE_APP===true||env.hasIosClass===true)return true;
  if(/DarAlTawhidKids-iOS/i.test(ua))return true;
  if(/iPhone|iPad|iPod/i.test(ua))return true;
  if(env.platform==="MacIntel"&&Number(env.maxTouchPoints)>1)return true;
  return false;
}
function readState(storage){
  try{
    var raw=JSON.parse(storage.getItem(KEY)||"null");
    if(!raw||typeof raw!=="object")return blank();
    var days=Array.isArray(raw.days)?raw.days.filter(function(d){return typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)}):[];
    return{
      days:Array.from(new Set(days)).sort(),
      completions:Math.max(0,Number(raw.completions)||0),
      promptsShown:Math.max(0,Number(raw.promptsShown)||0),
      snoozeUntil:Math.max(0,Number(raw.snoozeUntil)||0),
      suppressed:raw.suppressed===true
    };
  }catch(e){return blank()}
}
function writeState(storage,state){
  try{storage.setItem(KEY,JSON.stringify(state))}catch(e){}
}
function dayKey(date){
  var d=date||new Date();
  return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
}
function recordDay(state,iso){
  var next=blank();
  next.days=state.days.slice();
  next.completions=state.completions;
  next.promptsShown=state.promptsShown;
  next.snoozeUntil=state.snoozeUntil;
  next.suppressed=state.suppressed;
  if(next.days.indexOf(iso)<0)next.days.push(iso);
  next.days.sort();
  return next;
}
function recordCompletion(state){
  var next=recordDay(state,state.days[0]||"1970-01-01");
  next.days=state.days.slice();
  next.completions=state.completions+1;
  return next;
}
function autoPromptAllowed(state,now){
  if(!state||state.suppressed)return false;
  if(state.promptsShown>=MAX_PROMPTS)return false;
  if(state.snoozeUntil&&now<state.snoozeUntil)return false;
  var days=state.days.length;
  var comps=state.completions;
  if(days<3&&comps<3)return false;
  if(days<2&&comps<3)return false;
  return true;
}
function previewMode(search){
  var q;
  var raw=String(search||"");
  if(raw.charAt(0)==="?")raw=raw.slice(1);
  try{q=new URLSearchParams(raw)}catch(e){return ""}
  var v=String(q.get("kidsRatingPreview")||"");
  if(v==="prompt"||v==="gate"||v==="card")return v;
  return "";
}

var api={
  KEY:KEY,
  REVIEW_URL:REVIEW_URL,
  STORE_URL:STORE_URL,
  SITE_URL:SITE_URL,
  MAILTO:MAILTO,
  SHARE_TEXT:SHARE_TEXT,
  SNOOZE_MS:SNOOZE_MS,
  MAX_PROMPTS:MAX_PROMPTS,
  isAndroidSurface:isAndroidSurface,
  isIosKidsSurface:isIosKidsSurface,
  readState:readState,
  writeState:writeState,
  dayKey:dayKey,
  recordDay:recordDay,
  recordCompletion:recordCompletion,
  autoPromptAllowed:autoPromptAllowed,
  previewMode:previewMode,
  version:"v1"
};
root.DARKidsIosParentRating=api;
if(!root.document||!root.document.body)return;

var doc=root.document;
var win=root;
function liveEnv(){
  var ua="";
  try{ua=String(navigator.userAgent||"")}catch(e){}
  var rootEl=doc.documentElement;
  return{
    userAgent:ua,
    DAR_KIDS_IOS_APP:win.DAR_KIDS_IOS_APP===true,
    DAR_IOS_NATIVE_APP:win.DAR_IOS_NATIVE_APP===true,
    DAR_KIDS_ANDROID:win.DAR_KIDS_ANDROID===true,
    hasIosClass:!!(rootEl&&(rootEl.classList.contains("kids-ios-app")||rootEl.classList.contains("dar-ios-native-app"))),
    platform:navigator.platform,
    maxTouchPoints:navigator.maxTouchPoints
  };
}
var env=liveEnv();
var android=isAndroidSurface(env);
var ios=isIosKidsSurface(env);
var preview=previewMode(win.location&&win.location.search);
var touchKids=ios||android||preview;
if(!touchKids)return;

function storage(){try{return win.localStorage}catch(e){return null}}
function state(){return storage()?readState(storage()):blank()}
function save(next){if(storage())writeState(storage(),next);return next}
function gender(){
  var app=doc.querySelector(".app");
  return app&&app.getAttribute("data-gender")==="girl"?"girl":"boy";
}
function paintTheme(node){if(node)node.setAttribute("data-kr-theme",gender())}
function mediaBusy(){
  var nodes=doc.querySelectorAll("audio,video");
  for(var i=0;i<nodes.length;i++){
    var el=nodes[i];
    if(!el.paused&&!el.ended&&el.readyState>0)return true;
  }
  return false;
}
function lessonOpen(){
  if(doc.querySelector("#quizModal.open, #knowledgeModal.open, #duaModal.open, .quiz-modal.open"))return true;
  if(doc.querySelector("[data-learning-active='true'], .kids-lesson-active"))return true;
  var active=doc.querySelector(".view.active");
  if(active&&active.id&&active.id!=="view-today"&&active.id!=="view-parents"){
    if(doc.querySelector(".story-reader.open, .ksp-player.is-open, #storyReader.open"))return true;
  }
  return false;
}
function homeVisible(){
  var today=doc.getElementById("view-today");
  if(!today)return true;
  return today.classList.contains("active");
}

var sheet=null, gate=null, card=null, gateTask=null, gateTyped="", gatePending=null, shownThisView=false;

function el(tag,cls,text){
  var n=doc.createElement(tag);
  if(cls)n.className=cls;
  if(text!=null)n.textContent=text;
  return n;
}
function ensureSheet(){
  if(sheet)return sheet;
  sheet=el("div");
  sheet.id="kidsIosRatingSheet";
  sheet.hidden=true;
  sheet.setAttribute("role","presentation");
  var panel=el("div","kr-panel");
  panel.setAttribute("role","dialog");
  panel.setAttribute("aria-modal","true");
  panel.setAttribute("aria-labelledby","kidsIosRatingTitle");
  panel.appendChild(emblem());
  panel.appendChild(el("p","kr-eyebrow","HINWEIS FÜR ELTERN"));
  panel.appendChild(el("h2","kr-title","As-salāmu ʿalaikum, liebe Eltern"));
  panel.appendChild(stars());
  panel.querySelector("h2").id="kidsIosRatingTitle";
  panel.appendChild(el("p","kr-body","TAWḤĪD KIDS wächst bi-idhnillāh weiter. Wir ergänzen laufend neue islamische Lernbereiche, Geschichten und Verbesserungen für die Kinder. Eine kurze Bewertung im App Store und eine Empfehlung an andere Familien helfen diesem Projekt sehr — möge Allah euch reichlich belohnen."));
  var actions=el("div","kr-actions");
  actions.appendChild(button("kr-btn kr-primary","Im App Store bewerten","rate"));
  actions.appendChild(button("kr-btn","App weiterempfehlen","share"));
  actions.appendChild(linkish("Idee / Wunsch senden","mail"));
  var dismiss=el("div","kr-dismiss");
  dismiss.appendChild(button("kr-text","Später","later"));
  dismiss.appendChild(button("kr-text","Schon bewertet / Nicht mehr anzeigen","never"));
  panel.appendChild(actions);
  panel.appendChild(dismiss);
  sheet.appendChild(panel);
  sheet.addEventListener("click",onSheetClick);
  doc.body.appendChild(sheet);
  paintTheme(sheet);
  return sheet;
}
function storeBadge(){
  var img=el("img","kr-store-badge");
  img.src="/kids/assets/app-store-icon-v1.png";
  img.alt="";
  img.width=512;
  img.height=512;
  img.decoding="async";
  img.setAttribute("aria-hidden","true");
  return img;
}
function emblem(){
  var wrap=el("div","kr-emblem");
  wrap.setAttribute("aria-hidden","true");
  wrap.appendChild(storeBadge());
  return wrap;
}
function stars(){
  var row=el("div","kr-stars");
  row.setAttribute("aria-hidden","true");
  for(var i=0;i<5;i++){
    var star=el("span","kr-star","★");
    star.style.animationDelay=(i*0.12)+"s";
    row.appendChild(star);
  }
  return row;
}
function button(cls,label,action){
  var b=el("button",cls);
  b.type="button";
  b.setAttribute("data-kr",action);
  if(cls.indexOf("kr-primary")>=0){
    b.appendChild(storeBadge());
    b.appendChild(el("span","kr-btn-label",label));
  }else b.textContent=label;
  return b;
}
function linkish(label,action){
  var b=el("button","kr-mail",label);
  b.type="button";
  b.setAttribute("data-kr",action);
  return b;
}
function onSheetClick(e){
  var t=e.target&&e.target.closest?e.target.closest("[data-kr]"):null;
  if(!t)return;
  var action=t.getAttribute("data-kr");
  if(action==="later"){snooze();closeSheet();return}
  if(action==="never"){suppress();closeSheet();return}
  if(action==="rate"||action==="share"||action==="mail")openGate(action);
}
function closeSheet(){if(sheet)sheet.hidden=true}
function openSheet(){
  ensureSheet();
  paintTheme(sheet);
  sheet.hidden=false;
}
function markShown(){
  var s=state();
  s.promptsShown=Math.min(MAX_PROMPTS,s.promptsShown+1);
  save(s);
}
function snooze(){
  var s=state();
  s.snoozeUntil=Date.now()+SNOOZE_MS;
  save(s);
}
function suppress(){
  var s=state();
  s.suppressed=true;
  save(s);
}
function rand(a,b){return a+Math.floor(Math.random()*(b-a+1))}
function makeTask(){
  var a=rand(4,9), b=rand(3,8);
  return{text:a+" + "+b, answer:a+b};
}
function ensureGate(){
  if(gate)return gate;
  gate=el("div");
  gate.id="kidsIosRatingGate";
  gate.hidden=true;
  var panel=el("div","kr-panel");
  panel.setAttribute("role","dialog");
  panel.setAttribute("aria-modal","true");
  panel.setAttribute("aria-labelledby","kidsIosRatingGateTitle");
  panel.appendChild(el("p","kr-eyebrow","ELTERN-GATE"));
  var h=el("h2","kr-title","Kurz für Eltern");
  h.id="kidsIosRatingGateTitle";
  panel.appendChild(h);
  panel.appendChild(el("p","kr-body","Bitte die kleine Rechnung lösen, damit ein Kind die App nicht versehentlich verlässt."));
  var task=el("p","kr-task","");
  task.id="kidsIosRatingTask";
  panel.appendChild(task);
  var answer=el("div","kr-answer","…");
  answer.id="kidsIosRatingAnswer";
  panel.appendChild(answer);
  var pad=el("div","kr-pad");
  ["1","2","3","4","5","6","7","8","9","←","0","OK"].forEach(function(k){
    var b=el("button",k==="OK"?"kr-key kr-ok":"kr-key",k);
    b.type="button";
    b.setAttribute("data-key",k);
    if(k==="←")b.setAttribute("aria-label","Letzte Ziffer löschen");
    if(k==="OK")b.setAttribute("aria-label","Antwort prüfen");
    pad.appendChild(b);
  });
  panel.appendChild(pad);
  var msg=el("p","kr-msg","");
  msg.id="kidsIosRatingGateMsg";
  panel.appendChild(msg);
  var cancel=el("button","kr-text","Abbrechen");
  cancel.type="button";
  cancel.setAttribute("data-key","cancel");
  panel.appendChild(cancel);
  gate.appendChild(panel);
  gate.addEventListener("click",function(e){
    var b=e.target&&e.target.closest?e.target.closest("[data-key]"):null;
    if(!b)return;
    pressGate(b.getAttribute("data-key"));
  });
  doc.body.appendChild(gate);
  paintTheme(gate);
  return gate;
}
function openGate(action){
  ensureGate();
  paintTheme(gate);
  gateTask=makeTask();
  gateTyped="";
  gatePending=action;
  doc.getElementById("kidsIosRatingTask").textContent="Wie viel ist "+gateTask.text+"?";
  doc.getElementById("kidsIosRatingAnswer").textContent="…";
  doc.getElementById("kidsIosRatingGateMsg").textContent="";
  gate.hidden=false;
}
function closeGate(){if(gate)gate.hidden=true;gatePending=null}
function pressGate(k){
  if(k==="cancel"){closeGate();return}
  var msg=doc.getElementById("kidsIosRatingGateMsg");
  var box=doc.getElementById("kidsIosRatingAnswer");
  if(k==="←"){gateTyped=gateTyped.slice(0,-1);box.textContent=gateTyped||"…";return}
  if(k==="OK"){
    if(!gateTyped){msg.textContent="Bitte eine Zahl eingeben.";return}
    if(Number(gateTyped)===gateTask.answer){
      var action=gatePending;
      runExternal(action);
      closeGate();
      return;
    }
    gateTask=makeTask();
    gateTyped="";
    doc.getElementById("kidsIosRatingTask").textContent="Wie viel ist "+gateTask.text+"?";
    box.textContent="…";
    msg.textContent="Das war nicht richtig. Neue Aufgabe.";
    return;
  }
  if(gateTyped.length<3){gateTyped+=k;box.textContent=gateTyped}
}
function clickLeave(url,blank){
  var a=doc.createElement("a");
  a.href=url;
  a.setAttribute("data-parent-gate-ok","1");
  if(blank){a.target="_blank";a.rel="noopener"}
  a.style.position="fixed";a.style.left="-9999px";
  doc.body.appendChild(a);
  a.click();
  a.remove();
}
function runExternal(action){
  if(action==="rate"){
    suppress();
    closeSheet();
    clickLeave(REVIEW_URL,true);
    return;
  }
  if(action==="share"){
    var payload={title:"TAWḤĪD KIDS",text:SHARE_TEXT,url:STORE_URL};
    var share=navigator.share;
    if(typeof share==="function"){
      var pending=share.call(navigator,payload);
      if(pending&&typeof pending.catch==="function")pending.catch(function(err){
        if(err&&err.name==="AbortError")return;
        copyShare();
      });
      return;
    }
    copyShare();
    return;
  }
  if(action==="mail"){
    clickLeave(MAILTO,false);
  }
}
function copyShare(){
  var text=SHARE_TEXT;
  function done(){note("Der Empfehlungstext liegt in der Zwischenablage.")}
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(done).catch(function(){fallbackCopy(text)});
  }else fallbackCopy(text);
}
function fallbackCopy(text){
  var ta=el("textarea");
  ta.value=text;
  ta.setAttribute("readonly","");
  ta.style.position="fixed";
  ta.style.left="-9999px";
  doc.body.appendChild(ta);
  ta.select();
  try{doc.execCommand("copy")}catch(e){}
  ta.remove();
  note("Der Empfehlungstext liegt in der Zwischenablage.");
}
function note(text){
  var n=doc.getElementById("kidsIosRatingNote");
  if(!n){
    n=el("p","kr-toast",text);
    n.id="kidsIosRatingNote";
    n.setAttribute("role","status");
    doc.body.appendChild(n);
    paintTheme(n);
  }else n.textContent=text;
  n.hidden=false;
  win.setTimeout(function(){n.hidden=true},3200);
}
function ensureCard(){
  if(card)return card;
  var host=doc.getElementById("view-parents")||doc.body;
  card=el("section","parent-card kids-ios-rating-card");
  card.id="kidsIosRatingCard";
  card.setAttribute("aria-label","App Store");
  var head=el("div","kr-card-head");
  head.appendChild(emblem());
  var copy=el("div","kr-card-copy");
  copy.appendChild(el("p","kr-card-eyebrow","HINWEIS FÜR ELTERN"));
  copy.appendChild(el("h3","","TAWḤĪD KIDS weiterempfehlen"));
  head.appendChild(copy);
  card.appendChild(head);
  card.appendChild(stars());
  card.appendChild(el("p","","Eine Bewertung im App Store oder eine Empfehlung an andere Familien unterstützt die islamischen Lernbereiche für Kinder."));
  var row=el("div","kr-card-actions");
  row.appendChild(button("kr-btn kr-primary","Im App Store bewerten","rate"));
  row.appendChild(button("kr-btn","App weiterempfehlen","share"));
  row.appendChild(linkish("Idee / Wunsch senden","mail"));
  card.appendChild(row);
  card.addEventListener("click",function(e){
    var t=e.target&&e.target.closest?e.target.closest("[data-kr]"):null;
    if(!t)return;
    e.preventDefault();
    openGate(t.getAttribute("data-kr"));
  });
  var head=host.querySelector(":scope > .page-head");
  if(head&&head.parentNode===host)head.insertAdjacentElement("afterend",card);
  else host.insertBefore(card,host.firstChild);
  paintTheme(card);
  return card;
}
function maybeAutoPrompt(reason){
  if(preview)return;
  if(!ios)return;
  if(shownThisView)return;
  if(!homeVisible()||mediaBusy()||lessonOpen())return;
  if(!autoPromptAllowed(state(),Date.now()))return;
  shownThisView=true;
  markShown();
  openSheet();
  api.lastReason=reason||"eligible";
}
function bootVisit(){
  if(!ios||preview)return;
  var s=state();
  var before=s.days.length;
  s=recordDay(s,dayKey(new Date()));
  save(s);
  api.firstCalendarDay=before===0;
}
function hookLearning(){
  if(typeof win.markDailyDone==="function"&&!win.markDailyDone.__kidsRating){
    var orig=win.markDailyDone;
    var wrapped=function(step){
      var result=orig.apply(this,arguments);
      if(ios&&!preview){
        save(recordCompletion(state()));
        shownThisView=false;
        win.setTimeout(function(){maybeAutoPrompt("completion")},900);
      }
      return result;
    };
    wrapped.__kidsRating=true;
    win.markDailyDone=wrapped;
  }
  if(typeof win.showTab==="function"&&!win.showTab.__kidsRating){
    var origTab=win.showTab;
    var wrappedTab=function(name){
      var result=origTab.apply(this,arguments);
      if(name==="today")win.setTimeout(function(){maybeAutoPrompt("home")},700);
      return result;
    };
    wrappedTab.__kidsRating=true;
    win.showTab=wrappedTab;
  }
  doc.addEventListener("dar-kids-unit-complete",function(){
    if(!ios||preview)return;
    save(recordCompletion(state()));
    shownThisView=false;
    win.setTimeout(function(){maybeAutoPrompt("unit")},900);
  });
}
function watchTheme(){
  var app=doc.querySelector(".app");
  if(!app||!win.MutationObserver)return;
  new MutationObserver(function(){
    [sheet,gate,card].forEach(paintTheme);
  }).observe(app,{attributes:true,attributeFilter:["data-gender"]});
}
function start(){
  ensureCard();
  watchTheme();
  hookLearning();
  bootVisit();
  if(preview==="prompt")openSheet();
  else if(preview==="gate")openGate("rate");
  else if(preview==="card"){
    var parents=doc.getElementById("view-parents");
    if(parents){
      doc.querySelectorAll(".view.active").forEach(function(v){v.classList.remove("active")});
      parents.classList.add("active");
    }
    if(card&&typeof card.scrollIntoView==="function")card.scrollIntoView({block:"center"});
  }else{
    win.setTimeout(function(){maybeAutoPrompt("session")},1200);
  }
  api.openPreview=function(mode){
    if(mode==="gate")openGate("rate");
    else if(mode==="card")return;
    else openSheet();
  };
  api.surface=ios?"ios":android?"android":"preview";
}
if(doc.readyState==="loading")doc.addEventListener("DOMContentLoaded",start);
else start();
})(typeof window!=="undefined"?window:globalThis);
