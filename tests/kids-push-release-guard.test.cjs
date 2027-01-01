"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const { isIsolatedKidsAsset, kidsDiffClass, validKidsCredential } = require("../scripts/kids-push-release-guard.cjs");
const fakeKey = "01".repeat(32);
const fakeHash = createHash("sha256").update(fakeKey).digest("hex");
test("nur ausdrückliche Kids-Ressourcen, keine generelle Pfad-Ausnahme", () => {
  for (const path of ["push/onesignal/kids/OneSignalSDKWorker.js", "cloudflare/kids-browser-push.mjs", "kids/kids-browser-push-link-v1.js"]) assert.equal(isIsolatedKidsAsset(path), true);
  for (const path of ["push/onesignal/OneSignalSDKWorker.js", "push/onesignal/kids/other.js", "cloudflare/onesignal-delivery.js", "cloudflare/site-router.js", "kids/kids-push-v1.js", "kids/parent-notifications-visitor-v1.js"]) assert.equal(isIsolatedKidsAsset(path), false);
});
test("bekannter Router-Anschluss ist zulässig, gemischte Diffs sind gesperrt", () => {
  const integration = '+    if (url.hostname === "kids.dar-al-tawhid.de") return kidsBrowserPushRoute(request, env);';
  assert.equal(kidsDiffClass("cloudflare/site-router.js", integration), "kids");
  assert.equal(kidsDiffClass("cloudflare/site-router.js", integration + '\n+fetch("/api/push/welcome")'), "shared-mixed");
  assert.equal(kidsDiffClass("cloudflare/site-router.js", '+  return new Response("readme");'), null);
});
test("passendes neues Kennwort nötig, altes Secret und unvollständige Angaben reichen nicht", () => {
  assert.equal(validKidsCredential({ DAR_KIDS_PUSH_UNLOCK_PASSWORD: fakeKey, DAR_KIDS_PUSH_UNLOCK_SHA256: fakeHash }), true);
  assert.equal(validKidsCredential({ DAR_PUSH_UNLOCK_PASSWORD: fakeKey, DAR_KIDS_PUSH_UNLOCK_SHA256: fakeHash }), false);
  assert.equal(validKidsCredential({ DAR_KIDS_PUSH_UNLOCK_PASSWORD: fakeKey }), false);
  assert.equal(validKidsCredential({ DAR_KIDS_PUSH_UNLOCK_PASSWORD: "02".repeat(32), DAR_KIDS_PUSH_UNLOCK_SHA256: fakeHash }), false);
  assert.equal(validKidsCredential({ DAR_KIDS_PUSH_UNLOCK_PASSWORD: "test", DAR_KIDS_PUSH_UNLOCK_SHA256: fakeHash }), false);
});
const { mkdtempSync, mkdirSync, writeFileSync, copyFileSync, rmSync } = require("node:fs");
const { execFileSync, spawnSync } = require("node:child_process");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
test("gesamter Guard: Kids-Key gibt nur Kids frei; alte und gemischte Spuren bleiben geschützt", () => {
  const temp = mkdtempSync(join(tmpdir(), "dar-kids-guard-"));
  const old = "fixture-secret-only";
  const hashOld = createHash("sha256").update(old).digest("hex");
  const file = (name, data) => {
    const p = join(temp, name);
    mkdirSync(require("node:path").dirname(p), {recursive:true});
    writeFileSync(p, data);
  };
  const git = (...args) => execFileSync("git", args, {cwd:temp, stdio:"pipe"});
  try {
    mkdirSync(join(temp,"scripts"));
    for (const n of ["push-lanes-guard.js","kids-push-release-guard.cjs"]) copyFileSync(join(__dirname,"../scripts",n),join(temp,"scripts",n));
    file("content/admin/push-lanes-lock.json", JSON.stringify({
      locked:true, passwordRequired:true, unlockPasswordSha256:hashOld,
      globalApprovalRequired:true, globalUnlockPhrases:["push-global-freigabe"], lanes:{
        "onesignal-core":{paths:["push/onesignal/"],unlockPhrases:["onesignal-core-freigabe"]},
        "kids-web-enrollment":{unlockPhrases:["kids-push-freigabe"]},
        "lock-meta":{paths:["content/admin/push-lanes-lock.json"],unlockPhrases:["push-lanes-freigabe"]}
      }
    }));
    file("push/onesignal/OneSignalSDKWorker.js","before");
    file("push/onesignal/kids/OneSignalSDKWorker.js","before");
    git("init","-q"); git("add",".");
    git("-c","user.name=Fixture","-c","user.email=fixture@example.invalid","commit","-qm","fixture");
    const run = (message, extra = {}) => spawnSync(process.execPath, ["scripts/push-lanes-guard.js"], {
      cwd:temp, encoding:"utf8", env:{PATH:process.env.PATH,GITHUB_COMMIT_MESSAGE:message,...extra}
    });
    const kids = {DAR_KIDS_PUSH_UNLOCK_PASSWORD:fakeKey,DAR_KIDS_PUSH_UNLOCK_SHA256:fakeHash};
    const m = "push-global-freigabe kids-push-freigabe";
    assert.equal(run(m, kids).status, 0, "expliziter Kids-Release ohne Diff ist separat prüfbar");
    assert.equal(run(m).status, 1, "Release-Marker ohne Kids-Secret blockiert");
    file("push/onesignal/kids/OneSignalSDKWorker.js","after");
    assert.equal(run(m, kids).status, 0);
    assert.equal(run(m, {DAR_PUSH_UNLOCK_PASSWORD:old}).status, 1);
    file("push/onesignal/OneSignalSDKWorker.js","after");
    const multi = m+" onesignal-core-freigabe push-lanes-multi-freigabe";
    assert.equal(run(multi, kids).status, 1, "Kids-Secret kann alte Spur nicht freigeben");
    assert.equal(run(multi, {...kids,DAR_PUSH_UNLOCK_PASSWORD:old}).status, 0, "beide unabhängigen Secrets sind nötig");
    file("push/onesignal/kids/OneSignalSDKWorker.js","before");
    assert.equal(run("push-global-freigabe onesignal-core-freigabe",{DAR_PUSH_UNLOCK_PASSWORD:old}).status, 0, "alter Ablauf bleibt unverändert");
  } finally { rmSync(temp,{force:true,recursive:true}); }
});
