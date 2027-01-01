/* DĀR AL TAWḤĪD · scan + mark viewer. Fallback stays inside this page. */
(function (w) {
  "use strict";
  if (w.DARHadithScanViewer) return;

  var NS = "hadith-scan-viewer";
  var dict = {
    de: { title: "Originalseite", mark: "Die zitierte Stelle ist farbig markiert.", edition: "Ausgabe", page: "Seite", volume: "Band", license: "Lizenz", open: "Quelle in der App öffnen", close: "Schließen", fallback: "Lesefassung in der App", missing: "Für diese Stelle liegt noch kein geprüfter Scan vor.", blocked: "Die Lesefassung bleibt in dieser Ansicht. Ein Verlassen der App ist nicht nötig.", loading: "Seite wird geladen…" },
    ar: { title: "الصفحة الأصلية", mark: "الموضع المستشهد به معلَّم باللون.", edition: "الطبعة", page: "الصفحة", volume: "الجزء", license: "الترخيص", open: "فتح المصدر داخل التطبيق", close: "إغلاق", fallback: "نص القراءة داخل التطبيق", missing: "لا توجد صورة ممسوحة موثّقة لهذا الموضع بعد.", blocked: "تبقى القراءة داخل هذه الشاشة، ولا حاجة لمغادرة التطبيق.", loading: "جارٍ تحميل الصفحة…" },
    en: { title: "Original page", mark: "The cited passage is marked in colour.", edition: "Edition", page: "Page", volume: "Volume", license: "Licence", open: "Open the source inside the app", close: "Close", fallback: "Reading copy inside the app", missing: "No verified scan is available for this passage yet.", blocked: "The reading copy stays in this view. You do not need to leave the app.", loading: "Loading the page…" },
    tr: { title: "Özgün sayfa", mark: "Alıntılanan yer renkli işaretlidir.", edition: "Baskı", page: "Sayfa", volume: "Cilt", license: "Lisans", open: "Kaynağı uygulama içinde aç", close: "Kapat", fallback: "Uygulama içi okuma metni", missing: "Bu yer için henüz doğrulanmış bir tarama yok.", blocked: "Okuma metni bu görünümde kalır. Uygulamadan çıkmak gerekmez.", loading: "Sayfa yükleniyor…" },
    ku: { title: "Rûpela resen", mark: "Cihê ku hatiye gotin bi reng hatiye nîşankirin.", edition: "Çap", page: "Rûpel", volume: "Berg", license: "Destûr", open: "Çavkaniyê di nav sepanê de veke", close: "Bigire", fallback: "Nivîsa xwendinê di nav sepanê de", missing: "Ji bo vê cihê hîn wêneyekî pejirandî tune.", blocked: "Xwendin di vê dîtinê de dimîne. Ne hewce ye ji sepanê derkevî.", loading: "Rûpel tê barkirin…" },
    ckb: { title: "لاپەڕەی ڕەسەن", mark: "ئەو شوێنەی وتراوە بە ڕەنگ نیشان کراوە.", edition: "چاپ", page: "لاپەڕە", volume: "بەرگ", license: "مۆڵەت", open: "سەرچاوەکە لەناو ئەپەکەدا بکەرەوە", close: "داخستن", fallback: "دەقی خوێندنەوە لەناو ئەپەکەدا", missing: "بۆ ئەم شوێنە هێشتا وێنەی پشکنراو نییە.", blocked: "خوێندنەوە لەم دیمەنەدا دەمێنێتەوە. پێویست ناکات ئەپەکە بەجێ بهێڵیت.", loading: "لاپەڕە باردەکرێت…" },
    bs: { title: "Izvorna stranica", mark: "Citirano mjesto je označeno bojom.", edition: "Izdanje", page: "Stranica", volume: "Svezak", license: "Licenca", open: "Otvori izvor unutar aplikacije", close: "Zatvori", fallback: "Tekst za čitanje unutar aplikacije", missing: "Za ovo mjesto još nema provjerenog skena.", blocked: "Tekst ostaje u ovom prikazu. Nije potrebno napuštati aplikaciju.", loading: "Stranica se učitava…" },
    fr: { title: "Page originale", mark: "Le passage cité est marqué en couleur.", edition: "Édition", page: "Page", volume: "Tome", license: "Licence", open: "Ouvrir la source dans l’application", close: "Fermer", fallback: "Texte de lecture dans l’application", missing: "Aucun scan vérifié n’est encore disponible pour ce passage.", blocked: "La lecture reste dans cette vue. Il n’est pas nécessaire de quitter l’application.", loading: "Chargement de la page…" },
    es: { title: "Página original", mark: "El pasaje citado está marcado en color.", edition: "Edición", page: "Página", volume: "Tomo", license: "Licencia", open: "Abrir la fuente dentro de la aplicación", close: "Cerrar", fallback: "Texto de lectura dentro de la aplicación", missing: "Todavía no hay un escaneo verificado para este pasaje.", blocked: "La lectura permanece en esta vista. No hace falta salir de la aplicación.", loading: "Cargando la página…" }
  };

  function i18n() { return w.DARAdultComponentI18nV1 || null; }
  function ensureCatalog() {
    var api = i18n();
    if (!api || api.__hadithScanRegistered) return;
    try { api.register(NS, dict); api.__hadithScanRegistered = true; } catch (e) {}
  }
  function t(key) {
    ensureCatalog();
    var api = i18n();
    if (api && api.t) {
      var value = api.t(NS, key);
      if (value) return value;
    }
    return dict.de[key] || "";
  }
  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch];
    });
  }
  function assetPath(path) {
    var src = String(path || "");
    if (!src) return "";
    if (location.pathname.indexOf("/test/") === 0 && src.indexOf("/assets/") === 0) {
      return "/test" + src;
    }
    return src;
  }
  function routeFor(record) {
    var scan = record && record.scan;
    var number = String((record && (record.hadithNumber || record.sourceHadithNumber)) || "").replace(/[^\d]/g, "");
    if (scan && scan.internalRoute) return scan.internalRoute;
    if (scan && scan.fallback && scan.fallback.internalRoute) return scan.fallback.internalRoute;
    if (!number) return "";
    var base = location.pathname.indexOf("/test/") === 0 ? "/test/hadith-scan/" : "/hadith-scan/";
    return base + "?n=" + encodeURIComponent(number);
  }
  function pagesOf(scan) {
    if (!scan || scan.status !== "verified") return [];
    if (Array.isArray(scan.pages) && scan.pages.length) return scan.pages;
    if (scan.imagePath) return [{ page: scan.page, imagePath: scan.imagePath, highlights: scan.highlights || [] }];
    return [];
  }
  function marks(highlights) {
    return (highlights || []).map(function (box) {
      var x = Number(box.x), y = Number(box.y), wdt = Number(box.w), hgt = Number(box.h);
      if (![x, y, wdt, hgt].every(function (n) { return isFinite(n); })) return "";
      return '<span class="hadith-scan-mark" style="left:' + (x * 100) + "%;top:" + (y * 100) + "%;width:" + (wdt * 100) + "%;height:" + (hgt * 100) + '%"></span>';
    }).join("");
  }
  function pageHtml(page) {
    var src = assetPath(page.imagePath);
    if (!src) return "";
    return '<figure class="hadith-scan-page"><img src="' + esc(src) + '" alt="' + esc(t("title") + " " + (page.page || "")) + '" width="' + esc(page.width || 780) + '" height="' + esc(page.height || 1115) + '">' + marks(page.highlights) + "</figure>";
  }
  function metaLine(scan) {
    if (!scan) return "";
    var bits = [];
    if (scan.edition) bits.push(t("edition") + ": " + scan.edition);
    if (scan.volume) bits.push(t("volume") + " " + scan.volume);
    if (scan.page) bits.push(t("page") + " " + (Array.isArray(scan.page) ? scan.page.join("–") : scan.page));
    if (scan.license) bits.push(t("license") + ": " + scan.license);
    return bits.join(" · ");
  }
  function section(record) {
    ensureCatalog();
    if (!record) return "";
    var scan = record.scan;
    var pages = pagesOf(scan);
    var route = routeFor(record);
    if (!pages.length && !route) return "";
    var body = pages.length
      ? pages.map(pageHtml).join("") + '<p class="hadith-scan-note">' + esc(t("mark")) + "</p>"
      : '<p class="hadith-scan-note">' + esc(t("missing")) + "</p>";
    var action = route
      ? '<div class="hadith-scan-actions"><button type="button" data-hadith-scan-open="' + esc(route) + '">' + esc(pages.length ? t("open") : t("fallback")) + "</button></div>"
      : "";
    return '<section class="hadith-scan-block" data-hadith-scan="1"><p class="hadith-scan-kicker">' + esc(t("title")) + '</p><h3 class="hadith-scan-title">' + esc(t("title")) + "</h3>" + (scan ? '<p class="hadith-scan-meta">' + esc(metaLine(scan)) + "</p>" : "") + body + action + "</section>";
  }
  function closeOverlay() {
    var node = document.getElementById("hadithScanOverlay");
    if (node) node.remove();
  }
  function openInternal(route) {
    closeOverlay();
    var overlay = document.createElement("div");
    overlay.id = "hadithScanOverlay";
    overlay.className = "hadith-scan-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    var join = route.indexOf("?") >= 0 ? "&" : "?";
    overlay.innerHTML = '<div class="hadith-scan-panel"><header><strong>' + esc(t("title")) + '</strong><button type="button" data-hadith-scan-close="1">' + esc(t("close")) + '</button></header><iframe title="' + esc(t("title")) + '" src="' + esc(route + join + "embed=1") + '"></iframe></div>';
    overlay.addEventListener("click", function (ev) {
      if (ev.target === overlay || (ev.target && ev.target.getAttribute("data-hadith-scan-close"))) closeOverlay();
    });
    document.body.appendChild(overlay);
  }
  document.addEventListener("click", function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest("[data-hadith-scan-open]") : null;
    if (!btn) return;
    ev.preventDefault();
    openInternal(btn.getAttribute("data-hadith-scan-open"));
  });
  w.DARHadithScanViewer = { section: section, openInternal: openInternal, close: closeOverlay, t: t, assetPath: assetPath, pagesOf: pagesOf, marks: marks, metaLine: metaLine };
  if (i18n() && i18n().subscribe) i18n().subscribe(function () { ensureCatalog(); });
  w.addEventListener("dar-adult-ui-languages-ready", ensureCatalog);
})(window);
