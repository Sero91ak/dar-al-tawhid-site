#!/usr/bin/env node
"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const s=fs.readFileSync(path.resolve(__dirname,"../creator-readonly-sahaba-v1.js"),"utf8");
new vm.Script(s);
const fitSrc=s.slice(s.indexOf("function fitCharacter("),s.indexOf("function showList("));
const fit=new Function(fitSrc+"\nreturn fitCharacter;")();
const style={values:{},setProperty(k,v,priority){this.values[k]=[v,priority];}};
fit({style});
assert.deepEqual(style.values["object-fit"],["contain","important"]);
assert.deepEqual(style.values["box-sizing"],["border-box","important"]);
assert.ok(s.includes('["HISTORISCHE EINORDNUNG",r.episodePeriod]'));
assert.ok(s.includes("character-draft-replacement-required"));
const attachSrc=s.slice(s.indexOf("function attachAfter("),s.indexOf("function mount("));
const attach=new Function(attachSrc+"\nreturn attachAfter;")();
let mounts=0;
const anchor={nextElementSibling:null,insertAdjacentElement(position,node){assert.equal(position,"afterend");this.nextElementSibling=node;mounts++}};
const holder={id:"test"};
assert.equal(attach(null,holder),false);
assert.equal(attach(anchor,null),false);
assert.equal(attach(anchor,holder),true);
assert.equal(attach(anchor,holder),false);
assert.equal(mounts,1);
anchor.nextElementSibling={id:"replacement"};
assert.equal(attach(anchor,holder),true);
assert.equal(mounts,2);
assert.equal(anchor.nextElementSibling,holder);
function testNavigation(repair){
 const cases=[
 ["missing handler",{},true],
 ["already active",{active:true},false],
 ["focus lock",{locked:true},false],
 ["inert background",{inert:true},false],
 ["cancelled",{cancelled:true},false],
 ["disabled",{disabled:true},false],
 ["aria disabled",{aria:true},false],
 ["wrong button",{wrong:true},false],
 ["missing view",{noView:true},false],
 ["missing tab API",{noApi:true},false]
 ];
 return cases.map(([name,flags,expected])=>{
 let active=!!flags.active,calls=0;
 const view={classList:{contains:()=>active}};
 const button={disabled:!!flags.disabled,closest:()=>flags.inert?{}:null,getAttribute:()=>flags.aria?"true":null};
 const event={defaultPrevented:!!flags.cancelled,target:{closest:()=>flags.wrong?null:button}};
 const doc={getElementById:()=>flags.noView?null:view};
 const win={DARKidsFocusLearning:{snapshot:()=>({locked:!!flags.locked})},showTab:flags.noApi?undefined:key=>{if(key!=="stories")throw Error("wrong route");calls++;active=true;}};
 const actual=repair(doc,win,event);
 return {name,pass:actual===expected&&calls===(expected?1:0)};
 });
}
const repairSrc=s.slice(s.indexOf("function repairStoriesNavigation("),s.indexOf("function database()"));
const repair=new Function(repairSrc+"\nreturn repairStoriesNavigation;")();
for(const r of testNavigation(repair))assert.ok(r.pass,r.name);
const pure=s.slice(s.indexOf("const norm="),s.indexOf("function database()"));
const KEY="sahaba-additional";
const fetch=async url=>({ok:true,json:async()=>url.includes("deen-curriculum")?{categories:[{lessons:[{id:"old-deen",masterStoryText:"Already there"}]}]}:{items:url.includes("salaf")?[{id:"existing-abu",person:"Abū Hurayrah ad-Dawsī"}]:[]}});
const {validate,salute,outro,safeSourceURL,fetchPinCollection}=new Function("KEY","fetch",pure+"\nreturn {validate,salute,outro,safeSourceURL,fetchPinCollection};")(KEY,fetch);
for(const u of ["https://sunnah.com/bukhari:447","https://sunnah.com/muslim:2732a","https://quran.com/49/2"])assert.ok(safeSourceURL(u));
for(const u of ["https://sunnah.com.evil.example/bukhari:447","javascript:alert(1)","https://sunnah.com@evil.example/bukhari:447","http://sunnah.com/bukhari:447","https://sunnah.com/bukhari:447?x=1"])assert.equal(safeSourceURL(u),"");
const item={id:"test-1",name:"Test A",nameAr:"",masterStoryText:salute+"\n\nTest.\n\n"+outro,sourceRefs:["Test"],sourceLinks:[{label:"Test",url:"https://sunnah.com/bukhari:447"}],artworkData:"data:image/webp;base64,AAAA",audioStatus:"not-produced",readOnly:true,eraOrder:2,displayOrder:2};
const pkg=items=>({schema:"kids-creator-private-reading-v1",category:{id:KEY},items});
(async()=>{assert.equal((await validate(pkg([item]))).length,1);const second={...item,id:"test-2",name:"Test B",artworkData:"data:image/webp;base64,AAAB",masterStoryText:salute+"\n\nOther.\n\n"+outro,eraOrder:1};assert.equal((await validate(pkg([item,second])))[0].id,"test-2");
for(const bad of [[item,item],[{...item,id:"abu-hurayrah"}],[{...item,name:"Abū Hurayrah"}],[{...item,id:"old-deen"}],[{...item,audio:{url:"x"}}],[{...item,audioStatus:"produced"}],[{...item,sourceRefs:[]}],[{...item,storyType:"biography"}],[{...item,masterStoryText:salute+"\n\n"+item.masterStoryText}],[{...item,artworkData:"https://example.com/image"}],[{...item,sourceLinks:[{label:"Bad",url:"https://sunnah.com.evil.example/bukhari:447"}]}],[{...item,sourceLinks:[]}],[{...item,artworkData:undefined}],[item,{...second,artworkData:item.artworkData}],[item,{...second,name:"test-1"}],[{...item,name:"old-deen"}]])await assert.rejects(validate(pkg(bad)));
let apiCalls=0;const api=async(url,opts)=>{apiCalls++;assert.match(url,/\/functions\/v1\/kids-creator-reading-pin-v1$/);assert.equal(opts.method,"POST");assert.equal(opts.cache,"no-store");assert.equal(opts.credentials,"omit");assert.equal(JSON.parse(opts.body).pin,"1234");return {status:200,ok:true,json:async()=>pkg(Array.from({length:19},(_,i)=>({...item,id:"mock-"+i})))};};
assert.equal((await fetchPinCollection("bad",api)).error,"pin");assert.equal(apiCalls,0);
assert.equal((await fetchPinCollection("1234",api)).ok,true);assert.equal(apiCalls,1);
assert.equal((await fetchPinCollection("1234",async()=>({status:403,ok:false}))).error,"pin");
assert.equal((await fetchPinCollection("1234",async()=>({status:200,ok:true,json:async()=>pkg([item])}))).error,"incomplete");
assert.equal((await fetchPinCollection("1234",async()=>{throw Error("offline")})).error,"network");
const women=new Function("KEY","fetch",pure+"\nreturn {fetchPinCollection,validate};")("sahabiyyat-additional",fetch);
const womenPkg={schema:"kids-creator-private-reading-v1",category:{id:"sahabiyyat-additional"},items:Array.from({length:6},(_,i)=>({...item,id:"mock-w-"+i}))};
assert.equal((await women.fetchPinCollection("1234",async(url,opts)=>{assert.match(url,/kids-creator-sahabiyyat-pin-v1$/);assert.equal(JSON.parse(opts.body).pin,"1234");return {status:200,ok:true,json:async()=>womenPkg};})).ok,true);
assert.equal((await women.fetchPinCollection("1234",async()=>({status:200,ok:true,json:async()=>({...womenPkg,items:womenPkg.items.slice(1)})}))).error,"incomplete");
assert.equal((await women.fetchPinCollection("1234",async()=>({status:200,ok:true,json:async()=>({...womenPkg,category:{id:"sahaba-additional"}})}))).error,"incomplete");
const salaf=new Function("KEY","fetch",pure+"\nreturn {fetchPinCollection,validate};")("salaf-additional",fetch);
const salafPkg={schema:"kids-creator-private-reading-v1",category:{id:"salaf-additional"},items:Array.from({length:3},(_,i)=>({...item,id:"mock-s-"+i}))};
assert.equal((await salaf.fetchPinCollection("1234",async(url,opts)=>{assert.match(url,/kids-creator-salaf-pin-v1$/);assert.equal(JSON.parse(opts.body).pin,"1234");return {status:200,ok:true,json:async()=>salafPkg};})).ok,true);
assert.equal((await salaf.fetchPinCollection("1234",async()=>({status:200,ok:true,json:async()=>({...salafPkg,items:salafPkg.items.slice(1)})}))).error,"incomplete");
assert.equal((await salaf.fetchPinCollection("1234",async()=>({status:200,ok:true,json:async()=>({...salafPkg,category:{id:"sahaba-additional"}})}))).error,"incomplete");
console.log("KIDS Creator Sahaba, Sahabiyyat and Salaf PIN, presentation and source URL guards PASS.");
})().catch(e=>{console.error(e);process.exitCode=1;});