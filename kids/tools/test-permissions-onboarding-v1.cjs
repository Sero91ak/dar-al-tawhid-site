"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const read=p=>fs.readFileSync(path.resolve(__dirname,"../..",p),"utf8");

function runPermissionChecks(source, assert){
 const storage=new Map();
 let requested=0,approved=null,success=null,failure=null,actual=0,notifyRequests=0;
 const window={addEventListener(){},DARKidsParentGate:{require(kind,cb){assert(kind==="permissions","fresh parent gate");approved=cb;}}};
 const document={readyState:"loading",addEventListener(){},getElementById(){return null;}};
 const navigator={userAgent:"Android Chrome",geolocation:{getCurrentPosition(ok,fail){requested++;success=ok;failure=fail}}};
 const localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,String(v))};
 const Notification={permission:"default",requestPermission(){notifyRequests++;return Promise.resolve("granted")}};
 const instrumented=source.replace("window.DARKidsPermissions=Object.freeze({open:setup,requestLocation});","window.DARKidsPermissions=Object.freeze({open:setup,requestLocation,disableLocation});");
 assert(instrumented!==source,"test hook matched");
 new Function("window","document","navigator","localStorage","location","Notification",instrumented)(window,document,navigator,localStorage,{pathname:"/kids/start.html"},Notification);
 const api=window.DARKidsPermissions;
 assert(api&&requested===0&&notifyRequests===0,"no system prompts on load");
 api.requestLocation(()=>actual++,()=>{},{});assert(requested===0&&typeof approved==="function","GPS awaits parent");
 approved();assert(requested===1,"parent-approved location request");
 success({coords:{latitude:50,longitude:7}});assert(actual===1,"granted location reaches caller");
 api.requestLocation(()=>actual++,()=>{},{});assert(requested===2,"already approved");
 api.disableLocation();success({coords:{latitude:50,longitude:7}});assert(actual===1,"late GPS result ignored after disable");
 assert(JSON.parse(storage.get("kids.permissions.device.v1")).location===false,"disable persisted");
 api.requestLocation(()=>actual++,()=>{},{});assert(requested===2,"parent needed after disabling");approved();assert(requested===3,"explicit reapproval");
 failure({code:1});assert(JSON.parse(storage.get("kids.permissions.device.v1")).location===false,"system denial reflected");
 assert(notifyRequests===0,"location does not trigger notifications");
}

const src=read("kids/permissions-onboarding-v1.js");
runPermissionChecks(src,assert);
const html=["kids/index.html","kids/start.html","kids/shell.html"].map(read);
assert.equal(new Set(html).size,1);for(const h of html)assert(h.includes("/kids/permissions-onboarding-v1.js?v=1"));
for(const p of ["kids/prayer-stage-v1261.js","kids/kids-qibla-focus-v1442.js","kids/kids-prayer-push-v1.js","kids/parent-notifications-visitor-v1.js"])assert(read(p).includes("DARKidsPermissions?.requestLocation"),p);
assert(read("kids/sw.js").includes("/kids/permissions-onboarding-v1.js?v=1"));
assert(!src.includes("OneSignal.initialize"),"No mixed-origin push enrollment");
console.log("PASS: parent-controlled permissions onboarding and platform entrypoint contract");
