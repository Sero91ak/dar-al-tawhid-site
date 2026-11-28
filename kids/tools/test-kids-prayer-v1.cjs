/* KIDS_PRAYER_V1 contract test: on-device prayer reminders, parent gate, no network, no emojis/names. */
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
assert(/if\(!bridge\(\)\)return;/.test(web), "web module inert without native bridge");
assert(!/fetch\(|XMLHttpRequest|onesignal|open-meteo|<script/i.test(web), "web module: no network/third party");
assert(/DARKidsParentGate/.test(web) && /require\("parents"/.test(web), "parent gate first");
for (const f of ["kids/start.html", "kids/index.html", "kids/shell.html"]) assert(read(f).includes('/kids/kids-prayer-push-v1.js?v=1'), f + " loads module");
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
for (const [n, s] of [["web", web], ["engine", eng], ["scheduler", sch]]) {
  assert(!emoji.test(s), n + " contains emoji");
  assert(!/Serhat/i.test(s), n + " must not contain a personal name");
}
for (const t of ["Zeit für", "Gleich ist", "Fajr", "Dhuhr", "ʿAṣr", "Maghrib", "ʿIshāʾ"]) assert(sch.includes(t) || web.includes(t), "copy: " + t);
console.log("PASS KIDS_PRAYER_V1: local-only, parent gate, main-app maths, no network/emoji/name");
