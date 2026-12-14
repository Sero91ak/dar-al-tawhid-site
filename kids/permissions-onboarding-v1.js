/* KIDS_PERMISSIONS_ONBOARDING_V1
 * Device-local, parent-controlled consent. Reuses Kids iOS push and prayer
 * handlers. Browser notifications and APK test notifications are NOT remote
 * push subscriptions. No adult OneSignal registration or child identity.
 */
(function(){
"use strict";
if(window.DARKidsPermissions||!location.pathname.startsWith("/kids/"))return;
const KEY="kids.permissions.device.v1",SEEN="kids.permissions.intro.v1";
const $=id=>document.getElementById(id);
const get=k=>{try{return localStorage.getItem(k)}catch(_){return null}};
const put=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}};
function load(){try{return JSON.parse(get(KEY)||"{}")||{}}catch(_){return {}}}
let prefs=load(),gpsEpoch=0,geoStatus="unknown",message="",nativePush=null,nativePrayer=null,androidStatus="unknown";
const ios=()=>window.webkit?.messageHandlers?.darKidsPush||null;
const apk=()=>/TawhidKidsAndroid/i.test(navigator.userAgent||"");
const android=()=>apk()?window.DARKidsDevicePermissions||null:null;
const appleWeb=()=>!ios()&&(/iPad|iPhone|iPod/i.test(navigator.userAgent||"")||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1));
const installed=()=>!!(window.matchMedia?.("(display-mode: standalone)").matches||navigator.standalone);
const web=()=>!ios()&&!apk();
const webSupported=()=>web()&&"Notification" in window&&"serviceWorker" in navigator&&(!appleWeb()||installed());
const save=()=>put(KEY,JSON.stringify(prefs));
const notify=txt=>{message=txt;refresh()};
function parent(fn){const g=window.DARKidsParentGate;if(g?.require)g.require("permissions",fn);else notify("Elternfreigabe momentan nicht verfügbar.");}
function requestLocation(ok,fail,options,approved=false){
 const run=()=>{
  if(!navigator.geolocation){notify("Standort ist auf diesem Gerät nicht verfügbar.");fail?.({code:2});return;}
  if(prefs.location!==true){prefs.location=true;save();}
  const ticket=++gpsEpoch;
  navigator.geolocation.getCurrentPosition(pos=>{
   if(ticket!==gpsEpoch||prefs.location!==true)return;
   geoStatus="granted";refresh();ok?.(pos);
  },err=>{
   if(ticket!==gpsEpoch)return;
   if(err.code===1){geoStatus="denied";prefs.location=false;save();}
   refresh();fail?.(err);
  },options);
 };
 if(prefs.location===true||approved)run();else parent(run);
}
function setLocation(){
 requestLocation(pos=>{
  const tz=Intl.DateTimeFormat().resolvedOptions().timeZone||"Europe/Berlin";
  window.dispatchEvent(new CustomEvent("dar-kids-prayer-place-set",{detail:{lat:+pos.coords.latitude.toFixed(3),lon:+pos.coords.longitude.toFixed(3),tz,name:"Dein Standort"}}));
  notify("Standort ermittelt. Gebetszeiten und Qibla können aktualisiert werden.");
 },()=>notify("Standort nicht verfügbar oder verweigert. Eine Stadt kann jederzeit manuell gewählt werden."),
 {enableHighAccuracy:false,timeout:15000,maximumAge:60000},true);
}
function disableLocation(){gpsEpoch++;prefs.location=false;save();notify("GPS-Zugriff in Kids ausgeschaltet. Der zuletzt gewählte Gebetsort bleibt gespeichert; eine Stadt kann manuell gewählt werden.");}
function askGeoStatus(){
 if(!navigator.permissions?.query)return;
 navigator.permissions.query({name:"geolocation"}).then(p=>{geoStatus=p.state;refresh();p.onchange=()=>{geoStatus=p.state;refresh()}}).catch(()=>{});
}
function bridge(action,extra={}){try{if(ios()){ios().postMessage({action,...extra});return true}}catch(_){}return false}
function askAndroid(action){try{if(android()){android().postMessage(action);return true}}catch(_){}return false}
function actualNotifications(){
 if(ios()){
  const p=nativePush?.permission||nativePrayer?.permission||"unknown";
  const active=!!(nativePush?.prefs?.content||nativePush?.prefs?.topics||nativePush?.prefs?.learning||["fajr","dhuhr","asr","maghrib","isha"].some(k=>nativePrayer?.prefs?.[k]));
  return p==="denied"?"Systemfreigabe verweigert":active&&["granted","provisional","ephemeral"].includes(p)?"Erinnerungen aktiv":p==="unknown"?"Status wird geprüft":"Keine Erinnerungen aktiv";
 }
 if(apk())return !android()?"APK-Update erforderlich":androidStatus==="granted"&&prefs.notifications===true?"Gerätefreigabe erteilt · lokale Prüfmitteilung möglich":androidStatus==="denied"?"Systemfreigabe fehlt oder ist gesperrt":"Ausgeschaltet / nicht eingerichtet";
 if(!webSupported())return appleWeb()&&!installed()?"Auf iPhone/iPad zuerst zum Home-Bildschirm hinzufügen":"Auf diesem Browser nicht verfügbar";
 return Notification.permission==="denied"?"Im Browser gesperrt":Notification.permission==="granted"&&prefs.notifications===true?"Gerätefreigabe erteilt · lokale Prüfmitteilung möglich":"Ausgeschaltet / nicht eingerichtet";
}
function enableNotifications(){
 if(ios()){close();window.DARKidsPush?.open();return;}
 if(apk()){if(askAndroid("request-notifications"))notify("Android fragt nach der Freigabe. Fern-Push benötigt noch die Android-Anbindung.");else notify("Für die Gerätefreigabe ist ein neuer APK-Build nötig.");return;}
 if(!webSupported()){notify("Installiere die WebApp auf dem Home-Bildschirm oder nutze einen unterstützten Browser.");return;}
 // Called directly from the parent-approved dialog's explicit button.
 Notification.requestPermission().then(p=>{
  prefs.notifications=p==="granted";save();notify(p==="granted"?"Browserfreigabe erteilt. Fern-Push ist noch nicht mit diesem Kids-Web-Abonnement verbunden.":"Keine Benachrichtigungsfreigabe erteilt.");
 }).catch(()=>notify("Browserfreigabe konnte nicht angefragt werden."));
}
function disableNotifications(){
 if(ios()){
  bridge("disable");
  bridge("prayerSave",{prefs:{fajr:false,dhuhr:false,asr:false,maghrib:false,isha:false,advance:0}});
  notify("Ausschalten angefordert. Der tatsächliche Status wird von iOS bestätigt.");
 }else{prefs.notifications=false;save();if(apk())askAndroid("disable-notifications");notify("Kids-Mitteilungen ausgeschaltet. Die Systemfreigabe lässt sich zusätzlich in den Geräte- bzw. Browser-Einstellungen widerrufen.");}
}
async function testNotification(){
 if(ios()){bridge("test");return;}
 if(!prefs.notifications){notify("Bitte zuerst Mitteilungen aktivieren.");return;}
 if(apk()){if(androidStatus==="granted")askAndroid("test-notification");else notify("Android-Freigabe fehlt.");return;}
 if(!webSupported()||Notification.permission!=="granted"){notify("Browserfreigabe fehlt.");return;}
 try{
  const reg=await navigator.serviceWorker.getRegistration("/kids/");
  if(!reg||new URL(reg.scope).pathname!=="/kids/")throw Error("Kids worker missing");
  await reg.showNotification("TAWḤĪD KIDS",{body:"As-Salāmu ʿalaykum! Das ist eine lokale Prüfmitteilung.",tag:"kids-permission-test",icon:"/kids/assets/kids-icons/learning-book-3d-v1422.png"});
  notify("Lokale Prüfmitteilung angezeigt. Dies ist kein Fern-Push-Test.");
 }catch(_){notify("Prüfmitteilung nicht verfügbar. Bitte die installierte Kids-WebApp verwenden.");}
}
function systemSettings(){
 if(ios()){bridge("openSettings");return;}
 if(apk()&&askAndroid("open-settings"))return;
 notify("Öffne die Browser-Website-Berechtigungen oder die Geräte-Einstellungen und wähle TAWḤĪD KIDS.");
}
function el(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n}
function button(txt,fn,primary=false){const n=el("button",primary?"kperm-primary":"",txt);n.type="button";n.addEventListener("click",fn);return n}
let dialog,body,entry,locationLabel,notificationLabel,status,mode="";
function refresh(){
 if(locationLabel)locationLabel.textContent=prefs.location===false?"GPS in Kids ausgeschaltet":geoStatus==="denied"?"Systemzugriff verweigert":prefs.location===true&&geoStatus==="granted"?"GPS erlaubt":prefs.location===true?"GPS gewünscht · Systemstatus prüfen":"Noch nicht eingerichtet";
 if(notificationLabel)notificationLabel.textContent=actualNotifications();
 if(status)status.textContent=message;
 if(entry)entry.querySelector("small").textContent="Standort & Mitteilungen verwalten";
}
function close(){if(dialog?.open)dialog.close();mode="";message="";}
function introDone(){put(SEEN,"1");close();}
function setup(){
 close();parent(()=>show("settings"));
}
function theme(){if(dialog)dialog.dataset.gender=document.querySelector(".app")?.dataset.gender==="girl"?"girl":"boy";}
function show(next){
 if(!dialog||dialog.open)return;
 mode=next;theme();message="";body.replaceChildren();
 const header=dialog.querySelector("h2"),footer=dialog.querySelector("footer");footer.replaceChildren();
 if(next==="intro"){
  header.textContent="Gemeinsam einrichten · Für Eltern";
  body.append(el("p","","Für passende Gebetszeiten und die Qibla kann ein Standort gewählt werden. Mitteilungen können beim Lernen und bei neuen Inhalten helfen. Beide Funktionen sind freiwillig. Es wird nichts automatisch freigegeben."));
  footer.append(button("Jetzt einrichten",()=>{introDone();setup()},true),button("Später",introDone));
 }else{
  header.textContent="Standort & Benachrichtigungen";
  const loc=el("section","kperm-section");
  locationLabel=el("p","kperm-state","");
  loc.append(el("h3","","Standort"),el("p","","Für Gebetszeiten und Qibla. Einmalige Standortabfrage; alternativ eine Stadt auswählen."),locationLabel,button("Standort erlauben / aktualisieren",setLocation,true),button("Standort deaktivieren",disableLocation),button("Stadt manuell wählen",()=>{close();$("kidsSalahLocation")?.click()}));
  const n=el("section","kperm-section");notificationLabel=el("p","kperm-state","");
  n.append(el("h3","","Benachrichtigungen"),notificationLabel);
  if(ios())n.append(el("p","","Erinnerungen an Gebete, Lernen und neue Inhalte einzeln auswählen. Die iOS-Freigabe erscheint beim Speichern."),button("Mitteilungen einrichten",enableNotifications,true),button("Gebetserinnerungen einstellen",()=>{close();window.DARKidsPrayerPush?.open()}));
  else n.append(el("p","",apk()?"Gerätefreigabe und lokale Prüfmitteilung; Fern-Push benötigt Firebase und einen neuen APK-Build.":"Browserfreigabe und lokale Prüfmitteilung. Kids-Fern-Push ist noch nicht getrennt von der Erwachsenen-WebApp angebunden."),button("Mitteilungen erlauben",enableNotifications,true));
  n.append(button("Alle Mitteilungen deaktivieren",disableNotifications),button("Prüfmitteilung",testNotification),button("Gerätefreigaben verwalten",systemSettings));
  status=el("p","kperm-state","");status.setAttribute("role","status");body.append(loc,n,status);
  footer.append(button("Fertig",close,true));
  askGeoStatus();bridge("status");bridge("prayerStatus");askAndroid("status");refresh();
 }
 dialog.showModal();
}
function mount(){
 if(!$("view-parents")||$("kidsPermissionEntry"))return;
 const style=el("style");style.textContent=String.raw`
#kidsPermissionEntry{margin-block:12px}
#kidsPermissionEntry button{display:flex;flex-direction:column;align-items:flex-start;width:100%;min-height:64px;padding:12px 16px;border:1px solid var(--line,#526774);border-radius:18px;background:rgba(255,255,255,.06);color:inherit;font:inherit;text-align:left;overflow-wrap:anywhere}
#kidsPermissionEntry strong{font-size:clamp(16px,2.4vw,20px)}
#kidsPermissionEntry small{opacity:.82}
#kidsPermissionDialog{--bg:#102b39;--raised:#214454;--ink:#fff5e3;--accent:#edcb82;--line:#56727a;position:fixed;box-sizing:border-box;inset:max(12px,env(safe-area-inset-top,0px)) max(12px,env(safe-area-inset-right,0px)) max(12px,env(safe-area-inset-bottom,0px)) max(12px,env(safe-area-inset-left,0px));width:min(560px,calc(100% - max(24px,env(safe-area-inset-left,0px) + env(safe-area-inset-right,0px))));height:fit-content;max-height:calc(100dvh - max(24px,env(safe-area-inset-top,0px) + env(safe-area-inset-bottom,0px) + 24px));margin:auto;padding:0;overflow:hidden;border:1px solid var(--line);border-radius:22px;background:var(--bg);color:var(--ink);font:inherit}
#kidsPermissionDialog[data-gender="girl"]{--bg:#3a2943;--raised:#573d5d;--ink:#fff2ed;--accent:#e9bfd3;--line:#98718c}
#kidsPermissionDialog[open]{display:flex;flex-direction:column}
#kidsPermissionDialog::backdrop{background:#071623aa}
#kidsPermissionDialog header,#kidsPermissionDialog footer{flex:none;padding:12px 16px;background:var(--bg)}
#kidsPermissionDialog h2{color:var(--accent);font-size:clamp(19px,3vw,26px);margin:0;line-height:1.2}
#kidsPermissionDialog h3{margin:0;color:var(--accent);font-size:17px}
#kidsPermissionDialog .kperm-body{min-height:0;overflow:auto;overscroll-behavior:contain;padding:4px 16px 12px;font-size:clamp(14px,2.3vw,17px);line-height:1.45}
#kidsPermissionDialog .kperm-section{border:1px solid var(--line);border-radius:15px;padding:12px;margin:6px 0 12px;display:grid;gap:8px}
#kidsPermissionDialog p{margin:4px 0;overflow-wrap:anywhere}
#kidsPermissionDialog button{min-height:44px;width:100%;padding:8px;border:1px solid var(--line);border-radius:12px;background:var(--raised);color:var(--ink);font:inherit;white-space:normal;overflow-wrap:anywhere}
#kidsPermissionDialog button.kperm-primary{background:var(--accent);color:#25232c;font-weight:700}
#kidsPermissionDialog footer{display:grid;gap:8px;border-top:1px solid var(--line)}
#kidsPermissionDialog .kperm-state{color:var(--accent)}
@media(orientation:landscape) and (max-height:480px){#kidsPermissionDialog header,#kidsPermissionDialog footer{padding:6px 12px}#kidsPermissionDialog footer{grid-template-columns:repeat(auto-fit,minmax(120px,1fr))}}
`;
 document.head.append(style);
 entry=el("section","parent-card");entry.id="kidsPermissionEntry";const b=button("",setup);b.append(el("strong","","Standort & Benachrichtigungen"),el("small","","Einrichten und verwalten"));entry.append(b);
 const page=$("view-parents");const head=page.querySelector(".page-head");if(head)head.after(entry);else page.prepend(entry);
 dialog=el("dialog");dialog.id="kidsPermissionDialog";dialog.setAttribute("aria-labelledby","kpermTitle");
 const h=el("header"),t=el("h2","","Standort & Benachrichtigungen");t.id="kpermTitle";h.append(t);body=el("div","kperm-body");dialog.append(h,body,el("footer"));document.body.append(dialog);
 dialog.addEventListener("cancel",()=>{if(mode==="intro")put(SEEN,"1");mode=""});
 function offer(){
  if(get(SEEN))return;
  if(document.hidden){setTimeout(offer,2000);return;}
  if($("kidsJoin")?.classList.contains("open")||$("kidsParentGate")?.classList.contains("open")||$("profileJoin")?.hidden===false||document.querySelector("dialog[open]")||window.DARKidsFocusLearning?.snapshot().locked){setTimeout(offer,1500);return;}
  show("intro");
 }
 setTimeout(offer,1800);
}
window.addEventListener("dar-kids-push-native",e=>{nativePush=e.detail||{};refresh()});
window.addEventListener("dar-kids-prayer-native",e=>{nativePrayer=e.detail||{};refresh()});
if(android())android().onmessage=e=>{
 try{const r=JSON.parse(e.data);if(r.status){androidStatus=r.status;if(r.requested){prefs.notifications=r.status==="granted";save()}}if(r.message)message=r.message;refresh()}catch(_){}
};
window.addEventListener("pageshow",()=>{if(mode==="settings"){askGeoStatus();bridge("status");bridge("prayerStatus");askAndroid("status");refresh()}});
window.addEventListener("focus",()=>{if(mode==="settings"){askGeoStatus();bridge("status");bridge("prayerStatus");askAndroid("status");refresh()}});
window.DARKidsPermissions=Object.freeze({open:setup,requestLocation});
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();
