/* Focus modal layout, safe-area and action regression (Chromium/WebKit).
 * Uses the actual Academy CSS and dialog/guide renderer in a small offline fixture.
 * No accounts, network, OS settings changes or production state are touched. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium, webkit } from "playwright";
const html=readFileSync(new URL("../akademie/index.html",import.meta.url),"utf8");
const css=html.match(/<style id="kids-focus-learning-v1">([\s\S]*?)<\/style>/)?.[1];
const start=html.indexOf("function focusCreateDialog(){"),end=html.indexOf("function focusOpen(){",start);
assert(css&&start>=0&&end>start,"Actual focus renderer and CSS must exist");
const renderer=html.slice(start,end);
const dimensions=[
 [320,568],[320,780],[375,667],[390,844],[430,932],[360,780],[344,882],
 [882,344],[673,841],[841,673],[768,1024],[1024,768],[820,1180],
 [1180,820],[1024,1366],[1366,1024],[1440,900],[667,320]
];
const engine=process.env.KIDS_FOCUS_QA_ENGINE||"chromium";
const browser=await ({chromium,webkit}[engine]).launch({headless:true});
let tested=0;
try{
 for(const [w,h] of dimensions){
  for(const gender of ["boy","girl"]){
   const context=await browser.newContext({viewport:{width:w,height:h}});
   try{
    const page=await context.newPage();
    const top=h>w?(w<600?59:28):12,bottom=h>w?92:76,side=h>w?0:32;
    const platform=w===1440?{apple:false,android:false}:gender==="girl"&&w===360?{apple:false,android:true,apk:false,standalone:false,canInstall:true}:{apple:true,nativeApple:true};
    await page.setContent('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><style>body{margin:0;font:16px system-ui}'+css+'</style><body data-profile="'+gender+'"></body>');
    await page.evaluate(({top,bottom,side,h,platform})=>{
     const root=document.documentElement.style;
     for(const [key,value] of Object.entries({top,bottom,left:side,right:side}))root.setProperty("--kids-focus-safe-"+key,value+"px");
     root.setProperty("--kids-focus-viewport-height",h+"px");
     window.testPlatform=platform;
     Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async text=>{window.copiedValue=text}}});
    },{top,bottom,side,h,platform});
    await page.addScriptTag({content:'let focusDialog=null,focusMode="";function focusTouch(){} function focusParent(){return {platformInfo:()=>window.testPlatform,installWebApp:()=>true};} function focusOpen(){window.returned=true;focusDialog.close()} '+renderer+';focusGuide();'});
    const result=await page.evaluate(()=>{
     const d=document.querySelector("dialog"),r=d.getBoundingClientRect(),body=d.querySelector(".focus-dialog-body"),foot=d.querySelector("footer"),fr=foot.getBoundingClientRect(),title=d.querySelector("header").getBoundingClientRect();
     const buttons=[...foot.querySelectorAll("button,a")].map(b=>{const x=b.getBoundingClientRect();return {text:b.textContent,top:x.top,bottom:x.bottom,left:x.left,right:x.right,height:x.height};});
     body.scrollTop=body.scrollHeight;
     return {r:{top:r.top,left:r.left,right:r.right,bottom:r.bottom},title:{top:title.top,bottom:title.bottom},footer:{top:fr.top,bottom:fr.bottom},buttons,bodyH:body.clientHeight,scrollEnd:body.scrollTop,scrollRoom:body.scrollHeight-body.clientHeight};
    });
    const label=engine+" "+w+"x"+h+" "+gender;
    assert(result.r.top>=top-1&&result.r.bottom<=h-bottom+1&&result.r.left>=side-1&&result.r.right<=w-side+1,label+": dialog outside safe rectangle");
    assert(result.title.top>=result.r.top-1&&result.title.bottom<=result.footer.top+1,label+": title/footer collision");
    assert(result.footer.bottom<=result.r.bottom+1&&result.bodyH>20,label+": clipped content/footer");
    assert(result.scrollEnd>=result.scrollRoom-2,label+": text scroll end unreachable");
    for(const b of result.buttons)assert(b.top>=result.footer.top-1&&b.bottom<=result.footer.bottom+1&&b.left>=result.r.left-1&&b.right<=result.r.right+1&&b.height>=43,label+": inaccessible action "+b.text);
    if(platform.nativeApple){
     assert.equal(await page.locator('a[href*="support.apple.com"]').count(),0,label+": native must not advertise blocked Apple links");
     await page.getByRole("button",{name:"Suchbegriff kopieren"}).click();
     assert.equal(await page.evaluate(()=>window.copiedValue),"Geführter Zugriff",label+": native search copy");
    }
    await page.getByRole("button",{name:"Zur Lernzeit zurück"}).click();
    assert.equal(await page.evaluate(()=>window.returned),true,label+": back action");
    tested++;
   }finally{await context.close()}
  }
 }
 console.log("FOCUS_DIALOG_GEOMETRY_OK "+engine+": "+tested+" format/theme combinations, safe bounds, scroll end, copy and back.");
}finally{await browser.close()}
