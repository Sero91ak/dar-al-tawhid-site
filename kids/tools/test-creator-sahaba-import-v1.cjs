#!/usr/bin/env node
"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const s=fs.readFileSync(path.resolve(__dirname,"../creator-readonly-sahaba-v1.js"),"utf8");
new vm.Script(s);
const pure=s.slice(s.indexOf("const norm="),s.indexOf("function database()"));
const KEY="sahaba-additional";
const fetch=async url=>({ok:true,json:async()=>url.includes("deen-curriculum")?{categories:[{lessons:[{id:"old-deen",masterStoryText:"Already there"}]}]}:{items:url.includes("salaf")?[{id:"existing-abu",person:"Abū Hurayrah ad-Dawsī"}]:[]}});
const {validate,salute,outro}=new Function("KEY","fetch",pure+"\nreturn {validate,salute,outro};")(KEY,fetch);
const item={id:"test-1",name:"Test A",nameAr:"",masterStoryText:salute+"\n\nTest.\n\n"+outro,sourceRefs:["Test"],audioStatus:"not-produced",readOnly:true,eraOrder:2,displayOrder:2};
const pkg=items=>({schema:"kids-creator-private-reading-v1",category:{id:KEY},items});
(async()=>{assert.equal((await validate(pkg([item]))).length,1);const second={...item,id:"test-2",name:"Test B",masterStoryText:salute+"\n\nOther.\n\n"+outro,eraOrder:1};assert.equal((await validate(pkg([item,second])))[0].id,"test-2");
for(const bad of [[item,item],[{...item,id:"abu-hurayrah"}],[{...item,name:"Abū Hurayrah"}],[{...item,id:"old-deen"}],[{...item,audio:{url:"x"}}],[{...item,audioStatus:"produced"}],[{...item,sourceRefs:[]}],[{...item,storyType:"biography"}],[{...item,masterStoryText:salute+"\n\n"+item.masterStoryText}],[{...item,artworkData:"https://example.com/image"}]])await assert.rejects(validate(pkg(bad)));
console.log("KIDS Creator Sahaba import guards PASS (12 cases).");
})().catch(e=>{console.error(e);process.exitCode=1;});