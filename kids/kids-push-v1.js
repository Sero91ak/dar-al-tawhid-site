/* KIDS_PUSH_V1: parent-controlled reminders for the native TAWHID KIDS iOS app.
   - Runs ONLY inside the native app (message handler "darKidsPush"); in a normal browser nothing is shown.
   - No third-party script, no network request, no web push. The native app talks to the push service itself.
   - Only three yes/no category choices and a reminder time are sent to the device; no names, e-mails,
     child profiles or location. Opening the settings always passes the parent gate first. */
(function(){
"use strict";
if(window.DARKidsPush)return;
var bridge=function(){try{return window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.darKidsPush||null}catch(e){return null}};
if(!bridge())return;
var TIMES=["07:30","12:00","15:00","16:00","16:30","17:00","17:30","18:00","18:30","19:00"];
var CATS=[
 ["content","Neue Geschichten","Wenn neue Geschichten erscheinen, zum Beispiel über die Propheten, die Gefährten und Hadithe."],
 ["topics","Neue Themen in der Lernakademie","Wenn ein neues Lernthema freigeschaltet wird."],
 ["learning","Tägliche Lernerinnerung","Eine freundliche Erinnerung, was heute in der Lernakademie gelernt werden kann."]
];
var state={permission:"unknown",remote:false,prefs:{content:false,topics:false,learning:false,time:"16:30"}},opened=false,lastFocus=null,draft=null;
function $(id){return document.getElementById(id)}
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
function send(action,extra){var b=bridge();if(!b)return false;var m={action:action};if(extra)for(var k in extra)m[k]=extra[k];try{b.postMessage(m);return true}catch(e){return false}}
function clean(p){
 p=p||{};var t=TIMES.indexOf(String(p.time))>=0?String(p.time):"16:30";
 return{content:p.content===true,topics:p.topics===true,learning:p.learning===true,time:t};
}
function say(t){var s=$("kpStatus");if(s)s.textContent=t}
function count(p){return(p.content?1:0)+(p.topics?1:0)+(p.learning?1:0)}
function permText(){
 switch(state.permission){
  case "granted":case "provisional":case "ephemeral":return "Mitteilungen sind auf diesem Gerät erlaubt.";
  case "denied":return "Mitteilungen sind in den iOS-Einstellungen ausgeschaltet. Bitte dort für TAWḤĪD KIDS erlauben.";
  case "notDetermined":return "Beim Speichern fragt iOS einmal, ob Mitteilungen erlaubt werden.";
  default:return "Status wird geprüft …";
 }
}
function refresh(){
 var p=draft||state.prefs;
 var entry=$("kpEntryStatus");
 if(entry){var n=count(state.prefs);entry.textContent=n?(n===1?"1 Erinnerung aktiv":n+" Erinnerungen aktiv"):"Noch keine Erinnerungen eingeschaltet";}
 if(!opened)return;
 for(var i=0;i<CATS.length;i++){var c=$("kpCat_"+CATS[i][0]);if(c)c.checked=p[CATS[i][0]]===true}
 var tw=$("kpTimeRow");if(tw)tw.hidden=!p.learning;
 var ts=$("kpTime");if(ts)ts.value=p.time;
 var pe=$("kpPermission");if(pe)pe.textContent=permText();
 var os=$("kpOpenSettings");if(os)os.hidden=state.permission!=="denied";
 var te=$("kpTest");if(te)te.disabled=!(state.permission==="granted"||state.permission==="provisional"||state.permission==="ephemeral");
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
 var n=document.querySelectorAll("#kidsPushEntry,#kidsPushSheet");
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
 if($("kidsPushStyle"))return;
 var st=el("style");st.id="kidsPushStyle";
 st.textContent=[
 "#kidsPushEntry .kp-entry{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:12px;width:100%;min-height:64px;padding:14px 16px;border-radius:20px;cursor:pointer;background:rgba(255,255,255,.06);border:1px solid rgba(var(--kp-acc),.45);color:inherit;-webkit-tap-highlight-color:transparent}",
 "#kidsPushEntry .kp-entry:focus-visible{outline:3px solid var(--kp-accent);outline-offset:2px}",
 "#kidsPushEntry .kp-bell{flex:0 0 auto;display:grid;place-items:center;width:42px;height:42px;border-radius:14px;background:rgba(var(--kp-acc),.16);color:var(--kp-accent);font-size:22px}",
 "#kidsPushEntry .kp-copy{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px}",
 "#kidsPushEntry .kp-copy small{font-size:11px;letter-spacing:.08em;opacity:.75}",
 "#kidsPushEntry .kp-copy strong{font-size:clamp(15px,2.2dvh,18px)}",
 "#kidsPushEntry .kp-copy span{font-size:13px;opacity:.82;overflow-wrap:anywhere}",
 "#kidsPushEntry .kp-chev{flex:0 0 auto;font-size:26px;opacity:.7}",
 "#kidsPushSheet{position:fixed;inset:0;z-index:2147482000;display:flex;align-items:center;justify-content:center;padding:max(10px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));background:var(--kp-scrim);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);font-family:Fredoka,system-ui,-apple-system,sans-serif}",
 "#kidsPushSheet[hidden]{display:none}",
 "#kidsPushSheet .kp-panel{box-sizing:border-box;width:min(100%,540px);max-height:100%;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;background:var(--kp-panel);color:var(--kp-text);border:1.5px solid rgba(var(--kp-acc),.65);border-radius:26px;padding:clamp(14px,2.8dvh,24px) clamp(14px,4vw,24px);box-shadow:0 20px 60px rgba(0,0,0,.5)}",
 "#kidsPushSheet .kp-top{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}",
 "#kidsPushSheet .kp-top small{font-size:11px;letter-spacing:.08em;opacity:.75}",
 "#kidsPushSheet h2{margin:2px 0 0;font-size:clamp(20px,3.2dvh,26px);color:var(--kp-accent);font-weight:600;line-height:1.2}",
 "#kidsPushSheet p{margin:8px 0;font-size:clamp(14px,2dvh,16px);line-height:1.45}",
 "#kidsPushSheet button,#kidsPushSheet select{font:inherit}",
 "#kidsPushSheet .kp-close{flex:0 0 auto;width:48px;height:48px;border-radius:16px;border:1px solid rgba(var(--kp-acc),.5);background:rgba(255,255,255,.08);color:var(--kp-text);font-size:26px;line-height:1;cursor:pointer}",
 "#kidsPushSheet .kp-row{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:56px;padding:12px 14px;margin:10px 0;border-radius:18px;background:rgba(255,255,255,.06);border:1px solid rgba(var(--kp-acc),.28);cursor:pointer}",
 "#kidsPushSheet .kp-row span{display:flex;flex-direction:column;gap:3px;min-width:0}",
 "#kidsPushSheet .kp-row strong{font-size:16px}",
 "#kidsPushSheet .kp-row small{font-size:13px;opacity:.8;line-height:1.35;overflow-wrap:anywhere}",
 "#kidsPushSheet .kp-row input{flex:0 0 auto;width:28px;height:28px;accent-color:var(--kp-accent)}",
 "#kidsPushSheet .kp-time{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:-2px 0 10px;padding:0 14px}",
 "#kidsPushSheet .kp-time[hidden]{display:none}",
 "#kidsPushSheet .kp-time select{min-height:48px;padding:0 12px;border-radius:14px;border:1px solid rgba(var(--kp-acc),.5);background:var(--kp-field);color:var(--kp-text);font-size:17px}",
 "#kidsPushSheet .kp-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}",
 "#kidsPushSheet .kp-btn{flex:1 1 180px;min-height:50px;padding:0 16px;border-radius:16px;border:1px solid rgba(var(--kp-acc),.5);background:rgba(255,255,255,.08);color:var(--kp-text);font-size:16px;font-weight:600;cursor:pointer;touch-action:manipulation}",
 "#kidsPushSheet .kp-btn[hidden]{display:none}",
 "#kidsPushSheet .kp-btn:disabled{opacity:.45;cursor:default}",
 "#kidsPushSheet .kp-primary{background:var(--kp-accent);color:var(--kp-on);border-color:var(--kp-accent)}",
 "#kidsPushSheet button:focus-visible,#kidsPushSheet select:focus-visible,#kidsPushSheet input:focus-visible{outline:3px solid var(--kp-accent);outline-offset:2px}",
 "#kidsPushSheet .kp-note{font-size:12.5px!important;opacity:.75}",
 "#kidsPushSheet .kp-status{min-height:1.4em;font-weight:600;color:var(--kp-accent)}"
 ].join("\n");
 document.head.appendChild(st);
}
function build(){
 if($("kidsPushSheet"))return;
 css();
 var sheet=el("div");sheet.id="kidsPushSheet";sheet.hidden=true;
 var panel=el("div","kp-panel");panel.setAttribute("role","dialog");panel.setAttribute("aria-modal","true");panel.setAttribute("aria-labelledby","kpTitle");
 var top=el("div","kp-top"),head=el("div");
 head.append(el("small","","TAWḤĪD KIDS · ELTERNBEREICH"));
 var h=el("h2","","Erinnerungen");h.id="kpTitle";head.append(h);
 var x=el("button","kp-close","×");x.type="button";x.id="kpClose";x.setAttribute("aria-label","Schließen");
 top.append(head,x);panel.append(top);
 panel.append(el("p","","Ihr entscheidet, woran TAWḤĪD KIDS erinnern darf. Alles ist freiwillig und jederzeit wieder ausschaltbar."));
 for(var i=0;i<CATS.length;i++){
  (function(c){
   var row=el("label","kp-row"),copy=el("span");
   copy.append(el("strong","",c[1]),el("small","",c[2]));
   var cb=el("input");cb.type="checkbox";cb.id="kpCat_"+c[0];cb.setAttribute("aria-label",c[1]);
   cb.addEventListener("change",function(){draft=clean(draft||state.prefs);draft[c[0]]=cb.checked;refresh()});
   row.append(copy,cb);panel.append(row);
   if(c[0]==="learning"){
    var tr=el("div","kp-time");tr.id="kpTimeRow";
    var lab=el("label","","Uhrzeit");lab.setAttribute("for","kpTime");
    var sel=el("select");sel.id="kpTime";
    for(var j=0;j<TIMES.length;j++){var o=el("option","",TIMES[j]+" Uhr");o.value=TIMES[j];sel.append(o)}
    sel.addEventListener("change",function(){draft=clean(draft||state.prefs);draft.time=sel.value;refresh()});
    tr.append(lab,sel);panel.append(tr);
   }
  })(CATS[i]);
 }
 var perm=el("p","kp-note");perm.id="kpPermission";panel.append(perm);
 var acts=el("div","kp-actions");
 var save=el("button","kp-btn kp-primary","Speichern");save.type="button";save.id="kpSave";
 var test=el("button","kp-btn","Probe-Mitteilung");test.type="button";test.id="kpTest";
 var sett=el("button","kp-btn","iOS-Einstellungen öffnen");sett.type="button";sett.id="kpOpenSettings";sett.hidden=true;
 acts.append(save,test,sett);panel.append(acts);
 var st=el("p","kp-status");st.id="kpStatus";st.setAttribute("role","status");st.setAttribute("aria-live","polite");panel.append(st);
 panel.append(el("p","kp-note","Es werden keine Namen, E-Mail-Adressen, Kinderprofile oder Standortdaten übertragen. Für neue Geschichten und Themen speichert der Mitteilungsdienst nur ein Gerätekennzeichen und die gewählten Bereiche. Die tägliche Lernerinnerung entsteht direkt auf dem Gerät."));
 sheet.append(panel);document.body.append(sheet);
 x.addEventListener("click",close);
 sheet.addEventListener("click",function(e){if(e.target===sheet)close()});
 save.addEventListener("click",function(){
  var p=clean(draft||state.prefs);
  if(!count(p)){send("disable");say("Alle Erinnerungen sind ausgeschaltet.");return}
  if(send("enable",{prefs:p}))say("Wird gespeichert …");
 });
 test.addEventListener("click",function(){if(send("test"))say("Die Probe-Mitteilung kommt in wenigen Sekunden.")});
 sett.addEventListener("click",function(){send("openSettings")});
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
function reallyOpen(){
 build();draft=null;lastFocus=document.activeElement;
 kpWatchTheme();$("kidsPushSheet").hidden=false;opened=true;say("");refresh();
 try{$("kpClose").focus({preventScroll:true})}catch(e){}
 send("status");
}
function open(){
 var g=window.DARKidsParentGate;
 if(g&&g.require)g.require("parents",reallyOpen);else reallyOpen();
}
function close(){
 var s=$("kidsPushSheet");if(!s)return;s.hidden=true;opened=false;draft=null;
 try{if(lastFocus&&lastFocus.isConnected)lastFocus.focus({preventScroll:true})}catch(e){}
}
window.addEventListener("dar-kids-push-native",function(e){
 var d=e&&e.detail||{};
 if(d.permission)state.permission=String(d.permission);
 if(typeof d.remote==="boolean")state.remote=d.remote;
 if(d.prefs){state.prefs=clean(d.prefs);if(d.saved)draft=null}
 refresh();
 if(d.message)say(String(d.message));
});
function mount(){
 var page=$("view-parents");
 if(!page||$("kidsPushEntry"))return;
 css();kpWatchTheme();
 var card=el("section","parent-card");card.id="kidsPushEntry";
 var b=el("button","kp-entry");b.type="button";b.id="kpOpen";
 var bell=el("span","kp-bell","✦");bell.setAttribute("aria-hidden","true");
 var copy=el("span","kp-copy");copy.append(el("small","","ELTERN · MITTEILUNGEN"),el("strong","","Erinnerungen einstellen"));
 var s=el("span","","Noch keine Erinnerungen eingeschaltet");s.id="kpEntryStatus";copy.append(s);
 var ch=el("span","kp-chev","›");ch.setAttribute("aria-hidden","true");
 b.append(bell,copy,ch);b.addEventListener("click",open);card.append(b);
 var head=page.querySelector(".page-head");if(head)head.after(card);else page.prepend(card);
 send("status");refresh();kpApplyTheme();
}
window.DARKidsPush=Object.freeze({open:open,close:close,version:"v1-20261128"});
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();
