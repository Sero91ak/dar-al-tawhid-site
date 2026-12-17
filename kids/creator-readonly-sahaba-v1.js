/* KIDS TEST only: PIN-accessed read-only preview; no audio or visitor data changes. */
(() => {
"use strict";
if(location.hostname!=="dar-al-tawhid-kids-creator.sero91ak.workers.dev")return;
const collection=document.currentScript?.dataset.kidsCollection;
const female=collection==="sahabiyyat-additional",salaf=collection==="salaf-additional";
const KEY=salaf?"salaf-additional":female?"sahabiyyat-additional":"sahaba-additional",expected=salaf?3:female?6:19;
const prefix=salaf?"creatorSalaf":female?"creatorSahabiyyat":"creatorSahaba",guard=salaf?"__kidsCreatorReadOnlySalafV1":female?"__kidsCreatorReadOnlyWomenV1":"__kidsCreatorReadOnlyV1";
const datasetKey=prefix+"Id",cardSelector=salaf?"[data-creator-salaf-id]":female?"[data-creator-sahabiyyat-id]":"[data-creator-sahaba-id]";
if(window[guard])return;window[guard]=true;
const $=s=>document.querySelector(s), id=prefix+"Access";
const DB="kids-creator-private-reading-v1", STORE="packages";
let records=[],entry,button,page,body,heading,sub,back,holder,detail,detailScroll,detailBack,prior=null,current=null,returnScroll=0,localRevision=0;
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
const norm=s=>String(s||"").normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^a-z\p{Script=Arabic}0-9]/gu,"");
const salute="As-Salāmu ʿalaykum wa Raḥmatullāhi wa Barakātuh.";
const outro="Und Allah, subḥānahu wa taʿālā, weiß es am besten.\n\nMöge Allah, subḥānahu wa taʿālā, uns nützliches Wissen schenken, euren Īmān stärken und euch al-Firdaws al-Aʿlā, die höchste Stufe des Paradieses schenken.\n\n"+salute;
const safeImg=s=>typeof s==="string"&&/^data:image\/(?:webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(s)&&s.length<1500000;
function safeSourceURL(value){return typeof value==="string"&&/^https:\/\/(?:sunnah\.com\/(?:bukhari|muslim|tirmidhi|abudawud|nasai|ibnmajah|malik|ahmad):[0-9]+[a-z]?|quran\.com\/[0-9]{1,3}\/[0-9]{1,3})$/.test(value)&&value.trim()===value?value:"";}
const keysFor=x=>[x.name,x.nameAr,x.person,...(Array.isArray(x.aliases)?x.aliases:[])].map(norm).filter(Boolean);
const textFor=x=>x.masterStoryText||x.voiceScript||x.text||x.scripts?.["6-8"]||"";
function knownRows(d){if(Array.isArray(d?.items))return d.items;if(Array.isArray(d?.categories)&&d.categories.every(c=>Array.isArray(c.lessons)))return d.categories.flatMap(c=>c.lessons);throw Error("Bestandsprüfung unvollständig.");}
function sortRows(items){return [...items].sort((a,b)=>(Number(a.eraOrder)||999)-(Number(b.eraOrder)||999)||(Number(a.displayOrder)||999)-(Number(b.displayOrder)||999)||a.id.localeCompare(b.id));}
async function validate(p){
 if(p?.schema!=="kids-creator-private-reading-v1"||p?.category?.id!==KEY||!Array.isArray(p.items)||!p.items.length||p.items.length>100)throw Error("Ungültiges Testpaket.");
 const urls=["mubashshirun-stories.json","sahabiyyat-stories.json","salaf-library-v1.json","prophet-stories.json","stories-authentic.json","short-stories-voice.json","deen-lessons.json","deen-curriculum-v1.json"];
 const known=(await Promise.all(urls.map(async path=>{const r=await fetch("/kids/data/"+path,{cache:"no-store"});if(!r.ok)throw Error("Bestandsprüfung nicht verfügbar: "+path);return knownRows(await r.json());}))).flat();
 const keys=new Set(known.flatMap(x=>[norm(x.id),...keysFor(x)]).filter(Boolean)),texts=new Set(known.map(x=>norm(textFor(x))).filter(Boolean)),images=new Set();
 const result=[];
 for(const x of p.items){
  const n=norm(x.name),a=norm(x.nameAr),k=norm(x.id),t=String(x.masterStoryText||"").trim(),tn=norm(t),aliases=keysFor(x);
  if(!/^[a-z0-9-]+$/.test(x.id)||!n||!t.startsWith(salute)||!t.endsWith(outro)||t.split(salute).length!==3||!Array.isArray(x.sourceRefs)||!x.sourceRefs.length||x.sourceRefs.some(v=>typeof v!=="string"||!v.trim())||x.audioStatus!=="not-produced"||x.readOnly!==true||x.audio||x.audioUrl||x.audioMaster)throw Error("Text-/Quellen-/Audio-Regel verletzt: "+(x.name||x.id));
  if(x.storyType==="biography"&&t.split(/\s+/).length<850)throw Error("Biografie unter 850 Wörtern: "+x.name);
  if(keys.has(k)||aliases.some(v=>keys.has(v))||texts.has(tn)||[k,n,a,...aliases].some(v=>["abuhurayrah","abuhurayrahaddawsi","abuhuraira","أبوهريرة","ابوهريرة"].includes(v)))throw Error("Duplikat: "+x.name);
  if(!Array.isArray(x.sourceLinks)||!x.sourceLinks.length||x.sourceLinks.some(v=>!v||typeof v.label!=="string"||!v.label.trim()||!safeSourceURL(v.url)))throw Error("Ungültiger Quellenlink: "+x.name);
  if(!safeImg(x.artworkData))throw Error("Fehlendes oder ungültiges Bild: "+x.name);
  if(images.has(x.artworkData))throw Error("Doppeltes Bild: "+x.name);
  keys.add(k);aliases.forEach(v=>keys.add(v));texts.add(tn);images.add(x.artworkData);
  result.push(x);
 }
 return sortRows(result);
}
// Test-only fallback for rebuilt navigation nodes whose original click handler is missing.
// Never bypass a focus lock, an inert modal background, or a cancelled event.
function repairStoriesNavigation(doc,win,event){
 const button=event?.target?.closest?.('.bottom-nav .nav-btn[data-target="stories"]');
 if(!button||event.defaultPrevented||button.disabled||button.closest("[inert]")||button.getAttribute("aria-disabled")==="true"||win.DARKidsFocusLearning?.snapshot?.()?.locked)return false;
 const view=doc.getElementById("view-stories");
 if(!view||view.classList.contains("active")||typeof win.showTab!=="function")return false;
 win.showTab("stories");
 return view.classList.contains("active");
}
async function fetchPinCollection(pin,fetcher){
 if(typeof pin!=="string"||!/^\d{4}$/.test(pin))return {ok:false,error:"pin"};
 try{
  const endpoint=KEY==="salaf-additional"?"kids-creator-salaf-pin-v1":KEY==="sahabiyyat-additional"?"kids-creator-sahabiyyat-pin-v1":"kids-creator-reading-pin-v1";
  const r=await fetcher("https://djyfkttjbdraynuxrzno.supabase.co/functions/v1/"+endpoint,{
    method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({pin}),cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer"
  });
  if(r.status===403||r.status===401)return {ok:false,error:"pin"};
  if(!r.ok)return {ok:false,error:"server"};
  const pkg=await r.json();if(pkg?.schema!=="kids-creator-private-reading-v1"||pkg?.category?.id!==KEY||!Array.isArray(pkg.items)||pkg.items.length!==(KEY==="salaf-additional"?3:KEY==="sahabiyyat-additional"?6:19))return {ok:false,error:"incomplete"};
  return {ok:true,pkg};
 }catch{return {ok:false,error:"network"};}
}
function database(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(STORE))r.result.createObjectStore(STORE);};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
async function storage(op,value){const db=await database();try{return await new Promise((resolve,reject)=>{const tx=db.transaction(STORE,op==="get"?"readonly":"readwrite");const store=tx.objectStore(STORE),request=op==="get"?store.get(KEY):op==="put"?store.put(value,KEY):store.delete(KEY);let result;request.onsuccess=()=>{result=request.result};tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error("Speicherung abgebrochen."));});}finally{db.close();}}
function closeDetail(){if(!detail?.classList.contains("open"))return;detail.classList.remove("open");detail.setAttribute("aria-hidden","true");detailScroll.replaceChildren();page.removeAttribute("inert");page.setAttribute("aria-hidden","false");document.documentElement.classList.remove("ms-modal-open");const previous=current;current=null;body.scrollTop=returnScroll;Array.from(body.querySelectorAll(cardSelector)).find(b=>b.dataset[datasetKey]===previous?.id)?.focus();}
function close(){closeDetail();page.classList.remove("open");page.setAttribute("aria-hidden","true");if(prior){if(prior.inert===false)$(".app")?.removeAttribute("inert");if(prior.aria===null)$(".app")?.removeAttribute("aria-hidden");else $(".app")?.setAttribute("aria-hidden",prior.aria);prior=null;}document.documentElement.classList.remove("ms-library-open");entry?.focus();}
function fitCharacter(img){img.style.setProperty("object-fit","contain","important");img.style.setProperty("object-position","center","important");img.style.setProperty("padding","8px","important");img.style.setProperty("box-sizing","border-box","important");}
function showList(restore=false){
 current=null;heading.textContent=salaf?"Weitere Schätze der Salaf":female?"Weitere Ṣaḥābiyyāt":"Weitere Gefährten";sub.textContent=records.length+" Geschichten · nur Lesen";body.replaceChildren();
 let list=null,lastEra=null;
 for(const r of records){
  const era=r.eraLabel||(salaf?"Tābiʿūn · Ausgewählte authentische Überlieferungen":female?"Ausgewählte authentisch belegte Erlebnisse":"Historische Einordnung in Prüfung");
  if(era!==lastEra){body.append(el("h3","ms-row-kicker",era));list=el("div","ms-list");body.append(list);lastEra=era;}
  const b=el("button","ms-story-row");b.type="button";b.dataset[datasetKey]=r.id;
  const art=el("span","ms-row-visual");art.setAttribute("aria-hidden","true");
  const img=el("img");img.src=r.artworkData;img.alt="";img.loading="lazy";img.decoding="async";fitCharacter(img);art.append(img);
  const copy=el("span","ms-row-copy"),arabic=el("span","ms-row-ar",[r.nameAr,r.honorific].filter(Boolean).join(" "));arabic.dir="rtl";
  copy.append(el("strong","ms-row-title",r.name),arabic,el("span","ms-row-summary",r.summary||r.title),el("span","ms-row-summary","Lesezeit ca. "+Math.max(1,Math.ceil(r.masterStoryText.split(/\s+/).length/120))+" Min. · nur Lesen"));
  b.append(art,copy);b.addEventListener("click",()=>showStory(r));list.append(b);
 }
 body.scrollTop=restore?returnScroll:0;back.setAttribute("aria-label","Zurück zu Geschichten");
}
function showStory(r){
 if(!r||!page.classList.contains("open"))return;
 returnScroll=body.scrollTop;current=r;detailScroll.replaceChildren();
 const hero=el("header","ms-detail-hero"),img=el("img","ms-detail-image");img.src=r.artworkData;img.alt="Historische Lernillustration, kein belegtes Porträt";fitCharacter(img);hero.append(img,el("span","ms-detail-shade"));
 const copy=el("div","ms-detail-copy"),ar=el("div","ms-ar",[r.nameAr,r.honorific].filter(Boolean).join(" "));ar.dir="rtl";
 const meta=el("div","ms-meta");meta.append(el("span","","Lesezeit ca. "+Math.max(1,Math.ceil(r.masterStoryText.split(/\s+/).length/120))+" Min."),el("span","","Noch nicht vertont"));
 copy.append(el("div","ms-detail-kicker",salaf?"SALAF · AUSGEWÄHLTE ÜBERLIEFERUNGEN":female?"ṢAḤĀBIYYAH · AUSGEWÄHLTE ERLEBNISSE":"ṢAḤĀBĪ · AUSGEWÄHLTE ERLEBNISSE"),el("h2","",r.name),ar,el("p","",r.summary||r.title),meta);hero.append(copy);
 const content=el("div","ms-body");content.append(el("div","ms-visual-disclaimer",r.visualDisclaimer||"Historische Illustration, kein belegtes Porträt."));
 const modes=el("div","ms-detail-modes"),read=el("button","active","Lesen");read.type="button";read.setAttribute("aria-pressed","true");read.addEventListener("click",()=>article.scrollIntoView({block:"start"}));modes.append(read);content.append(modes);
 const grid=el("div","ms-profile-grid");
 for(const [label,value] of [["WAS LERNEN WIR?",r.trait],["HISTORISCHE EINORDNUNG",r.episodePeriod],["DIE GESCHICHTE",r.title]]){if(!value)continue;const section=el("section");section.append(el("small","",label),el("span","",value));grid.append(section);}
 content.append(grid);
 if(r.artworkStatus==="character-draft-replacement-required")content.append(el("p","ms-visual-disclaimer","Interner Bildprüfhinweis: neues Ganzkörpermotiv erforderlich."));
 const article=el("article","ms-read");article.hidden=false;for(const p of r.masterStoryText.split(/\n{2,}/))article.append(el("p","",p));content.append(article);
 const sources=el("section","ms-sources");sources.append(el("strong","","GEPRÜFTE QUELLEN"));for(const ref of r.sourceRefs)sources.append(el("span","ms-source-ref",ref));
 const links=(r.sourceLinks||[]).filter(v=>safeSourceURL(v.url));if(links.length){const details=el("details");details.append(el("summary","","Originalfundstellen anzeigen"));for(const link of links){const p=el("p","ms-source-ref",link.label),address=el("span","",safeSourceURL(link.url));address.style.cssText="display:block;overflow-wrap:anywhere;user-select:text;-webkit-user-select:text;font-size:12px";p.append(address);details.append(p);}sources.append(details);}
 content.append(sources);detailScroll.append(hero,content);
 page.setAttribute("inert","");page.setAttribute("aria-hidden","true");detail.classList.add("open");detail.setAttribute("aria-hidden","false");document.documentElement.classList.add("ms-modal-open");detailScroll.scrollTop=0;detailBack.focus();
}
function open(){
 if(page.classList.contains("open"))return;
 const app=$(".app");if(app?.hasAttribute("inert")||window.DARKidsFocusLearning?.snapshot?.()?.locked)return;
 prior={inert:!!app?.hasAttribute("inert"),aria:app?.getAttribute("aria-hidden")??null};app?.setAttribute("inert","");app?.setAttribute("aria-hidden","true");
 document.documentElement.classList.add("ms-library-open");page.classList.add("open");page.setAttribute("aria-hidden","false");showList();back.focus();
}
function attachAfter(anchor,node){if(!anchor||!node||anchor.nextElementSibling===node)return false;anchor.insertAdjacentElement("afterend",node);return true;}
function mount(){
 const anchor=salaf?$("#creatorSahabiyyatAccess"):female?$("#creatorSahabaAccess"):($("#syEntry")||$("#msEntry"));if(!anchor)return;
 if(entry){attachAfter(anchor,entry);attachAfter(entry,holder);if(page&&!page.isConnected)document.body.append(page);if(detail&&!detail.isConnected)document.body.append(detail);return;}
 holder=el("div");holder.id=id;
 const form=el("form");form.style.cssText="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:12px 0";
 const label=el("label","","KIDS TEST · Zugang");label.htmlFor=id+"Pin";
 const pinInput=el("input");pinInput.id=id+"Pin";pinInput.type="password";pinInput.inputMode="numeric";pinInput.autocomplete="off";pinInput.maxLength=4;pinInput.minLength=4;pinInput.pattern="[0-9]{4}";pinInput.required=true;pinInput.placeholder="PIN";pinInput.setAttribute("aria-label","Test-PIN");pinInput.style.cssText="min-height:44px;width:92px;max-width:100%;border:1px solid currentColor;border-radius:12px;padding:8px;font-size:16px;background:transparent;color:inherit";
 button=el("button","ms-back","Öffnen");button.type="submit";button.style.cssText="width:auto;height:auto;min-height:44px;padding:8px 14px";form.append(label,pinInput,button);
 const status=el("p","ms-visual-disclaimer","Test-PIN eingeben · kein Elternkonto erforderlich.");status.setAttribute("aria-live","polite");
 entry=el("button",female?"ms-entry sy-entry":"ms-entry");entry.id=prefix+"Entry";entry.type="button";
 const art=el("span","ms-entry-bg"),img=el("img");img.alt="";img.src=salaf?"/kids/assets/salaf/topics-v1380/ilm.jpg":female?"/kids/assets/stories-home/sahabiyyat-v1133.webp?v=1136":"/kids/assets/stories-home/sahaba-v1133.webp?v=1136";art.append(img);
 const copy=el("span","ms-entry-copy");copy.append(el("span","ms-entry-kicker","KIDS TEST · LESEN"),el("strong","",salaf?"Weitere Schätze der Salaf":female?"Weitere Ṣaḥābiyyāt":"Weitere Gefährten des Propheten ﷺ"));const count=el("span","",expected+" Geschichten · Testzugang");copy.append(count);entry.append(art,copy);entry.addEventListener("click",()=>{if(records.length)open();else{holder.hidden=false;pinInput.focus();}});
 holder.hidden=true;holder.append(form,status);attachAfter(anchor,entry);attachAfter(entry,holder);
 page=el("section",female?"ms-library-page sy-library-page":"ms-library-page");page.id=prefix+"LibraryPage";page.setAttribute("aria-hidden","true");page.setAttribute("role","dialog");page.setAttribute("aria-modal","true");page.style.zIndex="125";
 const nav=el("div","ms-library-nav");back=el("button","ms-back","‹");back.id=prefix+"Back";back.type="button";back.addEventListener("click",close);const copy2=el("div");heading=el("strong");sub=el("span");copy2.append(heading,sub);nav.append(back,copy2);body=el("div","ms-library-scroll");body.style.flex="1";body.style.minHeight="0";page.append(nav,body);document.body.append(page);
 detail=el("div","ms-modal");detail.id=prefix+"Modal";detail.setAttribute("aria-hidden","true");const sheet=el("div","ms-sheet");sheet.setAttribute("role","dialog");sheet.setAttribute("aria-modal","true");detailBack=el("button","ms-close","‹");detailBack.id=prefix+"Close";detailBack.type="button";detailBack.setAttribute("aria-label","Zurück zur Sammlung");detailBack.addEventListener("click",closeDetail);detailScroll=el("div","ms-scroll");sheet.append(detailBack,detailScroll);detail.append(sheet);document.body.append(detail);
 page.addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();close();}});detail.addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();closeDetail();}});
 function apply(next){records=next;count.textContent=records.length?records.length+" Geschichten · nur Lesen":expected+" Geschichten · Testzugang";}
 function conceal(){if(page.classList.contains("open"))close();body.replaceChildren();heading.textContent="";sub.textContent="";current=null;apply([]);}
 const PIN_KEY="dar-kids-creator-preview-pin-017";
 let remembered="";
 try{remembered=sessionStorage.getItem(PIN_KEY)||"";}catch{}
 function remember(pin){remembered=pin;try{if(pin)sessionStorage.setItem(PIN_KEY,pin);else sessionStorage.removeItem(PIN_KEY);}catch{}}
 function showForm(show){form.hidden=!show;form.style.display=show?"flex":"none";}
 async function refresh(pin,manual=false){
  const rev=++localRevision;conceal();holder.hidden=false;showForm(true);button.disabled=true;pinInput.disabled=true;status.textContent="Testgeschichten werden geladen …";
  try{
   const result=await fetchPinCollection(pin,fetch);if(rev!==localRevision)return;
   if(!result.ok){
    if(result.error==="pin")remember("");
    status.textContent=result.error==="pin"?"PIN nicht korrekt. Bitte erneut eingeben.":"Testgeschichten konnten noch nicht vollständig geladen werden. Bitte erneut versuchen.";
    return;
   }
   const next=await validate(result.pkg);
   if(rev!==localRevision)return;
   if(next.length!==expected)throw Error("Sammlung unvollständig.");
   remember(pin);apply(next);showForm(false);holder.hidden=true;status.textContent=expected+" Geschichten · noch nicht vertont.";
   if(manual){window.dispatchEvent(new CustomEvent("dar-kids-creator-pin-ready",{detail:{collection:KEY}}));open();}
  }catch(e){if(rev===localRevision){conceal();status.textContent="Testgeschichten nicht geladen: "+e.message;}}
  finally{if(rev===localRevision){button.disabled=false;pinInput.disabled=false;pinInput.value="";}}
 }
 form.addEventListener("submit",e=>{e.preventDefault();refresh(pinInput.value.trim(),true);});
 window.addEventListener("dar-kids-creator-pin-ready",e=>{
  if(e.detail?.collection===KEY||records.length)return;
  let pin="";try{pin=sessionStorage.getItem(PIN_KEY)||"";}catch{}
  if(/^\d{4}$/.test(pin))refresh(pin);
 });
 window.addEventListener("pagehide",()=>{++localRevision;conceal();});
 window.addEventListener("pageshow",e=>{if(e.persisted){if(/^\d{4}$/.test(remembered))refresh(remembered);else{showForm(true);button.disabled=false;pinInput.disabled=false;status.textContent="Test-PIN eingeben · kein Elternkonto erforderlich.";}}});
 window[salaf?"DARKidsCreatorSalaf":female?"DARKidsCreatorSahabiyyat":"DARKidsCreatorSahaba"]={id:KEY,openLibrary:()=>entry.click(),open:(id)=>{const item=records.find(r=>r.id===id);if(!item)return false;open();if(!page.classList.contains("open"))return false;showStory(item);return true;}};
 if(/^\d{4}$/.test(remembered))refresh(remembered);
}

if(!female&&!salaf)document.addEventListener("click",event=>repairStoriesNavigation(document,window,event));
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
new MutationObserver(mount).observe(document.documentElement,{childList:true,subtree:true});
})();