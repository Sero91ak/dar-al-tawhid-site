#!/usr/bin/env node
/* LEARNING_QUIZ_VIEWPORT_AND_THEME_GUARD_V1
 * Non-browser structural regression checks; final native-device review remains required. */
"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const path=require("node:path");
const root=path.resolve(__dirname,"../..");
const html=fs.readFileSync(path.join(root,"lernen/wissen-adab/index.html"),"utf8");
const q=fs.readFileSync(path.join(root,"q/46/index.html"),"utf8");
const css=fs.readFileSync(path.join(root,"assets/q-source-dar-al-layl.css"),"utf8");
const assertHas=(v,re,label)=>assert.match(v,re,label);
assertHas(html,/<body[^>]*class="heritage-learning wqa-page"/,"shared learning theme class missing");
assertHas(html,/href="\/q\/46\/"/,"quiz link back to evidence Q46 missing");
assertHas(q,/class="qsource-learning" href="\/lernen\/wissen-adab\/"/,"Q46 link to quiz missing");
assertHas(html,/height:100dvh[^;]*;min-height:0/,"page must fit a single viewport");
assertHas(html,/overflow:hidden;height:100dvh/,"scrolling multi-section article must not return");
assertHas(html,/\.wqa-options[^}]*grid-template-rows:repeat\(3,minmax\(0,1fr\)\)/,"three answers must fit quiz panel");
assertHas(html,/@media\(max-height:650px\)/,"small smartphone height adaptation missing");
assertHas(html,/@media\(max-height:480px\)/,"text zoom/short viewport accessible escape hatch missing");
assertHas(html,/data-q-theme="dark"/,"quiz dark appearance missing");
assertHas(html,/data-q-theme="light"/,"quiz light appearance missing");
assertHas(html,/localStorage\.getItem\("dar-quellen-royal-theme"\)/,"same appearance state as Q source missing");
assertHas(css,/QSOURCE_LEARNING_CONTRAST_V2/,"Q source learning link contrast fix missing");
assertHas(css,/:root\[data-q-theme="dark"\] \.qsource-learning strong/,"dark learning link contrast missing");
assertHas(css,/:root\[data-q-theme="light"\] \.qsource-learning span/,"light learning link contrast missing");
assertHas(q,/q-source-dar-al-layl\.css\?v=20261127-appstore1/,"Q46 must invalidate stale cached CSS");
assertHas(html,/id="question"/,"question region absent");
assertHas(html,/id="choices"/,"answer region absent");
assertHas(html,/id="nextButton" disabled/,"next must be disabled until answer");
assertHas(html,/id="resultPanel" hidden/,"separate result stage missing");
assertHas(html,/id="restartButton"/,"restart action missing");
assertHas(html,/addEventListener\("click",\(\)=>choose\(i,button\)\)/,"answers are not clickable");
assertHas(html,/function choose\(i,button\)/,"answer evaluation not implemented");
assertHas(html,/next\.addEventListener\("click"/,"next question logic missing");
assertHas(html,/aria-live="polite"/,"feedback accessible live text missing");
assert.ok(!/id="quiz-panel"/.test(html),"legacy tall article-style quiz still present");
assert.ok(!/class="card quiz-panel"/.test(html),"legacy long-scrolling section still present");
const scripts=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].filter(m=>! /\bsrc\s*=/.test(m[0].split(">")[0]));
assert.equal(scripts.length,2,"expected inline theme init and quiz logic scripts");
for(const script of scripts)new vm.Script(script[1],{filename:"lernen/wissen-adab/index.html"});
const quiz=scripts[1][1];
assert.equal((quiz.match(/\{q:"/g)||[]).length,4,"expected four factual questions");
assert.equal((quiz.match(/choices:\[/g)||[]).length,4,"expected four answer groups");
const answerKeys=[...quiz.matchAll(/correct:(\d),why:/g)].map(x=>Number(x[1]));
assert.equal(answerKeys.length,4,"all four quiz answers need explicit answer keys");
assert.ok(new Set(answerKeys).size >= 3,"correct answers must not always sit on the same option");
assertHas(html,/Vier Fragen · eine Frage pro Ansicht/,"single-question quiz footer label must be accurate");
const stems=[...quiz.matchAll(/\{q:"([^"]+)"/g)].map(x=>x[1]);
assert.equal(stems.length,4,"four independently checkable question stems required");
assert.equal(new Set(stems).size,4,"no duplicate quiz questions");
for (const stem of stems) {
  assert.ok(!/\bQ\s?4[56]\b|deutsche Aussage|gekennzeichnet|Quellenkarte|Quelle(?:n)?nummer|ChatGPT|Layout|veröffentlicht|Überlieferungsstatus/i.test(stem),
    "quiz must examine Ibn Sīrīn's actual subject, not editorial metadata: " + stem);
}
assert.ok(stems.some(x=>/beiden Bereiche|Wissen|Gegenstand des Lernens/i.test(x)),"question about knowledge and conduct missing");
assert.ok(stems.some(x=>/al-hady/i.test(x)),"question about source term al-hady missing");
assert.ok(stems.some(x=>/al-Qāsim/i.test(x)),"question about learning from a lived model missing");
assert.ok(stems.some(x=>/Vorgehen|Grundgedanken/i.test(x)),"practical application missing");
const sage=fs.readFileSync(path.join(root,"assets/theme-salbei-elfenbein.css"),"utf8");
assertHas(sage,/SALBEI_ELFENBEIN_QUIZ_READABILITY_V2/,"sage ivory quiz contrast repair missing");
assertHas(sage,/\.quiz-explanation[^}]*\.quiz-source/s,"explanation and source must have themed contrast selectors");
assertHas(sage,/-webkit-text-fill-color:#253C2E!important/,"dark text must remain readable in iOS webview");
assertHas(sage,/SALBEI_QUIZ_ROUTE_INDEPENDENT_CONTRAST_V3/,"Salbei light quiz readability must work without body route class");
assertHas(sage,/\.quiz-shell\.quiz-shell-pro :is\(/,"Salbei color scope must attach directly to quiz shell");
assertHas(sage,/\[class\*="quiz-explanation"\]/,"Salbei needs fallbacks for dynamically named explanation panels");
assertHas(sage,/\[class\*="quiz-source"\]/,"Salbei needs fallbacks for dynamically named source panels");
assertHas(sage,/background:#F8FAF6!important/,"Salbei answer/source surfaces must not remain dark");
function colorContrast(hexA,hexB){
  const channel=(hex)=>{
    const n=parseInt(hex,16)/255;
    return n<=0.04045?n/12.92:((n+0.055)/1.055)**2.4;
  };
  const luminance=(hex)=>{
    const n=hex.replace(/^#/,"");
    return [0.2126,0.7152,0.0722].reduce((sum,weight,i)=>
      sum+weight*channel(n.slice(i*2,i*2+2)),0);
  };
  const a=luminance(hexA),b=luminance(hexB);
  return (Math.max(a,b)+0.05)/(Math.min(a,b)+0.05);
}
assert.ok(colorContrast("#253C2E","#F8FAF6")>=7,"Salbei explanation contrast must meet WCAG AAA normal text");
assert.ok(colorContrast("#245B35","#E8F3E8")>=4.5,"positive feedback must meet WCAG AA normal text");
assert.ok(colorContrast("#873B37","#F9ECE8")>=4.5,"negative feedback must meet WCAG AA normal text");


/* LEARNING_QUIZ_SHARED_V1 — every /lernen/ quiz page (not only Q46).
 * Shared-template pages: structure, data integrity (nine locales, one statement and
 * explanation per question), meta tags, theme, accessibility, no Q links (Q47+ gate).
 * Legacy pages: German fallback opt-in and shared skin/engine loaded before the locale runtime. */
const LOCALES=["de","ar","en","tr","ku","ckb","bs","fr","es"];
const need=(v,re,label)=>assert.ok(re.test(v),label);
const HUBS=new Set(["beitrag","frauen-wissen"]); // dynamic hubs with their own validators
const sharedCss=fs.readFileSync(path.join(root,"assets/learning-quiz.css"),"utf8");
const sharedJs=fs.readFileSync(path.join(root,"assets/learning-quiz.js"),"utf8");
new vm.Script(sharedJs,{filename:"learning-quiz.js"});
for(const [re,label] of [
  [/html\[data-q-theme="dark"\]\{/,"dark tokens"],[/html\[data-q-theme="light"\]/,"light tokens"],
  [/"LQ Naskh"/,"Arabic Naskh font"],[/--lq-scale:1\.2/,"Arabic size scale"],[/:focus-visible\{outline:3px/,"visible focus ring"],
  [/prefers-reduced-motion:reduce/,"reduced motion"],[/border-inline-start/,"logical RTL properties"],[/LEARNING_QUIZ_LEGACY_SKIN_V1/,"legacy skin"],
  [/html\.lq-embedded body\.lq-page \.lq-home\{display:none\}/,"no Home inside the embedded app reader"]])
  need(sharedCss,re,"learning-quiz.css: "+label+" missing");
for(const [re,label] of [[/dar-quellen-royal-theme/,"Q theme sync"],[/darAdultPreferredLocaleV1/,"shared locale key"],
  [/data-dar-no-translate","lernen-de-fallback"/,"German fallback guard"],[/notice:/,"fallback notice text"],[/window\.self!==window\.top/,"embedded detection"]])
  need(sharedJs,re,"learning-quiz.js: "+label+" missing");
for(const code of LOCALES)assert.ok(new RegExp("\\n "+code+":\\{home:").test(sharedJs),"learning-quiz.js UI strings missing for "+code);
const slugs=fs.readdirSync(path.join(root,"lernen"),{withFileTypes:true}).filter(d=>d.isDirectory()&&fs.existsSync(path.join(root,"lernen",d.name,"index.html"))).map(d=>d.name);
let sharedCount=0,legacyCount=0;
for(const slug of slugs){
  if(HUBS.has(slug))continue;
  const page=fs.readFileSync(path.join(root,"lernen",slug,"index.html"),"utf8"),L="lernen/"+slug+": ";
  need(page,/<body[^>]*class="[^"]*\bheritage-learning\b/,L+"shared heritage class missing");
  need(page,new RegExp('<link rel="canonical" href="https://dar-al-tawhid\\.de/lernen/'+slug+'/">'),L+"canonical URL wrong");
  assert.ok(!/هذا القسم غير متاح باللغة المختارة/.test(page),L+"static placeholder text");
  if(page.includes('id="lq-config"')){
    sharedCount++;
    const cfg=JSON.parse(page.match(/<script type="application\/json" id="lq-config">([\s\S]*?)<\/script>/)[1]);
    const data=JSON.parse(page.match(/<script type="application\/json" id="data">([\s\S]*?)<\/script>/)[1]);
    assert.ok(Number.isInteger(cfg.q)&&cfg.q>0,L+"Q number missing");
    assert.ok(Array.isArray(cfg.keys)&&cfg.keys.length>=3&&cfg.keys.every(k=>typeof k==="boolean"),L+"answer keys invalid");
    assert.ok(cfg.keys.includes(true)&&cfg.keys.includes(false),L+"answer positions must vary");
    for(const code of LOCALES){
      const d=data.loc[code],u=data.ui[code];
      assert.ok(d&&u,L+"locale "+code+" missing");
      assert.ok(typeof d[0]==="string"&&d[0].trim(),L+code+" topic title missing");
      const qs=d[cfg.question];
      assert.ok(Array.isArray(qs)&&qs.length===cfg.keys.length&&qs.every(x=>typeof x==="string"&&x.trim()),L+code+" statements incomplete");
      for(let i=0;i<cfg.keys.length;i++){
        const ex=Array.isArray(cfg.explain)?d[cfg.explain[i]]:(d[cfg.explain]||[])[i];
        assert.ok(typeof ex==="string"&&ex.trim().length>8,L+code+" explanation "+(i+1)+" missing");
      }
      for(const k of [0,10,11,12,13,14,15,16,17])assert.ok(typeof u[k]==="string"&&u[k].trim(),L+code+" UI label "+k+" missing");
    }
    need(page,/\/assets\/learning-quiz\.css\?v=/,L+"shared CSS missing");
    need(page,/\/assets\/learning-quiz\.js\?v=/,L+"shared engine missing");
    need(page,/<h1 class="lq-title" id="title">/,L+"topic must be the H1");
    assert.ok(!/<title>[^<]*· Q\d+/.test(page),L+"title must not carry the internal Q number");
    for(const re of [/<meta name="description" content="[^"]{20,}">/,/<meta property="og:title"/,/<meta property="og:image"/,/<meta property="og:url" content="https:\/\/dar-al-tawhid\.de\/lernen\//,/<link rel="icon"/])
      need(page,re,L+"meta tag missing: "+re);
    for(const id of ["lqHome","themeToggle","language","lqSource","question","yes","no","feedback","next","result","again","lqTrack","lqNotice"])
      need(page,new RegExp('id="'+id+'"'),L+"#"+id+" missing");
    need(page,/id="feedback" role="status" aria-live="polite"/,L+"feedback must be announced");
    need(page,/id="next" disabled/,L+"next must wait for an answer");
    need(page,/id="result" hidden/,L+"separate result stage missing");
    need(page,/data-dar-no-translate="qsource-nine-locales"/,L+"nine-locale page must not be auto-translated");
    assert.equal((page.match(/<option value="/g)||[]).length,9,L+"language picker needs nine options");
    assert.ok(!/<a\b[^>]*href=["']\/q\/\d+/i.test(page),L+"quiz page must not contain Q links (QUIZ_SOURCE_SEPARATION_GATE)");
  }else{
    legacyCount++;
    const locs=(page.match(/<html[^>]*data-lq-locales="([^"]+)"/)||[])[1];
    assert.ok(locs&&locs.split(",").includes("de"),L+"legacy page must declare its real languages (data-lq-locales)");
    const engine=page.indexOf("/assets/learning-quiz.js"),head=page.indexOf("</head>");
    assert.ok(engine>0&&engine<head,L+"shared engine must load in <head> before the deferred locale runtime");
    if(slug!=="wissen-adab")need(page,/<body[^>]*class="[^"]*\blq-skin\b/,L+"shared legacy skin missing");
  }
}
assert.ok(sharedCount>=8,"expected at least eight shared-template quiz pages, found "+sharedCount);
console.log("OK: shared learning template – "+sharedCount+" template pages, "+legacyCount+" legacy pages with German fallback and shared skin.");


console.log("OK: Q46 four-question single-screen quiz, source-grounded content, Salbei quiz feedback contrast, scripts.");
