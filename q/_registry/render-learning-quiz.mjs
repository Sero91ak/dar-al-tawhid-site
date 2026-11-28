#!/usr/bin/env node
/* LEARNING_QUIZ_SHARED_V1 — renders /lernen/<slug>/index.html from the shared template.
 * Usage:
 *   node q/_registry/render-learning-quiz.mjs --migrate lernen/<slug>/index.html
 *     Re-renders an existing yes/no quiz page. The question data block
 *     (<script type="application/json" id="data">…</script>) is copied byte for byte.
 *   node q/_registry/render-learning-quiz.mjs --new <slug> --q <N> --data data.json --keys true,false,true,false
 *       [--question 1] [--explain 2]
 *     Creates a new page from a nine-language data file ({loc,ui}).
 * Quiz pages from Q47 on must not contain <a href="/q/N/"> (QUIZ_SOURCE_SEPARATION_GATE);
 * the subtle source return is a button that navigates via JS, as before.
 * Layout, theme, RTL and quiz behaviour live in /assets/learning-quiz.css and /assets/learning-quiz.js. */
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"../..");
export const CSS_VERSION="20261128a";
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const LANGS=[["de","Deutsch"],["ar","العربية الفصحى"],["en","English"],["tr","Türkçe"],["ku","Kurmancî"],["ckb","سۆرانی"],["bs","Bosanski"],["fr","Français"],["es","Español"]];
export function renderPage({slug,q,dataRaw,config}){
  const data=JSON.parse(dataRaw);
  const de=data.loc.de,u=data.ui.de,n=config.keys.length;
  const title=de[0];
  const first=de[config.question][0];
  const url=`https://dar-al-tawhid.de/lernen/${slug}/`;
  const desc=`${n} kurze Verständnisfragen zu „${title}“ – kostenfreier Lernbereich von DĀR AL TAWḤĪD in neun Sprachen.`;
  const pageTitle=`${title} · Lernen · DĀR AL TAWḤĪD`;
  const cfg=JSON.stringify({q,keys:config.keys,question:config.question,explain:config.explain});
  const opts=LANGS.map(([v,l])=>`<option value="${v}">${l}</option>`).join("");
  const track=Array.from({length:n},(_,i)=>`<li data-state="${i?"todo":"current"}"></li>`).join("");
  return `<!doctype html>
<html lang="de" dir="ltr" data-q-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(pageTitle)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#f4efe4">
<meta property="og:type" content="website">
<meta property="og:site_name" content="DĀR AL TAWḤĪD">
<meta property="og:title" content="${esc(title+" · Lernen")}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="https://dar-al-tawhid.de/app-share-image.png">
<meta property="og:locale" content="de_DE">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<script>try{document.documentElement.dataset.qTheme=localStorage.getItem("dar-quellen-royal-theme")==="dark"?"dark":"light"}catch(_){}</script>
<link rel="stylesheet" href="/assets/learning-heritage.css?v=20261018a">
<link rel="stylesheet" href="/assets/learning-quiz.css?v=${CSS_VERSION}">
</head>
<body class="heritage-learning lq-page" data-learning-stage="quiz">
<main class="lq-shell" id="lqMain" data-dar-no-translate="qsource-nine-locales" style="--lq-n:${n}">
<header class="lq-bar">
<a class="lq-home" id="lqHome" href="/" aria-label="Startseite" title="Startseite"><span aria-hidden="true">⌂</span></a>
<div class="lq-brand"><img class="lq-logo" src="/watermark-my-logo-full.png" alt="" width="44" height="44"><span class="lq-brand-text"><strong>DĀR AL TAWḤĪD</strong><small id="lqSub">Lernbereich · by Serhat Abu Malik</small></span></div>
<button type="button" class="lq-theme" id="themeToggle" aria-label="Hell/Dunkel umschalten" title="Hell/Dunkel umschalten" aria-pressed="false">☾</button>
</header>
<div class="lq-content" id="lqContent">
<div class="lq-meta"><label class="lq-lang"><select id="language" aria-label="${esc(u[0])}">${opts}</select></label><button type="button" class="lq-source" id="lqSource" aria-label="${esc(u[15])} Q${q}">${esc(u[18]||"Quelle")} Q${q} ↗</button></div>
<p class="lq-kicker" id="lqKicker">Lernbereich</p>
<h1 class="lq-title" id="title">${esc(title)}</h1>
<p class="lq-notice" id="lqNotice" role="note" hidden></p>
<section class="lq-card" id="quiz" aria-labelledby="question">
<div class="lq-overline"><span id="progress">Frage 1 von ${n}</span><span class="lq-score-live" id="scoreLive">✓ 0 richtig</span></div>
<ol class="lq-track" id="lqTrack" aria-hidden="true">${track}</ol>
<p class="lq-prompt" id="prompt">${esc(u[16])}</p>
<p class="lq-statement" id="question" tabindex="-1">${esc(first)}</p>
<div class="lq-answers" role="group" aria-labelledby="prompt">
<button type="button" class="lq-answer quiz-button" id="yes" aria-pressed="false"><span class="lq-ico" aria-hidden="true">✓</span><span id="yesLabel">${esc(u[10])}</span><span class="lq-tag"></span></button>
<button type="button" class="lq-answer quiz-button" id="no" aria-pressed="false"><span class="lq-ico" aria-hidden="true">✕</span><span id="noLabel">${esc(u[11])}</span><span class="lq-tag"></span></button>
</div>
<div class="lq-feedback" id="feedback" role="status" aria-live="polite"></div>
<button type="button" class="lq-next" id="next" disabled><span id="nextLabel">${esc(u[12])}</span><span class="lq-arrow" aria-hidden="true">→</span></button>
</section>
<section class="lq-card lq-result" id="result" hidden aria-labelledby="resultTitle">
<div class="lq-ring" id="lqRing" aria-hidden="true"><span id="score">0 / ${n}</span></div>
<h2 id="resultTitle" tabindex="-1">${esc(u[13])}</h2>
<p id="resultText"></p>
<ul class="lq-review" id="lqReview"></ul>
<div class="lq-actions"><button type="button" class="lq-btn" id="again">${esc(u[14])}</button><button type="button" class="lq-btn is-ghost" id="lqSource2">${esc(u[18]||"Quelle")} Q${q} ↗</button></div>
</section>
</div>
<p class="lq-foot" id="lqFoot">${n} Aussagen · keine Anmeldung · kostenfrei · DĀR AL TAWḤĪD</p>
</main>
<script type="application/json" id="data">${dataRaw}</script>
<script type="application/json" id="lq-config">${cfg}</script>
<script src="/assets/learning-quiz.js?v=${CSS_VERSION}"></script>
</body>
</html>
`;
}
export function parseLegacyYesNo(html){
  const m=html.match(/<script type="application\/json" id="data">([\s\S]*?)<\/script>/);
  if(!m)throw new Error("data block missing");
  const dataRaw=m[1];
  const keys=JSON.parse(html.match(/const keys=(\[[^\]]*\])/)[1]);
  const question=Number(html.match(/by\('question'\)\.textContent=d\[(\d+)\]\[pos\]/)[1]);
  let explain;
  const ex1=html.match(/' — '\+d\[(\d+)\]\[pos\]/),ex2=html.match(/' — '\+d\[(\[[\d,]+\])\[pos\]\]/);
  if(ex1)explain=Number(ex1[1]);else if(ex2)explain=JSON.parse(ex2[1]);else throw new Error("explanation mapping not found");
  const q=Number(html.match(/location\.assign\('\/q\/(\d+)\//)[1]);
  return {dataRaw,config:{keys,question,explain},q};
}
const args=process.argv.slice(2);
if(args[0]==="--migrate"){
  for(const rel of args.slice(1)){
    const file=path.resolve(root,rel),html=fs.readFileSync(file,"utf8");
    if(html.includes('id="lq-config"')){console.log("already shared template:",rel);continue}
    const slug=path.basename(path.dirname(file));
    const {dataRaw,config,q}=parseLegacyYesNo(html);
    fs.writeFileSync(file,renderPage({slug,q,dataRaw,config}));
    console.log("migrated",rel,"→ Q"+q,JSON.stringify(config));
  }
}else if(args[0]==="--new"){
  const get=k=>{const i=args.indexOf(k);return i>=0?args[i+1]:undefined};
  const slug=args[1],q=Number(get("--q")),dataRaw=fs.readFileSync(get("--data"),"utf8").trim();
  const keys=get("--keys").split(",").map(v=>v.trim()==="true");
  const ex=get("--explain")||"2";
  const config={keys,question:Number(get("--question")||1),explain:ex.includes(",")?ex.split(",").map(Number):Number(ex)};
  const dir=path.join(root,"lernen",slug);fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,"index.html"),renderPage({slug,q,dataRaw,config}));
  console.log("created lernen/"+slug+"/index.html");
}
