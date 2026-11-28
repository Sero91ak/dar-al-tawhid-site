/* KIDS_PRAYER_V1 contract test: on-device prayer reminders, parent gate, no network.
   Emojis are allowed ONLY in notification copy (KIDS_PRAYER_COPY_V1 exception to
   KIDS_NO_SYSTEM_EMOJI). The engine, maths and non-copy settings chrome stay emoji-free. */
const fs = require("fs"), assert = require("assert"), path = require("path");
const root = path.join(__dirname, "..", "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const web = read("kids/kids-prayer-push-v1.js");
const eng = read("ios/DarAlTawhidKids/DarAlTawhidKids/KidsPrayerEngine.swift");
const sch = read("ios/DarAlTawhidKids/DarAlTawhidKids/KidsPrayer.swift");
const push = read("ios/DarAlTawhidKids/DarAlTawhidKids/KidsPush.swift");
const pbx = read("ios/DarAlTawhidKids/DarAlTawhidKids.xcodeproj/project.pbxproj");
const stage = read("kids/prayer-stage-v1261.js");
const emoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2B50}\u{2728}]/u;
// Narrow allowlist: Fajr 🌤️, Dhuhr ☀️, ʿAṣr 🌞, Maghrib 🌥️, ʿIshāʾ 🌙, mosque, praying hands.
const allowed = /[🌤️☀️🌞🌥️🌙🕌🤲]/gu;
const withoutAllowed = (s) => s.replace(allowed, "");
assert(/if\(!bridge\(\)\)return;/.test(web), "web module inert without native bridge");
assert(!/fetch\(|XMLHttpRequest|onesignal|open-meteo|<script/i.test(web), "web module: no network/third party");
assert(/DARKidsParentGate/.test(web) && /require\("parents"/.test(web), "parent gate first");
for (const f of ["kids/start.html", "kids/index.html", "kids/shell.html"]) assert(read(f).includes("/kids/kids-prayer-push-v1.js?v=1"), f + " loads module");
assert(/kids-prayer-push-v1\.js/.test(read("kids/sw.js")), "service worker keeps module fresh");
assert(/dar-kids-prayer-place-set/.test(stage) && /dar-kids-prayer-place-changed/.test(stage), "home screen and parent area share the place");
// Native: local only, no server, no OneSignal, same maths as the main app
for (const [n, s] of [["engine", eng], ["scheduler", sch]]) {
  assert(!/URLSession|URLRequest|OneSignal|CLLocation|Alamofire/.test(s), n + " must stay on device");
}
assert(/UNCalendarNotificationTrigger/.test(sch) && /UNUserNotificationCenter/.test(sch), "local notifications");
assert(/0\.91764/.test(eng) && /0\.833/.test(eng) && /23\.45/.test(eng), "engine uses the main-app formula");
assert(/KidsPrayer\.shared/.test(push) && /prayerSave/.test(push), "bridge wired");
assert(pbx.includes("KidsPrayer.swift") && pbx.includes("KidsPrayerEngine.swift"), "files in project");
assert(/budget = 50/.test(sch) && /idPrefix = "kids\.prayer\./.test(sch), "stays under the 64 pending notification limit");
assert(!emoji.test(eng), "engine must stay emoji-free (pure maths)");
assert(!emoji.test(withoutAllowed(sch)), "scheduler has unexpected emoji outside the notification allowlist");
assert(!emoji.test(withoutAllowed(web)), "web module has unexpected emoji outside the notification preview allowlist");
assert(!/Serhat/i.test(sch) && !/Serhat/i.test(web) && !/Serhat/i.test(eng), "must not contain a personal name");
assert(!/wir beten|wir lernen|beten zusammen|lernen zusammen|gemeinsam beten/i.test(sch+web), "notification copy must address the child alone");
for (const t of ["Zeit für Fajr", "Gleich ist Fajr", "Zeit für Dhuhr", "Gleich ist Dhuhr", "Zeit für ʿAṣr", "Gleich ist ʿAṣr", "Zeit für Maghrib", "Gleich ist Maghrib", "Zeit für ʿIshāʾ", "Gleich ist ʿIshāʾ", "Wuḍūʾ", "Gebetsmatte"]) {
  assert(sch.includes(t), "copy missing: " + t);
}
for (const e of ["🌤️", "☀️", "🌞", "🌥️", "🌙"]) assert(sch.includes(e) && web.includes(e), "prayer emoji missing: " + e);
assert(!/🌅|🌇/.test(sch+web), "retired Fajr 🌅 / Maghrib 🌇 must not remain");
// Three rotating variants for both "at time" and "X minutes before", every prayer:
// the distinctive prayer emoji appears once in each of the 6 titles (3 now + 3 before).
for (const [key, e] of [["fajr","🌤️"],["dhuhr","☀️"],["asr","🌞"],["maghrib","🌥️"],["isha","🌙"]]) {
  const n = sch.split(e).length - 1;
  assert(n >= 6, key + " should have at least 6 titles with " + e + ", got " + n);
}
assert(web.includes("kppPreview") && web.includes("So klingt eine Erinnerung"), "Eltern sheet previews a notification");
// Boy/girl colour world: no hard-coded gold left in the Eltern cards/sheets (both modules).
for (const f of ["kids/kids-prayer-push-v1.js", "kids/kids-push-v1.js"]) {
  const src = fs.readFileSync(path.join(__dirname, "..", "..", f), "utf8");
  const body = src.slice(src.indexOf("function css(){"), src.indexOf("function build(){"));
  assert(!/#e5c47d|rgba\(229,196,125/i.test(body), f + ": accent colours must come from --kp-* theme variables");
  assert(src.includes('data-kp-theme="girl"') || src.includes('data-kp-theme=\\"girl\\"'), f + ": girl palette present");
  assert(src.includes('getAttribute("data-gender")'), f + ": follows the app's boy/girl profile");
}
console.log("PASS KIDS_PRAYER_V1: local-only, parent gate, main-app maths, notification-emoji allowlist, 3 variants × 5 prayers");
