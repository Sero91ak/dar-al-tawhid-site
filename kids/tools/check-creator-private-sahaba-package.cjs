#!/usr/bin/env node
"use strict";
// Local-only acceptance check. Never add the input package to this public repository.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const kids=path.resolve(__dirname,".."),input=process.argv[2];
if(!input){console.error("Usage: node kids/tools/check-creator-private-sahaba-package.cjs /private/path/package.json");process.exit(2);}
const code=fs.readFileSync(path.join(kids,"creator-readonly-sahaba-v1.js"),"utf8");
const start=code.indexOf("const norm="),end=code.indexOf("function database()");
assert.ok(start>=0&&end>start,"Import validator anchors");
const allowed=new Set(["mubashshirun-stories.json","sahabiyyat-stories.json","salaf-library-v1.json","prophet-stories.json","stories-authentic.json","short-stories-voice.json","deen-lessons.json","deen-curriculum-v1.json"]);
const fetch=async url=>{const file=url.replace(/^\/kids\/data\//,"");assert.ok(allowed.has(file),"Unexpected catalog: "+file);return {ok:true,json:async()=>JSON.parse(fs.readFileSync(path.join(kids,"data",file),"utf8"))};};
const {validate,norm,keysFor,knownRows,textFor}=new Function("KEY","fetch",code.slice(start,end)+"\nreturn {validate,norm,keysFor,knownRows,textFor};")("sahaba-additional",fetch);
(async()=>{
 const bytes=fs.readFileSync(input);assert.ok(bytes.length<=20*1024*1024,"Package exceeds importer limit");
 const p=JSON.parse(bytes.toString("utf8")),rows=await validate(p);
 const known=(await Promise.all([...allowed].map(async f=>knownRows(await(await fetch("/kids/data/"+f)).json())))).flat();
 const knownKeys=new Set(known.flatMap(x=>[norm(x.id),...keysFor(x)]).filter(Boolean));
 const draftKeys=new Set(),images=new Set();
 let refs=0,words=0;
 for(const x of rows){
   const keys=new Set([norm(x.id),...keysFor(x)]);
   for(const k of keys){assert.ok(!knownKeys.has(k)&&!draftKeys.has(k),"Cross-field ID/name/alias collision: "+x.id);draftKeys.add(k);}
   assert.ok(x.sourceLinks?.length,"Missing source addresses: "+x.id);
   assert.ok(x.artworkData?.startsWith("data:image/webp;base64,"),"Missing WebP: "+x.id);
   const img=Buffer.from(x.artworkData.split(",")[1],"base64");
   assert.equal(img.toString("ascii",0,4),"RIFF");assert.equal(img.toString("ascii",8,12),"WEBP");
   const sha=crypto.createHash("sha256").update(img).digest("hex");assert.ok(!images.has(sha),"Identical artwork: "+x.id);images.add(sha);
   words+=x.masterStoryText.trim().split(/\s+/).length;refs+=x.sourceLinks.length;
 }
 console.log(JSON.stringify({status:"PASS",scope:"Local package and current repository catalogs; not runtime or editorial approval",stories:rows.length,catalogs:allowed.size,existingRecords:known.length,words,sourceAddresses:refs,uniqueWebP:images.size,packageSHA256:crypto.createHash("sha256").update(bytes).digest("hex")},null,2));
})().catch(e=>{console.error(e.message);process.exitCode=1;});
