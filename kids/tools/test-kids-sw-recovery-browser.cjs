#!/usr/bin/env node
"use strict";
// Real Chromium SW lifecycle with two served releases. No production traffic,
// no child data, no push SDK, no deployment. The small fixture isolates the
// exact repository worker and registration block from unrelated artwork.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),http=require("node:http");
const root=path.resolve(__dirname,"../..");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const {chromium}=require(process.env.KIDS_PLAYWRIGHT_MODULE||"playwright");
const shells=["kids/index.html","kids/start.html","kids/shell.html"].map(read);
assert.equal(shells[0],shells[1]);assert.equal(shells[0],shells[2]);
const worker=read("kids/sw.js");
const match=worker.match(/const CACHE_NAME="dar-al-tawhid-kids-v(\d+)";/);
assert.ok(match);
const current=Number(match[1]);
const registration=shells[0].match(/if\("serviceWorker" in navigator\)\{\s*window\.addEventListener\("load",function\(\)\{\s*navigator\.serviceWorker\.register\("\/kids\/sw\.js\?v=\d+",\{scope:"\/kids\/",updateViaCache:"none"\}\)\s*\.then\(function\(reg\)\{return reg\.update\(\)\.catch\(function\(\)\{\}\)\}\)\s*\.catch\(function\(\)\{\}\);\s*\},\{once:true\}\);\s*\}/)?.[0];
assert.ok(registration,"actual stable shell registration missing");
let release=1;
function fixture(){
 return '<!doctype html><meta charset="utf-8"><title>SW QA</title><p id="release">'+release+'</p><script>window.documentToken=crypto.randomUUID();navigator.serviceWorker.addEventListener("controllerchange",()=>{window.controllerChanges=(window.controllerChanges||0)+1});'+registration+'</script>';
}
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,"http://127.0.0.1");
 res.setHeader("Cache-Control","no-store");
 if(u.pathname==="/kids/sw.js"){
  res.setHeader("Content-Type","text/javascript");
  res.end(release===1?worker:worker.replace(match[0],'const CACHE_NAME="dar-al-tawhid-kids-v'+(current+1)+'";'));return;
 }
 if(["/kids/start","/kids/start.html","/kids/index.html","/kids/shell.html","/kids/"].includes(u.pathname)){
  res.setHeader("Content-Type","text/html; charset=utf-8");res.end(fixture());return;
 }
 if(u.pathname==="/kids/version.json"){
  res.setHeader("Content-Type","application/json");res.end(JSON.stringify({buildId:"qa-release-"+release,visualSystem:{serviceWorkerCache:"v"+(current+release-1)}}));return;
 }
 res.statusCode=404;res.end("isolated QA");
});
(async()=>{
 let browser,context;
 try{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const base="http://127.0.0.1:"+server.address().port;
  browser=await chromium.launch({headless:true});
  context=await browser.newContext({serviceWorkers:"allow"});
  const page=await context.newPage();
  await page.goto(base+"/kids/start");
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  const marker=await page.evaluate(()=>{
   localStorage.setItem("qa-only-progress","preserve");
   window.qaOpenLesson={answerIndex:2};
   window.controllerChanges=0;
   return window.documentToken;
  });
  assert.equal(await page.locator("#release").textContent(),"1");
  release=2;
  await page.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration("/kids/");await reg.update()});
  await page.waitForFunction(async n=>window.controllerChanges===1&&(await caches.keys()).includes("dar-al-tawhid-kids-v"+n),current+1,{timeout:20000});
  assert.equal(await page.evaluate(()=>window.documentToken),marker,"activation must not force-reload the open app");
  assert.equal(await page.evaluate(()=>window.qaOpenLesson.answerIndex),2,"active lesson state must survive control transfer");
  assert.equal(await page.locator("#release").textContent(),"1","active old document is intentionally deferred, not falsely marked refreshed");
  // A real navigation on the already controlled origin must load the new shell,
  // not the old cached shell. The previous document is not a new install.
  await page.goto(base+"/kids/start");
  assert.equal(await page.locator("#release").textContent(),"2","stale shell on next navigation");
  assert.notEqual(await page.evaluate(()=>window.documentToken),marker);
  assert.equal(await page.evaluate(()=>localStorage.getItem("qa-only-progress")),"preserve");
  assert.ok(await page.evaluate(async n=>!!await (await caches.open("dar-al-tawhid-kids-v"+n)).match("/kids/start"),current+1),"new shell missing in cache");
  assert.ok(await page.evaluate(async n=>!!await (await caches.open("dar-al-tawhid-kids-v"+n)).match("/kids/start"),current),"old rescue cache must still be present");
  await context.setOffline(true);
  await page.goto(base+"/kids/start");
  assert.equal(await page.locator("#release").textContent(),"2","offline restart must use new cached shell");
  assert.equal(await page.evaluate(()=>localStorage.getItem("qa-only-progress")),"preserve");
  console.log("PASS: actual worker update, old active document untouched, next online navigation fresh, next offline navigation cached, test progress unchanged. Chromium fixture only; installed real device acceptance still required.");
 }finally{
  if(context)await context.close();if(browser)await browser.close();
  await new Promise(resolve=>server.close(resolve));
 }
})().catch(err=>{console.error(err);process.exitCode=1});
