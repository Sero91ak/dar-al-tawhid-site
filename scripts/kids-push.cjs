#!/usr/bin/env node
/* KIDS_PUSH_V1 – remote reminders for the TAWHID KIDS iOS app (OneSignal app "TAWḤĪD KIDS").
 *
 * Audience is ONLY devices where a parent switched a category on in the app (tags kids_content / kids_topics = "1").
 * No external IDs, no e-mail, no names. The API key comes from ONESIGNAL_KIDS_API_KEY and is never printed.
 *
 * Usage:
 *   node scripts/kids-push.cjs detect --before <dir> --after <dir>          # list new stories / new live topic (JSON)
 *   node scripts/kids-push.cjs run --before <dir> --after <dir> [--mode dry-run|test|live] [--test-subscription <id>]
 *   node scripts/kids-push.cjs custom --category content|topics --title "…" --body "…" [--mode …] [--test-subscription <id>]
 * Default mode is dry-run (prints payloads, sends nothing). "test" only targets the given subscription id.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const KIDS_APP_ID = "f8d837a0-406a-4a8a-8c6a-e0c2f8bc2766";
const MAX_NEW_PER_RUN = 25; // more than this in one commit = data migration, not new content -> no push

const STORY_SOURCES = [
  { file: "kids/data/prophet-stories.json", what: "Prophetengeschichte", title: (x) => x.storyTitle || x.title || x.name },
  { file: "kids/data/sahabiyyat-stories.json", what: "Geschichte über eine Gefährtin", title: (x) => x.short || x.name },
  { file: "kids/data/mubashshirun-stories.json", what: "Geschichte über einen Gefährten", title: (x) => x.short || x.name },
  { file: "kids/data/salaf-library-v1.json", what: "Geschichte der Salaf", title: (x) => x.title || x.person },
  { file: "kids/data/stories-authentic.json", what: "Geschichte", title: (x) => x.title },
  { file: "kids/data/short-stories-voice.json", what: "Kurzgeschichte", title: (x) => x.title },
  { file: "kids/data/deen-lessons.json", what: "Lerngeschichte", title: (x) => x.title || x.name }
];
const RELEASE_STATE = "kids/data/academy-topic-batches/release-state-v1.json";

function readJson(dir, rel) {
  try { return JSON.parse(fs.readFileSync(path.join(dir, rel), "utf8")); } catch (_) { return null; }
}
function isPublic(item) {
  if (!item || typeof item !== "object" || !item.id) return false;
  if (item.hidden === true || item.published === false || item.draft === true) return false;
  const st = String(item.status || item.releaseStatus || "").toLowerCase();
  if (st && /draft|hidden|locked|review|pending|planned|entwurf/.test(st)) return false;
  return true;
}
function clip(s, n) {
  s = String(s || "").replace(/\s+/g, " ").trim();
  return s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s;
}

/** Topic title from the academy curriculum files (best effort, falls back to a generic text). */
function topicTitle(dir, subject, topic) {
  if (topic === "sidq") return "Ṣidq – Wahrhaftigkeit"; // the first topic lives inline in kids/akademie/index.html
  const ids = [`${subject}-${topic}`, topic];
  let files = [];
  try { files = fs.readdirSync(path.join(dir, "kids/akademie")).filter((f) => /^curriculum-v\d+\.js$/.test(f)); } catch (_) {}
  for (const f of files) {
    const src = fs.readFileSync(path.join(dir, "kids/akademie", f), "utf8");
    for (const id of ids) {
      const i = src.indexOf(`"id": "${id}"`);
      if (i < 0) continue;
      const chunk = src.slice(i, i + 1500);
      const m = chunk.match(/"title":\s*"([^"]{2,80})"/) || chunk.match(/"topic":\s*"([^"]{2,80})"/);
      if (m) return m[1].replace(/^Tawḥīd · /, "");
    }
  }
  return "";
}

function detect(beforeDir, afterDir) {
  const out = { content: [], topics: [], skipped: [] };
  for (const src of STORY_SOURCES) {
    const a = readJson(afterDir, src.file);
    if (!a || !Array.isArray(a.items)) continue;
    const b = readJson(beforeDir, src.file);
    const had = new Set((b && Array.isArray(b.items) ? b.items : []).filter(isPublic).map((x) => String(x.id)));
    if (!b) { out.skipped.push(`${src.file}: neu angelegt – keine Push (Erstimport)`); continue; }
    for (const it of a.items.filter(isPublic)) {
      if (!had.has(String(it.id))) out.content.push({ id: String(it.id), file: src.file, what: src.what, title: clip(src.title(it), 70) });
    }
  }
  if (out.content.length > MAX_NEW_PER_RUN) {
    out.skipped.push(`${out.content.length} neue Einträge in einem Commit – wirkt wie Datenumbau, keine Push`);
    out.content = [];
  }
  const ra = readJson(afterDir, RELEASE_STATE), rb = readJson(beforeDir, RELEASE_STATE);
  if (ra && ra.liveConfirmed === true && ra.currentTopic) {
    const before = rb && rb.liveConfirmed === true ? `${rb.currentSubject}/${rb.currentTopic}` : "";
    const now = `${ra.currentSubject}/${ra.currentTopic}`;
    if (now !== before) {
      out.topics.push({ id: now, subject: ra.currentSubject, topic: ra.currentTopic, title: topicTitle(afterDir, ra.currentSubject, ra.currentTopic) });
    }
  }
  return out;
}

function uuidFrom(seed) {
  const h = crypto.createHash("sha256").update(String(seed)).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-${((parseInt(h.slice(16, 18), 16) & 0x3f) | 0x80).toString(16)}${h.slice(18, 20)}-${h.slice(20, 32)}`;
}

/** Child-friendly copy (KIDS_PUSH_COPY_V1: 1 emoji in the title only; never a personal name). */
function copyFor(category, items) {
  if (category === "topics") {
    const t = items[0] && items[0].title;
    return {
      title: "Neues Thema in der Lernakademie 📚",
      body: t ? `Heute neu: ${t}. Öffne die Lernakademie und lerne es.` : "Ein neues Thema wartet auf dich. Öffne die Lernakademie und lerne es.",
      path: "/kids/akademie/index.html"
    };
  }
  if (items.length === 1) {
    return { title: "Eine neue Geschichte ist da 📖", body: `${items[0].what}: ${items[0].title}. Hör gleich rein!`, path: "/kids/start" };
  }
  return { title: "Neue Geschichten sind da 📖", body: `${items.length} neue Geschichten warten auf dich. Hör gleich rein!`, path: "/kids/start" };
}

function buildPayload(category, items, { testSubscription = "", seed = "" } = {}) {
  if (!["content", "topics"].includes(category)) throw new Error("unknown category");
  const c = copyFor(category, items);
  const tag = category === "content" ? "kids_content" : "kids_topics";
  const payload = {
    app_id: KIDS_APP_ID,
    target_channel: "push",
    headings: { de: c.title, en: c.title },
    contents: { de: clip(c.body, 160), en: clip(c.body, 160) },
    data: { type: "kids_" + category, kids_path: c.path },
    ios_interruption_level: "active",
    ios_sound: "default",
    thread_id: "kids." + category,
    name: `kids-${category}-${(items.map((x) => x.id).join("+") || "custom").slice(0, 80)}`,
    idempotency_key: uuidFrom(`kids-push:${category}:${seed || items.map((x) => x.id).join("|")}${testSubscription ? ":test:" + testSubscription : ""}`)
  };
  if (testSubscription) {
    payload.include_subscription_ids = [testSubscription];
  } else {
    payload.filters = [
      { field: "tag", key: tag, relation: "=", value: "1" },
      { operator: "AND" },
      { field: "tag", key: "kids_env", relation: "=", value: "live" }
    ];
  }
  return payload;
}

async function send(payload) {
  const key = String(process.env.ONESIGNAL_KIDS_API_KEY || "").replace(/\s+/g, "");
  if (!key) return { sent: false, reason: "ONESIGNAL_KIDS_API_KEY fehlt" };
  const res = await fetch("https://api.onesignal.com/notifications?c=push", {
    method: "POST",
    headers: { Authorization: `Key ${key}`, "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload)
  });
  const data = await res.json().catch(() => ({}));
  return { sent: res.ok && Boolean(data.id), httpStatus: res.status, id: data.id || "", errors: data.errors || null };
}

function args(argv) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith("--")) { o[argv[i].slice(2)] = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : true; }
    else o._.push(argv[i]);
  }
  return o;
}

async function main() {
  const a = args(process.argv.slice(2));
  const cmd = a._[0] || "detect";
  const mode = String(a.mode || "dry-run");
  const testSub = String(a["test-subscription"] || "").trim();
  if (!["dry-run", "test", "live"].includes(mode)) throw new Error("mode must be dry-run|test|live");
  if (mode === "test" && !/^[0-9a-f-]{36}$/i.test(testSub)) throw new Error("test mode needs --test-subscription <OneSignal subscription id>");
  const jobs = [];
  if (cmd === "detect" || cmd === "run") {
    const found = detect(String(a.before || "."), String(a.after || "."));
    console.log(JSON.stringify({ detected: found }, null, 2));
    if (cmd === "detect") return;
    if (found.content.length) jobs.push(["content", found.content]);
    if (found.topics.length) jobs.push(["topics", found.topics]);
  } else if (cmd === "custom") {
    const cat = String(a.category || "content");
    const title = clip(a.title, 60), body = clip(a.body, 160);
    if (!title || !body) throw new Error("custom needs --title and --body");
    const p = buildPayload(cat, [], { testSubscription: mode === "test" ? testSub : "", seed: `custom:${title}:${body}` });
    p.headings = { de: title, en: title }; p.contents = { de: body, en: body };
    jobs.push([cat, null, p]);
  } else throw new Error("unknown command " + cmd);

  if (!jobs.length) { console.log("Keine neuen Kids-Inhalte – keine Push."); return; }
  for (const [cat, items, pre] of jobs) {
    const payload = pre || buildPayload(cat, items, { testSubscription: mode === "test" ? testSub : "" });
    console.log(`[${mode}] ${cat}: ${payload.headings.de} — ${payload.contents.de}`);
    console.log(JSON.stringify({ ...payload, app_id: payload.app_id }, null, 2));
    if (mode === "dry-run") continue;
    const r = await send(payload);
    console.log(JSON.stringify({ category: cat, result: r }));
    if (!r.sent) process.exitCode = 1;
  }
}

module.exports = { detect, buildPayload, copyFor, KIDS_APP_ID };
if (require.main === module) main().catch((e) => { console.error(e.message || e); process.exit(1); });
