/* DĀR AL TAWḤĪD · nine-language display for the news post neu-in-dar-al-tawhid-20270101.
   Uses the existing locale manifest. Does not send notifications or change layout. */
(function(w,d){
"use strict";
if(w.__darNeuInDarPostLanguageV1)return;w.__darNeuInDarPostLanguageV1=true;
var ID="neu-in-dar-al-tawhid-20270101";
var URI="/assets/neu-in-dar-locales.json";
var CODES=["de","ar","en","tr","ku","ckb","bs","fr","es"];
var manifest=null,scheduled=false,honorificTimer=0;
function escHtml(value){return String(value||"").replace(/[&<>"']/g,function(ch){return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[ch]})}
var originals=new WeakMap(),applied=new WeakMap();
function selected(){
  try{
    var code=String(w.localStorage.getItem("darAdultPreferredLocaleV1")||"de").trim().toLowerCase();
    return CODES.indexOf(code)>=0?code:"de";
  }catch(_){return"de"}
}
function isPostRoute(){
  try{
    if(w.currentRoute&&w.currentRoute.view==="post"&&String(w.currentRoute.value)===ID)return true;
  }catch(_){}
  return String(w.location.hash||"").indexOf(ID)>=0||new URL(w.location.href).searchParams.get("post")===ID||new URL(w.location.href).searchParams.get("id")===ID;
}
function collection(){
  try{return typeof posts!=="undefined"&&Array.isArray(posts)?posts:null}catch(_){return null}
}
function applyPost(){
  if(!manifest||manifest.contentId!=="post:"+ID)return false;
  var list=collection();if(!list)return false;
  var p=list.find(function(x){return x&&String(x.id)===ID});if(!p)return false;
  var code=selected(),loc=manifest.locales[code];
  if(!loc||typeof loc.title!=="string"||typeof loc.statement!=="string")return false;
  var raw=originals.get(p);
  var wantTitle=code==="de"?(raw?raw.title:p.title):loc.title;
  var wantStatement=code==="de"?(raw?raw.statement:p.statement):loc.statement;
  if(applied.get(p)===code&&p.title===wantTitle&&p.statement===wantStatement)return false;
  if(!raw){
    raw={title:p.title,statement:p.statement,quote:p.quote,scholar:p.scholar,speaker:p.speaker,fazit:p.fazit,conclusion:p.conclusion,links:p.links};
    originals.set(p,raw);
  }
  p.title=raw.title;p.statement=raw.statement;p.quote=raw.quote;p.scholar=raw.scholar;p.speaker=raw.speaker;p.fazit=raw.fazit;p.conclusion=raw.conclusion;p.links=raw.links;
  if(code!=="de"){
    p.title=loc.title;
    p.statement=loc.statement;
    p.quote=loc.statement;
    p.scholar=loc.speaker||"DĀR AL TAWḤĪD";
    p.speaker=p.scholar;
    p.fazit=loc.conclusion||"";
    p.conclusion=p.fazit;
    if(Array.isArray(loc.links))p.links=loc.links;
  }
  applied.set(p,code);
  return true;
}
function rerender(){
  if(!isPostRoute())return;
  if(typeof render!=="function"||!d.getElementById("appView"))return;
  var y=w.scrollY||0;
  try{
    if(w.DARScrollManager&&w.DARScrollManager.withScrollPreserved)w.DARScrollManager.withScrollPreserved(function(){render()});
    else{render();w.requestAnimationFrame(function(){w.scrollTo({top:y,behavior:"instant"})})}
  }catch(error){console.warn("DAR news locale render",error)}
  var article=d.querySelector("article.post-reader");
  if(article){
    var code=selected();
    article.setAttribute("lang",code);
    article.setAttribute("dir",code==="ar"||code==="ckb"?"rtl":"ltr");
  }
}
function paintNewsPost(){
  if(!isPostRoute())return;
  var article=d.querySelector("article.post-reader");
  if(!article)return;
  var code=selected();
  article.setAttribute("lang",code);
  article.setAttribute("dir",code==="ar"||code==="ckb"?"rtl":"ltr");
  article.removeAttribute("data-dar-no-translate");
  var locNow=manifest&&manifest.locales[code];
  var heading=article.querySelector("h2");
  if(heading&&locNow&&locNow.title){
    heading.setAttribute("data-dar-no-translate","neu-in-dar");
    heading.textContent=locNow.title;
  }
  var statement=article.querySelector(".post-aussage-text");
  if(statement&&locNow&&locNow.statement){
    statement.setAttribute("data-dar-no-translate","neu-in-dar");
    statement.innerHTML=escHtml(locNow.statement).replace(/\n/g,"<br>");
  }
  var fazit=article.querySelector(".post-fazit-body");
  if(fazit&&locNow&&typeof locNow.conclusion==="string"){
    fazit.setAttribute("data-dar-no-translate","neu-in-dar");
    fazit.innerHTML=escHtml(locNow.conclusion).replace(/\n/g,"<br>");
  }
  var speaker=article.querySelector(".post-reader-speaker__name");
  if(speaker){
    speaker.setAttribute("data-dar-no-translate","neu-in-dar");
    speaker.textContent=(locNow&&locNow.speaker)||"DĀR AL TAWḤĪD";
  }
  var honorific=article.querySelector(".post-reader-speaker .honorific");
  if(honorific){
    honorific.remove();
    if(!honorificTimer)honorificTimer=w.setTimeout(function(){honorificTimer=0;paintNewsPost()},280);
  }
  article.querySelectorAll("a.post-beleg-link").forEach(function(link){
    var href=String(link.getAttribute("href")||"");
    var hash=href.indexOf("#")>=0?href.slice(href.indexOf("#")):"";
    if(hash==="#hadith"||hash==="#quran"||hash==="#maenner"||hash==="#frauen-kern"){
      link.setAttribute("href",hash);
      link.removeAttribute("target");
      link.removeAttribute("rel");
    }
  });
  var loc=manifest&&manifest.locales[code];
  var atharLabel=loc&&Array.isArray(loc.links)&&loc.links[1]&&loc.links[1].label;
  if(atharLabel){
    var belege=[].slice.call(article.querySelectorAll("a.post-beleg-link"));
    var hasAthar=belege.some(function(link){return String(link.textContent||"").indexOf(atharLabel)>=0});
    var hadithLink=belege.find(function(link){return String(link.getAttribute("href")||"")==="#hadith"});
    if(!hasAthar&&hadithLink&&hadithLink.parentNode){
      var clone=hadithLink.cloneNode(true);
      var suffix=String(hadithLink.textContent||"");
      var cut=suffix.indexOf("·");
      clone.textContent=atharLabel+(cut>=0?suffix.slice(cut-1):"");
      clone.setAttribute("href","#hadith");
      clone.removeAttribute("target");
      clone.removeAttribute("rel");
      hadithLink.parentNode.insertBefore(clone,hadithLink.nextSibling);
    }
  }
}
function sync(){
  scheduled=false;
  if(!manifest)return;
  if(applyPost())rerender();
  paintNewsPost();
  w.setTimeout(paintNewsPost,320);
  w.setTimeout(paintNewsPost,1200);
}
function schedule(){
  if(scheduled)return;scheduled=true;
  w.requestAnimationFrame(sync);
}
function readManifest(){
  return fetch(URI,{cache:"no-store",credentials:"same-origin"}).then(function(res){
    if(!res.ok)throw Error("news locales HTTP "+res.status);
    return res.json();
  }).then(function(doc){
    if(doc.contentId!=="post:"+ID||!doc.locales)throw Error("news locale ID mismatch");
    for(var i=0;i<CODES.length;i++){
      var lc=doc.locales[CODES[i]];
      if(!lc||typeof lc.title!=="string"||typeof lc.statement!=="string")throw Error("Incomplete news translation "+CODES[i]);
    }
    manifest=doc;schedule();
  }).catch(function(error){console.warn("DAR news locale fallback: original German",error)});
}
d.addEventListener("change",function(e){if(e.target&&e.target.matches&&e.target.matches("select,input,[data-language],[data-locale]"))schedule()},true);
d.addEventListener("click",function(e){if(e.target&&e.target.closest&&e.target.closest("[data-language],[data-locale],[data-lang],[data-ui-language]"))schedule()},true);
["storage","popstate","hashchange","pageshow","dar-adult-locale-changed","dar:locale-changed"].forEach(function(ev){w.addEventListener(ev,schedule)});
d.addEventListener("dar:view-rendered",schedule);
function observe(){
  var root=d.getElementById("appView")||d.body;
  if(!root)return;
  new MutationObserver(function(){schedule()}).observe(root,{childList:true,subtree:true});
}
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",function(){observe();readManifest()},{once:true});
else{observe();readManifest()}
})(window,document);
