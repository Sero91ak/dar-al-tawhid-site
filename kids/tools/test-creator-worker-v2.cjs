#!/usr/bin/env node
"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const root=path.resolve(__dirname,"../..");
const source=fs.readFileSync(path.join(root,"kids/creator-test/worker.js"),"utf8");
const config=fs.readFileSync(path.join(root,"kids/creator-test/wrangler.toml"),"utf8");
assert.match(config,/name\s*=\s*"dar-al-tawhid-kids-creator"/);
assert.match(config,/routes\s*=\s*\[\s*\]/);
assert.match(config,/run_worker_first\s*=\s*true/);
assert.match(config,/html_handling\s*=\s*"none"/);
assert.doesNotMatch(config,/dar-al-tawhid\.de\/kids/);
const program=new vm.Script(source.replace("export default {","const worker = {")+"\nworker", {filename:"kids-creator-worker.js"});
class TestHTMLRewriter {
  on(selector,handler){assert.equal(selector,"body");this.handler=handler;return this;}
  transform(response){let appended="";this.handler.element({append(value,opts){assert.equal(opts.html,true);appended+=value;}});return response.text().then(text=>new Response(text+appended,{status:response.status,headers:response.headers}));}
}
const handler=program.runInNewContext({URL,Headers,Response,HTMLRewriter:TestHTMLRewriter});
let calls=0;
const env={ASSETS:{fetch:async request=>{
  calls++;
  return new Response("KIDS CONTENT",{
    status:200,
    headers:{"Content-Type":request.url.endsWith(".html")?"text/html":"application/octet-stream",
      "Cache-Control":"public,max-age=3600"}
  });
}}};
const get=(path,method="GET")=>handler.fetch(new Request("https://kids-preview.example"+path,{method}),env);
(async()=>{
  for(const p of ["/","/test","/test/academy/login","/admin/","/index.html","/kids/creator-test/worker.js","/kids/tools/test.cjs","/kids/api/recitation/grade"]){
    const res=await get(p);
    assert.equal(res.status,404,"blocked "+p);
  }
  const before=calls;
  const reject=await get("/kids/start.html","POST");
  assert.equal(reject.status,405);
  assert.equal(calls,before,"blocked requests never reach asset namespace");
  const redirect=await get("/kids/start");
  assert.equal(redirect.status,302);
  assert.match(redirect.headers.get("location"),/\/kids\/start\.html$/);
  const home=await get("/kids/start.html");
  assert.equal(home.status,200);
  const html=await home.text();assert.match(html,/KIDS CONTENT/);assert.match(html,/creator-readonly-sahaba-v1\.js\?release=028-library/);assert.match(html,/data-kids-collection="sahabiyyat-additional"/);assert.match(html,/data-kids-collection="salaf-additional"/);assert.doesNotMatch(html,/kids-parent-account-v1\.js\?creator=017/);
  assert.match(home.headers.get("x-robots-tag"),/noindex/);
  assert.equal(home.headers.get("cache-control"),"private, no-store, max-age=0");
  const png=await get("/kids/assets/icon.png");
  assert.equal(png.status,200);
  assert.equal(png.headers.get("cache-control"),"public,max-age=3600");
  const head=await get("/kids/start.html","HEAD");
  assert.equal(head.status,200);
  assert.equal(await head.text(),"");
  assert.equal(home.headers.get("x-frame-options"),"DENY","The Kids shell must stay unframed");
  const academy=await get("/kids/akademie/index.html");
  assert.equal(academy.status,200);
  assert.doesNotMatch(await academy.text(),/creator-readonly-sahaba-v1\.js/);
  assert.equal(academy.headers.get("x-frame-options"),"SAMEORIGIN",
    "Lernen embeds the academy in a same-origin iframe; DENY leaves the tab blank");
  const academyDir=await get("/kids/akademie");
  assert.equal(academyDir.status,302);
  assert.match(academyDir.headers.get("location"),/\/kids\/akademie\/index\.html$/);
  const academySlash=await get("/kids/akademie/");
  assert.equal(academySlash.status,302);
  assert.match(academySlash.headers.get("location"),/\/kids\/akademie\/index\.html$/);
  console.log("KIDS CREATOR WORKER V2 PASS: KIDS-only routes, independent domain, no adult/admin/paid APIs, correct cache and HEAD semantics, academy iframe allowed.");
})().catch(e=>{console.error(e);process.exitCode=1});
