#!/usr/bin/env node
"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {chromium,webkit}=require(process.env.KIDS_PLAYWRIGHT_MODULE||"playwright");
const base=process.env.KIDS_QA_BASE||"http://127.0.0.1:38287";
const out=process.env.KIDS_QA_OUT||"/tmp/kids-quiz-layout";
fs.mkdirSync(out,{recursive:true});
const matrix=[
 ["cover-fold",344,882,"4–5"],
 ["phone",390,844,"6–8"],
 ["phone-land",844,390,"9–10"],
 ["fold-open",673,841,"6–8"],
 ["fold-land",841,673,"4–5"],
 ["ipad-port",820,1180,"9–10"],
 ["ipad-land",1180,820,"6–8"],
 ["ipad-pro",1366,1024,"9–10"]
];
async function geometry(page,mode){
 const g=await page.evaluate(()=>{
  const m=document.querySelector("#quizModal"),s=m.querySelector("#quizStage"),head=m.querySelector(".modal-top"),shell=m.querySelector(".modal-shell");
  const rect=e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}};
  const style=e=>getComputedStyle(e);
  return {viewport:{w:innerWidth,h:innerHeight},modal:rect(m),stage:rect(s),header:rect(head),shell:rect(shell),
   stageOverflow:style(s).overflowY,scrollHeight:s.scrollHeight,scrollWidth:s.scrollWidth,clientWidth:s.clientWidth,
   bg:style(m).getPropertyValue("--kqp-bg").trim(),
   nested:[...s.querySelectorAll("#quizBody,.quiz-learning-dashboard,.quiz-library-panel,.quiz-local-learning")].filter(e=>e.getBoundingClientRect().height>0).map(e=>({class:e.className,id:e.id,overflow:style(e).overflowY})),
   nav:[...document.querySelectorAll(".app > .bottom-nav")].map(e=>style(e).visibility)};
 });
 assert.ok(g.stage.height>g.viewport.h*.54,mode+" short stage "+JSON.stringify(g));
 assert.ok(Math.abs(g.modal.height-g.viewport.h)<3,mode+" modal height");
 assert.ok(g.stage.bottom<=g.viewport.h+2&&Math.abs(g.stage.bottom-g.shell.bottom)<3,mode+" stage reaches bottom");
 assert.ok(g.stage.top>=g.header.bottom-2,mode+" header overlap");
 assert.ok(g.scrollWidth<=g.clientWidth+3,mode+" horizontal overflow "+JSON.stringify(g));
 assert.equal(g.stageOverflow,"auto",mode+" stage scroll");
 assert.ok(g.nested.every(n=>n.overflow==="visible"),mode+" nested scroll "+JSON.stringify(g.nested));
 assert.ok(g.nav.every(v=>v==="hidden"),mode+" bottom dock visible");
 return g;
}
async function reach(page,locator,name){
 await locator.scrollIntoViewIfNeeded();
 const info=await locator.evaluate(e=>{
  const r=e.getBoundingClientRect(),s=document.querySelector("#quizStage").getBoundingClientRect();
  const x=r.left+r.width/2,y=r.top+r.height/2,hit=document.elementFromPoint(x,y);
  return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,stageTop:s.top,stageBottom:s.bottom,tappable:!!hit&&(hit===e||e.contains(hit)),height:r.height};
 });
 assert.ok(info.top>=info.stageTop-2&&info.bottom<=info.stageBottom+2&&info.tappable,name+" clipped or covered "+JSON.stringify(info));
 assert.ok(info.height>=44,name+" touch height");
}
(async()=>{
 const results=[];
 for(const engine of [{name:"chromium",browser:chromium},{name:"webkit",browser:webkit}]){
  const browser=await engine.browser.launch({headless:true});
  try{
   for(const [device,w,h,age] of matrix){
    for(const gender of ["boy","girl"]){
     const key=[engine.name,device,gender].join("-");
     let context;
     try{
      context=await browser.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,locale:"de-DE",reducedMotion:"reduce",serviceWorkers:"block",userAgent:"DarAlTawhidKids-iOS CreatorTest"});
      await context.route("**/*",route=>new URL(route.request().url()).origin===base?route.continue():route.abort());
      await context.addInitScript(({gender,age})=>{
       window.DAR_KIDS_TEST_CONTAINER=true;
       localStorage.setItem("kids.profiles.v1",JSON.stringify([{id:"quiz-layout-test",name:"Testkind",gender,age}]));
       localStorage.setItem("kids.activeProfile","quiz-layout-test");
       localStorage.setItem("kids.age",age);
      },{gender,age});
      const page=await context.newPage();
      await page.goto(base+"/kids/start.html",{waitUntil:"domcontentloaded",timeout:45000});
      await page.waitForFunction(()=>typeof window.openKidsQuizHub==="function");
      // Use the real opening handler, not synthetic quiz content.
      await page.evaluate(()=>window.openKidsQuizHub());
      await page.locator("#quizPremiumStart").waitFor({state:"visible",timeout:30000});
      await page.locator(".quiz-topic-card").first().waitFor({state:"visible"});
      assert.equal(await page.locator("#quizModal").getAttribute("data-quiz-persona"),gender,"profile sync "+key);
      const dash=await geometry(page,key+" dashboard");
      assert.ok(gender==="girl"?dash.bg==="#2a2039":dash.bg==="#0b2a36","theme "+key+" "+dash.bg);
      const topics=await page.locator(".quiz-topic-card").count();
      assert.ok(topics>0);
      assert.ok(await page.locator(".quiz-topic-card.has-art").count()>0,"actual topic images");
      await page.screenshot({path:path.join(out,key+"-overview.png")});
      await reach(page,page.locator("#quizStartMixed"),key+" review at bottom");
      await page.locator("#quizStage").evaluate(e=>e.scrollTop=0);
      await page.locator("#quizModeLibrary").click();
      await page.locator(".quiz-library-row").first().waitFor({state:"visible"});
      const library=await geometry(page,key+" library");
      await page.screenshot({path:path.join(out,key+"-library.png")});
      const open=page.locator(".quiz-library-open").last();
      await reach(page,open,key+" last question row");
      await open.click();
      await page.locator("#quizAnswers .quiz-answer, .quiz-local-answer").first().waitFor({state:"visible"});
      const round=await geometry(page,key+" question");
      const canonical=await page.locator("#quizAnswers .quiz-answer").count()>0;
      if(canonical){
       const correct=await page.evaluate(()=>currentQuiz[currentQuizIndex].answers.findIndex(a=>a.correct));
       assert.ok(correct>=0,"correct answer from actual curriculum");
       const next=page.locator("#quizNext");
       assert.ok(await next.isDisabled(),"next cannot skip answer");
       await page.locator("#quizAnswers .quiz-answer").nth(correct).click();
       await next.waitFor({state:"visible",timeout:10000});
       assert.ok(!(await next.isDisabled()),"next unlock after answer");
       await reach(page,next,key+" next");
       await page.screenshot({path:path.join(out,key+"-answered.png")});
       await next.click();
      }else{
       throw Error("canonical quiz unexpectedly replaced by fallback; separate runtime investigation needed");
      }
      results.push({key,topics,dash,library,round,passed:true});
      console.log("PASS",key,topics);
     }catch(err){
      results.push({key,passed:false,error:String(err)});
      console.error("FAIL",key,String(err));
     }finally{
      if(context)await context.close();
     }
    }
   }
  }finally{await browser.close()}
 }
 fs.writeFileSync(path.join(out,"results.json"),JSON.stringify(results,null,2));
 assert.ok(results.length===32&&results.every(r=>r.passed),"Browser matrix incomplete or failed; not a physical device acceptance.");
})().catch(err=>{console.error(err);process.exitCode=1});
