/* KIDS_PRAYER_V1: parent-controlled prayer-time reminders for the native TAWHID KIDS iOS app.
   - Runs ONLY inside the native app (message handler "darKidsPush"); in a normal browser nothing is shown.
   - Opens only after the parent gate. No network request, no third-party script.
   - The place (city or device location) and the choices stay on this device; the notifications are
     local iOS notifications that the app schedules itself. Nothing is sent to a server or push service.
   - Times are calculated natively with the same method as the Kids home screen / main app. */
(function(){
"use strict";
if(window.DARKidsPrayerPush)return;
var bridge=function(){try{return window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.darKidsPush||null}catch(e){return null}};
if(!bridge())return;
var STORE="darkids_kids_prayer_place_v1";
var KEYS=["fajr","dhuhr","asr","maghrib","isha"];
var NAMES={fajr:"Fajr",dhuhr:"Dhuhr",asr:"ʿAṣr",maghrib:"Maghrib",isha:"ʿIshāʾ"};
var LABELS={fajr:"Morgengebet",dhuhr:"Mittagsgebet",asr:"Nachmittagsgebet",maghrib:"Abendgebet",isha:"Nachtgebet"};
var ADV=[[0,"Nur zur Gebetszeit"],[5,"Zusätzlich 5 Minuten vorher"],[10,"Zusätzlich 10 Minuten vorher"],[15,"Zusätzlich 15 Minuten vorher"]];
/* Example texts (variant 0). The device rotates 3 variants per prayer; emojis are for notifications only. */
var PREVIEW={
 fajr:{now:["Zeit für Fajr 🌤️","Das Morgengebet beginnt jetzt. Mach Wuḍūʾ und komm zur Gebetsmatte. 🕌"],before:["Gleich ist Fajr 🌤️","In {min} beginnt das Morgengebet. Mach schon Wuḍūʾ, dann bist du bereit. 🕌"]},
 dhuhr:{now:["Zeit für Dhuhr ☀️","Das Mittagsgebet beginnt jetzt. Mach Wuḍūʾ und komm zur Gebetsmatte. 🕌"],before:["Gleich ist Dhuhr ☀️","In {min} beginnt das Mittagsgebet. Mach schon Wuḍūʾ, dann bist du bereit. 🕌"]},
 asr:{now:["Zeit für ʿAṣr 🌞","Das Nachmittagsgebet beginnt jetzt. Mach Wuḍūʾ und komm zur Gebetsmatte. 🕌"],before:["Gleich ist ʿAṣr 🌞","In {min} beginnt das Nachmittagsgebet. Mach schon Wuḍūʾ, dann bist du bereit. 🕌"]},
 maghrib:{now:["Zeit für Maghrib 🌥️","Die Sonne ist untergegangen. Mach Wuḍūʾ und komm zur Gebetsmatte. 🕌"],before:["Gleich ist Maghrib 🌥️","In {min} geht die Sonne unter und Maghrib beginnt. Mach schon Wuḍūʾ. 🕌"]},
 isha:{now:["Zeit für ʿIshāʾ 🌙","Das Nachtgebet beginnt jetzt. Mach Wuḍūʾ und komm zur Gebetsmatte. 🕌"],before:["Gleich ist ʿIshāʾ 🌙","In {min} beginnt das Nachtgebet. Mach schon Wuḍūʾ, dann bist du bereit. 🕌"]}
};
function previewPhrase(n){return n===1?"1 Minute":n+" Minuten"}
function fillPreview(body,n){return String(body||"").replace("{min}",previewPhrase(n||5))}
var state={permission:"unknown",prefs:blank(),today:[],scheduled:0,place:null},opened=false,lastFocus=null,draft=null,searchTimer=null;
function blank(){var p={advance:0};KEYS.forEach(function(k){p[k]=false});return p}
function $(id){return document.getElementById(id)}
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
function send(action,extra){var b=bridge();if(!b)return false;var m={action:action};if(extra)for(var k in extra)m[k]=extra[k];try{b.postMessage(m);return true}catch(e){return false}}
function clean(p){
 p=p||{};var o={advance:[0,5,10,15].indexOf(Number(p.advance))>=0?Number(p.advance):0};
 KEYS.forEach(function(k){o[k]=p[k]===true});return o;
}
function active(p){return KEYS.filter(function(k){return p[k]}).length}
function say(t){var s=$("kppStatus");if(s)s.textContent=t}
function readPlace(){
 try{var p=JSON.parse(localStorage.getItem(STORE)||"null");
  if(p&&isFinite(+p.lat)&&isFinite(+p.lon)&&p.tz)return p}catch(e){}
 return state.place&&isFinite(+state.place.lat)?state.place:null;
}
function placeName(p){p=window.DARKidsLocalGeocode?.normalizePlace(p)||p;return p?(String(p.name||"Dein Ort").split(",")[0].trim()||"Dein Ort"):"Noch kein Ort gewählt"}
function permText(){
 switch(state.permission){
  case "granted":case "provisional":case "ephemeral":return "Mitteilungen sind auf diesem Gerät erlaubt.";
  case "denied":return "Mitteilungen sind in den iOS-Einstellungen ausgeschaltet. Bitte dort für TAWḤĪD KIDS erlauben.";
  case "notDetermined":return "Beim Speichern fragt iOS einmal, ob Mitteilungen erlaubt werden.";
  default:return "Status wird geprüft …";
 }
}
function todayLabel(p){
 try{return new Intl.DateTimeFormat("de-DE",{timeZone:p.tz,weekday:"long",day:"numeric",month:"long"}).format(new Date())}catch(e){return ""}
}
function refresh(){
 var cur=draft||state.prefs,entry=$("kppEntryStatus");
 if(entry){var n=active(state.prefs);entry.textContent=n?(n===1?"1 Gebet aktiv":n+" Gebete aktiv"):"Noch nicht eingeschaltet"}
 if(!opened)return;
 KEYS.forEach(function(k){var c=$("kppPrayer_"+k);if(c)c.checked=cur[k]===true});
 var a=$("kppAdvance");if(a)a.value=String(cur.advance);
 var place=readPlace(),pn=$("kppPlace");if(pn)pn.textContent=placeName(place);
 var info=$("kppMethod");
 if(info)info.textContent=place?("Berechnung: "+(Number(place.angle)||12)+"° für Fajr und ʿIshāʾ, ʿAṣr "+(Number(place.asr)===2?"nach Ḥanafī":"Standard")+" – wie in der App."):"";
 var list=$("kppToday"),dl=$("kppDate");
 if(dl)dl.textContent=place?todayLabel(place):"";
 if(list){
  list.textContent="";
  KEYS.forEach(function(k){
   var row=state.today.filter(function(t){return t.key===k})[0],li=el("li","kpp-time-row");
   var nm=el("span","kpp-time-name");nm.append(el("strong","",NAMES[k]),el("small","",LABELS[k]));
   li.append(nm,el("time","",row&&row.time?row.time+" Uhr":"--:--"));list.append(li);
  });
 }
 var pe=$("kppPermission");if(pe)pe.textContent=permText();
 var os=$("kppOpenSettings");if(os)os.hidden=state.permission!=="denied";
 var te=$("kppTest");if(te)te.disabled=!(state.permission==="granted"||state.permission==="provisional"||state.permission==="ephemeral");
 var box=$("kppPreview");
 if(box){
  var key=KEYS.filter(function(k){return cur[k]})[0]||"fajr";
  var ex=PREVIEW[key],min=cur.advance||5,html="";
  html+="<strong>"+ex.now[0]+"</strong> "+ex.now[1];
  if(cur.advance>0) html+="<br><strong>"+ex.before[0]+"</strong> "+fillPreview(ex.before[1],min);
  box.innerHTML=html;
 }
}

/* Boy/girl colour world (same palettes as the rest of the app: .app[data-gender]). */
function kpThemeCss(){
 if(document.getElementById("kidsPushTheme"))return;
 var t=document.createElement("style");t.id="kidsPushTheme";
 t.textContent=[
 "[data-kp-theme]{--kp-accent:#e5c47d;--kp-acc:229,196,125;--kp-text:#f7efdc;--kp-field:#123447;--kp-on:#112536;--kp-panel:#0c2636;--kp-scrim:rgba(4,17,28,.78)}",
 "[data-kp-theme=\"girl\"]{--kp-accent:#f2b7c9;--kp-acc:242,183,201;--kp-text:#fff6f1;--kp-field:#482e58;--kp-on:#2a1a3c;--kp-panel:#2d1c40;--kp-scrim:rgba(26,12,40,.80)}"
 ].join("\n");
 document.head.appendChild(t);
}
function kpApplyTheme(){
 var a=document.querySelector(".app"),g=a&&a.getAttribute("data-gender")==="girl"?"girl":"boy";
 var n=document.querySelectorAll("#kidsPrayerEntry,#kidsPrayerSheet");
 for(var i=0;i<n.length;i++)if(n[i].getAttribute("data-kp-theme")!==g)n[i].setAttribute("data-kp-theme",g);
}
function kpWatchTheme(){
 kpThemeCss();kpApplyTheme();
 if(window.__kpThemeWatch)return;
 var a=document.querySelector(".app");if(!a||!window.MutationObserver)return;
 window.__kpThemeWatch=true;
 new MutationObserver(function(){try{window.dispatchEvent(new CustomEvent("dar-kids-kp-theme"))}catch(e){}}).observe(a,{attributes:true,attributeFilter:["data-gender"]});
}
window.addEventListener("dar-kids-kp-theme",kpApplyTheme);
function css(){
 if($("kidsPrayerPushStyle"))return;
 var st=el("style");st.id="kidsPrayerPushStyle";
 var S="#kidsPrayerSheet";
 st.textContent=[
 "#kidsPrayerEntry .kp-entry{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:12px;width:100%;min-height:64px;padding:14px 16px;border-radius:20px;cursor:pointer;background:rgba(255,255,255,.06);border:1px solid rgba(var(--kp-acc),.35);color:inherit;-webkit-tap-highlight-color:transparent}",
 "#kidsPrayerEntry .kp-entry:focus-visible{outline:3px solid var(--kp-accent);outline-offset:2px}",
 "#kidsPrayerEntry .kp-bell{flex:0 0 auto;display:grid;place-items:center;width:42px;height:42px;border-radius:14px;background:rgba(var(--kp-acc),.16);color:var(--kp-accent);font-size:20px}",
 "#kidsPrayerEntry .kp-copy{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px}",
 "#kidsPrayerEntry .kp-copy small{font-size:11px;letter-spacing:.08em;opacity:.75}",
 "#kidsPrayerEntry .kp-copy strong{font-size:clamp(15px,2.2dvh,18px)}",
 "#kidsPrayerEntry .kp-copy span{font-size:13px;opacity:.82;overflow-wrap:anywhere}",
 "#kidsPrayerEntry .kp-chev{flex:0 0 auto;font-size:26px;opacity:.7}",
 S+"{position:fixed;inset:0;z-index:2147482000;display:flex;align-items:center;justify-content:center;padding:max(10px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));background:var(--kp-scrim)}",
 S+"[hidden]{display:none}",
 S+" .kpp-panel{box-sizing:border-box;width:min(100%,540px);max-height:100%;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;background:var(--kp-panel);color:var(--kp-text);border:1.5px solid rgba(var(--kp-acc),.45);border-radius:24px;padding:18px 16px 20px}",
 S+" .kpp-top{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}",
 S+" .kpp-top small{font-size:11px;letter-spacing:.08em;opacity:.75}",
 S+" h2{margin:2px 0 0;font-size:clamp(20px,3.2dvh,26px);color:var(--kp-accent);font-weight:600;line-height:1.2}",
 S+" h3{margin:16px 0 4px;font-size:clamp(15px,2.2dvh,17px);color:var(--kp-accent);font-weight:600}",
 S+" p{margin:8px 0;font-size:clamp(14px,2dvh,16px);line-height:1.45}",
 S+" button,"+S+" select,"+S+" input{font:inherit}",
 S+" .kpp-close{flex:0 0 auto;width:48px;height:48px;border-radius:16px;border:1px solid rgba(var(--kp-acc),.5);background:rgba(255,255,255,.08);color:var(--kp-text);font-size:26px;line-height:1;cursor:pointer}",
 S+" .kpp-row{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:56px;padding:10px 14px;margin:8px 0;border-radius:18px;background:rgba(255,255,255,.06);border:1px solid rgba(var(--kp-acc),.25)}",
 S+" .kpp-row span{display:flex;flex-direction:column;gap:2px;min-width:0}",
 S+" .kpp-row strong{font-size:16px}",
 S+" .kpp-row small{font-size:13px;opacity:.8}",
 S+" .kpp-row input{flex:0 0 auto;width:28px;height:28px;accent-color:var(--kp-accent)}",
 S+" .kpp-select{width:100%;min-height:50px;padding:0 12px;border-radius:14px;border:1px solid rgba(var(--kp-acc),.5);background:var(--kp-field);color:var(--kp-text);font-size:16px}",
 S+" .kpp-search{box-sizing:border-box;width:100%;min-height:50px;padding:0 14px;border-radius:14px;border:1px solid rgba(var(--kp-acc),.5);background:var(--kp-field);color:var(--kp-text);font-size:16px}",
 S+" .kpp-results{display:flex;flex-direction:column;gap:6px;margin:6px 0}",
 S+" .kpp-results button{min-height:46px;text-align:left;padding:0 14px;border-radius:12px;border:1px solid rgba(var(--kp-acc),.3);background:rgba(255,255,255,.06);color:var(--kp-text);font-size:15px;cursor:pointer}",
 S+" .kpp-place{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;border-radius:18px;background:rgba(var(--kp-acc),.12);border:1px solid rgba(var(--kp-acc),.35)}",
 S+" .kpp-place strong{font-size:17px;overflow-wrap:anywhere}",
 S+" .kpp-times{list-style:none;margin:6px 0;padding:0;display:flex;flex-direction:column;gap:6px}",
 S+" .kpp-time-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;border-radius:14px;background:rgba(255,255,255,.06)}",
 S+" .kpp-time-name{display:flex;flex-direction:column}",
 S+" .kpp-time-name small{font-size:12px;opacity:.75}",
 S+" .kpp-time-row time{font-size:clamp(18px,2.8dvh,22px);font-weight:700;color:var(--kp-accent);font-variant-numeric:tabular-nums;white-space:nowrap}",
 S+" .kpp-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}",
 S+" .kpp-btn{flex:1 1 170px;min-height:50px;padding:0 16px;border-radius:16px;border:1px solid rgba(var(--kp-acc),.5);background:rgba(255,255,255,.08);color:var(--kp-text);font-size:16px;font-weight:600;cursor:pointer;touch-action:manipulation}",
 S+" .kpp-btn[hidden]{display:none}",
 S+" .kpp-btn:disabled{opacity:.45;cursor:default}",
 S+" .kpp-primary{background:var(--kp-accent);color:var(--kp-on);border-color:var(--kp-accent)}",
 S+" button:focus-visible,"+S+" select:focus-visible,"+S+" input:focus-visible{outline:3px solid var(--kp-accent);outline-offset:2px}",
 S+" .kpp-note{font-size:12.5px!important;opacity:.75}",
 S+" .kpp-preview{margin:8px 0 4px;padding:12px 14px;border-radius:16px;background:rgba(var(--kp-acc),.10);border:1px solid rgba(var(--kp-acc),.35);font-size:14px;line-height:1.45;overflow-wrap:anywhere}",
 S+" .kpp-preview strong{display:inline;color:var(--kp-accent);font-weight:700}",
 S+" .kpp-status{min-height:1.4em;font-weight:600;color:var(--kp-accent)}"
 ].join("\n");
 document.head.appendChild(st);
}
function build(){
 if($("kidsPrayerSheet"))return;
 css();
 var sheet=el("div");sheet.id="kidsPrayerSheet";sheet.hidden=true;
 var panel=el("div","kpp-panel");panel.setAttribute("role","dialog");panel.setAttribute("aria-modal","true");panel.setAttribute("aria-labelledby","kppTitle");
 var top=el("div","kpp-top"),head=el("div");
 head.append(el("small","","TAWḤĪD KIDS · ELTERNBEREICH"));
 var h=el("h2","","Gebetszeiten-Erinnerung");h.id="kppTitle";head.append(h);
 var x=el("button","kpp-close","×");x.type="button";x.id="kppClose";x.setAttribute("aria-label","Schließen");
 top.append(head,x);panel.append(top);
 panel.append(el("p","","Ihr entscheidet, an welche Gebete TAWḤĪD KIDS erinnern darf. Die Erinnerungen entstehen auf diesem Gerät und sind jederzeit wieder ausschaltbar."));
 panel.append(el("h3","","Ort"));
 var pl=el("div","kpp-place");pl.append(el("strong","","Noch kein Ort gewählt"));pl.firstChild.id="kppPlace";panel.append(pl);
 var acts0=el("div","kpp-actions");
 var gps=el("button","kpp-btn","Meinen Standort verwenden");gps.type="button";gps.id="kppGps";acts0.append(gps);panel.append(acts0);
 var q=el("input","kpp-search");q.type="search";q.id="kppQuery";q.autocomplete="off";q.placeholder="Oder Stadt suchen, z. B. Bonn";q.setAttribute("aria-label","Stadt suchen");q.style.marginTop="10px";
 panel.append(q);
 var res=el("div","kpp-results");res.id="kppResults";res.setAttribute("aria-live","polite");panel.append(res);
 panel.append(el("p","kpp-note","Für die Erinnerungen wird der Ort nur auf diesem Gerät zur Berechnung genutzt."));
 panel.append(el("h3","","Welche Gebete?"));
 KEYS.forEach(function(k){
  var row=el("label","kpp-row"),copy=el("span");
  copy.append(el("strong","",NAMES[k]),el("small","",LABELS[k]));
  var cb=el("input");cb.type="checkbox";cb.id="kppPrayer_"+k;cb.setAttribute("aria-label",NAMES[k]);
  cb.addEventListener("change",function(){draft=clean(draft||state.prefs);draft[k]=cb.checked;refresh()});
  row.append(copy,cb);panel.append(row);
 });
 panel.append(el("h3","","Vorab erinnern"));
 var sel=el("select","kpp-select");sel.id="kppAdvance";sel.setAttribute("aria-label","Vorab erinnern");
 ADV.forEach(function(a){var o=el("option","",a[1]);o.value=String(a[0]);sel.append(o)});
 sel.addEventListener("change",function(){draft=clean(draft||state.prefs);draft.advance=Number(sel.value);refresh()});
 panel.append(sel);
 panel.append(el("h3","","So klingt eine Erinnerung"));
 var prevNote=el("p","kpp-note","Die Texte sind für Kinder geschrieben und wechseln von Tag zu Tag. Hier ein Beispiel:");
 panel.append(prevNote);
 var prev=el("p","kpp-preview");prev.id="kppPreview";panel.append(prev);
 panel.append(el("h3","","Gebetszeiten heute"));
 var dt=el("p","kpp-note");dt.id="kppDate";panel.append(dt);
 var ul=el("ul","kpp-times");ul.id="kppToday";panel.append(ul);
 var m=el("p","kpp-note");m.id="kppMethod";panel.append(m);
 var perm=el("p","kpp-note");perm.id="kppPermission";panel.append(perm);
 var acts=el("div","kpp-actions");
 var save=el("button","kpp-btn kpp-primary","Speichern");save.type="button";save.id="kppSave";
 var test=el("button","kpp-btn","Probe in 1 Minute");test.type="button";test.id="kppTest";
 var sett=el("button","kpp-btn","iOS-Einstellungen öffnen");sett.type="button";sett.id="kppOpenSettings";sett.hidden=true;
 acts.append(save,test,sett);panel.append(acts);
 var st=el("p","kpp-status");st.id="kppStatus";st.setAttribute("role","status");st.setAttribute("aria-live","polite");panel.append(st);
 panel.append(el("p","kpp-note","Für die Erinnerungen werden keine Namen, Kinderprofile oder Standortdaten übertragen. Sie werden für die nächsten Tage auf dem Gerät geplant und beim Öffnen der App erneuert."));
 sheet.append(panel);document.body.append(sheet);
 x.addEventListener("click",close);
 sheet.addEventListener("click",function(e){if(e.target===sheet)close()});
 save.addEventListener("click",function(){
  var p=clean(draft||state.prefs),place=readPlace();
  if(active(p)&&!place){say("Bitte wählt zuerst einen Ort.");return}
  if(send("prayerSave",{prefs:p,place:place||null}))say("Wird gespeichert …");
 });
 test.addEventListener("click",function(){if(send("prayerTest"))say("Wird vorbereitet …")});
 sett.addEventListener("click",function(){send("openSettings")});
 gps.addEventListener("click",function(){
  if(!navigator.geolocation){say("Standort ist hier nicht verfügbar. Bitte sucht eine Stadt.");return}
  say("Standort wird bestimmt …");
  (window.DARKidsDevicePermissions?.locate||navigator.geolocation.getCurrentPosition.bind(navigator.geolocation))(function(pos){
   var tz="Europe/Berlin";try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||tz}catch(e){}
   setPlace({lat:+pos.coords.latitude.toFixed(3),lon:+pos.coords.longitude.toFixed(3),tz:tz,name:window.DARKidsLocalGeocode?.gpsName(pos.coords.latitude,pos.coords.longitude)||"Ort bestätigen",locationSource:"gps",cityApproximate:true});say("Ort gespeichert.");
  },function(){say("Standort nicht freigegeben. Bitte sucht eine Stadt.")},{enableHighAccuracy:false,timeout:15000,maximumAge:30*60*1000});
 });
 q.addEventListener("input",function(){
  clearTimeout(searchTimer);var t=q.value.trim();res.textContent="";
  if(t.length<2)return;
  searchTimer=setTimeout(function(){
   var g=window.DARKidsLocalGeocode,rows=g&&g.search?g.search(t,6):[];
   res.textContent="";
   if(!rows.length){res.textContent="Kein Ort gefunden. Bitte anders schreiben.";return}
   rows.forEach(function(r){
    var b=el("button","",[r.name,r.admin1,r.country].filter(Boolean).join(", "));b.type="button";
    b.addEventListener("click",function(){
     setPlace({lat:+Number(r.latitude).toFixed(3),lon:+Number(r.longitude).toFixed(3),tz:r.timezone,name:[r.name,r.country_code].filter(Boolean).join(", ")});
     q.value="";res.textContent="";say("Ort gespeichert.");
    });res.append(b);
   });
  },250);
 });
 document.addEventListener("keydown",function(e){
  if(!opened)return;
  if(e.key==="Escape"){e.preventDefault();close();return}
  if(e.key==="Tab"){
   var f=[].slice.call(sheet.querySelectorAll("button:not([disabled]):not([hidden]),input,select")).filter(function(n){return n.offsetWidth>0});
   if(!f.length)return;
   if(e.shiftKey&&document.activeElement===f[0]){e.preventDefault();f[f.length-1].focus()}
   else if(!e.shiftKey&&document.activeElement===f[f.length-1]){e.preventDefault();f[0].focus()}
  }
 });
}
/* Same storage key and event the Kids home screen uses, so both always show the same place. */
function setPlace(p){
 var old=readPlace();
 if(old){p.angle=Number(old.angle)||12;p.asr=Number(old.asr)||1}
 try{localStorage.setItem(STORE,JSON.stringify(p))}catch(e){}
 state.place=p;
 try{window.dispatchEvent(new CustomEvent("dar-kids-prayer-place-set",{detail:p}))}catch(e){}
 send("prayerPlace",{place:p});refresh();
}
function reallyOpen(){
 build();draft=null;lastFocus=document.activeElement;
 kpWatchTheme();$("kidsPrayerSheet").hidden=false;opened=true;say("");refresh();
 try{$("kppClose").focus({preventScroll:true})}catch(e){}
 var place=readPlace();
 if(place)send("prayerPlace",{place:place});else send("prayerStatus");
}
function open(){
 var g=window.DARKidsParentGate;
 if(g&&g.require)g.require("parents",reallyOpen);else reallyOpen();
}
function close(){
 var s=$("kidsPrayerSheet");if(!s)return;s.hidden=true;opened=false;draft=null;
 try{if(lastFocus&&lastFocus.isConnected)lastFocus.focus({preventScroll:true})}catch(e){}
}
window.addEventListener("dar-kids-prayer-native",function(e){
 var d=e&&e.detail||{};
 if(d.permission)state.permission=String(d.permission);
 if(d.prefs){state.prefs=clean(d.prefs);if(d.saved)draft=null}
 if(Array.isArray(d.today))state.today=d.today;
 if(typeof d.scheduled==="number")state.scheduled=d.scheduled;
 if(d.place)state.place=d.place;
 refresh();
 if(d.message)say(String(d.message));
});
/* The Kids home screen announces place changes (e.g. changed there); keep the device in sync. */
window.addEventListener("dar-kids-prayer-place-changed",function(e){
 var p=e&&e.detail;if(p&&isFinite(+p.lat)&&isFinite(+p.lon)&&p.tz){state.place=p;send("prayerPlace",{place:p})}
});
function mount(){
 var page=$("view-parents");
 if(!page||$("kidsPrayerEntry"))return;
 css();kpWatchTheme();
 var card=el("section","parent-card");card.id="kidsPrayerEntry";
 var b=el("button","kp-entry");b.type="button";b.id="kppOpen";
 var ic=el("span","kp-bell","✦");ic.setAttribute("aria-hidden","true");
 var copy=el("span","kp-copy");copy.append(el("small","","ELTERN · GEBETSZEITEN"),el("strong","","Gebetszeiten-Erinnerung"));
 var s=el("span","","Noch nicht eingeschaltet");s.id="kppEntryStatus";copy.append(s);
 var ch=el("span","kp-chev","›");ch.setAttribute("aria-hidden","true");
 b.append(ic,copy,ch);b.addEventListener("click",open);card.append(b);
 var anchor=$("kidsPushEntry")||page.querySelector(".page-head");
 if(anchor)anchor.after(card);else page.prepend(card);
 var place=readPlace();
 if(place)send("prayerPlace",{place:place});else send("prayerStatus");
 refresh();kpApplyTheme();
}
window.DARKidsPrayerPush=Object.freeze({open:open,close:close,version:"v1-20261128"});
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();
