/* KIDS_DEVICE_PERMISSIONS_V1 — voluntary, device-local, parent controlled.
   No background location, no child identifiers, no new push provider. */
(function(){
"use strict";
if(window.DARKidsDevicePermissions)return;
const KEY="kids.device.permissions.v1",SEEN="kids.device.permissions.intro.v1";
const STORE="darkids_kids_prayer_place_v1";
const $=id=>document.getElementById(id);
function read(k){try{return localStorage.getItem(k)}catch(_){return null}}
function write(k,v){try{localStorage.setItem(k,v)}catch(_){}}
function prefs(){try{return JSON.parse(read(KEY)||"{}")||{}}catch(_){return {}}}
function save(k,v){const p=prefs();p[k]=v;write(KEY,JSON.stringify(p));}
const ios=()=>window.webkit?.messageHandlers?.darKidsPush;
const android=()=>/TawhidKidsAndroid/i.test(navigator.userAgent||"");
const apk=()=>android()&&window.DARKidsDeviceSettings?.postMessage;
const standalone=()=>window.matchMedia?.("(display-mode: standalone)").matches||navigator.standalone===true;
const apple=()=>/iPhone|iPad|iPod/.test(navigator.userAgent||"")||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
function sendIOS(action,extra={}){try{if(!ios())return false;ios().postMessage({action,...extra});return true}catch(_){return false}}
function sendAPK(action){try{if(!apk())return false;window.DARKidsDeviceSettings.postMessage(action);return true}catch(_){return false}}
let dlg,body,foot,mode="",gpsState="unknown",nativeState="unknown",nativePrefs=null,prayerPrefs=null,apkState="unknown",generation=0,notice="";
function node(tag,text,cls){const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n}
function button(label,fn,primary=false){const b=node("button",label,primary?"kdp-primary":"kdp-btn");b.type="button";b.onclick=fn;return b}
function parent(fn){const g=window.DARKidsParentGate;if(g?.require)g.require("device-permissions",fn);else{notice="Elternfreigabe nicht verfügbar.";render()}}
function openSettings(){close();parent(()=>{notice="";show("settings");query();})}
function close(){if(dlg?.open)dlg.close();mode="";}
function markSeen(){write(SEEN,"1");const b=$("kidsDevicePermissionIntro");if(b)b.hidden=true;}
function show(m){build();dlg.dataset.gender=document.querySelector(".app")?.dataset.gender==="girl"?"girl":"boy";mode=m;render();if(!dlg.open)dlg.showModal()}
function say(t){notice=t;render()}
function locate(ok,fail,opts){
 if(prefs().location===false){fail?.({code:1,message:"Standort in den Elterneinstellungen deaktiviert"});return}
 if(!navigator.geolocation){fail?.({code:2,message:"Standort nicht verfügbar"});return}
 const ticket=generation;
 let settled=false;
 const finish=(callback,value)=>{
  if(settled)return;settled=true;clearTimeout(watchdog);
  if(ticket!==generation||prefs().location===false)return;
  callback?.(value);
 };
 const watchdog=setTimeout(()=>finish(fail,{code:3,message:"Zeitüberschreitung"}),22000);
 try{
  navigator.geolocation.getCurrentPosition(p=>finish(ok,p),e=>finish(fail,e),opts);
 }catch(_){finish(fail,{code:2,message:"Standortabfrage nicht verfügbar"});}
}

function requestLocation(){
 const old=prefs().location;save("location",true);notice="Standort wird angefragt …";render();
 locate(pos=>{
  gpsState="granted";
  const tz=Intl.DateTimeFormat().resolvedOptions().timeZone||"Europe/Berlin";
  let prior={};try{prior=JSON.parse(read(STORE)||"{}")||{}}catch(_){}
  const p={lat:+pos.coords.latitude.toFixed(3),lon:+pos.coords.longitude.toFixed(3),tz,name:window.DARKidsLocalGeocode?.gpsName(pos.coords.latitude,pos.coords.longitude)||"Ort bestätigen",locationSource:"gps",cityApproximate:true,angle:prior.angle||12,asr:prior.asr||1};
  write(STORE,JSON.stringify(p));window.dispatchEvent(new CustomEvent("dar-kids-prayer-place-set",{detail:p}));
  say("Standort für Gebetszeiten und Qibla gespeichert: "+p.name+". Die Ortszuordnung ist eine Näherung. Du kannst sie manuell bestätigen oder ändern.");
 },err=>{save("location",old===true);gpsState=err?.code===1?"denied":"unknown";say("Standort nicht verfügbar oder nicht erlaubt. Du kannst einen Ort manuell auswählen.")},{enableHighAccuracy:false,timeout:15000,maximumAge:0});
}
function disableLocation(){generation++;save("location",false);say("Neue GPS-Abfragen sind ausgeschaltet. Der bisher gewählte Gebetsort bleibt gespeichert; die Systemfreigabe kann in den Geräteeinstellungen entzogen werden.")}
function locationStatus(){if(prefs().location===false)return "Aus · keine neuen GPS-Abfragen";
 if(gpsState==="denied")return "Systemfreigabe nicht erlaubt";
 if(gpsState==="granted")return "Standortzugriff erlaubt";
 return "Noch nicht bestätigt";}
function browserSupported(){return !android()&&!!window.Notification&&!!navigator.serviceWorker&&window.isSecureContext}
function notifyStatus(){
 if(ios()){
  const permLabel={granted:"System erlaubt",provisional:"vorläufig erlaubt",ephemeral:"vorübergehend erlaubt",notDetermined:"noch nicht angefragt",unknown:"Status wird geprüft"}[nativeState]||nativeState;
  const enabled=!!(nativePrefs?.content||nativePrefs?.topics||nativePrefs?.learning||Object.keys(prayerPrefs||{}).some(k=>k!=="advance"&&prayerPrefs[k]===true));
  return nativeState==="denied"?"iOS-Systemfreigabe aus":nativeState==="unknown"?"iOS-Status wird geprüft":enabled?"Erinnerungen ausgewählt · "+permLabel:"Keine Erinnerungen eingeschaltet · "+permLabel;
 }
 if(android())return apk()?("Android-Systemfreigabe: "+apkState+" · Fernversand nicht verbunden"):"APK-Aktualisierung erforderlich";
 if(!browserSupported())return apple()&&!standalone()?"Als Home-Bildschirm-WebApp installieren":"Browser-Mitteilungen hier nicht verfügbar";
 if(prefs().notifications===false)return "App-Mitteilungen aus";
 return Notification.permission==="granted"?"Browserfreigabe erteilt · Fernversand noch nicht verbunden":Notification.permission==="denied"?"Browserfreigabe blockiert":"Noch nicht freigegeben";
}
async function requestBrowser(){
 try{const p=await Notification.requestPermission();save("notifications",p==="granted");say(p==="granted"?"Browserfreigabe erteilt. Eine lokale Prüfmitteilung ist möglich; Fernversand ist noch nicht eingerichtet.":"Browserfreigabe nicht erteilt. Du kannst sie später in den Website-Einstellungen ändern.");}catch(_){say("Die Browserfreigabe konnte nicht angefragt werden.")}
}
async function browserTest(){if(prefs().notifications!==true||Notification.permission!=="granted")return;
 try{const reg=await navigator.serviceWorker.getRegistration("/kids/");if(!reg?.active)throw Error("worker");await reg.showNotification("TAWḤĪD KIDS",{body:"Deine Prüfmitteilung ist angekommen.",tag:"kids-permission-test"});say("Prüfmitteilung an das Gerät übergeben.");}catch(_){say("Prüfmitteilung nicht verfügbar. Bitte die App online neu öffnen.")}}
function disableNotifications(){
 if(ios()){sendIOS("disable");sendIOS("prayerSave",{prefs:{fajr:false,dhuhr:false,asr:false,maghrib:false,isha:false,advance:0}});say("Ausschalten angefragt. Der Gerätestatus wird aktualisiert.");return;}
 save("notifications",false);
 if(apk())sendAPK("disable-notifications");
 say("App-Mitteilungen ausgeschaltet. Die Systemfreigabe kannst du zusätzlich in den Geräte- oder Website-Einstellungen entziehen.");
}
function nativeOpen(which){close();if(which==="prayer")window.DARKidsPrayerPush?.open();else window.DARKidsPush?.open();}
async function query(){
 sendIOS("status");sendIOS("prayerStatus");sendAPK("status");
 try{const p=await navigator.permissions?.query({name:"geolocation"});if(p){gpsState=p.state;p.onchange=()=>{gpsState=p.state;render()};}}catch(_){}
 render();
}
function render(){
 if(!dlg?.open&&mode==="")return;
 body.replaceChildren();foot.replaceChildren();
 if(mode==="intro"){
 body.append(node("p","Für Gebetszeiten und Qibla kannst du einen Standort freigeben. Erinnerungen sind freiwillig. Deine Eltern entscheiden, was eingeschaltet wird."));
 foot.append(button("Mit Eltern einrichten",()=>{close();parent(()=>{markSeen();show("settings");query()})},true),button("Später",()=>{markSeen();close()}));return;
 }
 const loc=node("section",null,"kdp-section");
 loc.append(node("h3","Standort"),node("p","Nur bei Bedarf für Gebetszeiten und Qibla. Keine Hintergrundortung. Du kannst auch eine Stadt manuell wählen."),node("p",locationStatus(),"kdp-status"),
 button("Standort freigeben",requestLocation,true),button("Standort ausschalten",disableLocation));
 let savedPlace=null;try{savedPlace=JSON.parse(read(STORE)||"null")}catch(_){}
 if(savedPlace?.cityApproximate){
  const guess=String(savedPlace.name||"").replace(/^Nähe /,"");
  if(savedPlace.name?.startsWith("Nähe "))loc.append(button(guess+" als Gebetsort bestätigen",()=>{
   const p={...savedPlace,name:guess,cityApproximate:false,locationSource:"gps-confirmed"};
   write(STORE,JSON.stringify(p));window.dispatchEvent(new CustomEvent("dar-kids-prayer-place-set",{detail:p}));say("Gebetsort bestätigt: "+guess);
  }));
 }
 loc.append(button("Gebetsort manuell auswählen",()=>{close();const b=$("kidsSalahLocation");if(b)b.click();}));
 const n=node("section",null,"kdp-section");n.append(node("h3","Benachrichtigungen"),node("p",notifyStatus(),"kdp-status"));
 if(ios()){
 n.append(button("Mitteilungen einrichten",()=>nativeOpen("general"),true),button("Gebets-Erinnerungen einrichten",()=>nativeOpen("prayer")),button("Alle Erinnerungen ausschalten",disableNotifications),button("iOS-App-Einstellungen öffnen",()=>sendIOS("openSettings")));
 }else if(apk()){
 n.append(button("Android-Freigabe anfragen",()=>{save("notifications",true);sendAPK("request-notifications")},true),
 button("Prüfmitteilung",()=>sendAPK("test-notifications")),button("Mitteilungen ausschalten",disableNotifications),button("Android-App-Einstellungen öffnen",()=>sendAPK("open-settings")));
 }else if(android()){n.append(node("p","Bitte die aktualisierte APK installieren, sobald sie bereitsteht."));}
 else if(browserSupported()){
 n.append(button("Browser-Mitteilungen erlauben",requestBrowser,true),button("Prüfmitteilung",browserTest),button("Mitteilungen ausschalten",disableNotifications));
 n.append(node("p","Systemfreigaben lassen sich in den Website-Einstellungen des Browsers ändern. Eine Freigabe allein ist noch kein Push-Abonnement."));
 }else if(apple()&&!standalone()){n.append(node("p","Safari: Teilen → Zum Home-Bildschirm. Danach die WebApp öffnen und hier erneut prüfen."));}
 else n.append(node("p","Dieses Gerät unterstützt hier keine Systemmitteilungen."));
 body.append(loc,n);
 if(apk())loc.append(button("Android-App-Einstellungen öffnen",()=>sendAPK("open-settings")));
 if(ios())loc.append(button("iOS-App-Einstellungen öffnen",()=>sendIOS("openSettings")));
 if(notice)body.append(node("p",notice,"kdp-status"));
 foot.append(button("Fertig",()=>{markSeen();close()},true));
}
function build(){
 if(dlg)return;
 const style=node("style");style.textContent=
 '#kidsDevicePermissionDialog{box-sizing:border-box;position:fixed;inset:max(12px,env(safe-area-inset-top,0px)) max(12px,env(safe-area-inset-right,0px)) max(12px,env(safe-area-inset-bottom,0px)) max(12px,env(safe-area-inset-left,0px));margin:auto;width:min(520px,calc(100% - 32px));max-width:100%;height:fit-content;max-height:calc(100dvh - max(12px,env(safe-area-inset-top,0px)) - max(12px,env(safe-area-inset-bottom,0px)) - 24px);padding:0;border:1px solid #68808a;border-radius:22px;background:#102b39;color:#fff4e3;overflow:hidden;font:inherit;--kdp-accent:#e5c47d;--kdp-raised:#214454}'+
 '#kidsDevicePermissionDialog[data-gender=girl]{background:#3a2943;--kdp-accent:#e9bfd3;--kdp-raised:#573d5d}'+
 '#kidsDevicePermissionDialog[open]{display:flex;flex-direction:column}#kidsDevicePermissionDialog::backdrop{background:#071521b5}'+
 '#kidsDevicePermissionDialog header,#kidsDevicePermissionDialog footer{flex:0 0 auto;padding:12px 16px}#kidsDevicePermissionDialog h2{color:var(--kdp-accent);margin:0;font-size:clamp(18px,4vw,25px)}'+
 '#kidsDevicePermissionDialog .kdp-body{min-height:0;overflow:auto;overscroll-behavior:contain;padding:0 16px 8px}#kidsDevicePermissionDialog .kdp-section{margin:8px 0;padding:12px;border:1px solid #ffffff30;border-radius:14px}'+
 '#kidsDevicePermissionDialog p{font-size:clamp(14px,2.8vw,17px);line-height:1.45;margin:8px 0;overflow-wrap:anywhere}#kidsDevicePermissionDialog h3{margin:0;font-size:18px}#kidsDevicePermissionDialog .kdp-status{color:var(--kdp-accent)}'+
 '#kidsDevicePermissionDialog button{font:inherit;min-height:44px;width:100%;padding:8px 12px;white-space:normal;overflow-wrap:anywhere;border-radius:12px;border:1px solid #ffffff33;margin:4px 0;background:var(--kdp-raised);color:inherit}#kidsDevicePermissionDialog .kdp-primary{background:var(--kdp-accent);color:#152631;font-weight:650}'+
 '#kidsDevicePermissionIntro[hidden]{display:none!important}.kdp-entry{width:100%;text-align:left;white-space:normal;min-height:44px;padding:12px;border-radius:16px;font:inherit}'+
 '@media(orientation:landscape) and (max-height:500px){#kidsDevicePermissionDialog{width:min(720px,calc(100% - 32px))}#kidsDevicePermissionDialog header,#kidsDevicePermissionDialog footer{padding:5px 12px}#kidsDevicePermissionDialog .kdp-body{padding:0 12px}#kidsDevicePermissionDialog .kdp-section{padding:8px}}';
 document.head.append(style);
 dlg=node("dialog");dlg.id="kidsDevicePermissionDialog";dlg.dataset.gender=document.querySelector(".app")?.dataset.gender==="girl"?"girl":"boy";dlg.setAttribute("aria-labelledby","kdpTitle");
 const h=node("header"),title=node("h2","Standort & Benachrichtigungen");title.id="kdpTitle";h.append(title);
 body=node("div",null,"kdp-body");foot=node("footer");
 dlg.append(h,body,foot);document.body.append(dlg);dlg.addEventListener("cancel",e=>{if(mode==="intro")markSeen();mode="";});
}
window.addEventListener("dar-kids-push-native",e=>{nativeState=e.detail?.permission||nativeState;nativePrefs=e.detail?.prefs||nativePrefs;render()});
window.addEventListener("dar-kids-prayer-native",e=>{nativeState=e.detail?.permission||nativeState;prayerPrefs=e.detail?.prefs||prayerPrefs;render()});
window.addEventListener("dar-kids-device-native",e=>{apkState=e.detail?.notifications||apkState;notice=e.detail?.message||notice;render()});
window.addEventListener("focus",()=>{if(mode==="settings")query()});
window.DARKidsDevicePermissions=Object.freeze({locate,open:openSettings});
function mount(){
 const page=$("view-parents"),home=$("view-today"),join=$("kidsJoin");
 if(page){const card=node("section",null,"parent-card"),b=button("Standort & Benachrichtigungen",openSettings);b.classList.add("kdp-entry");card.id="kidsDevicePermissionEntry";card.append(b);const anchor=page.querySelector(".page-head");if(anchor)anchor.after(card);else page.prepend(card);}
 if(home&&!read(SEEN)){const card=node("section",null,"parent-card"),b=button("Für Eltern · Standort & Benachrichtigungen einrichten",()=>show("intro"));card.id="kidsDevicePermissionIntro";b.classList.add("kdp-entry");card.append(b);const anchor=$("kidsAcademyPriority")||home.querySelector(".hero");if(anchor)anchor.after(card);else home.prepend(card);}
 if(join&&!read(SEEN)){let wasOpen=join.classList.contains("open");new MutationObserver(()=>{const now=join.classList.contains("open");if(wasOpen&&!now&&!read(SEEN)&&!window.DARKidsFocusLearning?.snapshot().locked){show("intro")}wasOpen=now;}).observe(join,{attributes:true,attributeFilter:["class"]});}
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();