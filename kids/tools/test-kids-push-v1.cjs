/* KIDS_PUSH_V1 contract test: privacy, parent gate, Kids-only OneSignal app.
   Emojis are allowed ONLY in notification copy (KIDS_PUSH_COPY_V1 exception to KIDS_NO_SYSTEM_EMOJI). The Eltern settings UI stays emoji-free. */
const fs = require("fs"), assert = require("assert"), path = require("path");
const root = path.join(__dirname, "..", "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const web = read("kids/kids-push-v1.js");
const swift = read("ios/DarAlTawhidKids/DarAlTawhidKids/KidsPush.swift");
const view = read("ios/DarAlTawhidKids/DarAlTawhidKids/KidsWebAppView.swift");
const worker = read("cloudflare/kids-content-push.js");
const script = read("scripts/kids-push.cjs");
const pbx = read("ios/DarAlTawhidKids/DarAlTawhidKids.xcodeproj/project.pbxproj");
const emoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2B50}\u{2728}]/u;
// Web: inert without native bridge, no network, no third-party, parent gate first
assert(/if\(!bridge\(\)\)return;/.test(web), "web module must stay inert without native bridge");
assert(!/fetch\(|XMLHttpRequest|onesignal|<script/i.test(web), "web module must not load or call anything remote");
assert(/DARKidsParentGate/.test(web) && /require\("parents"/.test(web), "settings must pass the parent gate");
for (const f of ["kids/start.html", "kids/index.html", "kids/shell.html"]) assert(read(f).includes('/kids/kids-push-v1.js?v=1'), f + " must load kids-push-v1.js");
// Native: consent-gated OneSignal, no external id, Kids app only, main-frame/own-host bridge
assert(/setConsentRequired\(true\)/.test(swift), "OneSignal consent required");
assert(!/OneSignal\.login|external_id|Location|InAppMessages/.test(swift), "no external id / location / IAM");
assert(swift.includes("f8d837a0-406a-4a8a-8c6a-e0c2f8bc2766") && !swift.includes("786d7cd6"), "Kids OneSignal app only");
assert(/#if !KIDS_CREATOR_TEST[\s\S]*startOneSignal/.test(swift), "creator build never starts OneSignal");
assert(/frameInfo\.isMainFrame/.test(view) && /isOwnHost\(url\)/.test(view), "bridge only for own main frame");
assert(pbx.includes("OneSignal-XCFramework") && pbx.includes('CODE_SIGN_ENTITLEMENTS = "DarAlTawhidKids/DarAlTawhidKids-Visitor.entitlements"'), "SPM + visitor push entitlement");
// Sending: Kids app, tag filters, no Safari url, own key only
for (const [n, s] of [["worker", worker], ["script", script]]) {
  assert(s.includes("f8d837a0-406a-4a8a-8c6a-e0c2f8bc2766"), n + " kids app id");
  assert(s.includes("ONESIGNAL_KIDS_API_KEY") && !/ONESIGNAL_API_KEY_NEW|env\.ONESIGNAL_API_KEY\b/.test(s), n + " must use only the Kids key");
  assert(/kids_env/.test(s) && /kids_content/.test(s) && /kids_topics/.test(s), n + " tag filters");
}
// Copy: child friendly, no personal name. UI (web settings) stays emoji-free.
// Notification texts may use a narrow allowlist (learning + content pushes).
const allowedPush = /[🌟📚🌱✨📖🎯]/gu;
assert(!emoji.test(web), "Eltern settings UI must stay emoji-free");
for (const [n, s] of [["swift", swift], ["worker", worker], ["script", script]]) {
  assert(!emoji.test(s.replace(allowedPush, "")), n + " has unexpected emoji outside the notification allowlist");
}
for (const [n, s] of [["web", web], ["swift", swift], ["worker", worker], ["script", script]]) {
  assert(!/Serhat/i.test(s), n + " must not contain a personal name");
  assert(!/wir beten|wir lernen|beten zusammen|lernen zusammen|gemeinsam beten/i.test(s), n + " must address the child alone");
}
assert(swift.includes("Hallo, kleiner Lernstern 🌟") && worker.includes("Eine neue Geschichte ist da 📖") && script.includes("Neues Thema in der Lernakademie 📚"), "notification titles keep their child-friendly emoji");
const { detect, buildPayload } = require(path.join(root, "scripts/kids-push.cjs"));
const p = buildPayload("content", [{ id: "a", what: "Geschichte", title: "T" }]);
assert(p.filters && !p.include_subscription_ids && p.data.kids_path === "/kids/start");
const t = buildPayload("topics", [{ id: "x", title: "Ṣabr – Geduld" }], { testSubscription: "00000000-0000-0000-0000-000000000000" });
assert(!t.filters && t.include_subscription_ids.length === 1, "test mode targets exactly one device");
assert.deepStrictEqual(detect(root, root), { content: [], topics: [], skipped: [] });
(async () => {
  let sent = null;
  global.fetch = async (u, o) => { sent = JSON.parse(o.body); return { ok: true, status: 200, json: async () => ({ id: "n1", recipients: 1 }) }; };
  const m = await import(path.join(root, "cloudflare/kids-content-push.js"));
  const r = await m.sendKidsContentPush({ ONESIGNAL_KIDS_API_KEY: "k" }, { id: "s1", kind: "story", title: "Test" });
  assert(r.sent && sent.app_id === "f8d837a0-406a-4a8a-8c6a-e0c2f8bc2766", "worker sends to Kids app");
  assert(!("url" in sent) && !("web_url" in sent) && !("app_url" in sent), "worker payload must not open Safari");
  assert(sent.data.kids_path.startsWith("/kids/") && sent.filters[0].key === "kids_content", "kids_path + tag filter");
  const none = await m.sendKidsContentPush({ ONESIGNAL_API_KEY: "adult" }, { id: "s1", kind: "story" });
  assert(none.skipped, "adult key must never be used");
console.log("PASS KIDS_PUSH_V1: inert web without app, parent gate, consent-gated OneSignal (Kids app only), tag audience, test=1 device, notification-emoji allowlist, no names");
})().catch((e) => { console.error(e); process.exit(1); });
