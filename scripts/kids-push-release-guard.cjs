"use strict";
const { createHash, timingSafeEqual } = require("node:crypto");

const KIDS_LANE = "kids-web-enrollment";
const KIDS_APPROVAL = "kids-push-freigabe";
const assets = new Set([
  "cloudflare/kids-browser-push.mjs",
  "kids/kids-browser-push-link-v1.js",
  "push/onesignal/kids/index.html",
  "push/onesignal/kids/kids-browser-push.mjs",
  "push/onesignal/kids/OneSignalSDKWorker.js",
  "push/onesignal/kids/setup.mjs"
]);
const routerLines = new Set([
  'import { kidsBrowserPushRoute } from "./kids-browser-push.mjs";',
  'if (url.hostname === "kids.dar-al-tawhid.de") return kidsBrowserPushRoute(request, env);',
  'if (url.pathname.startsWith("/push/onesignal/kids/")) return new Response(null, { status: 404 });'
]);
const shellLines = new Set([
  '<button type="button" class="ghost" hidden data-kids-browser-push-link style="margin-top:8px;width:100%">Für Eltern: Benachrichtigungen erlauben</button>',
  '<button type="button" class="ghost" hidden data-kids-browser-push-link>Browser-Mitteilungen verwalten</button>',
  '<script src="/kids/kids-browser-push-link-v1.js?v=1" defer></script>'
]);
const isIsolatedKidsAsset = file => assets.has(file);
function kidsDiffClass(file, diff) {
  const router = file === "cloudflare/site-router.js";
  const modified = diff.split("\n").filter(l => /^[+-]/.test(l) && !/^(?:\+\+\+|---)/.test(l)).map(l => l.slice(1).trim());
  const marker = router ? /kidsBrowserPushRoute|\/push\/onesignal\/kids\/|kids\.dar-al-tawhid\.de/ : /data-kids-browser-push-link|kids-browser-push-link-v1\.js/;
  if (!modified.some(line => marker.test(line))) return null;
  const exact = router ? routerLines : shellLines;
  return modified.every(line => exact.has(line)) ? "kids" : "shared-mixed";
}
function validKidsCredential(env) {
  const value = String(env.DAR_KIDS_PUSH_UNLOCK_PASSWORD || "");
  const expected = String(env.DAR_KIDS_PUSH_UNLOCK_SHA256 || "");
  // 32 random bytes, hex encoded. Neither ordinary words nor the old key can satisfy this check.
  if (!/^[a-f0-9]{64}$/.test(value) || !/^[a-f0-9]{64}$/.test(expected)) return false;
  if (value === String(env.DAR_PUSH_UNLOCK_PASSWORD || "").trim()) return false;
  const compare = createHash("sha256").update(value, "utf8").digest();
  return timingSafeEqual(compare, Buffer.from(expected, "hex"));
}
module.exports = { KIDS_LANE, KIDS_APPROVAL, isIsolatedKidsAsset, kidsDiffClass, validKidsCredential };
