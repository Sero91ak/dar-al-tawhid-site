"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const read=p=>fs.readFileSync(path.resolve(__dirname,"../..",p),"utf8");

function runPermissionTests(src,assert){
 const map=new Map(),storage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)};
 let requests=0,lastCallback,approval=null,observer=null,joined=true;
 const ids={};function el(tag){const n={tag,children:[],dataset:{},hidden:false,open:false,classList:{add(){},contains(){return joined}},append(...items){this.children.push(...items);for(const item of items)if(item.id)ids[item.id]=item;},after(item){if(item.id)ids[item.id]=item;},prepend(item){this.append(item)},replaceChildren(){this.children=[]},setAttribute(){},addEventListener(){},showModal(){this.open=true},close(){this.open=false},querySelector(){return null}};return n;}
 ids["view-parents"]=el("section");ids["view-today"]=el("section");ids.kidsJoin=el("div");
 const doc={readyState:"complete",getElementById:id=>ids[id]||null,createElement:el,head:el("head"),body:el("body"),querySelector:()=>null};
 const win={addEventListener(){},DARKidsParentGate:{require:(kind,cb)=>{assert(kind==="device-permissions","fresh gate");approval=cb}},isSecureContext:true};
 const nav={userAgent:"test",geolocation:{getCurrentPosition(ok){requests++;lastCallback=ok;}}};
 new Function("window","document","navigator","localStorage","MutationObserver","CustomEvent",src)(win,doc,nav,storage,class {constructor(cb){observer=cb}observe(){}},class {});
 assert(requests===0,"No location prompt at launch");
 assert(ids.kidsDevicePermissionEntry,"permanent settings entry");
 assert(ids.kidsDevicePermissionIntro,"intro entry");
 joined=false;observer();
 const dlg=ids.kidsDevicePermissionDialog;assert(dlg.open,"first onboarding after profile selection");
 const foot=dlg.children[2];
 foot.children[0].onclick();assert(!dlg.open&&typeof approval==="function","parent gate before settings");
 approval();assert(dlg.open&&requests===0,"no implicit location request");
 let completed=0,denied=0;
 const api=win.DARKidsDevicePermissions;
 api.locate(()=>completed++,()=>denied++);
 assert(requests===1,"explicit location request");
 storage.setItem("kids.device.permissions.v1",JSON.stringify({location:false}));
 lastCallback({coords:{latitude:0,longitude:0}});
 assert(completed===0,"late GPS result ignored after disable");
 api.locate(()=>completed++,()=>denied++);
 assert(requests===1&&denied===1,"disabled GPS blocks legacy calls");
}

runPermissionTests(read("kids/kids-device-permissions-v1.js"),assert);
const html=["kids/index.html","kids/start.html","kids/shell.html"].map(read);assert.equal(new Set(html).size,1);for(const c of html)assert(c.includes("kids-device-permissions-v1.js?v=1"));
for(const p of ["kids/kids-prayer-push-v1.js","kids/prayer-stage-v1261.js","kids/kids-qibla-focus-v1442.js","kids/parent-notifications-visitor-v1.js"])assert(read(p).includes("DARKidsDevicePermissions?.locate"));
assert(read("kids/sw.js").includes("kids-device-permissions-v1.js?v=1"));
assert(read("android-kids/app/src/main/AndroidManifest.xml").includes("android.permission.POST_NOTIFICATIONS"));
assert(read("android-kids/app/src/main/java/de/daraltawhid/kids/MainActivity.kt").includes("onGeolocationPermissionsShowPrompt"));
console.log("PASS: Kids first-run permissions, gate, GPS disable and platform integration");

const geoSource=read("kids/kids-local-geocode-v1.js"),geoWindow={};
new Function("window",geoSource)(geoWindow);
const geo=geoWindow.DARKidsLocalGeocode;
assert.equal(geo.gpsName(50.6256,6.9491),"Nähe Rheinbach");
assert.equal(geo.gpsName(50.629,7.026),"Nähe Meckenheim");
assert.equal(geo.nearest(0,0),null);
assert.equal(geo.gpsName(0,0),"Ort bestätigen");
assert.equal(geo.nearest(91,0),null);
const original={lat:50.6256,lon:6.9491,tz:"Europe/Berlin",name:"Dein Standort"};
const migrated=geo.normalizePlace(original);
assert.equal(migrated.name,"Nähe Rheinbach");
assert.equal(migrated.lat,original.lat);
assert.equal(migrated.lon,original.lon);
assert.equal(geo.normalizePlace({...original,name:"Bonn"}).name,"Bonn");
console.log("PASS: offline city hint, existing GPS migration, no fabricated city, manual name preserved");


function runPrayerGPSButtonTests(source,assert){
 const start=source.indexOf('const gpsButton=overlay.querySelector("#kidsSalahGps");'),end=source.indexOf("\nfunction openSettings()",start);
 assert(start>=0&&end>start,"actual GPS handler found");
 let success,error,timer,click,stored,closed=0;
 const err={textContent:""},button={disabled:false,textContent:"",addEventListener(_,fn){click=fn}};
 const overlay={hidden:false,querySelector(){return button}};
 const window={DARKidsLocalGeocode:{gpsName:()=>"Nähe Rheinbach"},DARKidsDevicePermissions:{locate:(ok,fail)=>{success=ok;error=fail}}};
 const nav={geolocation:{}};
 const run=new Function("overlay","err","window","navigator","setTimeout","clearTimeout","setPlace","closeSettings","place",source.slice(start,end));
 run(overlay,err,window,nav,fn=>{timer=fn;return 1},()=>{},p=>{stored=p},()=>{closed++},{angle:15,asr:2});
 click();assert(button.disabled&&button.textContent.includes("ermittelt"),"immediate feedback");
 timer();assert(!button.disabled&&err.textContent.includes("nicht ermittelt"),"no-callback timeout");
 success({coords:{latitude:50.6256,longitude:6.9491}});assert(!stored,"ignore stale GPS callback");
 click();error({code:1});assert(!button.disabled&&err.textContent.includes("Eltern"),"permission error recovery");
 click();success({coords:{latitude:50.6256,longitude:6.9491}});
 assert(stored.name==="Nähe Rheinbach"&&stored.angle===15&&stored.asr===2&&closed===1,"real result and existing method preserved");
}

runPrayerGPSButtonTests(read("kids/prayer-stage-v1261.js"),assert);
console.log("PASS: actual GPS button response and timeout");
