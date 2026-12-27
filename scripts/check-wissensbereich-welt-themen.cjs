#!/usr/bin/env node
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const root = path.resolve(__dirname, "..");
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
const LANGS = ["de", "ar", "en", "tr", "ku", "ckb", "bs", "fr", "es"];

const catalog = read("data/quellen-der-salaf-kernbegriffe.json");
const women = read("data/kernbegriffe-frauen-index.json");
const men = read("data/maenner-bereiche-index.json");
const testCatalog = read("test/data/quellen-der-salaf-kernbegriffe.json");

assert.equal(catalog.id, "quellen-der-salaf-kernbegriffe");
assert.deepEqual(catalog.languages, LANGS);
assert.ok(catalog.entries.length >= 100, "expected expanded sourced entries");
assert.deepEqual(catalog, testCatalog, "test catalog must match visitor catalog");

const requiredWomen = ["tawhid", "iman", "ikhlas", "ihsan", "fiqh", "taqwa", "sunnah", "sabr", "dhikr", "adab", "wissen", "tawbah", "haya", "sidq", "birr", "fiqh-frauen", "sadaqah", "dua", "ramadan"];
const requiredMen = ["tawhid", "iman", "ikhlas", "ihsan", "fiqh", "taqwa", "sunnah", "sabr", "dhikr", "adab", "wissen", "tawbah", "haya", "sidq", "birr", "jumuah", "familie-unterhalt", "sadaqah", "dua", "ramadan"];
for (const id of requiredWomen) {
  const area = women.bereiche.find((b) => b.kennung === id);
  assert.ok(area && area.sichtbareEintraege > 0, "women topic missing or empty: " + id);
}
for (const id of requiredMen) {
  const area = men.bereiche.find((b) => b.kennung === id);
  assert.ok(area && area.sichtbareEintraege > 0, "men topic missing or empty: " + id);
}

const ids = new Set();
const topicSources = new Set();
for (const entry of catalog.entries) {
  assert.ok(entry.id && !ids.has(entry.id), "duplicate entry id " + entry.id);
  ids.add(entry.id);
  const topicSource = entry.topic + ":" + entry.sourceId;
  assert.ok(!topicSources.has(topicSource), "duplicate topic source " + topicSource);
  topicSources.add(topicSource);
  assert.ok(entry.sourceId, "missing sourceId " + entry.id);
  assert.ok(entry.locales && entry.locales.de && entry.locales.de.statement, "missing German statement " + entry.id);
  for (const lang of LANGS) {
    assert.ok(entry.locales[lang], entry.id + " missing locale " + lang);
  }
  if (entry.sourceKind === "hadith" || entry.sourceKind === "athar") {
    assert.match(entry.sourceId, /^HAD-\d{4}$/);
    for (const lang of ["en", "tr", "ku", "ckb", "bs", "fr", "es", "ar"]) {
      assert.ok(entry.locales[lang].statement, entry.id + " missing hadith translation " + lang);
    }
  }
  if (entry.sourceKind === "quran") {
    for (const lang of LANGS) {
      assert.ok(entry.locales[lang].statement, entry.id + " missing Quran meaning " + lang);
    }
    assert.equal(
      (catalog.gaps || []).some((gap) => /not stored as a complete nine-language catalog/.test(String(gap))),
      false,
      "gaps must not claim Quran meaning locales are absent from the repository"
    );
  }
  const blob = JSON.stringify(entry);
  assert.equal(blob.includes("Serhat Abu Malik"), false, "shared content must not contain owner name");
}

const ui = fs.readFileSync(path.join(root, "assets/wissensbereich-welt-v1.js"), "utf8");
for (const lang of LANGS) assert.ok(ui.includes(lang + ":"), "UI catalog missing " + lang);
assert.ok(fs.existsSync(path.join(root, "assets/wissensbereich-welt-v1.css")));
assert.ok(fs.existsSync(path.join(root, "test/assets/wissensbereich-welt-v1.js")));
assert.ok(fs.existsSync(path.join(root, "data/frauen-bereiche-index.json")), "existing women index must remain");

console.log(JSON.stringify({
  ok: true,
  entries: catalog.entries.length,
  womenTopics: women.bereiche.length,
  menTopics: men.bereiche.length
}, null, 2));
