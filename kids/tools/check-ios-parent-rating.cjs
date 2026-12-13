#!/usr/bin/env node
"use strict";
const fs=require("fs");
const path=require("path");
const vm=require("vm");
const ROOT=path.join(__dirname,"../..");
const src=fs.readFileSync(path.join(ROOT,"kids/kids-ios-parent-rating-v1.js"),"utf8");
const css=fs.readFileSync(path.join(ROOT,"kids/kids-ios-parent-rating-v1.css"),"utf8");
let failed=0;
function assert(cond,msg){if(!cond){failed++;console.error("FAIL "+msg)}}
const sandbox={window:{},console,URLSearchParams,Date,JSON,Math,Set,Array,Number,String};
sandbox.window=sandbox;
sandbox.globalThis=sandbox;
vm.runInNewContext(src,sandbox,{filename:"kids-ios-parent-rating-v1.js"});
const api=sandbox.DARKidsIosParentRating;
assert(api&&api.isIosKidsSurface,"API missing");

assert(api.isIosKidsSurface({userAgent:"Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) DarAlTawhidKids-iOS",DAR_KIDS_IOS_APP:true})===true,"native iOS");
assert(api.isIosKidsSurface({userAgent:"Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15"})===true,"iPhone web");
assert(api.isIosKidsSurface({userAgent:"Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)"})===true,"iPad");
assert(api.isIosKidsSurface({platform:"MacIntel",maxTouchPoints:5,userAgent:"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)"})===true,"iPadOS desktop UA");
assert(api.isIosKidsSurface({userAgent:"Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile TawhidKidsAndroid/1.0"})===false,"android apk");
assert(api.isIosKidsSurface({userAgent:"Mozilla/5.0 (Linux; Android 14; wv) AppleWebKit/537.36 TawhidKidsAndroid/1.2",DAR_KIDS_IOS_APP:true})===false,"android wins over forged ios flag");
assert(api.isIosKidsSurface({userAgent:"Mozilla/5.0 (Linux; Android 13; SM-G991B) AppleWebKit/537.36"})===false,"android web");
assert(api.isIosKidsSurface({userAgent:"Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0"})===false,"desktop");
assert(api.isIosKidsSurface({userAgent:"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/120.0.0.0",platform:"MacIntel",maxTouchPoints:0})===false,"desktop mac");
assert(api.isAndroidSurface({userAgent:"TawhidKidsAndroid/1.0"})===true,"apk token");

const mem={};
const storage={getItem:k=>mem[k]||null,setItem:(k,v)=>{mem[k]=v}};
let s=api.readState(storage);
s=api.recordDay(s,"2026-12-01");
assert(api.autoPromptAllowed(s,Date.parse("2026-12-01T12:00:00Z"))===false,"first day blocked");
s=api.recordCompletion(s);s=api.recordCompletion(s);
assert(api.autoPromptAllowed(s,Date.now())===false,"two completions blocked");
s=api.recordCompletion(s);
assert(api.autoPromptAllowed(s,Date.now())===true,"three completions");
s=api.blank?s:{days:["2026-12-01","2026-12-02","2026-12-03"],completions:0,promptsShown:0,snoozeUntil:0,suppressed:false};
assert(api.autoPromptAllowed(s,Date.parse("2026-12-03T18:00:00Z"))===true,"three days");
s.promptsShown=3;
assert(api.autoPromptAllowed(s,Date.now())===false,"max prompts");
s.promptsShown=1;s.suppressed=true;
assert(api.autoPromptAllowed(s,Date.now())===false,"suppressed");
s.suppressed=false;s.snoozeUntil=Date.now()+100000;
assert(api.autoPromptAllowed(s,Date.now())===false,"snooze");
assert(api.SNOOZE_MS===30*24*60*60*1000,"30 day snooze");
assert(api.previewMode("?kidsRatingPreview=gate")==="gate","preview gate");
assert(api.previewMode("?kidsRatingPreview=prompt")==="prompt","preview prompt");
assert(api.previewMode("")==="","no preview");
assert(api.REVIEW_URL.includes("id6817062152")&&api.REVIEW_URL.includes("write-review"),"review url");
assert(api.MAILTO.startsWith("mailto:dar.al.tauhid91@gmail.com"),"public mail");
assert(!/sero91ak@gmail\.com/i.test(src+css),"private mail absent");
assert(!/Serhat/i.test(src+css),"name absent");
assert(/Im App Store bewerten/.test(src)&&/App weiterempfehlen/.test(src)&&/Schon bewertet/.test(src),"actions present");
for(const file of ["kids/index.html","kids/start.html","kids/shell.html"]){
  const html=fs.readFileSync(path.join(ROOT,file),"utf8");
  assert(html.includes("/kids/kids-ios-parent-rating-v1.js"),file+" script");
  assert(html.includes("/kids/kids-ios-parent-rating-v1.css"),file+" css");
}
assert(css.includes('[data-kr-theme="girl"]'),"girl theme");
assert(css.includes("--kr-accent:#e5c47d"),"boy gold token");
assert(src.includes("/kids/assets/app-store-icon-v1.png"),"official store icon");
assert(!/data:image\/svg\+xml/.test(css),"synthetic store svg removed");
assert(fs.existsSync(path.join(ROOT,"kids/assets/app-store-icon-v1.png")),"icon file");

function boot(ua,search){
  const made=[];
  function node(){
    return {id:"",className:"",hidden:false,children:[],style:{},
      setAttribute(){},getAttribute:()=>null,appendChild(c){this.children.push(c);return c},
      insertBefore(c){this.children.push(c);return c},insertAdjacentElement(){},
      addEventListener(){},classList:{contains:()=>false,add(){},remove(){},toggle(){}},
      closest:()=>null,querySelector:()=>null,querySelectorAll:()=>[],
      remove(){}};
  }
  const body=node();
  const parents=node();parents.id="view-parents";
  const today=node();today.id="view-today";today.classList={contains:()=>true,add(){},remove(){},toggle(){}};
  const doc={
    readyState:"complete",
    body,
    documentElement:{classList:{contains:()=>false,add(){}}},
    addEventListener(){},
    getElementById(id){return id==="view-parents"?parents:id==="view-today"?today:null},
    querySelector(){return null},
    querySelectorAll(){return []},
    createElement(tag){const n=node();n.tag=tag;made.push(n);return n},
    execCommand(){return false}
  };
  const box={console,URLSearchParams,Date,JSON,Math,Set,Array,Number,String,setTimeout,clearTimeout};
  box.window=box;box.globalThis=box;box.document=doc;
  box.navigator={userAgent:ua,platform:"Linux",maxTouchPoints:0,share:null,clipboard:null};
  box.location={search:search||"",assign(){}};
  box.MutationObserver=function(){this.observe=function(){}};
  vm.runInNewContext(src,box,{filename:"kids-ios-parent-rating-v1.js"});
  return made.some(n=>n.id==="kidsIosRatingSheet"||n.id==="kidsIosRatingCard");
}
assert(boot("Mozilla/5.0 (Linux; Android 14) TawhidKidsAndroid/1.0","?kidsRatingPreview=prompt")===false,"android preview does not mount");
assert(boot("Mozilla/5.0 (Windows NT 10.0) Chrome/120","","")===false,"desktop does not mount");
assert(boot("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) DarAlTawhidKids-iOS","?kidsRatingPreview=card")===true,"ios preview mounts");

if(failed){console.error("KIDS_IOS_PARENT_RATING_GUARD FAIL "+failed);process.exit(1)}
console.log("KIDS_IOS_PARENT_RATING_GUARD OK");
