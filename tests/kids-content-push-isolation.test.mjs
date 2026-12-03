import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from "node:fs/promises";
const sender = await readFile(new URL("../cloudflare/kids-content-push.js", import.meta.url), "utf8");
const { sendKidsContentPush } = await import("data:text/javascript;base64," + Buffer.from(sender).toString("base64"));
test('nur das getrennte Kids-Projekt, vorhandene Altersfilter und keine Plattform-Einschränkung', async () => {
  const id = 'f8d837a0-406a-4a8a-8c6a-e0c2f8bc2766';
  const adult = '786d7cd6-0455-4434-ab14-0c10a7bc6b1e';
  const savedFetch = globalThis.fetch;
  let payload;
  globalThis.fetch = async (url, opts) => {
    assert.equal(url,'https://api.onesignal.com/notifications');
    payload = JSON.parse(opts.body);
    assert.equal(opts.headers.Authorization, 'Key fixture-kids');
    return Response.json({id:'stub',recipients:2});
  };
  try {
    const item={id:'fixture',kind:'story',ageMin:6,ageMax:8};
    for (const settings of [
      {ONESIGNAL_APP_ID:adult,ONESIGNAL_API_KEY_NEW:'fixture-adult'},
      {KIDS_ONESIGNAL_APP_ID:adult,KIDS_ONESIGNAL_API_KEY:'fixture-kids'},
      {KIDS_ONESIGNAL_APP_ID:id,KIDS_ONESIGNAL_API_KEY:'fixture-adult',ONESIGNAL_API_KEY_NEW:'fixture-adult'}
    ]) assert.equal((await sendKidsContentPush(settings,item)).skipped,true);
    assert.equal(payload,undefined,'keine Anfrage mit fehlender oder falscher Konfiguration');
    await sendKidsContentPush({KIDS_ONESIGNAL_APP_ID:id,KIDS_ONESIGNAL_API_KEY:'fixture-kids'},item);
    assert.equal(payload.app_id,id);
    assert.equal(payload.target_channel,'push');
    assert.equal(payload.isIos,undefined);
    assert.equal(payload.isAnyWeb,undefined);
    assert.deepEqual(payload.filters.filter(x=>x.key).map(x=>[x.key,x.value]),[['dar_kids','true'],['kids_age','6–8']]);
  } finally {globalThis.fetch=savedFetch;}
});
