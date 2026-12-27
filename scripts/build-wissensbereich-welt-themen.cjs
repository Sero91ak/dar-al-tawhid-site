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
  { id: "fiqh-frauen", title: "Fiqh der Frauen", audiences: ["woman"] },
  { id: "sadaqah", title: "Ṣadaqah", audiences: ["woman", "man"] },
  { id: "dua", title: "Duʿāʾ", audiences: ["woman", "man"] },
  { id: "ramadan", title: "Ramaḍān", audiences: ["woman", "man"] }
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
  ["familie-unterhalt", "HAD-0060"],
  ["tawhid", "HAD-2824"],
  ["tawhid", "HAD-2776"],
  ["iman", "HAD-0566"],
  ["ikhlas", "HAD-3220"],
  ["ihsan", "HAD-0520"],
  ["fiqh", "HAD-0344"],
  ["fiqh", "HAD-0335"],
  ["taqwa", "HAD-0537"],
  ["sunnah", "HAD-2230"],
  ["sabr", "HAD-0149"],
  ["dhikr", "HAD-1269"],
  ["adab", "HAD-2179"],
  ["adab", "HAD-2227"],
  ["tawbah", "HAD-2206"],
  ["tawbah", "HAD-1530"],
  ["haya", "HAD-2191"],
  ["sidq", "HAD-1464"],
  ["birr", "HAD-2760"],
  ["jumuah", "HAD-0159"],
  ["familie-unterhalt", "HAD-0130"],
  ["sadaqah", "HAD-2198"],
  ["dua", "HAD-0042"],
  ["ramadan", "HAD-0031"],
  ["tawhid", "HAD-3219"],
  ["tawhid", "HAD-2770"],
  ["tawhid", "HAD-2781"],
  ["iman", "HAD-2192"],
  ["iman", "HAD-2847"],
  ["ikhlas", "HAD-3487"],
  ["ihsan", "HAD-1358"],
  ["taqwa", "HAD-2397"],
  ["sunnah", "HAD-1873"],
  ["sabr", "HAD-1416"],
  ["sabr", "HAD-1564"],
  ["sabr", "HAD-2505"],
  ["dhikr", "HAD-1037"],
  ["dhikr", "HAD-1038"],
  ["dhikr", "HAD-0171"],
  ["fiqh", "HAD-0339"],
  ["fiqh", "HAD-3483"],
  ["adab", "HAD-3486"],
  ["adab", "HAD-0122"],
  ["adab", "HAD-3513"],
  ["adab", "HAD-3485"],
  ["wissen", "HAD-1531"],
  ["wissen", "HAD-0490"],
  ["tawbah", "HAD-3498"],
  ["haya", "HAD-3477"],
  ["haya", "HAD-3497"],
  ["sidq", "HAD-1327"],
  ["sidq", "HAD-3514"],
  ["sidq", "HAD-0613"],
  ["birr", "HAD-2763"],
  ["birr", "HAD-0766"],
  ["jumuah", "HAD-1885"],
  ["familie-unterhalt", "HAD-3218"],
  ["familie-unterhalt", "HAD-2757"],
  ["familie-unterhalt", "HAD-3502"],
  ["sadaqah", "HAD-2215"],
  ["sadaqah", "HAD-1263"],
  ["sadaqah", "HAD-1265"],
  ["dua", "HAD-1731"],
  ["dua", "HAD-2449"],
  ["dua", "HAD-2446"],
  ["ramadan", "HAD-0162"],
  ["ramadan", "HAD-0160"],
  ["ramadan", "HAD-3512"],
  ["tawhid", "HAD-3524"],
  ["tawhid", "HAD-3525"],
  ["tawhid", "HAD-2779"],
  ["tawhid", "HAD-2762"],
  ["iman", "HAD-2768"],
  ["iman", "HAD-2829"],
  ["ikhlas", "HAD-0096"],
  ["ikhlas", "HAD-3069"],
  ["ikhlas", "HAD-1036"],
  ["ihsan", "HAD-0726"],
  ["ihsan", "HAD-0519"],
  ["taqwa", "HAD-2421"],
  ["sunnah", "HAD-3520"],
  ["sabr", "HAD-3245"],
  ["dhikr", "HAD-2314"],
  ["dhikr", "HAD-2464"],
  ["dhikr", "HAD-1864"],
  ["dhikr", "HAD-2146"],
  ["fiqh", "HAD-3523"],
  ["fiqh", "HAD-3527"],
  ["fiqh", "HAD-3528"],
  ["fiqh", "HAD-3529"],
  ["fiqh", "HAD-3526"],
  ["adab", "HAD-3522"],
  ["wissen", "HAD-3457"],
  ["wissen", "HAD-1875"],
  ["wissen", "HAD-1780"],
  ["tawbah", "HAD-0209"],
  ["tawbah", "HAD-0219"],
  ["tawbah", "HAD-2825"],
  ["haya", "HAD-3521"],
  ["sidq", "HAD-2795"],
  ["birr", "HAD-2709"],
  ["jumuah", "HAD-2961"],
  ["familie-unterhalt", "HAD-3216"],
  ["sadaqah", "HAD-3177"],
  ["dua", "HAD-2427"],
  ["ramadan", "HAD-1337"],
  ["ramadan", "HAD-1338"],
  ["ramadan", "HAD-0049"],
  ["tawhid", "HAD-2745"],
  ["tawhid", "HAD-2800"],
  ["tawhid", "HAD-0175"],
  ["iman", "HAD-2680"],
  ["iman", "HAD-2193"],
  ["iman", "HAD-1320"],
  ["ikhlas", "HAD-0116"],
  ["ikhlas", "HAD-2038"],
  ["ihsan", "HAD-0124"],
  ["ihsan", "HAD-3533"],
  ["fiqh", "HAD-3530"],
  ["fiqh", "HAD-0350"],
  ["fiqh", "HAD-0337"],
  ["fiqh", "HAD-0368"],
  ["adab", "HAD-3532"],
  ["adab", "HAD-3534"],
  ["adab", "HAD-0048"],
  ["wissen", "HAD-1332"],
  ["haya", "HAD-0925"],
  ["dhikr", "HAD-2435"],
  ["sidq", "HAD-2840"],
  ["tawbah", "HAD-2876"],
  ["tawbah", "HAD-2480"],
  ["familie-unterhalt", "HAD-3538"],
  ["tawhid", "HAD-3543"],
  ["iman", "HAD-3557"],
  ["ikhlas", "HAD-3554"],
  ["ihsan", "HAD-3036"],
  ["ihsan", "HAD-2991"],
  ["ihsan", "HAD-2601"],
  ["fiqh", "HAD-0754"],
  ["fiqh", "HAD-1738"],
  ["fiqh", "HAD-3553"],
  ["fiqh", "HAD-3540"],
  ["wissen", "HAD-3541"],
  ["adab", "HAD-3550"],
  ["adab", "HAD-3545"],
  ["sidq", "HAD-3559"],
  ["sabr", "HAD-3542"],
  ["tawhid", "HAD-3561"],
  ["tawhid", "HAD-2837"],
  ["iman", "HAD-3226"],
  ["iman", "HAD-0318"],
  ["iman", "HAD-2951"],
  ["ihsan", "HAD-1256"],
  ["fiqh", "HAD-0332"],
  ["fiqh", "HAD-0205"],
  ["adab", "HAD-3560"],
  ["adab", "HAD-3567"],
  ["adab", "HAD-3568"],
  ["adab", "HAD-3221"],
  ["adab", "HAD-0142"],
  ["adab", "HAD-0098"],
  ["sidq", "HAD-2607"],
  ["sidq", "HAD-2767"],
  ["sadaqah", "HAD-0525"],
  ["dhikr", "HAD-2312"],
  ["familie-unterhalt", "HAD-3178"],
  ["tawhid", "HAD-3467"],
  ["tawhid", "HAD-1860"],
  ["tawhid", "HAD-1052"],
  ["iman", "HAD-0004"],
  ["iman", "HAD-0005"],
  ["iman", "HAD-2835"],
  ["iman", "HAD-2769"],
  ["iman", "HAD-2805"],
  ["iman", "HAD-3456"],
  ["ikhlas", "HAD-0052"],
  ["ihsan", "HAD-3455"],
  ["ihsan", "HAD-3469"],
  ["ihsan", "HAD-3500"],
  ["ihsan", "HAD-3476"],
  ["ihsan", "HAD-3215"],
  ["fiqh", "HAD-0151"],
  ["fiqh", "HAD-0138"],
  ["fiqh", "HAD-0118"],
  ["fiqh", "HAD-0163"],
  ["fiqh", "HAD-1529"],
  ["adab", "HAD-0003"],
  ["adab", "HAD-3472"],
  ["adab", "HAD-3473"],
  ["adab", "HAD-0121"],
  ["adab", "HAD-2790"],
  ["adab", "HAD-3459"],
  ["sadaqah", "HAD-3458"],
  ["ramadan", "HAD-3475"],
  ["wissen", "HAD-1815"],
  ["sidq", "HAD-2845"],
  ["familie-unterhalt", "HAD-3510"],
  ["familie-unterhalt", "HAD-3556"],
  ["tawhid", "HAD-0132"],
  ["tawhid", "HAD-0029"],
  ["iman", "HAD-0006"],
  ["iman", "HAD-1955"],
  ["iman", "HAD-0076"],
  ["ihsan", "HAD-0080"],
  ["ihsan", "HAD-1420"],
  ["ihsan", "HAD-0072"],
  ["ihsan", "HAD-0113"],
  ["fiqh", "HAD-0026"],
  ["fiqh", "HAD-0027"],
  ["fiqh", "HAD-0028"],
  ["fiqh", "HAD-0035"],
  ["fiqh", "HAD-0085"],
  ["fiqh", "HAD-0086"],
  ["fiqh", "HAD-0087"],
  ["fiqh", "HAD-1739"],
  ["adab", "HAD-0178"],
  ["adab", "HAD-0053"],
  ["adab", "HAD-0064"],
  ["sadaqah", "HAD-0224"],
  ["sadaqah", "HAD-0237"],
  ["ramadan", "HAD-0091"],
  ["ramadan", "HAD-0088"],
  ["ramadan", "HAD-0204"],
  ["ramadan", "HAD-0090"],
  ["wissen", "HAD-0041"],
  ["sabr", "HAD-1523"],
  ["sunnah", "HAD-0141"],
  ["sunnah", "HAD-0182"],
  ["familie-unterhalt", "HAD-0127"],
  ["familie-unterhalt", "HAD-0128"],
  ["familie-unterhalt", "HAD-0129"],
  ["tawhid", "HAD-3571"],
  ["tawhid", "HAD-1056"],
  ["iman", "HAD-0110"],
  ["ihsan", "HAD-0058"],
  ["ihsan", "HAD-0103"],
  ["ihsan", "HAD-3176"],
  ["ihsan", "HAD-2250"],
  ["fiqh", "HAD-0030"],
  ["fiqh", "HAD-0032"],
  ["fiqh", "HAD-0153"],
  ["fiqh", "HAD-0155"],
  ["fiqh", "HAD-0156"],
  ["fiqh", "HAD-0165"],
  ["fiqh", "HAD-0180"],
  ["fiqh", "HAD-1363"],
  ["fiqh", "HAD-1365"],
  ["fiqh", "HAD-0148"],
  ["adab", "HAD-0019"],
  ["adab", "HAD-0100"],
  ["adab", "HAD-3570"],
  ["adab", "HAD-3578"],
  ["adab", "HAD-3579"],
  ["adab", "HAD-3234"],
  ["adab", "HAD-3181"],
  ["adab", "HAD-2170"],
  ["adab", "HAD-0166"],
  ["dua", "HAD-0084"],
  ["dua", "HAD-0145"],
  ["dua", "HAD-0010"],
  ["dua", "HAD-3577"],
  ["sabr", "HAD-3211"],
  ["taqwa", "HAD-2169"],
  ["taqwa", "HAD-2228"],
  ["taqwa", "HAD-1366"],
  ["birr", "HAD-0173"],
  ["iman", "HAD-3196"],
  ["iman", "HAD-3171"],
  ["iman", "HAD-3172"],
  ["iman", "HAD-3170"],
  ["iman", "HAD-3175"],
  ["iman", "HAD-2998"],
  ["iman", "HAD-3044"],
  ["iman", "HAD-2970"],
  ["iman", "HAD-2816"],
  ["iman", "HAD-2815"],
  ["iman", "HAD-2807"],
  ["iman", "HAD-3199"],
  ["iman", "HAD-1525"],
  ["iman", "HAD-1454"],
  ["iman", "HAD-3193"],
  ["ikhlas", "HAD-1325"],
  ["ihsan", "HAD-0119"],
  ["ihsan", "HAD-0131"],
  ["adab", "HAD-2788"],
  ["adab", "HAD-2803"],
  ["adab", "HAD-3233"],
  ["adab", "HAD-0120"],
  ["sabr", "HAD-0150"],
  ["tawbah", "HAD-0108"],
  ["sidq", "HAD-2838"],
  ["sidq", "HAD-2796"],
  ["wissen", "HAD-0516"],
  ["wissen", "HAD-1333"],
  ["sunnah", "HAD-0517"],
  ["taqwa", "HAD-3212"]
];

const WOMEN_HADITH_MAP = [
  ["fiqh-frauen", "HAD-0313"],
  ["fiqh-frauen", "HAD-0328"],
  ["fiqh-frauen", "HAD-0315"],
  ["fiqh-frauen", "HAD-0334"],
  ["fiqh-frauen", "HAD-0307"],
  ["fiqh-frauen", "HAD-0333"],
  ["fiqh-frauen", "HAD-0326"],
  ["fiqh-frauen", "HAD-0324"],
  ["fiqh-frauen", "HAD-0310"],
  ["fiqh-frauen", "HAD-0304"],
  ["fiqh-frauen", "HAD-3551"],
  ["fiqh-frauen", "HAD-3552"],
  ["fiqh-frauen", "HAD-0305"],
  ["fiqh-frauen", "HAD-0301"],
  ["fiqh-frauen", "HAD-0303"],
  ["fiqh-frauen", "HAD-0317"],
  ["fiqh-frauen", "HAD-0322"],
  ["fiqh-frauen", "HAD-0325"],
  ["fiqh-frauen", "HAD-0362"],
  ["fiqh-frauen", "HAD-0157"],
  ["fiqh-frauen", "HAD-0179"],
  ["fiqh-frauen", "HAD-0297"],
  ["fiqh-frauen", "HAD-0264"]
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
  ["birr", 17, 23],
  ["tawhid", 2, 255],
  ["tawhid", 21, 25],
  ["tawhid", 16, 36],
  ["iman", 8, 2],
  ["iman", 49, 15],
  ["iman", 2, 177],
  ["ikhlas", 39, 2],
  ["ikhlas", 39, 11],
  ["ihsan", 2, 195],
  ["ihsan", 4, 36],
  ["ihsan", 7, 56],
  ["fiqh", 5, 6],
  ["fiqh", 4, 103],
  ["dhikr", 13, 28],
  ["dhikr", 2, 152],
  ["wissen", 58, 11],
  ["tawbah", 66, 8],
  ["haya", 24, 30],
  ["sidq", 33, 70],
  ["birr", 31, 14],
  ["jumuah", 62, 9],
  ["sadaqah", 2, 261],
  ["dua", 40, 60],
  ["ramadan", 2, 185],
  ["tawhid", 4, 48],
  ["tawhid", 3, 18],
  ["iman", 4, 136],
  ["iman", 2, 285],
  ["ikhlas", 6, 162],
  ["ikhlas", 39, 14],
  ["ihsan", 16, 128],
  ["taqwa", 2, 197],
  ["sunnah", 33, 21],
  ["sunnah", 3, 31],
  ["sabr", 2, 155],
  ["sabr", 3, 200],
  ["dhikr", 7, 205],
  ["fiqh", 2, 43],
  ["adab", 17, 53],
  ["adab", 49, 10],
  ["wissen", 39, 9],
  ["tawbah", 3, 135],
  ["sidq", 5, 119],
  ["birr", 17, 24],
  ["birr", 46, 15],
  ["jumuah", 62, 10],
  ["familie-unterhalt", 30, 21],
  ["familie-unterhalt", 4, 19],
  ["sadaqah", 2, 274],
  ["sadaqah", 57, 18],
  ["dua", 2, 186],
  ["dua", 7, 55],
  ["ramadan", 2, 184],
  ["tawhid", 112, 3],
  ["tawhid", 112, 4],
  ["tawhid", 6, 102],
  ["tawhid", 1, 5],
  ["iman", 103, 3],
  ["ikhlas", 40, 14],
  ["ihsan", 3, 134],
  ["ihsan", 41, 34],
  ["taqwa", 2, 21],
  ["taqwa", 64, 16],
  ["sabr", 31, 17],
  ["fiqh", 2, 110],
  ["adab", 31, 18],
  ["adab", 31, 19],
  ["adab", 25, 63],
  ["adab", 49, 12],
  ["wissen", 35, 28],
  ["tawbah", 25, 70],
  ["sidq", 5, 8],
  ["sidq", 2, 42],
  ["sidq", 49, 6],
  ["birr", 2, 83],
  ["familie-unterhalt", 4, 1],
  ["sadaqah", 57, 7],
  ["dua", 7, 180],
  ["ramadan", 2, 187],
  ["ramadan", 97, 3],
  ["tawhid", 112, 2],
  ["tawhid", 59, 22],
  ["tawhid", 59, 23],
  ["iman", 2, 136],
  ["iman", 23, 1],
  ["iman", 23, 2],
  ["ikhlas", 39, 3],
  ["ihsan", 4, 125],
  ["ihsan", 3, 159],
  ["ihsan", 41, 33],
  ["fiqh", 2, 238],
  ["fiqh", 24, 56],
  ["fiqh", 2, 168],
  ["sabr", 94, 5],
  ["sadaqah", 9, 60],
  ["sadaqah", 76, 8],
  ["ramadan", 97, 1],
  ["ramadan", 97, 5],
  ["jumuah", 62, 11],
  ["familie-unterhalt", 4, 34],
  ["familie-unterhalt", 65, 6],
  ["familie-unterhalt", 2, 233],
  ["tawhid", 2, 163],
  ["tawhid", 6, 101],
  ["tawhid", 20, 14],
  ["tawhid", 28, 88],
  ["tawhid", 59, 24],
  ["iman", 2, 3],
  ["iman", 2, 4],
  ["iman", 64, 8],
  ["iman", 103, 2],
  ["ikhlas", 40, 65],
  ["ihsan", 55, 60],
  ["fiqh", 2, 275],
  ["fiqh", 4, 29],
  ["fiqh", 5, 3],
  ["sabr", 94, 6],
  ["sadaqah", 2, 271],
  ["sadaqah", 76, 9],
  ["ramadan", 97, 2],
  ["ramadan", 97, 4],
  ["familie-unterhalt", 65, 7],
  ["adab", 24, 27],
  ["tawhid", 16, 51],
  ["tawhid", 17, 22],
  ["tawhid", 21, 22],
  ["tawhid", 23, 91],
  ["tawhid", 40, 62],
  ["tawhid", 13, 16],
  ["iman", 2, 256],
  ["iman", 64, 13],
  ["iman", 57, 19],
  ["iman", 64, 11],
  ["ikhlas", 18, 110],
  ["ikhlas", 7, 29],
  ["ihsan", 2, 112],
  ["ihsan", 67, 2],
  ["fiqh", 2, 172],
  ["fiqh", 29, 45],
  ["fiqh", 6, 151],
  ["taqwa", 59, 18],
  ["wissen", 96, 1],
  ["adab", 33, 53],
  ["tawhid", 10, 3],
  ["tawhid", 16, 2],
  ["tawhid", 23, 116],
  ["tawhid", 35, 3],
  ["tawhid", 3, 2],
  ["tawhid", 42, 11],
  ["tawhid", 44, 8],
  ["iman", 3, 193],
  ["iman", 2, 277],
  ["iman", 49, 14],
  ["iman", 3, 114],
  ["ikhlas", 2, 139],
  ["ihsan", 17, 7],
  ["fiqh", 4, 43],
  ["taqwa", 2, 212],
  ["adab", 17, 37],
  ["sabr", 3, 186],
  ["sadaqah", 2, 267],
  ["sadaqah", 3, 92],
  ["sadaqah", 63, 10],
  ["tawhid", 4, 87],
  ["tawhid", 6, 106],
  ["tawhid", 9, 129],
  ["tawhid", 39, 62],
  ["tawhid", 52, 35],
  ["iman", 2, 82],
  ["iman", 5, 9],
  ["iman", 7, 42],
  ["iman", 10, 9],
  ["iman", 98, 7],
  ["ikhlas", 30, 30],
  ["ihsan", 2, 44],
  ["ihsan", 99, 7],
  ["ihsan", 31, 22],
  ["ihsan", 9, 128],
  ["fiqh", 2, 239],
  ["fiqh", 5, 91],
  ["fiqh", 7, 31],
  ["fiqh", 9, 18],
  ["sadaqah", 9, 103],
  ["adab", 4, 58],
  ["sidq", 8, 27],
  ["tawhid", 20, 8],
  ["tawhid", 2, 117],
  ["tawhid", 5, 73],
  ["tawhid", 7, 158],
  ["iman", 2, 257],
  ["iman", 2, 218],
  ["ikhlas", 10, 22],
  ["ihsan", 10, 26],
  ["ihsan", 39, 10],
  ["fiqh", 2, 144],
  ["fiqh", 2, 196],
  ["tawhid", 2, 115],
  ["tawhid", 2, 284],
  ["tawhid", 3, 26],
  ["tawhid", 3, 85],
  ["tawhid", 73, 8],
  ["iman", 2, 286],
  ["iman", 3, 139],
  ["iman", 3, 173],
  ["iman", 57, 20],
  ["ikhlas", 2, 264],
  ["ikhlas", 9, 105],
  ["ihsan", 2, 263],
  ["ihsan", 29, 69],
  ["fiqh", 5, 90],
  ["fiqh", 2, 280],
  ["fiqh", 11, 114],
  ["taqwa", 5, 35],
  ["taqwa", 11, 112],
  ["sidq", 4, 135],
  ["sidq", 61, 2],
  ["sidq", 61, 3],
  ["adab", 4, 86],
  ["adab", 7, 199],
  ["adab", 16, 125],
  ["sabr", 3, 146],
  ["sabr", 8, 46],
  ["tawbah", 4, 110],
  ["dua", 3, 8],
  ["sadaqah", 2, 265],
  ["sadaqah", 2, 270],
  ["wissen", 17, 36],
  ["sunnah", 33, 56],
  ["familie-unterhalt", 66, 6],
  ["familie-unterhalt", 20, 132]
];

const WOMEN_QURAN_MAP = [
  ["haya", 24, 31],
  ["haya", 33, 59],
  ["haya", 28, 25],
  ["fiqh-frauen", 2, 228],
  ["fiqh-frauen", 2, 222]
];

const FRAUEN_MAP = [
  ["tawhid", "data/frauen-tawhid-iman-ibadah.json", "tawhid-iman-taqwa-massstab-001"],
  ["iman", "data/frauen-tawhid-iman-ibadah.json", "tawhid-iman-hadith-jibril-001"],
  ["iman", "data/frauen-tawhid-iman-ibadah.json", "tawhid-iman-frauen-maenner-ahzab-33-35-001"],
  ["ikhlas", "data/frauen-tawhid-iman-ibadah.json", "tawhid-iman-allah-sieht-herzen-taten-001"],
  ["ikhlas", "data/frauen-tawhid-iman-ibadah.json", "tawhid-iman-rechtschaffene-tat-mann-frau-001"],
  ["fiqh-frauen", "data/frauen-fiqh.json", "frauen-fiqh-wissen-ansar-001"],
  ["fiqh-frauen", "data/frauen-fiqh.json", "frauen-fiqh-ghusl-hayd-001"],
  ["fiqh-frauen", "data/frauen-fiqh.json", "frauen-fiqh-istihadah-001"],
  ["fiqh-frauen", "data/frauen-fiqh.json", "frauen-fiqh-hayd-fasten-gebet-001"]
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
  for (const [topic, surah, ayah] of QURAN_MAP.concat(WOMEN_QURAN_MAP)) {
    const womenOnly = WOMEN_QURAN_MAP.some((row) => row[0] === topic && row[1] === surah && row[2] === ayah);
    const audiences = womenOnly ? ["woman"] : TOPICS.find((t) => t.id === topic).audiences;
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
    "Salaf statements HAD-0546 and HAD-0548 are shown with the library grade 'Salaf-Aussage', not as marfūʿ ṣaḥīḥ.",
    "This wave reused existing canonical HAD records, content/quran plus content/quran-i18n, and verified Frauen catalog rows. Duplicate matn already present under another HAD-ID was not added again: HAD-2161/HAD-1253 = Muslim 55 already as HAD-0008; HAD-0670/HAD-1766/HAD-1220 = Iḥsān wording already as HAD-2180/HAD-0730; HAD-0458/HAD-1317 = Muslim 2699 already as HAD-0040; HAD-0529/HAD-2196 = Muslim 223 already as HAD-2194/HAD-2199; HAD-0566 was kept and HAD-1270/HAD-0813 were skipped as the same seventy-branches report; HAD-2242 shares at-Tirmiḏī 2616 with HAD-2234; HAD-2182 is the continuation of Muslim 1955 already as HAD-2180; HAD-0755/HAD-1266 repeat the Ṣadaqah/Ṣabr wording; HAD-1661/HAD-2147 repeat HAD-0042; HAD-1362 repeats HAD-0159; HAD-0537 was kept and the shorter HAD-2183 excerpt was skipped. Frauen rows for 51:56, 98:5 and Bukhārī 1 were not copied again because those sources are already in the catalog.",
    "The 2026-12-27 expansion kept the existing 21 topics and 120 entries, then added only unused nine-language Ḥadīṯ/Āṯār and Qurʾān records. Skipped as the same report already shown: HAD-2775 next to Muslim 94b HAD-2776; HAD-2265 next to Taqwā HAD-0837; HAD-1522 next to Reue HAD-0081; HAD-1540 next to HAD-1530; HAD-1260 next to Ḥayāʾ HAD-0066; HAD-1326 next to Ṣidq HAD-0020/HAD-1464; HAD-1330 and HAD-0723 next to Wissen HAD-0040; HAD-1336 next to Ramaḍān HAD-0031; HAD-1627 as the shorter form of Iḥsān HAD-1358; HAD-0306 next to the existing Frauen-Istiḥāḍah row. German-primary Frauen catalog rows were not added, because this wave requires all nine languages. Unmerged branches cursor/wissensbereich-kernbegriffe-9115 and cursor/wissensbereich-themen-vertiefen-9115 contained no catalog entries absent from main.",
    "The next 2026-12-27 expansion kept the existing 21 topics and 196 entries after #2093. It added unused nine-language records, including the new library wave HAD-3520 to HAD-3529. Skipped as the same report already shown: HAD-2237 and HAD-2240 share at-Tirmiḏī 2616 with HAD-2234; HAD-2216 continues Muslim 1006 already as HAD-2215; HAD-2451 continues Muslim 2735 already as HAD-2449; HAD-2141 is the same sayyid al-istighfār as HAD-0209; HAD-0083 repeats Ḏikr HAD-0171; HAD-1166 repeats Ṣidq HAD-0613; HAD-0210 repeats Tawbah HAD-0094; HAD-0079 repeats Ṣabr HAD-0149; HAD-2087 repeats Ṣabr HAD-1536; HAD-1330 repeats Wissen HAD-0040; HAD-1336 repeats Ramaḍān HAD-0031. HAD-2763 was already present under Birr and was not added again. Qurʾān 33:35 was not added because the existing Frauen catalog entry already presents that verse. German-primary Frauen catalog rows were not added. Unmerged branch cursor/wissensbereich-themen-ausbau-9115 matched the 196-entry main catalog and contained no extra entries.",
    "The next 2026-12-27 expansion kept the existing 21 topics and 265 entries after #2098. It added unused nine-language records, including the library wave HAD-3530 to HAD-3538 where the report is a distinct ṣaḥīḥ statement. Skipped as the same report already shown: HAD-1339, HAD-0759 and HAD-2745 are the same leaving-prayer report, and only HAD-2745 was added; HAD-0107 repeats the four beloved words already as HAD-1267; HAD-2828 continues Muslim 124 already as HAD-2829; HAD-2780 continues Muslim 96 already as HAD-2779; HAD-0518 repeats the mercy wording already as HAD-0726; HAD-0615 is the shorter body report beside HAD-0124; HAD-0767 repeats Naṣīḥah already as HAD-0008; HAD-0233 is the fuller Muslim 2721 already as HAD-2397; HAD-2214 opens Muslim 1006 already as HAD-2215; HAD-0308 continues the garment report already as HAD-0307; HAD-0336 continues the Tayammum necklace report already as HAD-0334; HAD-0321 repeats the Frauen-Fiqh rule that missed prayers are not made up; HAD-0175 was kept and HAD-2335 was skipped as the same Muslim 2565 report. HAD-3531, HAD-3535 and HAD-3539 were not added because those library records are not independent ṣaḥīḥ prophetic statements. HAD-3536 was not added because the same Bukhārī number also preserves a mursal wording. Qurʾān 33:35 stayed out because the existing Frauen catalog entry already presents that verse. German-primary Frauen catalog rows were not added. Unmerged branch cursor/wissensbereich-themen-weiter-9115 matched the 265-entry main catalog and contained no extra entries.",
    "The next 2026-12-27 expansion kept the existing 21 topics and 316 entries after #2100. It added unused nine-language records, including distinct ṣaḥīḥ reports from the library waves HAD-3540 to HAD-3559. Skipped as the same report already shown: HAD-2772 repeats the Širk-at-death wording already as HAD-2770. Further Ḥassān poetry reports HAD-3546, HAD-3548 and HAD-3549 were left out so the same poetry cluster is not repeated. German-primary Frauen catalog rows were not added. Unmerged branch cursor/wissensbereich-themen-ausweiten-9115 matched the 316-entry main catalog and contained no extra entries.",
    "The next 2026-12-27 expansion kept the existing 21 topics and 354 entries after #2106. It added unused nine-language records, including distinct ṣaḥīḥ reports from library wave HAD-3560 to HAD-3569. Skipped as the same report already shown: HAD-1258 repeats the purity wording already as HAD-2194; HAD-0651 repeats the intention wording already as HAD-0711/HAD-0001; HAD-0063 repeats the one-body wording already as HAD-0124; HAD-0932 repeats the Qurʾān learning wording already as HAD-1332; HAD-2836 opens the same Muslim 134 waswasah report whose ruling is HAD-2837; HAD-3562 and HAD-3563 continue the same time-and-karm speech cluster as HAD-3561; HAD-3566 is the same Abū al-Qāsim naming report as HAD-3567; HAD-0329 repeats the departure-after-ṭawāf rule already as HAD-0328; HAD-0348 repeats the tayammum-without-water rule already as HAD-0344. HAD-2702 was not added because the stored German matn names three signs of hypocrisy without stating those signs. German-primary Frauen catalog rows were not added. Unmerged branch cursor/wissensbereich-themen-fortsetzen-9115 matched the 354-entry main catalog and contained no extra entries.",
    "The next 2026-12-27 expansion kept the existing 21 topics and 397 entries after #2108. It added unused nine-language records. Skipped as the same report already shown: HAD-0459 repeats the prison-and-paradise wording already as HAD-1320; HAD-0071 is the fuller Muslim 1955 already represented by HAD-2180; HAD-1829 repeats the seven shaded already as HAD-0052; HAD-0225 repeats Bukhārī 1521 already as HAD-0163; HAD-2753 repeats prayer at its appointed time already as HAD-0151; HAD-0314 repeats the musk-cloth purification already as HAD-0315; HAD-0316 and HAD-0319 continue the farewell-pilgrimage menstruation report already as HAD-0317; HAD-0309 repeats the iʿtikāf-with-bleeding report already as HAD-0310; HAD-0321 repeats the rule that missed prayers are not made up; HAD-0338 and HAD-0347 repeat the tayammum face-and-hands instruction; HAD-3488 and HAD-3489 repeat the excessive-praise warning already as HAD-3554; HAD-3569 continues the naming reports already shown. HAD-2508, HAD-2509, HAD-2532, HAD-2306, HAD-2307 and HAD-2308 were not added because the stored German matn is only a slice of a longer report. Qurʾān 7:54 was not added beside 10:3 because both state the same creation-and-throne wording. Qurʾān 28:77, 65:3, 92:20, 4:146, 37:4, 8:4, 64:9 and 65:2 were not added because the stored German text is incomplete or begins as a continuation. German-primary Frauen catalog rows were not added. Unmerged Wissensbereich branches contained no catalog entries absent from main.",
    "The next 2026-12-27 expansion kept the existing 21 topics and 451 entries after #2111. It added unused nine-language records. Skipped as the same report already shown: HAD-0152, HAD-1826 and HAD-1340 repeat the leaving-prayer wording already as HAD-2745; HAD-0016 and HAD-1067 repeat the mercy wording already as HAD-0726; HAD-0074 repeats the insult wording already as HAD-3472; HAD-1633 repeats the lying wording already as HAD-1327; HAD-0024 is the fuller Muslim 223 already represented by HAD-2194 and HAD-2199; HAD-0117 repeats Muslim 2588 already as HAD-0072; HAD-0136 repeats Muslim 2734 already as HAD-0080; HAD-1721 repeats the widow-and-needy wording already as HAD-3215; HAD-1163 repeats the best-charity-while-provided wording already as HAD-0525; HAD-2245 shares at-Tirmiḏī 2616 with HAD-2234; HAD-2780 continues Muslim 96 already as HAD-2779; HAD-0300 and HAD-0302 repeat the iḥrām/izār report already as HAD-0303; HAD-0311 repeats the iʿtikāf-with-bleeding report already as HAD-0310; HAD-0320, HAD-0327 and HAD-0331 repeat the istiḥāḍah prayer rule already as HAD-0325; HAD-0323 repeats the blanket report already as HAD-0322; HAD-0308 and HAD-0312 continue the clothing-purification report already as HAD-0307. HAD-3188 was not added because the stored German matn is only a slice of the three-men report. HAD-1517 was not added because the stored matn is only the opening of the parents-insult report already represented by HAD-2763. Qurʾān 4:146, 9:91, 10:105, 29:65, 30:43 and 70:33 were not added because the stored German text is incomplete or begins as a continuation. Qurʾān 3:6, 27:26 and 47:19 were not added because the stored German text continues the preceding verse. German-primary Frauen catalog rows were not added. Library wave HAD-3570 to HAD-3579 reached main with #2109 after this catalog wave was prepared and was not added in this wave. Unmerged Wissensbereich branches contained no catalog entries absent from main.",
    "The next 2026-12-27 expansion kept the existing 21 topics and 507 entries after #2112. It added unused nine-language records, including distinct ṣaḥīḥ reports from library wave HAD-3570 to HAD-3579. Skipped as the same report already shown: HAD-0025 repeats the sujūd supplication already as HAD-1731; HAD-0068 repeats the morning joint-charity report already as HAD-0118; HAD-0078, HAD-0101, HAD-1119, HAD-1240, HAD-1411 and HAD-1458 repeat the prison-and-paradise wording already as HAD-1320; HAD-0107 repeats the four beloved words already as HAD-1267; HAD-1362 repeats the five-prayers expiation already as HAD-0939; HAD-0142 already states the yawn ruling, so HAD-3225 was not added again; HAD-2184 and HAD-2185 are slices of at-Tirmiḏī 1987 already as HAD-0537; HAD-2167 and HAD-2168 are slices of Muslim 1015, and the fuller unused record HAD-0010 was added instead; HAD-2202 continues Muslim 2577 already as HAD-2206; HAD-3573 and HAD-3574 continue the naming and kunyah reports already as HAD-3567. HAD-3572, HAD-3575 and HAD-3576 were not added because the stored German matn is a short narrative notice rather than a distinct teaching statement for these topics. Qurʾān 3:57 and 20:98 were not added because the stored German text ends as a quotation continuation. Qurʾān 3:6, 10:105 and 33:35 stayed out: 3:6 and 10:105 continue the preceding verse, and 33:35 is already presented by the existing Frauen catalog entry. German-primary Frauen catalog rows were not added. Unmerged Wissensbereich branches contained no catalog entries absent from main.",
    "The next 2026-12-27 expansion kept the existing 21 topics and 556 entries after #2114. It added unused nine-language records from the canonical library on main, which ends at HAD-3579. Open library wave HAD-3580 to HAD-3589 and the open Tadabbur change were not used. Skipped as the same report already shown: HAD-2162 repeats Naṣīḥah already as HAD-0008; HAD-3222 repeats the public-sin warning already as HAD-3497; HAD-3223 and HAD-3224 repeat the sneeze ruling already as HAD-0142; HAD-3232 repeats the restrained-praise instruction already as HAD-3554; HAD-0105 repeats the two-words wording already as HAD-1521; HAD-0652 repeats the lawful-and-unlawful wording already as HAD-0009; HAD-0212 repeats the mother-companionship report already as HAD-0059; HAD-1255 repeats the good-character wording already as HAD-2227; HAD-0139 shares Muslim 91 with HAD-2767; HAD-3180 repeats the Dunyā-competition warning already as HAD-3181; HAD-0351 repeats the ʿĪd gathering report already as HAD-0324; HAD-0419 repeats the menstruation-near-prayer report already as HAD-0333; HAD-0295 and HAD-0296 continue the hair-and-iʿtikāf reports already as HAD-0301. HAD-2791 and HAD-3002 were not added because the stored German matn names a group without stating the distinguishing details. HAD-2843 and HAD-2752 were not added because the stored German matn begins as a continuation. HAD-3198 was left beside HAD-3199 so the sealed-mouth testimony is not repeated as a second catalog card. Qurʾān 2:156, 2:165, 2:201, 3:97, 14:7, 28:77, 47:19, 65:2 and 65:3 were not added because the stored German text is incomplete, begins as a continuation, or ends as a quotation continuation. Qurʾān 33:35 stayed out because the existing Frauen catalog entry already presents that verse. German-primary Frauen catalog rows were not added. Unmerged Wissensbereich branches contained no catalog entries absent from main."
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
