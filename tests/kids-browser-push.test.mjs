import { test } from "node:test";
import assert from "node:assert/strict";
import { eligible, createKidsBrowserPush } from "../push/onesignal/kids/kids-browser-push.mjs";
const configuration = () => ({ approved:true, origin:"https://preview.example.test", appId:"f8d837a0-406a-4a8a-8c6a-e0c2f8bc2766" });
function setup() {
  const env = {
    location:new URL("https://preview.example.test/kids/start"), isSecureContext:true,
    navigator:{serviceWorker:{}, userAgent:"Android Chrome"}, PushManager:class {},
    Notification:{permission:"default"}
  }, config=configuration(), calls=[];
  let parent = true;
  const sub = {
    optedIn:false, id:null,
    optIn:async()=>{ calls.push("opt-in"); env.Notification.permission="granted"; sub.optedIn=true; sub.id="8ef954d7-9238-4e16-9703-cb1d5e314126"; },
    optOut:async()=>{ calls.push("opt-out"); sub.optedIn=false; }
  };
  const flow = createKidsBrowserPush({
    env, config, parentIsOpen:()=>parent,
    loadSDK:async()=>({ setConsentRequired:x=>calls.push("requires:"+x),
      init:async c=>{ calls.push("init"); assert.equal(c.serviceWorkerParam.scope,"/kids-push/onesignal/"); assert.equal(c.autoResubscribe,false); },
      setConsentGiven:async x=>calls.push("consent:"+x),
      User:{PushSubscription:sub}, Notifications:{isPushSupported:()=>true} })
  });
  return {env,config,calls,flow,parent:v=>parent=v};
}
test("kein Start ohne Elternbereich, kein versehentliches Opt-in vor Vorbereitung",async()=>{
  const s=setup(); s.parent(false);
  assert.equal((await s.flow.prepare()).status,"unavailable");
  s.parent(true);
  assert.equal((await s.flow.enable()).status,"unavailable");
  assert.deepEqual(s.calls,[]);
});
for (const [label, change] of [
  ["Erwachsenen-App-ID",s=>s.config.appId="786d7cd6-0455-4434-ab14-0c10a7bc6b1e"],
  ["iOS-Brücke",s=>s.env.DAR_KIDS_IOS_APP=true],
  ["Testcontainer",s=>s.env.DAR_KIDS_TEST_CONTAINER=true],
  ["gemeinsame Domain",s=>{s.config.origin="https://dar-al-tawhid.de";s.env.location=new URL("/kids/start",s.config.origin)}],
  ["falscher Host",s=>s.config.origin="https://elsewhere.example.test"],
  ["fehlende Freigabe",s=>s.config.approved=false],
  ["unpassender Pfad",s=>s.env.location=new URL("/pwa/",s.config.origin)],
  ["Web Push fehlt",s=>delete s.env.PushManager],
]) test(label+" bleibt aus",()=>{const s=setup();change(s);assert.equal(eligible({...s,parentOpen:true}),false)});
test("separater Eltern-Klick, parallele Aktivierungen zusammengelegt, Abmeldung",async()=>{
  const s=setup();
  assert.equal((await s.flow.prepare()).status,"ready");
  assert.deepEqual(s.calls,["requires:true","init","consent:true"]);
  assert.deepEqual(await Promise.all([s.flow.enable(),s.flow.enable()]),[{status:"subscribed"},{status:"subscribed"}]);
  assert.equal((await s.flow.disable()).status,"off");
  assert.deepEqual(s.calls.slice(-3),["opt-in","opt-out","consent:false"]);
});
test("Browser-Sperre wird respektiert",async()=>{
  const s=setup();await s.flow.prepare();s.env.Notification.permission="denied";
  assert.equal((await s.flow.enable()).status,"unavailable");
  assert.ok(!s.calls.includes("opt-in"));
});
import { kidsBrowserPushRoute as route } from '../cloudflare/kids-browser-push.mjs';
test('öffentliches Kids-Opt-in ist vom Erwachsenen-Origin vollständig getrennt',async()=>{
  const env={ASSETS:{fetch:async r=>{
    assert.equal(new URL(r.url).pathname,'/push/onesignal/kids/OneSignalSDKWorker.js');
    return new Response('worker');
  }}};
  const get=(url,init)=>route(new Request(url,init),env);
  assert.equal(await get('https://dar-al-tawhid.de/kids/start'),null);
  assert.equal(await get('https://dar-al-tawhid.de/push/onesignal/OneSignalSDKWorker.js'),null);
  assert.equal((await get('https://dar-al-tawhid.de/push/onesignal/kids/index.html')).status,404);
  assert.equal((await get('https://kids.dar-al-tawhid.de/kids/start')).status,404);
  assert.equal((await get('https://kids.dar-al-tawhid.de/admin/')).status,404);
  const ready=await get('https://kids.dar-al-tawhid.de/kids-push/ready');
  assert.equal(await ready.text(),'kids-browser-push-v1');
  assert.equal(ready.headers.get('Access-Control-Allow-Origin'),'https://dar-al-tawhid.de');
  const sw=await get('https://kids.dar-al-tawhid.de/kids-push/onesignal/OneSignalSDKWorker.js');
  assert.equal(sw.headers.get('content-type'),'text/javascript; charset=utf-8');
  assert.equal(await sw.text(),'worker');
  assert.equal((await get('https://kids.dar-al-tawhid.de/kids/push',{method:'POST'})).status,405);
});
