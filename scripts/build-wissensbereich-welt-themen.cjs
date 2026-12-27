#!/usr/bin/env node
"use strict";
/**
 * Builds sourced topic catalogs for Frauenwelt / Männerwelt.
 * Reads only existing verified repo records. Does not rewrite the Ḥadīṯ library.
 */
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const LANGS = ["de", "ar", "en", "tr", "ku", "ckb", "bs", "fr", "es"];
const HADITH_LANGS = ["ar", "en", "tr", "ku", "ckb", "bs", "fr", "es"];

function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));
}
function writeJson(rel, data) {
  const full = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, JSON.stringify(data, null, 2) + "\n");
}
function stripMd(s) {
  return String(s || "")
    .replace(/\*\*/g, "")
    .replace(/\*/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
function findHadith(id) {
  const seriesRoot = path.join(ROOT, "apple-tv/hadith/series");
  for (const series of fs.readdirSync(seriesRoot)) {
    const file = path.join(seriesRoot, series, id + ".json");
    if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, "utf8"));
  }
  throw new Error("Missing hadith record " + id);
}
function hadithLocales(id, rec) {
  const locales = {
    de: {
      title: stripMd(rec.textMarkdown).slice(0, 88),
      statement: stripMd(rec.textMarkdown),
      narrator: rec.narratorLine || "",
      speaker: rec.speakerLabel || "",
      source: [rec.source, rec.sourceChapter, rec.sourceHadithNumber ? "Nr. " + rec.sourceHadithNumber : ""]
        .filter(Boolean)
        .join(" · "),
      sharh: rec.sharhText || "",
      grade: rec.grade || ""
    },
  };
  for (const lang of HADITH_LANGS) {
    const pack = readJson("assets/i18n/content/hadith-" + lang + ".json");
    const item = pack.items && pack.items[id];
    if (!item || !item.text) {
      locales[lang] = {
        title: "",
        statement: "",
        narrator: "",
        speaker: "",
        source: rec.source || "",
        sharh: "",
        grade: rec.grade || "",
        translationStatus: "missing-in-hadith-i18n"
      };
      continue;
    }
    locales[lang] = {
      title: String(item.text).slice(0, 88),
      statement: item.text,
      narrator: item.narrator || "",
      speaker: item.speaker || "",
      source: rec.source || "",
      sharh: item.sharh || "",
      grade: rec.grade || "",
      translationStatus: "from-existing-hadith-i18n"
    };
  }
  return locales;
}
function quranVerse(surah, ayah) {
  const data = readJson("content/quran/" + String(surah).padStart(3, "0") + ".json");
  const verse = (data.verses || []).find((v) => Number(v.id) === Number(ayah));
  if (!verse) throw new Error("Missing Quran " + surah + ":" + ayah);
  return { surahName: data.transliteration || data.name, verse };
}
function quranMeaning(lang, surah, ayah) {
  const padded = String(surah).padStart(3, "0");
  const primary = "content/quran-i18n/" + lang + "/" + padded + ".json";
  const fallback = "content/quran-translations/" + lang + "/" + padded + ".json";
  const file = fs.existsSync(path.join(ROOT, primary)) ? primary : fallback;
  if (!fs.existsSync(path.join(ROOT, file))) return null;
  const data = readJson(file);
  const verses = data.verses || data.ayahs || [];
  const hit = verses.find((v) => Number(v.aya || v.id || v.ayah) === Number(ayah));
  const text = hit && String(hit.text || hit.meaning || hit.translation || "").trim();
  if (!text) return null;
  return { text, file, key: data.key || "" };
}
function quranLocales(surah, ayah) {
  const { surahName, verse } = quranVerse(surah, ayah);
  const locales = {
    de: {
      title: "Qurʾān " + surah + ":" + ayah,
      statement: verse.de,
      narrator: "",
      speaker: "Qurʾān",
      source: "Qurʾān, Sūrah " + surahName + " " + surah + ":" + ayah,
      sharh: "",
      grade: "Qurʾān",
      arabic: verse.ar
    },
    ar: {
      title: "القرآن " + surah + ":" + ayah,
      statement: verse.ar,
      narrator: "",
      speaker: "القرآن",
      source: "القرآن، سورة " + surah + ":" + ayah,
      sharh: "",
      grade: "القرآن",
      arabic: verse.ar
    }
  };
  if (!String(locales.de.statement || "").trim()) {
    const german = quranMeaning("de", surah, ayah);
    if (german) {
      locales.de.statement = german.text;
      locales.de.translationStatus = "from-existing-quran-meaning";
      locales.de.translationFile = german.file;
    }
  }
  for (const lang of ["en", "tr", "ku", "ckb", "bs", "fr", "es"]) {
    const meaning = quranMeaning(lang, surah, ayah);
    locales[lang] = {
      title: "Qurʾān " + surah + ":" + ayah,
      statement: meaning ? meaning.text : "",
      narrator: "",
      speaker: "Qurʾān",
      source: "Qurʾān " + surah + ":" + ayah,
      sharh: "",
      grade: "Qurʾān",
      arabic: verse.ar,
      translationStatus: meaning ? "from-existing-quran-meaning" : "quran-meaning-missing-for-this-verse",
      translationFile: meaning ? meaning.file : "",
      translationKey: meaning ? meaning.key : ""
    };
  }
  return locales;
}
function frauenEntry(file, kennung) {
  const data = readJson(file);
  const entry = (data.eintraege || []).find((e) => e.kennung === kennung);
  if (!entry) throw new Error("Missing frauen entry " + kennung);
  return entry;
}
function frauenLocales(entry) {
  const locales = {
    de: {
      title: entry.titel || "",
      statement: entry.vollstaendigeAussage || entry.inhalt || "",
      narrator: entry.person || "",
      speaker: entry.person || "",
      source: entry.quellenanzeige || "",
      sharh: entry.lehre || "",
      grade: entry.quellenart || ""
    }
  };
  for (const lang of HADITH_LANGS) {
    locales[lang] = {
      title: "",
      statement: "",
      narrator: "",
      speaker: "",
      source: entry.quellenanzeige || "",
      sharh: "",
      grade: entry.quellenart || "",
      translationStatus: "frauen-catalog-schema-german-primary",
      fallbackNote: "Existing Frauen catalog stores German source text; no unmarked translation invented."
    };
  }
  return locales;
}

const TOPICS = [
  { id: "tawhid", title: "Tawḥīd", audiences: ["woman", "man"] },
  { id: "iman", title: "Īmān", audiences: ["woman", "man"] },
  { id: "ikhlas", title: "Ikhlāṣ", audiences: ["woman", "man"] },
  { id: "ihsan", title: "Iḥsān", audiences: ["woman", "man"] },
  { id: "taqwa", title: "Taqwā", audiences: ["woman", "man"] },
  { id: "sunnah", title: "Sunnah", audiences: ["woman", "man"] },
  { id: "sabr", title: "Ṣabr", audiences: ["woman", "man"] },
  { id: "dhikr", title: "Ḏikr", audiences: ["woman", "man"] },
  { id: "fiqh", title: "Fiqh", audiences: ["woman", "man"] },
  { id: "adab", title: "Adab", audiences: ["woman", "man"] },
  { id: "wissen", title: "Wissen", audiences: ["woman", "man"] },
  { id: "tawbah", title: "Tawbah", audiences: ["woman", "man"] },
  { id: "haya", title: "Ḥayāʾ", audiences: ["woman", "man"] },
  { id: "sidq", title: "Ṣidq", audiences: ["woman", "man"] },
  { id: "birr", title: "Birr al-wālidayn", audiences: ["woman", "man"] },
  { id: "jumuah", title: "Ǧumuʿah", audiences: ["man"] },
  { id: "familie-unterhalt", title: "Familie & Verantwortung", audiences: ["man"] },
  { id: "fiqh-frauen", title: "Fiqh der Frauen", audiences: ["woman"] }
];

const HADITH_MAP = [
  ["tawhid", "HAD-2234"],
  ["tawhid", "HAD-2773"],
  ["tawhid", "HAD-0002"],
  ["iman", "HAD-0751"],
  ["iman", "HAD-0002"],
  ["iman", "HAD-2194"],
  ["ikhlas", "HAD-0001"],
  ["ikhlas", "HAD-0008"],
  ["ikhlas", "HAD-0711"],
  ["ihsan", "HAD-2180"],
  ["ihsan", "HAD-0730"],
  ["ihsan", "HAD-1292"],
  ["taqwa", "HAD-0837"],
  ["taqwa", "HAD-2229"],
  ["taqwa", "HAD-3190"],
  ["sunnah", "HAD-2231"],
  ["sunnah", "HAD-2232"],
  ["sunnah", "HAD-0429"],
  ["sunnah", "HAD-0546"],
  ["sunnah", "HAD-0548"],
  ["sabr", "HAD-2199"],
  ["sabr", "HAD-1536"],
  ["dhikr", "HAD-1521"],
  ["dhikr", "HAD-0628"],
  ["dhikr", "HAD-1267"],
  ["fiqh", "HAD-0349"],
  ["fiqh", "HAD-0002"],
  ["fiqh", "HAD-0009"],
  ["adab", "HAD-0067"],
  ["adab", "HAD-0012"],
  ["wissen", "HAD-0040"],
  ["wissen", "HAD-0391"],
  ["tawbah", "HAD-0081"],
  ["tawbah", "HAD-0094"],
  ["haya", "HAD-0066"],
  ["haya", "HAD-0863"],
  ["sidq", "HAD-0020"],
  ["birr", "HAD-0059"],
  ["jumuah", "HAD-1740"],
  ["jumuah", "HAD-0939"],
  ["jumuah", "HAD-0158"],
  ["familie-unterhalt", "HAD-1331"],
  ["familie-unterhalt", "HAD-0050"],
  ["familie-unterhalt", "HAD-0060"]
];

const WOMEN_HADITH_MAP = [
  ["fiqh-frauen", "HAD-0313"],
  ["fiqh-frauen", "HAD-0328"]
];

const QURAN_MAP = [
  ["tawhid", 51, 56],
  ["tawhid", 112, 1],
  ["iman", 16, 97],
  ["ikhlas", 98, 5],
  ["ihsan", 16, 90],
  ["taqwa", 49, 13],
  ["taqwa", 3, 102],
  ["sabr", 2, 153],
  ["dhikr", 33, 41],
  ["sunnah", 59, 7],
  ["sunnah", 4, 59],
  ["fiqh", 2, 183],
  ["adab", 49, 11],
  ["wissen", 20, 114],
  ["tawbah", 39, 53],
  ["sidq", 9, 119],
  ["birr", 17, 23]
];

const FRAUEN_MAP = [
  ["tawhid", "data/frauen-tawhid-iman-ibadah.json", "tawhid-iman-taqwa-massstab-001"],
  ["iman", "data/frauen-tawhid-iman-ibadah.json", "tawhid-iman-hadith-jibril-001"],
  ["iman", "data/frauen-tawhid-iman-ibadah.json", "tawhid-iman-frauen-maenner-ahzab-33-35-001"],
  ["ikhlas", "data/frauen-tawhid-iman-ibadah.json", "tawhid-iman-allah-sieht-herzen-taten-001"],
  ["ikhlas", "data/frauen-tawhid-iman-ibadah.json", "tawhid-iman-rechtschaffene-tat-mann-frau-001"],
  ["fiqh-frauen", "data/frauen-fiqh.json", "frauen-fiqh-wissen-ansar-001"]
];

function buildEntries() {
  const entries = [];
  const seen = new Set();
  for (const [topic, id] of HADITH_MAP.concat(WOMEN_HADITH_MAP)) {
    const rec = findHadith(id);
    const key = topic + ":" + id;
    if (seen.has(key)) continue;
    seen.add(key);
    const audiences = WOMEN_HADITH_MAP.some((row) => row[0] === topic && row[1] === id)
      ? ["woman"]
      : TOPICS.find((t) => t.id === topic).audiences;
    entries.push({
      id: "kern-" + topic + "-" + id.toLowerCase(),
      topic,
      audiences,
      sourceKind: rec.recordType || "hadith",
      sourceId: id,
      sourcePath: "apple-tv/hadith/series",
      grade: rec.grade || "",
      sourceLabel: rec.source || "",
      chapter: rec.sourceChapter || "",
      number: rec.sourceHadithNumber || "",
      locales: hadithLocales(id, rec)
    });
  }
  for (const [topic, surah, ayah] of QURAN_MAP) {
    const audiences = TOPICS.find((t) => t.id === topic).audiences;
    entries.push({
      id: "kern-" + topic + "-quran-" + surah + "-" + ayah,
      topic,
      audiences,
      sourceKind: "quran",
      sourceId: "quran:" + surah + ":" + ayah,
      sourcePath: "content/quran/" + String(surah).padStart(3, "0") + ".json",
      grade: "Qurʾān",
      sourceLabel: "Qurʾān " + surah + ":" + ayah,
      chapter: "",
      number: String(ayah),
      locales: quranLocales(surah, ayah)
    });
  }
  for (const [topic, file, kennung] of FRAUEN_MAP) {
    const entry = frauenEntry(file, kennung);
    entries.push({
      id: "kern-" + topic + "-" + kennung,
      topic,
      audiences: ["woman"],
      sourceKind: "frauen-catalog",
      sourceId: kennung,
      sourcePath: file,
      grade: entry.quellenart || "",
      sourceLabel: entry.quellenanzeige || "",
      chapter: "",
      number: "",
      directUrl: entry.direktnachweisUrl || "",
      locales: frauenLocales(entry)
    });
  }
  return entries;
}

function topicIndex(entries, audience) {
  return TOPICS.filter((t) => t.audiences.includes(audience)).map((topic) => {
    const items = entries.filter((e) => e.topic === topic.id && e.audiences.includes(audience));
    return {
      kennung: topic.id,
      titel: topic.title,
      sichtbareEintraege: items.length,
      entryIds: items.map((e) => e.id)
    };
  });
}

const entries = buildEntries();
const catalog = {
  schemaVersion: 1,
  id: "quellen-der-salaf-kernbegriffe",
  title: "Quellen der Salaf · Kernbegriffe",
  updatedAt: "2026-12-27",
  languages: LANGS,
  sourcePolicy: "Only existing verified repository records. Ḥadīṯ/Āṯār referenced by HAD-ID. No rewritten canonical library files.",
  translationPolicy: {
    hadith: "de from canonical record; ar/en/tr/ku/ckb/bs/fr/es from assets/i18n/content/hadith-*.json when present",
    quran: "ar original from content/quran; de keeps the stored Bubenheim/Elyas meaning in content/quran unless that German text is empty; en/tr/ku/ckb/bs/fr/es copied from existing content/quran-i18n files, with content/quran-translations used only if a locale file is absent",
    frauenCatalog: "German primary schema; other locales marked, not silently filled"
  },
  gaps: [
    "Full Ḥadīṯ Ǧibrīl wording for Iḥsān ('Allah so dienen, als sähest du Ihn') is not present as a complete matn in the canonical library; only the Īmān portion HAD-0751 and the women's catalog summary are reused.",
    "Qurʾān meanings for en/tr/ku/ckb/bs/fr/es are taken from the existing content/quran-i18n files copied from cursor/quran-meaning-locales-7efc. German topic text stays the stored content/quran meaning.",
    "Existing Frauen JSON catalogs remain German-primary; this wave does not rewrite those files.",
    "HAD-1331 is reused from the canonical library with that record's own grade and source line; the record stores no hadith number.",
    "Salaf statements HAD-0546 and HAD-0548 are shown with the library grade 'Salaf-Aussage', not as marfūʿ ṣaḥīḥ."
  ],
  topics: TOPICS,
  entries
};

const frauenIndex = {
  fassung: 1,
  aktualisiertAm: "2026-12-27",
  welt: "frauen",
  titel: "Quellen der Salaf · Kernbegriffe",
  hinweis: "Getrennte Kernthemen. Bestehende Frauenbereiche bleiben unverändert.",
  bereiche: topicIndex(entries, "woman")
};
const maennerIndex = {
  fassung: 1,
  aktualisiertAm: "2026-12-27",
  welt: "maenner",
  titel: "Männerwissen · Quellen der Salaf",
  hinweis: "Neuer Themenkatalog. Keine erfundenen geschlechtsspezifischen Rechtsregeln.",
  bereiche: topicIndex(entries, "man")
};

writeJson("data/quellen-der-salaf-kernbegriffe.json", catalog);
writeJson("data/kernbegriffe-frauen-index.json", frauenIndex);
writeJson("data/maenner-bereiche-index.json", maennerIndex);
writeJson("test/data/quellen-der-salaf-kernbegriffe.json", catalog);
writeJson("test/data/kernbegriffe-frauen-index.json", frauenIndex);
writeJson("test/data/maenner-bereiche-index.json", maennerIndex);

console.log(
  JSON.stringify(
    {
      entries: entries.length,
      womenTopics: frauenIndex.bereiche.length,
      menTopics: maennerIndex.bereiche.length,
      womenEntries: entries.filter((e) => e.audiences.includes("woman")).length,
      menEntries: entries.filter((e) => e.audiences.includes("man")).length
    },
    null,
    2
  )
);
