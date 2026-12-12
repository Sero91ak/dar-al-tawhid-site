#!/usr/bin/env node
"use strict";

/**
 * DAR Android Website Distribution Guard.
 * This script must pass before any public APK is linked from /download/.
 *
 * Static release manifests are blocked from advertising debug packages,
 * missing binaries, third-party URLs, or Kids testing builds.
 */
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const assert = require("node:assert/strict");

const root = path.resolve(__dirname, "..");
const file = fs.readFileSync(path.join(__dirname, "releases.json"), "utf8");
const manifest = JSON.parse(file);
const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const links = fs.readFileSync(path.join(root, "links/index.html"), "utf8");
const pwaManifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.json"), "utf8"));

assert.equal(manifest.schemaVersion, 1);
assert.ok(manifest.apps && typeof manifest.apps === "object");
assert.ok(html.includes('id="apk-adult"') && html.includes('id="apk-tv"'));
assert.ok(html.includes('id="release-info-adult"') && html.includes('id="release-info-tv"'), "Release versions and dates must exist");
assert.ok(html.includes('id="release-sha-adult"') && html.includes('id="release-sha-tv"'), "SHA256 links must be visible");
assert.ok(html.includes('id="installation"') && html.includes('id="sicherheit"'), "Safe install and security help missing");
assert.ok(html.includes('/download/official-release-links.js'), "Official release switchboard missing");
assert.ok(links.includes('id="installAndroidPwa"') && links.includes('ANDROID · WEB-APP') && links.includes('Jetzt installieren'), "Public links page must show exactly one Android PWA installation button");
assert.ok(!links.includes('id="openApp"') && !links.includes("Für iPhone &amp; Android") && !links.includes("native-downloads"), "No duplicate Android card or iOS Web-App may be advertised");
assert.ok(links.includes('href="/install-manifest.json"') && links.includes("installEvent.prompt();") && links.includes("beforeinstallprompt"), "Links page must use native Android PWA installation from the current tap");
assert.ok(!links.includes('id="direct-android-tv-apk"') && !links.includes("Release wird vorbereitet") && !links.includes("Signierte APKs"), "Public links page must not advertise Android TV or unapproved APKs");

const publicRouterPath = path.join(root, "cloudflare/site-router.js");
let router = "";
if (fs.existsSync(publicRouterPath)) {
  router = fs.readFileSync(publicRouterPath, "utf8");
  assert.ok(router.includes("https://apps.apple.com/de/app/") && router.includes("APPLE · IPHONE & IPAD"), "Existing iOS App Store fallback must remain");
  assert.ok(router.includes("window.darInstallAndroidPwa=async function"), "Main website Android PWA installer missing");
  assert.ok(router.includes("__darEarlyInstallPrompt"), "Early Android beforeinstallprompt capture missing");
  assert.ok(router.includes("var installEvent=window.__darEarlyInstallPrompt||deferredInstall;"), "Android install prompt must use the earliest captured native prompt directly inside the user gesture");
  assert.ok(router.includes('navigator.serviceWorker.register("/pwa/service-worker.js",{scope:"/pwa/"})'), "Dedicated Android PWA service worker registration missing");
  assert.ok(!router.includes('navigator.serviceWorker.register("/service-worker.js",{scope:"/"})'), "Public website must never register the root visitor service worker");
  assert.ok(router.includes("return !isNativeAppRequest(ua);"), "Android browsers must receive the public website");
  assert.ok(!router.includes("isRoot && (nativeApp || androidBrowser)"), "Android browsers must not be intercepted by the native root shell");
  assert.ok(router.includes("isRoot && nativeApp"), "Only native app user agents may receive the native root shell");
  assert.ok(!router.includes('id="darAndroidDownloadPromo"'), "Obsolete APK promo must not cover the public website");
  assert.ok(router.includes("DAR_PWA_ICON_CATALOG"), "Android PWA icon catalog missing");
  assert.ok(router.includes("normalizePwaIconId"), "Android PWA selected-icon manifest support missing");
  assert.ok(router.includes("No async work may happen before prompt()"), "Android install prompt must stay inside the original tap");
  assert.ok(router.includes('X-Dar-Surface", "android-pwa-app"'), "Installed Android PWA must have a dedicated app-shell surface");
  assert.ok(router.includes('target.pathname = "/pwa/"'), "Legacy PWA start must redirect into the dedicated /pwa/ shell");
  assert.ok(router.includes('target.searchParams.set("pwa", "1")'), "PWA migration must preserve deep-link/query state while setting pwa=1");
  assert.ok(!router.includes('target.search = "?pwa=1"'), "PWA migration must not discard existing deep-link query parameters");
  assert.ok(router.includes('purpose: "maskable"'), "Android launcher must receive maskable artwork");
  assert.ok(router.includes('display: "standalone"'), "Android PWA manifest must be standalone");
  assert.ok(router.includes('id: "/pwa/"'), "Android PWA manifest must have the dedicated stable app id /pwa/");
  assert.ok(router.includes("btn.disabled=installed;"), "Android install CTA must remain clickable before the browser prompt is ready");
  assert.ok(router.includes("directEvent.prompt();"), "Android native install prompt must open immediately on the original tap");
  assert.ok(!router.includes('location.assign("/pwa/install/")'), "Website install button must not redirect to the instruction page");
  assert.ok(router.includes('start_url: "/pwa/?pwa=1"'), "Dynamic Android PWA manifest must launch the dedicated visitor app shell");
  assert.ok(router.includes('const target = new URL("/", url.origin);'), "Dedicated Android PWA must fetch the canonical root asset without /index.html redirect");
  assert.ok(router.includes('a redirect that escapes into the public desktop website'), "Dedicated PWA Static Assets redirect guard missing");
  assert.ok(router.includes('new URL("/desktop-preview/", url.origin)'), "Public root must fetch the canonical desktop directory internally");
  assert.ok(!router.includes('new URL("/desktop-preview/index.html", url.origin)'), "Public root must not leak the Static Assets index.html canonical redirect");
  assert.ok(router.includes('const legacyPwaLaunch = url.searchParams.get("homescreen") === "1"'), "Legacy Android home-screen launches must migrate into /pwa/");
  assert.ok(router.includes('dataset.appPath="android-pwa"'), "Dedicated Android PWA must mark its app path before first paint");
  assert.ok(router.includes('"is-standalone-pwa","is-android"'), "Dedicated Android PWA must activate standalone/mobile styling before first paint");
}
const pwaServiceWorker = fs.readFileSync(path.join(root, "pwa/service-worker.js"), "utf8");
assert.ok(pwaServiceWorker.includes("CACHE_PREFIX='dar-al-tawhid-pwa-'"), "Installed PWA cache namespace isolation is missing");
assert.ok(pwaServiceWorker.includes("const SHELL_URL='/pwa/?pwa=1'"), "Dedicated PWA shell fallback is missing");
assert.ok(pwaServiceWorker.includes("if(!u.pathname.startsWith('/pwa'))return"), "PWA worker must reject out-of-scope navigations");
assert.ok(!pwaServiceWorker.includes("'/index.html'"), "PWA worker must never fall back to public website shell");






assert.equal(pwaManifest.display, "standalone", "Public manifest must be installable as standalone PWA");
assert.equal(pwaManifest.start_url, "/pwa/?pwa=1", "Installed Android PWA must launch the dedicated visitor app shell");
assert.equal(pwaManifest.background_color, "#050706", "PWA system splash background must match the standard boot surface");
assert.equal(pwaManifest.scope, "/pwa/", "PWA scope must be isolated from the public website");
assert.equal(pwaManifest.id, "/pwa/", "PWA id must be dedicated to the installed visitor app and query-free");
assert.ok(pwaManifest.icons.some((icon) => icon.sizes === "192x192" && /assets\/app-icons\/type-creme-ar\/icon-192\.png/.test(icon.src)), "Native iOS-equivalent 192px PWA icon missing");
assert.ok(pwaManifest.icons.some((icon) => icon.sizes === "512x512" && /assets\/app-icons\/type-creme-ar\/icon-512\.png/.test(icon.src)), "Native iOS-equivalent 512px PWA icon missing");
assert.ok(pwaManifest.icons.some((icon) => String(icon.purpose || "").includes("maskable")), "Maskable Android launcher icon missing");

assert.ok(links.includes('id6805988753') && links.includes('/assets/app-store-brand.svg'), "Published iOS App Store entry and icon must remain visible");
assert.ok(links.includes('link.href="https://dar-al-tawhid.de/"'), "Android fallback should use existing website installer if Chrome does not offer a prompt");
assert.ok(html.includes('id="apk-kids"') && html.includes('href="/kids/install/?auto=1"'), "Kids Android button must open the Kids Web-App install page");
assert.ok(links.includes('href="/kids/install/?auto=1"'), "Links page Kids Android button must open the Kids Web-App install page");
assert.ok(!/github\.com\/[^"']*tawhid-kids-android\.apk/i.test(html), "Kids APK must not hardcode a GitHub asset URL");
assert.ok(html.includes('id="ios-kids"'), "Kids App Store button missing");
assert.ok(html.includes("id6817062152"), "Verified Kids App Store id missing");
assert.ok(html.includes("de.daraltawhid.kids"), "Kids package name must identify the public app");
assert.equal(manifest.apps.kids.public, true, "Kids App Store listing must be public");
assert.equal(manifest.apps.kids.status, "app-store");
assert.equal(manifest.apps.kids.downloadPath, null, "Kids binary stays off the static download folder");
assert.equal(manifest.apps.kids.androidDownloadRoute, "/kids.apk");
assert.equal(manifest.apps.kids.androidReleaseAsset, "tawhid-kids-android.apk");
assert.equal(
  manifest.apps.kids.iosAppStoreUrl,
  "https://apps.apple.com/de/app/taw%E1%B8%A5%C4%ABd-kids/id6817062152"
);
assert.ok(!links.includes('src="/download/icons/android-tv-icon.jpg"'), "Unpublished Android TV offer must not appear on public links page");
assert.ok(links.includes('src="/assets/app-icons/type-creme-ar/icon-192.png"'), "Links install button must show canonical Android PWA icon");
assert.ok(html.includes('src="/download/icons/android-phone-default.jpg"'), "Download page must use provided Android phone icon");
assert.ok(html.includes('src="/download/icons/android-tv-official.jpg"'), "TV download card must show supplied official banner");
for (const art of ["download/icons/android-phone-default.jpg", "download/icons/android-tv-official.jpg", "download/icons/android-tv-icon.jpg"]) {
  const data = fs.readFileSync(path.join(root, art));
  assert.ok(data.length > 10_000 && data[0] === 0xff && data[1] === 0xd8, "Official TV artwork missing: " + art);
}
assert.equal(manifest.apps.kids.iosAppStoreId, "6817062152");

let published = 0;
for (const [id, name, pkg, suffix] of [
  ["adult", "DAR AL TAWḤĪD", "de.daraltawhid.app", "android"],
  ["tv", "DAR AL TAWḤĪD", "de.daraltawhid.tv", "tv"]
]) {
  const app = manifest.apps[id];
  assert.equal(app.name, name);
  assert.equal(app.packageName, pkg);
  if (app.public !== true) {
    assert.equal(app.status, "preparing", "Unpublished binaries must be pending");
    assert.equal(app.downloadPath, null);
    continue;
  }
  published++;
  assert.equal(app.status, "published");
  assert.ok(Number.isInteger(app.versionCode) && app.versionCode > 0);
  assert.ok(/^\d+\.\d+(?:\.\d+)?(?:[-.][0-9A-Za-z]+)*$/.test(app.versionName));
  assert.ok(typeof app.sha256 === "string" && /^[A-Fa-f0-9]{64}$/.test(app.sha256));
  assert.ok(typeof app.signingCertificateSha256 === "string" &&
    /^([A-Fa-f0-9]{2}:){31}[A-Fa-f0-9]{2}$/.test(app.signingCertificateSha256),
    "A verified 32-byte signing certificate fingerprint must be published");
  const expected = new RegExp(
    "^/download/files/dar-al-tawhid-" + suffix + "-v[0-9][0-9a-z.-]*\\.apk$"
  );
  assert.ok(expected.test(app.downloadPath), "APK must be a versioned same-origin file");
  const full = path.resolve(root, "." + app.downloadPath);
  assert.ok(full.startsWith(path.join(root, "download", "files") + path.sep));
  assert.ok(fs.existsSync(full), "APK must exist before publication: " + app.downloadPath);
  const size = fs.statSync(full).size;
  assert.ok(size > 10_000, "APK cannot be empty or a placeholder");
  const sha = crypto.createHash("sha256").update(fs.readFileSync(full)).digest("hex");
  assert.equal(sha.toLowerCase(), app.sha256.toLowerCase(), "APK fingerprint mismatch");
}
if (published > 0) assert.ok(typeof manifest.publishedAt === "string" && !Number.isNaN(Date.parse(manifest.publishedAt)));
console.log("ANDROID_SITE_RELEASE_GUARD OK | public=" + published + " | Kids=app-store");

// Direct install UI contract
assert.ok(router.includes("syncRouterInstallButtons"), "Direct Android PWA install readiness gate missing");
assert.ok(router.includes("beforeinstallprompt"), "beforeinstallprompt capture missing");
assert.ok(router.includes("btn.disabled=installed;"), "Android PWA install button must remain operable before prompt readiness while disabling already-installed state");
assert.ok(router.includes('btn.setAttribute("aria-disabled",installed?"true":"false")') && router.includes('btn.setAttribute("data-dar-pwa-install-state",installed?"installed":(ready?"ready":"preparing"))'), "Android install accessibility state and readiness indication must match the current direct-tap flow");
assert.ok(router.includes("DAR_ANDROID_PWA_INSTALL_READY_GATE_V6_20261009"), "Android install readiness gate marker missing");
assert.ok(router.includes("darPublicTouchRectangleHardStopV6"), "Mobile tap rectangle hard-stop missing");
assert.ok(router.includes("darRouterTapFlashKillV9"), "Final mobile tap visual hard-stop missing");
