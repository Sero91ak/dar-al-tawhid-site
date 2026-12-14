"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,"../..");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");

function runFocusTimerTests(source, assert){
 const storage=new Map();
 let clock=Date.UTC(2026,11,14,12),pending=null,gateKind=null;
 function mount(){
  const localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))};
  class FakeDate extends Date{constructor(...a){super(...(a.length?a:[clock]))}static now(){return clock}}
  const classList={toggle(){},contains(){return false}};
  const element=()=>({classList,dataset:{},style:{setProperty(){}},setAttribute(){},append(){},hidden:false});
  const body=element(),root=element(),digits=element(),portal=element();
  portal.hidden=false;portal.style.pointerEvents="";
  let current=null,learning=true,interval=null;
  const frame={contentWindow:{DARKidsAcademyFocusFrame:{
   currentLesson:()=>current,isLearning:()=>learning,restore:x=>{current=x;return true},
   openSetup(){},reflect(){},pauseAudio(){}
  }}};
  const events={};
  const doc={hidden:false,body,documentElement:root,
   querySelector(){return null},getElementById(id){return ({kidsTimerDigits1436:digits,kidsAcademyPortal:portal,kidsAcademyPortalFrame:frame})[id]||null},
   createElement:element,addEventListener:(k,fn)=>{events[k]=fn}
  };
  const win={addEventListener(){},DARKidsParentGate:{require:(kind,cb)=>{gateKind=kind;pending=cb}},
   DARKidsAcademyPortalV1421:{open:()=>{portal.hidden=false}}};
  new Function("window","document","localStorage","location","Date","setInterval","setTimeout","clearTimeout","requestAnimationFrame","ResizeObserver","URLSearchParams",source)(
   win,doc,localStorage,{search:""},FakeDate,fn=>{interval=fn},()=>1,()=>{},fn=>fn(),undefined,class {get(){return null}});
  return {api:win.DARKidsFocusLearning,tick:(ms=1000)=>{clock+=ms;interval()},
   advance:ms=>{clock+=ms},setLearning:v=>{learning=v},
   hide:()=>{doc.hidden=true;events.visibilitychange()},
   start:(minutes=5)=>win.DARKidsFocusLearning.requestStart(minutes,"sidq",()=>{current="sidq";return true})};
 }
 function approve(kind){assert(gateKind==="focus-"+kind,"fresh challenge: "+kind);const cb=pending;pending=null;assert(typeof cb==="function","callback");cb();}
 let a=mount();
 a.start();assert(!a.api.snapshot().locked,"start must await approval");
 pending=null;a.start();approve("start");
 assert(a.api.snapshot().locked&&a.api.snapshot().lesson==="sidq","start locks exact lesson");
 a.tick();assert(a.api.snapshot().remaining===299,"visible second counts");
 a.hide();a.advance(86400000);
 a=mount();assert(a.api.snapshot().locked&&a.api.snapshot().remaining===299,"restart and next day retain lock and time");
 a.tick(0);a.tick();assert(a.api.snapshot().remaining===298,"same lesson resumes");
 a.api.requestAction("pause");assert(!a.api.snapshot().paused,"pause waits for parents");approve("pause");
 a.tick(60000);assert(a.api.snapshot().paused&&a.api.snapshot().remaining===298,"manual pause retains time");
 a=mount();assert(a.api.snapshot().paused&&a.api.snapshot().locked,"manual pause survives restart");
 a.api.requestAction("resume");approve("resume");a.tick();assert(a.api.snapshot().remaining===297,"resume continues");
 a.setLearning(false);a.tick();a.tick(60000);assert(a.api.snapshot().remaining===297,"idle time does not count");
 a.setLearning(true);a.tick(0);a.tick();assert(a.api.snapshot().remaining===296,"activity resumes");
 a.api.requestAction("stop");assert(a.api.snapshot().locked,"stop waits for parents");approve("stop");
 assert(!a.api.snapshot().locked&&!a.api.snapshot().rewardPending,"manual stop releases without reward");
 a.start();approve("start");
 for(let i=0;i<300;i++)a.tick();
 assert(!a.api.snapshot().locked&&a.api.snapshot().remaining===0&&a.api.snapshot().rewardPending,"completion releases and requests reward");
 a.api.acknowledgeReward();assert(!a.api.snapshot().rewardPending,"reward acknowledged once");
}

runFocusTimerTests(read("kids/parents-compact-timer-v1436.js"),assert);
const academy=read("kids/akademie/index.html"),portal=read("kids/kids-academy-portal-v1421.js"),gate=read("kids/kids-parent-gate-v1.js");
for(const marker of ["focus?.locked&&requested!==focus.lesson","focusSession()?.locked","kidsFocusRewardPop","prefers-reduced-motion","DARKidsAcademyFocusFrame","academySchoolState().access(chosen)"])assert(academy.includes(marker),"Academy focus contract "+marker);
assert(portal.includes('window.DARKidsFocusLearning?.snapshot().locked'),"portal lock");
assert(gate.includes('"focus-start"')&&gate.includes('"focus-stop"'),"fresh parental prompts");
for(const name of ["kids/index.html","kids/start.html","kids/shell.html","kids/sw.js"])assert(read(name).includes("parents-compact-timer-v1436.js?v=1440&focus=20261214-v1"),"asset parity "+name);
console.log("KIDS_FOCUS_LEARNING_V1_OK: time, authorization, pause, restart, idle, stop, completion, integration markers");
