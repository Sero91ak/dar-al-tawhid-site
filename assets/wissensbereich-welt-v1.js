/* DĀR AL TAWḤĪD · Frauen-/Männer-Kernthemen V1
   Reads sourced catalogs. Does not replace existing Frauenbereiche. */
(function (w) {
  "use strict";
  if (w.DARWissensbereichWeltV1) return;

  var LANGS = ["de", "ar", "en", "tr", "ku", "ckb", "bs", "fr", "es"];
  var UI = {
    de: { womenTitle: "Quellen der Salaf · Kernbegriffe", menTitle: "Männerwissen", menLead: "Tawḥīd, Īmān, Ikhlāṣ, Iḥsān, Fiqh und weitere geprüfte Themen.", womenLead: "Getrennte Kernthemen aus Qurʾān, Sunnah und den Salaf.", open: "Öffnen", back: "Zurück", source: "Quelle", grade: "Einstufung", empty: "Keine geprüften Einträge.", loading: "Bereich wird geladen…", missing: "Für diese Sprache liegt keine geprüfte Übersetzung vor. Angezeigt wird die vorhandene Original- bzw. Deutschfassung.", entries: "Einträge", language: "Sprache", arabic: "Arabischer Wortlaut", sharh: "Erläuterung", womenHub: "Kernbegriffe für Frauen", menHub: "Männerwissen öffnen" },
    ar: { womenTitle: "مصادر السلف · المفاهيم الأساسية", menTitle: "علم الرجال", menLead: "التوحيد والإيمان والإخلاص والإحسان والفقه وموضوعات موثقة أخرى.", womenLead: "موضوعات مفصولة من القرآن والسنة والسلف.", open: "فتح", back: "رجوع", source: "المصدر", grade: "الحكم", empty: "لا توجد مدخلات موثقة.", loading: "جارٍ تحميل القسم…", missing: "لا توجد ترجمة موثقة لهذه اللغة. يُعرض النص الأصلي أو الألماني المتاح.", entries: "مدخلات", language: "اللغة", arabic: "النص العربي", sharh: "الشرح", womenHub: "المفاهيم الأساسية للنساء", menHub: "فتح علم الرجال" },
    en: { womenTitle: "Sources of the Salaf · Core terms", menTitle: "Men’s knowledge", menLead: "Tawḥīd, Īmān, Ikhlāṣ, Iḥsān, Fiqh and further verified topics.", womenLead: "Separated core topics from the Qurʾān, Sunnah and the Salaf.", open: "Open", back: "Back", source: "Source", grade: "Grade", empty: "No verified entries.", loading: "Loading this section…", missing: "No verified translation is available for this language. The existing original or German wording is shown.", entries: "entries", language: "Language", arabic: "Arabic wording", sharh: "Explanation", womenHub: "Core terms for women", menHub: "Open men’s knowledge" },
    tr: { womenTitle: "Selef kaynakları · Temel kavramlar", menTitle: "Erkek ilmi", menLead: "Tevhid, iman, ihlas, ihsan, fıkıh ve diğer doğrulanmış konular.", womenLead: "Kur’an, sünnet ve seleften ayrılmış temel konular.", open: "Aç", back: "Geri", source: "Kaynak", grade: "Derece", empty: "Doğrulanmış kayıt yok.", loading: "Bölüm yükleniyor…", missing: "Bu dil için doğrulanmış çeviri yok. Mevcut asıl veya Almanca metin gösterilir.", entries: "kayıt", language: "Dil", arabic: "Arapça metin", sharh: "Açıklama", womenHub: "Kadınlar için temel kavramlar", menHub: "Erkek ilmini aç" },
    ku: { womenTitle: "Çavkaniyên Selef · Têgehên bingehîn", menTitle: "Zanîna mêran", menLead: "Tewhîd, îman, îxlas, îhsan, fiqh û mijarên din ên piştrastkirî.", womenLead: "Mijarên bingehîn ên ji Qur’an, sunnet û selefê hatine veqetandin.", open: "Veke", back: "Vegere", source: "Çavkanî", grade: "Pile", empty: "Tomarên piştrastkirî tune.", loading: "Beş tê barkirin…", missing: "Ji bo vê zimanî wergera piştrastkirî tune. Nivîsa resen an almanî tê nîşandan.", entries: "tomar", language: "Ziman", arabic: "Nivîsa erebî", sharh: "Şirove", womenHub: "Têgehên bingehîn ji bo jinan", menHub: "Zanîna mêran veke" },
    ckb: { womenTitle: "سەرچاوەکانی سەلەف · چەمکە بنەڕەتییەکان", menTitle: "زانیاری پیاوان", menLead: "تەوحید، ئیمان، ئیخلاص، ئیحسان، فیقه و بابەتە پشتڕاستکراوەکانی تر.", womenLead: "بابەتە بنەڕەتییە جیاکراوەکان لە قورئان و سوننەت و سەلەف.", open: "کردنەوە", back: "گەڕانەوە", source: "سەرچاوە", grade: "پلە", empty: "هیچ تۆمارێکی پشتڕاستکراو نییە.", loading: "بەشەکە باردەکرێت…", missing: "بۆ ئەم زمانە وەرگێڕانی پشتڕاستکراو نییە. دەقی ڕەسەن یان ئەڵمانی پیشان دەدرێت.", entries: "تۆمار", language: "زمان", arabic: "دەقی عەرەبی", sharh: "ڕوونکردنەوە", womenHub: "چەمکە بنەڕەتییەکان بۆ ژنان", menHub: "زانیاری پیاوان بکەرەوە" },
    bs: { womenTitle: "Izvori selefa · Osnovni pojmovi", menTitle: "Znanje za muškarce", menLead: "Tewhid, iman, ihlas, ihsan, fikh i druge provjerene teme.", womenLead: "Odvojene osnovne teme iz Kur’ana, sunneta i selefa.", open: "Otvori", back: "Nazad", source: "Izvor", grade: "Ocjena", empty: "Nema provjerenih unosa.", loading: "Odjeljak se učitava…", missing: "Za ovaj jezik nema provjerenog prijevoda. Prikazuje se postojeći izvorni ili njemački tekst.", entries: "unosa", language: "Jezik", arabic: "Arapski tekst", sharh: "Objašnjenje", womenHub: "Osnovni pojmovi za žene", menHub: "Otvori znanje za muškarce" },
    fr: { womenTitle: "Sources des Salaf · Notions fondamentales", menTitle: "Savoir des hommes", menLead: "Tawḥīd, Īmān, Ikhlāṣ, Iḥsān, Fiqh et autres thèmes vérifiés.", womenLead: "Thèmes fondamentaux distincts, tirés du Qurʾān, de la Sunnah et des Salaf.", open: "Ouvrir", back: "Retour", source: "Source", grade: "Degré", empty: "Aucune entrée vérifiée.", loading: "Chargement de la section…", missing: "Aucune traduction vérifiée n’est disponible pour cette langue. Le texte original ou allemand existant est affiché.", entries: "entrées", language: "Langue", arabic: "Texte arabe", sharh: "Explication", womenHub: "Notions fondamentales pour les femmes", menHub: "Ouvrir le savoir des hommes" },
    es: { womenTitle: "Fuentes de los Salaf · Conceptos básicos", menTitle: "Conocimiento de los hombres", menLead: "Tawḥīd, Īmān, Ikhlāṣ, Iḥsān, Fiqh y otros temas verificados.", womenLead: "Temas básicos separados del Qurʾān, la Sunnah y los Salaf.", open: "Abrir", back: "Volver", source: "Fuente", grade: "Grado", empty: "No hay entradas verificadas.", loading: "Cargando esta sección…", missing: "No hay una traducción verificada para este idioma. Se muestra el texto original o alemán existente.", entries: "entradas", language: "Idioma", arabic: "Texto árabe", sharh: "Explicación", womenHub: "Conceptos básicos para mujeres", menHub: "Abrir el conocimiento de los hombres" }
  };

  var TOPIC_TITLES = {
    tawhid: { de: "Tawḥīd", ar: "التوحيد", en: "Tawḥīd", tr: "Tevhid", ku: "Tewhîd", ckb: "تەوحید", bs: "Tewhid", fr: "Tawḥīd", es: "Tawḥīd" },
    iman: { de: "Īmān", ar: "الإيمان", en: "Īmān", tr: "İman", ku: "Îman", ckb: "ئیمان", bs: "Iman", fr: "Īmān", es: "Īmān" },
    ikhlas: { de: "Ikhlāṣ", ar: "الإخلاص", en: "Ikhlāṣ", tr: "İhlas", ku: "Îxlas", ckb: "ئیخلاص", bs: "Ihlas", fr: "Ikhlāṣ", es: "Ikhlāṣ" },
    ihsan: { de: "Iḥsān", ar: "الإحسان", en: "Iḥsān", tr: "İhsan", ku: "Îhsan", ckb: "ئیحسان", bs: "Ihsan", fr: "Iḥsān", es: "Iḥsān" },
    taqwa: { de: "Taqwā", ar: "التقوى", en: "Taqwā", tr: "Takva", ku: "Teqwa", ckb: "تەقوا", bs: "Takva", fr: "Taqwā", es: "Taqwā" },
    sunnah: { de: "Sunnah", ar: "السنة", en: "Sunnah", tr: "Sünnet", ku: "Sunnet", ckb: "سوننەت", bs: "Sunnet", fr: "Sunnah", es: "Sunnah" },
    sabr: { de: "Ṣabr", ar: "الصبر", en: "Ṣabr", tr: "Sabır", ku: "Sebir", ckb: "سەبر", bs: "Sabur", fr: "Ṣabr", es: "Ṣabr" },
    dhikr: { de: "Ḏikr", ar: "الذكر", en: "Ḏikr", tr: "Zikir", ku: "Zikir", ckb: "زیکر", bs: "Zikr", fr: "Ḏikr", es: "Ḏikr" },
    fiqh: { de: "Fiqh", ar: "الفقه", en: "Fiqh", tr: "Fıkıh", ku: "Fiqh", ckb: "فیقه", bs: "Fikh", fr: "Fiqh", es: "Fiqh" },
    adab: { de: "Adab", ar: "الأدب", en: "Adab", tr: "Edep", ku: "Edeb", ckb: "ئەدەب", bs: "Adab", fr: "Adab", es: "Adab" },
    wissen: { de: "Wissen", ar: "العلم", en: "Knowledge", tr: "İlim", ku: "Zanîn", ckb: "زانست", bs: "Znanje", fr: "Savoir", es: "Conocimiento" },
    tawbah: { de: "Tawbah", ar: "التوبة", en: "Tawbah", tr: "Tövbe", ku: "Tobe", ckb: "تۆبە", bs: "Tewba", fr: "Tawbah", es: "Tawbah" },
    haya: { de: "Ḥayāʾ", ar: "الحياء", en: "Ḥayāʾ", tr: "Haya", ku: "Şerm", ckb: "شەرم", bs: "Stid", fr: "Ḥayāʾ", es: "Ḥayāʾ" },
    sidq: { de: "Ṣidq", ar: "الصدق", en: "Ṣidq", tr: "Sıdk", ku: "Rastî", ckb: "ڕاستگۆیی", bs: "Istinoljubivost", fr: "Ṣidq", es: "Ṣidq" },
    birr: { de: "Birr al-wālidayn", ar: "بر الوالدين", en: "Kindness to parents", tr: "Anne babaya iyilik", ku: "Qencî li dê û bav", ckb: "چاکە لەگەڵ دایک و باوک", bs: "Dobročinstvo roditeljima", fr: "Bonté envers les parents", es: "Bondad con los padres" },
    jumuah: { de: "Ǧumuʿah", ar: "الجمعة", en: "Ǧumuʿah", tr: "Cuma", ku: "În", ckb: "هەینی", bs: "Džuma", fr: "Ǧumuʿah", es: "Ǧumuʿah" },
    "familie-unterhalt": { de: "Familie & Verantwortung", ar: "الأسرة والمسؤولية", en: "Family and responsibility", tr: "Aile ve sorumluluk", ku: "Malbat û berpirsiyarî", ckb: "خێزان و بەرپرسیارێتی", bs: "Porodica i odgovornost", fr: "Famille et responsabilité", es: "Familia y responsabilidad" },
    "fiqh-frauen": { de: "Fiqh der Frauen", ar: "فقه النساء", en: "Fiqh for women", tr: "Kadın fıkhı", ku: "Fiqha jinan", ckb: "فیقهی ژنان", bs: "Fikh žena", fr: "Fiqh des femmes", es: "Fiqh de las mujeres" },
    sadaqah: { de: "Ṣadaqah", ar: "الصدقة", en: "Ṣadaqah", tr: "Sadaka", ku: "Sedeqe", ckb: "سەدەقە", bs: "Sadaka", fr: "Ṣadaqah", es: "Ṣadaqah" },
    dua: { de: "Duʿāʾ", ar: "الدعاء", en: "Duʿāʾ", tr: "Dua", ku: "Dua", ckb: "دوعا", bs: "Dova", fr: "Duʿāʾ", es: "Duʿāʾ" },
    ramadan: { de: "Ramaḍān", ar: "رمضان", en: "Ramaḍān", tr: "Ramazan", ku: "Remezan", ckb: "ڕەمەزان", bs: "Ramazan", fr: "Ramaḍān", es: "Ramaḍān" }
  };
  function topicTitle(id, fallback) {
    var pack = TOPIC_TITLES[id] || {};
    return pack[locale()] || pack.de || fallback || id;
  }

  var catalog = null;
  var womenIndex = null;
  var menIndex = null;
  var loadPromise = null;
  var localLang = "";

  function locale() {
    if (localLang && LANGS.indexOf(localLang) >= 0) return localLang;
    try {
      var api = w.DARAdultComponentI18nV1;
      if (api && typeof api.locale === "function") return api.locale();
    } catch (_) {}
    try {
      var stored = String(w.localStorage.getItem("darAdultPreferredLocaleV1") || "de").toLowerCase();
      return LANGS.indexOf(stored) >= 0 ? stored : "de";
    } catch (_) {
      return "de";
    }
  }
  function t(key) {
    var lang = locale();
    return (UI[lang] && UI[lang][key]) || UI.de[key] || "";
  }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function dir() {
    return locale() === "ar" || locale() === "ckb" ? "rtl" : "ltr";
  }
  function dataRoot() {
    return /^\/test(?:\/|$)/.test(location.pathname) ? "/test/data/" : "/data/";
  }
  function fetchJson(url) {
    return fetch(url, { cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error(url + " " + r.status);
      return r.json();
    });
  }
  function load() {
    if (catalog && womenIndex && menIndex) return Promise.resolve();
    if (loadPromise) return loadPromise;
    var root = dataRoot();
    loadPromise = Promise.all([
      fetchJson(root + "quellen-der-salaf-kernbegriffe.json"),
      fetchJson(root + "kernbegriffe-frauen-index.json"),
      fetchJson(root + "maenner-bereiche-index.json")
    ]).then(function (pair) {
      catalog = pair[0];
      womenIndex = pair[1];
      menIndex = pair[2];
    }).catch(function (err) {
      loadPromise = null;
      throw err;
    });
    return loadPromise;
  }
  function indexFor(world) {
    return world === "man" ? menIndex : womenIndex;
  }
  function entriesFor(world, topic) {
    return (catalog.entries || []).filter(function (e) {
      return e.topic === topic && (e.audiences || []).indexOf(world) >= 0;
    });
  }
  function localized(entry) {
    var lang = locale();
    var pack = (entry.locales && entry.locales[lang]) || {};
    var de = (entry.locales && entry.locales.de) || {};
    var statement = pack.statement || "";
    var missing = !statement;
    return {
      title: pack.title || de.title || entry.sourceId,
      statement: statement || de.statement || "",
      narrator: pack.narrator || de.narrator || "",
      speaker: pack.speaker || de.speaker || "",
      source: pack.source || de.source || entry.sourceLabel || "",
      sharh: pack.sharh || de.sharh || "",
      grade: pack.grade || de.grade || entry.grade || "",
      arabic: pack.arabic || de.arabic || "",
      missing: missing && lang !== "de"
    };
  }
  function langBar() {
    return '<div class="dar-welt-lang" role="group" aria-label="' + esc(t("language")) + '">' +
      LANGS.map(function (code) {
        return '<button type="button" data-welt-lang="' + code + '"' + (locale() === code ? ' class="is-on" aria-pressed="true"' : ' aria-pressed="false"') + ">" + code + "</button>";
      }).join("") +
      "</div>";
  }
  function renderHub(world) {
    if (!catalog) {
      load().then(refresh).catch(refresh);
      return '<p class="dar-welt-note">' + esc(t("loading")) + "</p>";
    }
    var idx = indexFor(world);
    var title = world === "man" ? t("menTitle") : t("womenTitle");
    var lead = world === "man" ? t("menLead") : t("womenLead");
    var cards = (idx.bereiche || []).map(function (area) {
      return '<button type="button" class="dar-welt-card" data-nav="' + (world === "man" ? "maenner" : "frauen-kern") + '" data-value="' + esc(area.kennung) + '">' +
        "<h3>" + esc(topicTitle(area.kennung, area.titel)) + "</h3>" +
        '<span class="dar-welt-count">' + esc(String(area.sichtbareEintraege || 0)) + " " + esc(t("entries")) + "</span>" +
        "</button>";
    }).join("");
    return '<section class="dar-welt-shell" dir="' + dir() + '">' +
      '<div class="dar-welt-hero"><span class="dar-welt-kicker">DĀR AL TAWḤĪD</span><h2>' + esc(title) + "</h2><p>" + esc(lead) + "</p></div>" +
      langBar() +
      '<div class="dar-welt-grid">' + cards + "</div>" +
      "</section>";
  }
  function renderTopic(world, topic) {
    if (!catalog) {
      load().then(refresh).catch(refresh);
      return '<p class="dar-welt-note">' + esc(t("loading")) + "</p>";
    }
    var area = (indexFor(world).bereiche || []).find(function (a) { return a.kennung === topic; });
    var items = entriesFor(world, topic);
    var list = items.map(function (entry) {
      var loc = localized(entry);
      return '<article class="dar-welt-entry" data-welt-entry="' + esc(entry.id) + '">' +
        "<h3>" + esc(loc.title) + "</h3>" +
        (loc.narrator ? "<p>" + esc(loc.narrator) + "</p>" : "") +
        (loc.speaker ? "<p>" + esc(loc.speaker) + "</p>" : "") +
        "<p>" + esc(loc.statement) + "</p>" +
        (loc.arabic && locale() !== "ar" ? '<p class="dar-welt-arabic">' + esc(loc.arabic) + "</p>" : "") +
        '<p class="dar-welt-meta">' + esc(t("source")) + ": " + esc(loc.source) + (entry.sourceId ? " · " + esc(entry.sourceId) : "") + "</p>" +
        '<p class="dar-welt-meta">' + esc(t("grade")) + ": " + esc(loc.grade) + "</p>" +
        (loc.sharh ? '<p class="dar-welt-note">' + esc(t("sharh")) + ": " + esc(loc.sharh) + "</p>" : "") +
        (loc.missing ? '<p class="dar-welt-note">' + esc(t("missing")) + "</p>" : "") +
        "</article>";
    }).join("");
    return '<section class="dar-welt-shell" dir="' + dir() + '">' +
      '<button type="button" class="dar-welt-back" data-nav="' + (world === "man" ? "maenner" : "frauen-kern") + '" data-value="">' + esc(t("back")) + "</button>" +
      '<div class="dar-welt-hero"><span class="dar-welt-kicker">' + esc(world === "man" ? t("menTitle") : t("womenTitle")) + "</span><h2>" + esc(topicTitle(topic, area ? area.titel : topic)) + "</h2></div>" +
      langBar() +
      (list || '<p class="dar-welt-note">' + esc(t("empty")) + "</p>") +
      "</section>";
  }
  function parse(value) {
    var parts = String(value || "").split("/").filter(Boolean);
    return { topic: parts[0] || "", entry: parts[1] || "" };
  }
  function renderFrauenKern(value) {
    var parsed = parse(value);
    return parsed.topic ? renderTopic("woman", parsed.topic) : renderHub("woman");
  }
  function renderMaenner(value) {
    var parsed = parse(value);
    return parsed.topic ? renderTopic("man", parsed.topic) : renderHub("man");
  }
  function pageMeta(world, value) {
    var parsed = parse(value);
    var idx = indexFor(world);
    if (!parsed.topic) {
      return {
        title: world === "man" ? t("menTitle") : t("womenTitle"),
        subtitle: world === "man" ? t("menLead") : t("womenLead")
      };
    }
    var area = idx && (idx.bereiche || []).find(function (a) { return a.kennung === parsed.topic; });
    return { title: topicTitle(parsed.topic, area ? area.titel : parsed.topic), subtitle: world === "man" ? t("menTitle") : t("womenTitle") };
  }
  function refresh() {
    try {
      if (typeof w.render === "function") w.render();
    } catch (_) {}
  }
  function injectFrauenHub() {
    var hash = String(location.hash || "");
    if (hash && hash !== "#/frauen" && hash !== "#frauen" && hash !== "#/frauen/") return;
    var host = document.querySelector(".frauen-library-hub");
    if (!host || host.querySelector("[data-welt-inject]")) return;
    var box = document.createElement("div");
    box.className = "dar-welt-inject";
    box.setAttribute("data-welt-inject", "1");
    box.innerHTML = '<button type="button" class="dar-welt-card" data-nav="frauen-kern" data-value=""><h3>' + esc(t("womenHub")) + "</h3><p>" + esc(t("womenLead")) + "</p></button>";
    host.appendChild(box);
  }
  function bind() {
    document.querySelectorAll("[data-welt-lang]").forEach(function (btn) {
      if (btn.dataset.bound === "1") return;
      btn.dataset.bound = "1";
      btn.addEventListener("click", function () {
        localLang = btn.getAttribute("data-welt-lang") || "de";
        refresh();
      });
    });
    injectFrauenHub();
  }

  w.addEventListener("dar-adult-locale-changed", function () {
    localLang = "";
    refresh();
  });
  w.addEventListener("hashchange", function () {
    setTimeout(injectFrauenHub, 0);
  });

  w.DARWissensbereichWeltV1 = {
    load: load,
    renderFrauenKern: renderFrauenKern,
    renderMaenner: renderMaenner,
    pageMeta: pageMeta,
    bind: bind,
    injectFrauenHub: injectFrauenHub
  };
})(window);
