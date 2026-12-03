/* DĀR AL TAWḤĪD — shared learning quiz engine v1 (LEARNING_QUIZ_SHARED_V1).
   Each /lernen/<slug>/ page keeps its own unchanged question data in
   <script type="application/json" id="data"> plus a small page config in
   <script type="application/json" id="lq-config">:
     {"q":72,"keys":[true,false,...],"question":1,"explain":2 | [2,1,3,4]}
   "question" is the index of the statement list inside loc[lang];
   "explain" is either the index of the explanation list, or one field index per question.
   Theme is shared with the Q source cards (localStorage "dar-quellen-royal-theme"). */
(function(){
"use strict";
var THEME_KEY="dar-quellen-royal-theme",LANG_KEY="darAdultPreferredLocaleV1",RTL={ar:1,ckb:1};
var T={
 de:{home:"Startseite",learn:"Lernen",sub:"Lernbereich · by Serhat Abu Malik",theme:"Hell/Dunkel umschalten",of:"Frage {i} von {n}",count:"{k} richtig",good:"Richtig beantwortet",bad:"Nicht ganz",tag:"Richtige Antwort",r4:"Ausgezeichnet!",r3:"Sehr gut!",r2:"Guter Anfang",r1:"Weiter üben",rt:"Du hast {k} von {n} Aussagen richtig eingeordnet.",foot:"{n} Aussagen · keine Anmeldung · kostenfrei",notice:"Dieser Lernbereich ist in deiner Sprache noch nicht verfügbar und wird deshalb auf Deutsch angezeigt.",kicker:"Lernbereich"},
 ar:{home:"الصفحة الرئيسية",learn:"التعلّم",sub:"قسم التعلّم · by Serhat Abu Malik",theme:"تبديل الوضع الفاتح والداكن",of:"السؤال {i} من {n}",count:"{k} صحيحة",good:"إجابة صحيحة",bad:"ليس تمامًا",tag:"الإجابة الصحيحة",r4:"ممتاز!",r3:"جيد جدًا!",r2:"بداية طيبة",r1:"واصل التعلّم",rt:"صنّفتَ {k} من {n} عبارات تصنيفًا صحيحًا.",foot:"{n} عبارات · دون تسجيل · مجانًا",notice:"قسم التعلّم هذا غير متوفر بلغتك بعد، لذلك يُعرض بالألمانية.",kicker:"قسم التعلّم"},
 en:{home:"Home",learn:"Learning",sub:"Learning area · by Serhat Abu Malik",theme:"Toggle light/dark",of:"Question {i} of {n}",count:"{k} correct",good:"Correct",bad:"Not quite",tag:"Correct answer",r4:"Excellent!",r3:"Very good!",r2:"Good start",r1:"Keep practising",rt:"You judged {k} of {n} statements correctly.",foot:"{n} statements · no sign-up · free",notice:"This learning area is not yet available in your language, so it is shown in German.",kicker:"Learning area"},
 tr:{home:"Ana sayfa",learn:"Öğrenme",sub:"Öğrenme alanı · by Serhat Abu Malik",theme:"Açık/koyu görünüm",of:"Soru {i} / {n}",count:"{k} doğru",good:"Doğru cevap verdin",bad:"Tam değil",tag:"Doğru cevap",r4:"Mükemmel!",r3:"Çok iyi!",r2:"İyi bir başlangıç",r1:"Çalışmaya devam",rt:"{n} ifadeden {k} tanesini doğru değerlendirdin.",foot:"{n} ifade · kayıt yok · ücretsiz",notice:"Bu öğrenme alanı henüz senin dilinde mevcut değil; bu yüzden Almanca gösteriliyor.",kicker:"Öğrenme alanı"},
 ku:{home:"Rûpela sereke",learn:"Fêrbûn",sub:"Beşa fêrbûnê · by Serhat Abu Malik",theme:"Ronî/tarî biguherîne",of:"Pirs {i} ji {n}",count:"{k} rast",good:"Bersiva rast",bad:"Ne tam",tag:"Bersiva rast",r4:"Pir baş e!",r3:"Gelek baş!",r2:"Destpêkeke baş",r1:"Berdewam bike",rt:"Te {k} ji {n} gotinan rast nirxand.",foot:"{n} gotin · bê tomarkirin · belaş",notice:"Ev beşa fêrbûnê hêj bi zimanê te tune ye, loma bi almanî tê nîşandan.",kicker:"Beşa fêrbûnê"},
 ckb:{home:"سەرەتا",learn:"فێربوون",sub:"بەشی فێربوون · by Serhat Abu Malik",theme:"گۆڕینی ڕووناک و تاریک",of:"پرسیاری {i} لە {n}",count:"{k} ڕاست",good:"وەڵامی ڕاست",bad:"تەواو نا",tag:"وەڵامی ڕاست",r4:"نایابە!",r3:"زۆر باشە!",r2:"سەرەتایەکی باش",r1:"بەردەوام بە",rt:"{k} لە {n} دەستەواژەت بە ڕاستی هەڵسەنگاند.",foot:"{n} دەستەواژە · بێ تۆمارکردن · بێبەرامبەر",notice:"ئەم بەشەی فێربوون هێشتا بە زمانەکەت بەردەست نییە، بۆیە بە ئەڵمانی نیشان دەدرێت.",kicker:"بەشی فێربوون"},
 bs:{home:"Početna",learn:"Učenje",sub:"Područje učenja · by Serhat Abu Malik",theme:"Svijetli/tamni prikaz",of:"Pitanje {i} od {n}",count:"{k} tačno",good:"Tačan odgovor",bad:"Ne baš",tag:"Tačan odgovor",r4:"Odlično!",r3:"Vrlo dobro!",r2:"Dobar početak",r1:"Nastavi vježbati",rt:"Tačno si procijenio {k} od {n} izjava.",foot:"{n} izjave · bez prijave · besplatno",notice:"Ovo područje učenja još nije dostupno na tvom jeziku, pa se prikazuje na njemačkom.",kicker:"Područje učenja"},
 fr:{home:"Accueil",learn:"Apprentissage",sub:"Espace d’apprentissage · by Serhat Abu Malik",theme:"Mode clair/sombre",of:"Question {i} sur {n}",count:"{k} juste(s)",good:"Bonne réponse",bad:"Pas tout à fait",tag:"Bonne réponse",r4:"Excellent !",r3:"Très bien !",r2:"Bon début",r1:"Continue à t’exercer",rt:"Tu as évalué correctement {k} affirmations sur {n}.",foot:"{n} affirmations · sans inscription · gratuit",notice:"Cet espace n’est pas encore disponible dans ta langue ; il est affiché en allemand.",kicker:"Espace d’apprentissage"},
 es:{home:"Inicio",learn:"Aprendizaje",sub:"Área de aprendizaje · by Serhat Abu Malik",theme:"Modo claro/oscuro",of:"Pregunta {i} de {n}",count:"{k} correctas",good:"Respuesta correcta",bad:"No del todo",tag:"Respuesta correcta",r4:"¡Excelente!",r3:"¡Muy bien!",r2:"Buen comienzo",r1:"Sigue practicando",rt:"Has valorado correctamente {k} de {n} afirmaciones.",foot:"{n} afirmaciones · sin registro · gratis",notice:"Esta área aún no está disponible en tu idioma; se muestra en alemán.",kicker:"Área de aprendizaje"}
};
function fmt(s,o){return String(s).replace(/\{(\w)\}/g,function(_,k){return o[k]!==undefined?o[k]:""})}
var root=document.documentElement;
/* theme: same state as the Q source cards */
function readTheme(){try{return localStorage.getItem(THEME_KEY)==="dark"?"dark":"light"}catch(_){return "light"}}
function applyTheme(v){root.setAttribute("data-q-theme",v);var b=document.getElementById("themeToggle");if(b){b.textContent=v==="dark"?"☀":"☾";b.setAttribute("aria-pressed",v==="dark"?"true":"false")}
 var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",v==="dark"?"#080b0a":"#f4efe4")}
applyTheme(readTheme());
try{if(window.self!==window.top)root.classList.add("lq-embedded")}catch(_){root.classList.add("lq-embedded")}
window.addEventListener("storage",function(e){if(e.key===THEME_KEY)applyTheme(readTheme())});
window.DarLearningQuiz={T:T,applyTheme:applyTheme,readTheme:readTheme,THEME_KEY:THEME_KEY,LANG_KEY:LANG_KEY};
function bindTheme(){var b=document.getElementById("themeToggle");if(!b||b.__lq)return;b.__lq=1;
 b.addEventListener("click",function(){var v=root.getAttribute("data-q-theme")==="dark"?"light":"dark";try{localStorage.setItem(THEME_KEY,v)}catch(_){}applyTheme(v)})}
function boot(){
 if(document.body.classList.contains("lq-page"))bindTheme();
 var dataEl=document.getElementById("data"),cfgEl=document.getElementById("lq-config");
 if(!dataEl||!cfgEl)return;
 var data=JSON.parse(dataEl.textContent),cfg=JSON.parse(cfgEl.textContent);
 var loc=data.loc,ui=data.ui,keys=cfg.keys,n=keys.length,q=cfg.q;
 var by=function(id){return document.getElementById(id)},sel=by("language");
 var lang=null;try{lang=new URLSearchParams(location.search).get("lang")}catch(_){}
 try{lang=lang||localStorage.getItem(LANG_KEY)}catch(_){}
 if(!T[lang])lang="de";
 var pos=0,score=0,answered=false,results=[];
 function content(){return loc[lang]?lang:"de"}
 function statement(c,i){return loc[c][cfg.question][i]}
 function explanation(c,i){var e=cfg.explain,d=loc[c];return Array.isArray(e)?d[e[i]]:d[e][i]}
 function t(){return T[lang]}
 function setLang(l){lang=T[l]?l:"de";sel.value=lang;root.lang=lang;root.dir=RTL[lang]?"rtl":"ltr";
  try{localStorage.setItem(LANG_KEY,lang)}catch(_){}
  try{var u=new URL(location.href);u.searchParams.set("lang",lang);history.replaceState(history.state,"",u.pathname+u.search+u.hash)}catch(_){}
 }
 function chrome(){
  var c=content(),u=ui[c],x=t(),fallback=c!==lang,main=by("lqMain");
  // German fallback: mark the content region as German so it never shows placeholders.
  var region=by("lqContent");region.lang=c;region.dir=RTL[c]?"rtl":"ltr";
  by("lqNotice").hidden=!fallback;by("lqNotice").textContent=fallback?x.notice:"";
  by("title").textContent=loc[c][0];
  document.title=loc[c][0]+" · "+x.learn+" · DĀR AL TAWḤĪD";
  by("lqHome").setAttribute("aria-label",x.home);by("lqHome").title=x.home;
  by("themeToggle").setAttribute("aria-label",x.theme);by("themeToggle").title=x.theme;
  by("lqSub").textContent=x.sub;by("lqKicker").textContent=x.kicker;
  sel.setAttribute("aria-label",ui[lang]?ui[lang][0]:u[0]);
  var src=by("lqSource");src.textContent=(u[18]||"Quelle")+" Q"+q+" ↗";src.setAttribute("aria-label",u[15]+" Q"+q);
  var src2=by("lqSource2");src2.textContent=(u[18]||"Quelle")+" Q"+q+" ↗";
  by("lqFoot").textContent=fmt(x.foot,{n:n})+" · DĀR AL TAWḤĪD";
  by("prompt").textContent=u[16];
  by("again").textContent="↻ "+u[14];
  by("yesLabel").textContent=u[10];by("noLabel").textContent=u[11];
 }
 function track(){var li=by("lqTrack").children;for(var i=0;i<li.length;i++){li[i].setAttribute("data-state",i<results.length?(results[i]?"good":"bad"):(i===pos?"current":"todo"))}}
 function show(focus){
  var c=content(),u=ui[c],x=t();answered=false;
  by("result").hidden=true;by("quiz").hidden=false;
  by("progress").textContent=fmt(x.of,{i:pos+1,n:n});
  by("scoreLive").textContent="✓ "+fmt(x.count,{k:score});
  by("question").textContent=statement(c,pos);
  ["yes","no"].forEach(function(id){var b=by(id);b.disabled=false;b.removeAttribute("data-state");b.setAttribute("aria-pressed","false")});
  var f=by("feedback");f.removeAttribute("data-state");f.innerHTML="";
  var nx=by("next");nx.disabled=true;by("nextLabel").textContent=pos===n-1?u[13]:u[12];
  track();if(focus)by("question").focus({preventScroll:false});
 }
 function choose(v){
  if(answered)return;answered=true;
  var c=content(),u=ui[c],x=t(),ok=v===keys[pos];if(ok)score++;results[pos]=ok;
  var picked=by(v?"yes":"no"),right=by(keys[pos]?"yes":"no"),other=by(v?"no":"yes");
  by("yes").disabled=by("no").disabled=true;picked.setAttribute("aria-pressed","true");
  right.setAttribute("data-state","good");right.querySelector(".lq-tag").textContent=x.tag;
  if(!ok)picked.setAttribute("data-state","bad");else other.setAttribute("data-state","dim");
  var f=by("feedback");f.setAttribute("data-state",ok?"good":"bad");f.innerHTML="";
  var s=document.createElement("strong");s.textContent=(ok?"✓ ":"✕ ")+(ok?x.good:x.bad);
  var k=document.createElement("span");k.className="lq-key";k.textContent=u[17]+": "+u[keys[pos]?10:11];
  var w=document.createElement("span");w.className="lq-why";w.textContent=explanation(c,pos);
  f.append(s,k,w);
  by("scoreLive").textContent="✓ "+fmt(x.count,{k:score});
  var nx=by("next");nx.disabled=false;track();nx.focus({preventScroll:true});
  try{f.scrollIntoView({block:"nearest",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"})}catch(_){}
 }
 function finish(){
  var c=content(),x=t();by("quiz").hidden=true;by("result").hidden=false;
  var pct=Math.round(score/n*100);by("lqRing").style.setProperty("--p",pct);
  by("score").textContent=score+" / "+n;
  by("resultTitle").textContent=score===n?x.r4:(score>=n-1?x.r3:(score>=Math.ceil(n/2)?x.r2:x.r1));
  by("resultText").textContent=fmt(x.rt,{k:score,n:n});
  var list=by("lqReview");list.innerHTML="";
  for(var i=0;i<n;i++){var li=document.createElement("li");li.setAttribute("data-state",results[i]?"good":"bad");
   var b=document.createElement("b");b.textContent=results[i]?"✓":"✕";b.setAttribute("aria-hidden","true");
   var sp=document.createElement("span"),vd=document.createElement("small"),tx=document.createElement("span");vd.className="lq-verdict";vd.textContent=ui[c][17]+": "+ui[c][keys[i]?10:11];tx.textContent=statement(c,i);sp.append(vd,tx);li.append(b,sp);list.append(li)}
  by("resultTitle").focus();
 }
 function render(l,focus){setLang(l||lang);pos=score=0;results=[];chrome();show(focus)}
 by("yes").addEventListener("click",function(){choose(true)});
 by("no").addEventListener("click",function(){choose(false)});
 by("next").addEventListener("click",function(){if(!answered)return;if(pos<n-1){pos++;show(true)}else finish()});
 by("again").addEventListener("click",function(){render(lang,true)});
 sel.addEventListener("change",function(){render(sel.value,false)});
 function toSource(){location.assign("/q/"+q+"/?lang="+encodeURIComponent(lang))}
 by("lqSource").addEventListener("click",toSource);by("lqSource2").addEventListener("click",toSource);
 render(lang,false);
 document.body.setAttribute("data-lq-ready","true");
}
/* Legacy lesson pages (own quiz logic, own data): German fallback instead of
   "section not available" placeholders, plus shared header controls. Opt-in via
   <html data-lq-locales="de,…"> (languages the page really provides) and body.lq-skin. */
function currentLocale(){var l=null;try{l=new URLSearchParams(location.search).get("lang")}catch(_){}
 try{l=l||localStorage.getItem(LANG_KEY)}catch(_){}return T[l]?l:"de"}
var supported=(root.getAttribute("data-lq-locales")||"").split(",").map(function(x){return x.trim()}).filter(Boolean);
var legacyFallback=supported.length&&supported.indexOf(currentLocale())<0;
if(legacyFallback){
 // Must run before /assets/i18n/adult-ui-translate.js: every element inside <html> is then
 // excluded from automatic replacement, so German stays readable instead of placeholders.
 root.setAttribute("data-dar-no-translate","lernen-de-fallback");
 var germanTitle=document.title;
 new MutationObserver(function(){if(document.title!==germanTitle)document.title=germanTitle}).observe(document.querySelector("title")||root,{childList:true,characterData:true,subtree:true});
}
if(supported.length){document.addEventListener("change",function(e){var el=e.target;if(!el||el.tagName!=="SELECT"||!T[el.value])return;
 if((supported.indexOf(el.value)<0)!==!!legacyFallback){try{localStorage.setItem(LANG_KEY,el.value);var u=new URL(location.href);u.searchParams.set("lang",el.value);location.replace(u.pathname+u.search+u.hash)}catch(_){}}},false)}
function legacy(){
 var body=document.body,l=currentLocale(),x=T[l];
 if(legacyFallback){
  var main=document.querySelector("main")||body;main.setAttribute("lang","de");main.setAttribute("dir","ltr");
  if(!document.getElementById("lqNotice")&&root.getAttribute("data-lq-notice")!=="own"){var p=document.createElement("p");p.id="lqNotice";p.className="lq-notice lq-notice-legacy";p.setAttribute("role","note");
   p.setAttribute("lang",l);p.setAttribute("dir",RTL[l]?"rtl":"ltr");p.textContent=x.notice;main.insertBefore(p,main.firstChild)}
 }
 if(!body.classList.contains("lq-skin"))return;
 if(!document.getElementById("themeToggle")){
  var bar=document.createElement("div");bar.className="lq-legacy-bar";bar.setAttribute("dir",RTL[l]&&!legacyFallback?"rtl":"ltr");
  var hasReaderBar=!!document.querySelector('script[src*="dar-reading-surface"]');
  if(!hasReaderBar){var h=document.createElement("a");h.className="lq-home";h.id="lqHome";h.href="/";h.setAttribute("aria-label",x.home);h.title=x.home;h.innerHTML='<span aria-hidden="true">⌂</span>';bar.append(h)}
  var sp=document.createElement("span");sp.className="lq-legacy-spacer";bar.append(sp);
  var t=document.createElement("button");t.type="button";t.className="lq-theme";t.id="themeToggle";t.setAttribute("aria-label",x.theme);t.title=x.theme;bar.append(t);
  var host=document.querySelector("main")||body;host.insertBefore(bar,host.firstChild);
  applyTheme(readTheme());bindTheme();
 }
}
function start(){boot();legacy()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
