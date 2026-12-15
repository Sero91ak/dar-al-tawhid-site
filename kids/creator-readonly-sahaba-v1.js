/* KIDS TEST only: PIN-accessed read-only preview; no audio or visitor data changes. */
(() => {
"use strict";
if(location.hostname!=="dar-al-tawhid-kids-creator.sero91ak.workers.dev")return;
if(window.__kidsCreatorReadOnlyV1)return;window.__kidsCreatorReadOnlyV1=true;
const $=s=>document.querySelector(s), id="kidsCreatorReadOnly";
const DB="kids-creator-private-reading-v1", STORE="packages", KEY="sahaba-additional";
let records=[],entry,button,page,body,heading,sub,back,holder,prior=null,current=null,returnScroll=0,localRevision=0;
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
  const r=await fetcher("https://djyfkttjbdraynuxrzno.supabase.co/functions/v1/kids-creator-reading-pin-v1",{
    method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({pin}),cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer"
  });
  if(r.status===403||r.status===401)return {ok:false,error:"pin"};
  if(!r.ok)return {ok:false,error:"server"};
  const pkg=await r.json();if(pkg?.schema!=="kids-creator-private-reading-v1"||pkg?.category?.id!==KEY||!Array.isArray(pkg.items)||pkg.items.length!==19)return {ok:false,error:"incomplete"};
  return {ok:true,pkg};
 }catch{return {ok:false,error:"network"};}
}
function database(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(STORE))r.result.createObjectStore(STORE);};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
async function storage(op,value){const db=await database();try{return await new Promise((resolve,reject)=>{const tx=db.transaction(STORE,op==="get"?"readonly":"readwrite");const store=tx.objectStore(STORE),request=op==="get"?store.get(KEY):op==="put"?store.put(value,KEY):store.delete(KEY);let result;request.onsuccess=()=>{result=request.result};tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error("Speicherung abgebrochen."));});}finally{db.close();}}
function close(){page.classList.remove("open");page.setAttribute("aria-hidden","true");if(prior){if(prior.inert===false)$(".app")?.removeAttribute("inert");if(prior.aria===null)$(".app")?.removeAttribute("aria-hidden");else $(".app")?.setAttribute("aria-hidden",prior.aria);prior=null;}document.documentElement.classList.remove("ms-library-open");(entry?.hidden?button:entry)?.focus();}
function fitCharacter(img){img.style.setProperty("object-fit","contain","important");img.style.setProperty("object-position","center","important");img.style.setProperty("padding","8px","important");img.style.setProperty("box-sizing","border-box","important");}
function showList(restore=false){current=null;heading.textContent="Weitere Gefährten";sub.textContent=records.length+" Geschichten · nur Lesen";body.replaceChildren();let list=null,lastEra=null;for(const r of records){const era=r.eraLabel||"Historische Einordnung in Prüfung";if(era!==lastEra){body.append(el("h3","ms-row-kicker",era));list=el("div","ms-list");body.append(list);lastEra=era;}const b=el("button","ms-story-row");b.type="button";const art=el("span","ms-row-visual");if(r.artworkData){const img=el("img");img.src=r.artworkData;img.alt="";img.loading="lazy";fitCharacter(img);art.append(img);}const copy=el("span","ms-row-copy");copy.append(el("strong","ms-row-title",r.name),el("span","ms-row-ar",[r.nameAr,r.honorific].filter(Boolean).join(" ")),el("span","ms-row-summary",r.title),el("span","ms-row-summary",r.eraLabel||"Historische Einordnung in Prüfung"),el("span","ms-row-summary","Lesezeit ca. "+Math.max(1,Math.ceil(r.masterStoryText.split(/\s+/).length/120))+" Min. · nur Lesen"));const go=el("span","ms-row-go","›");go.setAttribute("aria-hidden","true");b.append(art,copy,go);b.addEventListener("click",()=>showStory(r));list.append(b);}body.scrollTop=restore?returnScroll:0;back.setAttribute("aria-label","Zurück zur Bibliothek");}
function showStory(r){returnScroll=body.scrollTop;current=r;heading.textContent=r.name;sub.textContent=r.title;body.replaceChildren();if(r.artworkData){const img=el("img");img.src=r.artworkData;img.alt="Historischer Bildentwurf, kein belegtes Porträt";img.style.cssText="display:block;width:100%;max-height:55vh;object-fit:contain;padding:8px;box-sizing:border-box;border-radius:16px";body.append(img);}body.append(el("h2","",r.title));if(r.episodePeriod){const context=el("section","ms-sources");context.append(el("strong","","HISTORISCHE EINORDNUNG"),el("p","ms-source-ref",r.episodePeriod));body.append(context);}body.append(el("p","ms-visual-disclaimer",r.visualDisclaimer||"Historische Illustration, kein belegtes Porträt."));if(r.artworkStatus==="character-draft-replacement-required")body.append(el("p","ms-visual-disclaimer","Interner Bildprüfhinweis: neues Ganzkörpermotiv erforderlich."));const article=el("article","ms-read");article.hidden=false;for(const p of r.masterStoryText.split(/\n{2,}/))article.append(el("p","",p));body.append(article);const sources=el("section","ms-sources");sources.append(el("strong","","QUELLEN"));for(const s of r.sourceRefs)sources.append(el("p","ms-source-ref",s));const links=(r.sourceLinks||[]).filter(v=>safeSourceURL(v.url));if(links.length){const details=el("details");details.append(el("summary","","Originalfundstellen anzeigen"));for(const link of links){const p=el("p","ms-source-ref",link.label);const address=el("span","",safeSourceURL(link.url));address.style.cssText="display:block;overflow-wrap:anywhere;user-select:text;-webkit-user-select:text;font-size:12px";p.append(address);details.append(p);}sources.append(details);}body.append(sources,el("p","ms-visual-disclaimer","Interner Lesetest · noch nicht vertont."));body.scrollTop=0;back.setAttribute("aria-label","Zurück zur Sammlung");}
function open(){if(!records.length||page.classList.contains("open"))return;const app=$(".app");prior={inert:!!app?.hasAttribute("inert"),aria:app?.getAttribute("aria-hidden")??null};app?.setAttribute("inert","");app?.setAttribute("aria-hidden","true");document.documentElement.classList.add("ms-library-open");page.classList.add("open");page.setAttribute("aria-hidden","false");showList();back.focus();}
function attachAfter(anchor,node){if(!anchor||!node||anchor.nextElementSibling===node)return false;anchor.insertAdjacentElement("afterend",node);return true;}
function mount(){
 const anchor=$("#msEntry");if(!anchor)return;
 if(entry){attachAfter(anchor,holder);if(page&&!page.isConnected)document.body.append(page);return;}
 holder=el("div");holder.id=id;
 const form=el("form");form.style.cssText="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:12px 0";
 const label=el("label","","KIDS TEST · Zugang");label.htmlFor=id+"Pin";
 const pinInput=el("input");pinInput.id=id+"Pin";pinInput.type="password";pinInput.inputMode="numeric";pinInput.autocomplete="off";pinInput.maxLength=4;pinInput.minLength=4;pinInput.pattern="[0-9]{4}";pinInput.required=true;pinInput.placeholder="PIN";pinInput.setAttribute("aria-label","Test-PIN");pinInput.style.cssText="min-height:44px;width:92px;max-width:100%;border:1px solid currentColor;border-radius:12px;padding:8px;font-size:16px;background:transparent;color:inherit";
 button=el("button","ms-back","Öffnen");button.type="submit";button.style.cssText="width:auto;height:auto;min-height:44px;padding:8px 14px";form.append(label,pinInput,button);
 const status=el("p","ms-visual-disclaimer","Test-PIN eingeben · kein Elternkonto erforderlich.");status.setAttribute("aria-live","polite");
 entry=el("button","ms-entry");entry.type="button";entry.hidden=true;entry.style.display="none";
 const art=el("span","ms-entry-bg"),img=el("img");img.alt="";art.append(img);
 const copy=el("span","ms-entry-copy");copy.append(el("span","ms-entry-kicker","KIDS TEST · LESEN"),el("strong","","Weitere Gefährten des Propheten ﷺ"));const count=el("span");copy.append(count);entry.append(art,copy);entry.addEventListener("click",open);
 holder.append(entry,form,status);attachAfter(anchor,holder);
 page=el("section","ms-library-page");page.id=id+"Page";page.setAttribute("aria-hidden","true");page.setAttribute("role","dialog");page.setAttribute("aria-modal","true");page.style.zIndex="125";
 const nav=el("div","ms-library-nav");back=el("button","ms-back","‹");back.type="button";back.addEventListener("click",()=>current?showList(true):close());const copy2=el("div");heading=el("strong");sub=el("span");copy2.append(heading,sub);nav.append(back,copy2);body=el("div","ms-library-scroll");body.style.flex="1";body.style.minHeight="0";page.append(nav,body);document.body.append(page);
 page.addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();current?showList(true):close();}});
 function apply(next){records=next;count.textContent=records.length+" Geschichten · nur Lesen";if(records[0]?.artworkData)img.src=records[0].artworkData;else img.removeAttribute("src");entry.hidden=!records.length;entry.style.display=records.length?"":"none";}
 function conceal(){if(page.classList.contains("open"))close();body.replaceChildren();heading.textContent="";sub.textContent="";current=null;apply([]);}
 const PIN_KEY="dar-kids-creator-preview-pin-017";
 let remembered="";
 try{remembered=sessionStorage.getItem(PIN_KEY)||"";}catch{}
 function remember(pin){remembered=pin;try{if(pin)sessionStorage.setItem(PIN_KEY,pin);else sessionStorage.removeItem(PIN_KEY);}catch{}}
 function showForm(show){form.hidden=!show;form.style.display=show?"flex":"none";}
 async function refresh(pin){
  const rev=++localRevision;conceal();showForm(true);button.disabled=true;pinInput.disabled=true;status.textContent="Testgeschichten werden geladen …";
  try{
   const result=await fetchPinCollection(pin,fetch);if(rev!==localRevision)return;
   if(!result.ok){
    if(result.error==="pin")remember("");
    status.textContent=result.error==="pin"?"PIN nicht korrekt. Bitte erneut eingeben.":"Testgeschichten konnten noch nicht vollständig geladen werden. Bitte erneut versuchen.";
    return;
   }
   const next=await validate(result.pkg);
   if(rev!==localRevision)return;
   if(next.length!==19)throw Error("Sammlung unvollständig.");
   remember(pin);apply(next);showForm(false);status.textContent="19 Geschichten · noch nicht vertont.";
  }catch(e){if(rev===localRevision){conceal();status.textContent="Testgeschichten nicht geladen: "+e.message;}}
  finally{if(rev===localRevision){button.disabled=false;pinInput.disabled=false;pinInput.value="";}}
 }
 form.addEventListener("submit",e=>{e.preventDefault();refresh(pinInput.value.trim());});
 window.addEventListener("pagehide",()=>{++localRevision;conceal();});
 window.addEventListener("pageshow",e=>{if(e.persisted){if(/^\d{4}$/.test(remembered))refresh(remembered);else{showForm(true);button.disabled=false;pinInput.disabled=false;status.textContent="Test-PIN eingeben · kein Elternkonto erforderlich.";}}});
 if(/^\d{4}$/.test(remembered))refresh(remembered);
}

document.addEventListener("click",event=>repairStoriesNavigation(document,window,event));
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
new MutationObserver(mount).observe(document.documentElement,{childList:true,subtree:true});
})();