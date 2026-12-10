/* DĀR AL TAWḤĪD KIDS · Eltern-Konto als Ebene in der App (KIDS_ACCOUNT_OVERLAY_V1)
 * Problem vorher: "Eltern-Konto per E-Mail" war ein normaler Seitenwechsel. Jedes "Zurück" führte über einen
 * Link auf /kids/start.html und lud die komplette Kids-App neu (Startbild, Ladebalken, Zustand weg).
 * Jetzt: Die Kontoseite öffnet sich in einer Ebene über der laufenden App (iframe, gleiche Domain).
 * - Die App-Seite wird nie verlassen oder neu geladen.
 * - Zurück (Wischen, Zurück-Taste, Pfeil oben) geht Schritt für Schritt: Code-Eingabe -> E-Mail -> App.
 * - Keine Server-Aufrufe in dieser Datei (Store-Vertrag: die Hülle ruft nichts auf; erst die Kontoseite selbst).
 * - Farben folgen dem Profil (Mädchen/Junge). Ohne JavaScript bleibt der normale Link auf die Seite. */
(function () {
  "use strict";
  if (window.__kidsAccountOverlayV1) return;
  window.__kidsAccountOverlayV1 = true;
  var LINK = "kidsParentEmailLink";
  var root = null, frame = null, backBtn = null, opener = null, timer = 0, depth = 0, loaded = false;
  var MARK = "kidsAccountOverlay";

  function gender() {
    var app = document.querySelector(".app[data-gender]");
    var g = app && app.getAttribute("data-gender");
    if (g !== "girl" && g !== "boy") g = document.documentElement.dataset.kidsBootGender;
    return g === "girl" ? "girl" : "boy";
  }
  function css() {
    if (document.getElementById("kids-account-overlay-v1-style")) return;
    var st = document.createElement("style");
    st.id = "kids-account-overlay-v1-style";
    st.textContent =
      "#kidsAccountOverlay{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;background:#0c2636;color:#f7efdc;" +
      "padding-bottom:env(safe-area-inset-bottom);padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right);" +
      "height:100vh;height:100dvh;opacity:0;transition:opacity .16s ease}" +
      "#kidsAccountOverlay[data-g=girl]{background:#2b2035;color:#fff2f0}" +
      "#kidsAccountOverlay.on{opacity:1}" +
      "#kidsAccountOverlay .kao-bar{flex:none;display:flex;align-items:center;gap:6px;min-height:52px;padding:calc(env(safe-area-inset-top) + 4px) 8px 4px;" +
      "border-bottom:1px solid rgba(229,196,125,.28)}" +
      "#kidsAccountOverlay[data-g=girl] .kao-bar{border-bottom-color:rgba(246,197,219,.3)}" +
      "#kidsAccountOverlay button{min-width:44px;min-height:44px;border:0;border-radius:99px;background:transparent;color:inherit;font:600 16px/1 system-ui,-apple-system,sans-serif;padding:0 14px;cursor:pointer}" +
      "#kidsAccountOverlay button:focus-visible{outline:3px solid #e5c47d;outline-offset:2px}" +
      "#kidsAccountOverlay[data-g=girl] button:focus-visible{outline-color:#f5d08b}" +
      "#kidsAccountOverlay .kao-title{flex:1;text-align:center;font:600 16px/1.2 system-ui,-apple-system,sans-serif;color:#e5c47d}" +
      "#kidsAccountOverlay[data-g=girl] .kao-title{color:#f5d08b}" +
      "#kidsAccountOverlay iframe{flex:1 1 auto;width:100%;border:0;background:inherit;min-height:0}" +
      "#kidsAccountOverlay .kao-fail{display:none;padding:20px;text-align:center}" +
      "#kidsAccountOverlay.fail .kao-fail{display:block}#kidsAccountOverlay.fail iframe{display:none}" +
      "#kidsAccountOverlay .kao-fail a{color:inherit}";
    document.head.appendChild(st);
  }
  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (text) n.textContent = text;
    return n;
  }
  function open(href) {
    if (root) return;
    var u;
    try { u = new URL(href, location.href); } catch (e) { location.href = href; return; }
    if (u.origin !== location.origin) { location.href = href; return; }
    css();
    opener = document.activeElement;
    var g = gender();
    root = el("div", { id: "kidsAccountOverlay", role: "dialog", "aria-modal": "true", "aria-label": "Eltern-Konto", "data-g": g });
    var bar = el("div", { "class": "kao-bar" });
    backBtn = el("button", { type: "button", "aria-label": "Zurück" }, "\u2039 Zurück");
    var title = el("div", { "class": "kao-title" }, "Eltern-Konto");
    var close = el("button", { type: "button", "aria-label": "Schließen" }, "Schließen");
    bar.appendChild(backBtn); bar.appendChild(title); bar.appendChild(close);
    var fail = el("div", { "class": "kao-fail" });
    fail.appendChild(el("p", {}, "Die Seite lädt gerade nicht. Bitte prüfe die Verbindung."));
    var again = el("a", { href: u.pathname }, "Seite direkt öffnen");
    fail.appendChild(again);
    u.searchParams.set("embed", "1"); u.searchParams.set("g", g);
    frame = el("iframe", { title: "Eltern-Konto", src: u.pathname + u.search, allow: "" });
    root.appendChild(bar); root.appendChild(frame); root.appendChild(fail);
    document.body.appendChild(root);
    requestAnimationFrame(function () { root.classList.add("on"); });
    depth = 0; loaded = false;
    try { history.pushState(Object.assign({}, history.state || {}, { kidsAccountOverlay: true }), "", location.href); } catch (e) { /* ohne Verlauf: nur Schließen-Knopf */ }
    backBtn.addEventListener("click", function () {
      if (history.state && history.state[MARK]) history.back(); else teardown();
    });
    close.addEventListener("click", function () { closeAll(); });
    frame.addEventListener("load", function () { loaded = true; clearTimeout(timer); });
    timer = setTimeout(function () { if (!loaded && root) root.classList.add("fail"); }, 12000);
    setTimeout(function () { try { backBtn.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }, 30);
  }
  function teardown() {
    if (!root) return;
    clearTimeout(timer);
    var r = root; root = null; frame = null; backBtn = null;
    r.classList.remove("on");
    if (r.parentNode) r.parentNode.removeChild(r);
    try { if (opener && opener.focus) opener.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    opener = null;
  }
  /* Schließen: alle Schritte der Kontoseite plus unseren Eintrag aus dem Verlauf nehmen. */
  function closeAll() {
    if (!root) return;
    if (history.state && history.state[MARK]) { try { history.go(-(1 + depth)); return; } catch (e) { /* fallthrough */ } }
    teardown();
  }

  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest("#" + LINK) : null;
    if (!a || !window.history || !history.pushState) return;
    e.preventDefault();
    open(a.getAttribute("href"));
  }, true);

  window.addEventListener("popstate", function () {
    var onOverlay = !!(history.state && history.state[MARK]);
    if (root && !onOverlay) teardown();
    else if (!root && onOverlay) { try { history.back(); } catch (e) { /* ignore */ } }
  });

  window.addEventListener("message", function (e) {
    if (!root || !frame || e.origin !== location.origin || e.source !== frame.contentWindow) return;
    var d = e.data;
    if (!d || d.kidsAccount !== true) return;
    if (d.action === "close") closeAll();
    else if (d.action === "depth") depth = d.n === 1 ? 1 : 0;
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && root) closeAll(); });
})();
