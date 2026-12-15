/* DĀR AL TAWḤĪD KIDS · Elternkonto V1 (STAGING)
 * Anmeldung der Eltern per E-Mail-Einmalcode über Supabase Auth (kein Passwort).
 * Kinder sind Profile unter dem Elternkonto. Läuft nur auf Test-Hosts (siehe isEnabledHost).
 * Dieses Modul ist absichtlich NICHT in kids/start.html eingebunden (App-Store-Vertrag: keine Server-Aufrufe).
 * Optional (nur sichtbar, wenn der Provider in Supabase aktiv ist): Mit Apple / Mit Google anmelden.
 *   Web: OAuth-Weiterleitung mit PKCE. iOS-App: Apple nativ (ID-Token), Google über ASWebAuthenticationSession.
 * Der Schlüssel unten ist der öffentliche Publishable/Anon-Key; Schutz erfolgt über RLS und RPCs. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.DarKidsParent = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var SUPABASE_URL = "https://djyfkttjbdraynuxrzno.supabase.co";
  var SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRqeWZrdHRqYmRyYXludXhyem5vIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA4NjE1MTUsImV4cCI6MjA5NjQzNzUxNX0.PUzkuxpJVWeW64nSAVW61KqYDE5k1d4sAir2unXKjxw";
  var STORE_KEY = "dar-kids-parent-session-v1";
  var PKCE_KEY = "dar-kids-parent-pkce-v1";
  var NATIVE_REDIRECT_URL = "daraltawhidkids://auth-callback";
  var PROVIDERS = ["apple", "google"];
  var REDIRECT_URL = "https://dar-al-tawhid.de/kids/eltern-konto.html";
  var AVATARS = ["star", "moon", "book", "palm", "lantern", "heart", "leaf", "sun"];
  var AGE_BANDS = ["4-6", "7-9", "10-12", "13+"];

  function isEnabledHost(hostname) {
    var h = String(hostname || "").toLowerCase();
    return h === "localhost" || h === "127.0.0.1" || /\.workers\.dev$/.test(h)
      || h === "dar-al-tawhid.de" || h === "www.dar-al-tawhid.de";
  }
  function normalizeEmail(v) {
    var e = String(v || "").trim().toLowerCase();
    if (e.length < 5 || e.length > 254) return "";
    return /^[^\s@<>()"',;:\\]+@[^\s@<>()"',;:\\]+\.[a-z0-9-]{2,}$/i.test(e) ? e : "";
  }
  function normalizeCode(v) { return String(v || "").replace(/\s+/g, ""); }
  function validCode(c) { return /^[0-9]{6,10}$/.test(c); }
  function cleanName(v) { return String(v || "").replace(/\s+/g, " ").trim(); }


  function b64url(bytes) {
    var bin = "", i;
    for (i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    var b = typeof btoa === "function" ? btoa(bin) : Buffer.from(bin, "binary").toString("base64");
    return b.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function randomBytes(n) {
    var a = new Uint8Array(n);
    (globalThis.crypto || {}).getRandomValues ? globalThis.crypto.getRandomValues(a) : (function () { throw new Error("no_crypto"); })();
    return a;
  }
  async function sha256(bytesOrString) {
    var data = typeof bytesOrString === "string" ? new TextEncoder().encode(bytesOrString) : bytesOrString;
    return new Uint8Array(await globalThis.crypto.subtle.digest("SHA-256", data));
  }
  function hex(bytes) { return Array.prototype.map.call(bytes, function (b) { return (b < 16 ? "0" : "") + b.toString(16); }).join(""); }
  /* PKCE: verifier bleibt im Gerät, an Supabase geht nur der Hash. */
  async function newPkce() {
    var verifier = b64url(randomBytes(48));
    return { verifier: verifier, challenge: b64url(await sha256(verifier)) };
  }

  function create(opts) {
    opts = opts || {};
    var f = opts.fetch || (typeof fetch === "function" ? fetch.bind(globalThis) : null);
    var store = opts.storage || null;
    var url = opts.url || SUPABASE_URL;
    var key = opts.key || SUPABASE_KEY;
    var now = opts.now || function () { return Date.now(); };
    var session = null;
    var lastRequestAt = 0;

    function load() {
      if (session || !store) return session;
      try { session = JSON.parse(store.getItem(STORE_KEY) || "null"); } catch (e) { session = null; }
      return session;
    }
    function save(s) {
      session = s;
      if (!store) return;
      try { if (s) store.setItem(STORE_KEY, JSON.stringify(s)); else store.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
    }
    function toSession(j) {
      if (!j || !j.access_token || !j.refresh_token) return null;
      return {
        access_token: j.access_token,
        refresh_token: j.refresh_token,
        expires_at: now() + Math.max(60, Number(j.expires_in || 3600)) * 1000,
        email: (j.user && j.user.email) || ""
      };
    }
    async function http(method, path, body, token) {
      if (!f) return { status: 0, json: null };
      var headers = { apikey: key, "Content-Type": "application/json" };
      headers.Authorization = "Bearer " + (token || key);
      var res;
      try {
        res = await f(url + path, { method: method, headers: headers, body: body == null ? undefined : JSON.stringify(body) });
      } catch (e) { return { status: 0, json: null }; }
      var j = null;
      try { j = await res.json(); } catch (e) { j = null; }
      return { status: res.status, json: j };
    }
    async function freshToken() {
      var s = load();
      if (!s) return null;
      if (s.expires_at - now() > 60000) return s.access_token;
      var r = await http("POST", "/auth/v1/token?grant_type=refresh_token", { refresh_token: s.refresh_token });
      var ns = r.status === 200 ? toSession(r.json) : null;
      if (!ns) { save(null); return null; }
      if (!ns.email) ns.email = s.email;
      save(ns);
      return ns.access_token;
    }
    async function authed(method, path, body, extra) {
      var t = await freshToken();
      if (!t) return { status: 401, json: null };
      var headers = { apikey: key, Authorization: "Bearer " + t, "Content-Type": "application/json" };
      if (extra) Object.keys(extra).forEach(function (k) { headers[k] = extra[k]; });
      var res;
      try { res = await f(url + path, { method: method, headers: headers, body: body == null ? undefined : JSON.stringify(body) }); }
      catch (e) { return { status: 0, json: null }; }
      var j = null;
      try { j = await res.json(); } catch (e) { j = null; }
      return { status: res.status, json: j };
    }

    return {
      isLoggedIn: function () { return !!load(); },
      email: function () { var s = load(); return s ? s.email : ""; },
      /* Neutral: gleiche Antwort, egal ob die Adresse schon ein Konto hat. */
      requestCode: async function (emailRaw) {
        var email = normalizeEmail(emailRaw);
        if (!email) return { ok: false, error: "invalid_email" };
        if (now() - lastRequestAt < 45000) return { ok: false, error: "wait" };
        lastRequestAt = now();
        var r = await http("POST", "/auth/v1/otp?redirect_to=" + encodeURIComponent(opts.redirectTo || REDIRECT_URL), { email: email, create_user: true });
        var code = (r.json && (r.json.error_code || r.json.code)) || "";
        if (r.status === 0) return { ok: false, error: "network" };
        if (r.status === 429 || /rate_limit/.test(String(code))) return { ok: false, error: "rate_limited" };
        if (code === "email_address_invalid") return { ok: false, error: "invalid_email" };
        // Versand nicht möglich (z. B. Mailserver noch nicht eingerichtet): ehrlich melden, ohne Kontoexistenz zu verraten
        if (r.status >= 500 || code === "email_address_not_authorized" || /smtp|email_send/i.test(String(code))) return { ok: false, error: "send_failed" };
        return { ok: true };
      },
      verifyCode: async function (emailRaw, codeRaw) {
        var email = normalizeEmail(emailRaw), code = normalizeCode(codeRaw);
        if (!email || !validCode(code)) return { ok: false, error: "invalid_code" };
        var r = await http("POST", "/auth/v1/verify", { type: "email", email: email, token: code });
        if (r.status === 0) return { ok: false, error: "network" };
        if (r.status === 429) return { ok: false, error: "rate_limited" };
        var s = r.status === 200 ? toSession(r.json) : null;
        if (!s) return { ok: false, error: "invalid_code" };
        if (!s.email) s.email = email;
        save(s);
        return { ok: true };
      },
      /* Rückkehr über den Anmeldelink aus der E-Mail: #access_token=...&refresh_token=... */
      consumeRedirect: function (hash) {
        var h = String(hash || "").replace(/^#/, "");
        if (!h) return { ok: false, error: "none" };
        var q = {};
        h.split("&").forEach(function (kv) { var i = kv.indexOf("="); if (i > 0) q[decodeURIComponent(kv.slice(0, i))] = decodeURIComponent(kv.slice(i + 1).replace(/\+/g, " ")); });
        if (q.error || q.error_code) return { ok: false, error: q.error_code === "otp_expired" ? "link_expired" : "invalid_code" };
        if (!q.access_token || !q.refresh_token) return { ok: false, error: "none" };
        var s = toSession({ access_token: q.access_token, refresh_token: q.refresh_token, expires_in: q.expires_in });
        if (!s) return { ok: false, error: "invalid_code" };
        s.email = emailFromToken(q.access_token);
        save(s);
        return { ok: true };
      },
      /* Welche Anmeldearten hat Supabase aktiv? (öffentlicher Endpunkt, keine Geheimnisse) */
      providers: async function () {
        var r = await http("GET", "/auth/v1/settings");
        var ext = (r.status === 200 && r.json && r.json.external) || {};
        return { apple: ext.apple === true, google: ext.google === true };
      },
      /* Startet OAuth (Apple/Google) per Weiterleitung. native=true: Rücksprung über das App-Schema. */
      oauthStart: async function (provider, o) {
        if (PROVIDERS.indexOf(provider) < 0) return { ok: false, error: "provider" };
        o = o || {};
        var pk;
        try { pk = await newPkce(); } catch (e) { return { ok: false, error: "crypto" }; }
        var redirect = o.native ? NATIVE_REDIRECT_URL : (opts.redirectTo || REDIRECT_URL);
        if (store) { try { store.setItem(PKCE_KEY, JSON.stringify({ v: pk.verifier, p: provider, t: now() })); } catch (e) { return { ok: false, error: "storage" }; } }
        var q = "provider=" + provider + "&redirect_to=" + encodeURIComponent(redirect)
          + "&flow_type=pkce&code_challenge=" + pk.challenge + "&code_challenge_method=s256";
        return { ok: true, url: url + "/auth/v1/authorize?" + q, verifier: pk.verifier };
      },
      /* Rückkehr mit ?code=... (PKCE) oder native Callback-URL */
      consumeCode: async function (searchOrUrl) {
        var raw = String(searchOrUrl || "");
        var qs = raw.indexOf("?") >= 0 ? raw.slice(raw.indexOf("?") + 1) : raw.replace(/^\?/, "");
        qs = qs.split("#")[0];
        var q = {};
        qs.split("&").forEach(function (kv) { if (!kv) return; var i = kv.indexOf("="); var k = i > 0 ? kv.slice(0, i) : kv; var v = i > 0 ? kv.slice(i + 1) : ""; try { q[decodeURIComponent(k)] = decodeURIComponent(v.replace(/\+/g, " ")); } catch (e) { /* ignore */ } });
        if (q.error || q.error_code) return { ok: false, error: q.error === "access_denied" ? "cancelled" : "oauth_failed" };
        if (!q.code) return { ok: false, error: "none" };
        var saved = null;
        try { saved = JSON.parse((store && store.getItem(PKCE_KEY)) || "null"); } catch (e) { saved = null; }
        if (!saved || !saved.v || now() - Number(saved.t || 0) > 15 * 60 * 1000) { if (store) { try { store.removeItem(PKCE_KEY); } catch (e) { /* ignore */ } } return { ok: false, error: "oauth_failed" }; }
        var r = await http("POST", "/auth/v1/token?grant_type=pkce", { auth_code: q.code, code_verifier: saved.v });
        if (store) { try { store.removeItem(PKCE_KEY); } catch (e) { /* ignore */ } }
        if (r.status === 0) return { ok: false, error: "network" };
        var s = r.status === 200 ? toSession(r.json) : null;
        if (!s) return { ok: false, error: "oauth_failed" };
        if (!s.email) s.email = emailFromToken(s.access_token);
        save(s);
        return { ok: true };
      },
      /* Apple nativ in der iOS-App: ID-Token + Roh-Nonce an Supabase übergeben. */
      signInWithIdToken: async function (provider, idToken, nonce) {
        if (PROVIDERS.indexOf(provider) < 0 || !idToken) return { ok: false, error: "provider" };
        var r = await http("POST", "/auth/v1/token?grant_type=id_token", { provider: provider, id_token: String(idToken), nonce: String(nonce || "") });
        if (r.status === 0) return { ok: false, error: "network" };
        var s = r.status === 200 ? toSession(r.json) : null;
        if (!s) return { ok: false, error: "oauth_failed" };
        if (!s.email) s.email = emailFromToken(s.access_token);
        save(s);
        return { ok: true };
      },
      newNonce: async function () {
        var raw = b64url(randomBytes(32));
        return { raw: raw, hashed: hex(await sha256(raw)) };
      },
      signOut: async function () {
        var s = load();
        if (s) await http("POST", "/auth/v1/logout", null, s.access_token);
        save(null);
        return { ok: true };
      },
      // Only the isolated Creator host requests draft reading rows; RLS authorizes the owner.
      loadCreatorReading: async function () {
        if(typeof location==="undefined" || location.hostname!=="dar-al-tawhid-kids-creator.sero91ak.workers.dev") return {ok:false,error:"host"};
        var t=await freshToken();
        if(!t) return {ok:false,error:"session"};
        var r;
        try {
          r=await f(url+"/rest/v1/kids_creator_reading_v1?select=position,payload&release_id=eq.017&order=position.asc",{
            method:"GET",headers:{apikey:key,Authorization:"Bearer "+t},cache:"no-store"
          });
          if(r.status===401)return {ok:false,error:"session"};
          if(r.status!==200)return {ok:false,error:"server"};
          var rows=await r.json();
          if(!Array.isArray(rows))return {ok:false,error:"server"};
          if(!rows.length)return {ok:false,error:"owner"};
          if(rows.length!==19||rows.some(function(row,i){return row.position!==i+1||!row.payload;}))return {ok:false,error:"incomplete"};
          return {ok:true,items:rows.map(function(row){return row.payload;})};
        }catch(e){return {ok:false,error:"network"};}
      },
      listChildren: async function () {
        var r = await authed("GET", "/rest/v1/kids_children?select=id,display_name,avatar,age_band,created_at&order=created_at.asc");
        if (r.status === 401) return { ok: false, error: "session" };
        if (r.status !== 200 || !Array.isArray(r.json)) return { ok: false, error: "server" };
        return { ok: true, children: r.json };
      },
      addChild: async function (c) {
        var name = cleanName(c && c.display_name);
        var avatar = AVATARS.indexOf(c && c.avatar) >= 0 ? c.avatar : "star";
        var age = AGE_BANDS.indexOf(c && c.age_band) >= 0 ? c.age_band : "7-9";
        if (name.length < 1 || name.length > 24) return { ok: false, error: "invalid_name" };
        var s = load();
        if (!s) return { ok: false, error: "session" };
        var uid = userIdFromToken(s.access_token);
        var r = await authed("POST", "/rest/v1/kids_children", { parent_id: uid, display_name: name, avatar: avatar, age_band: age }, { Prefer: "return=representation" });
        if (r.status === 401) return { ok: false, error: "session" };
        if (r.status === 201) return { ok: true, child: Array.isArray(r.json) ? r.json[0] : r.json };
        var msg = JSON.stringify(r.json || {});
        if (/child_limit/.test(msg)) return { ok: false, error: "limit" };
        if (r.status === 409 || /duplicate|unique/.test(msg)) return { ok: false, error: "duplicate" };
        return { ok: false, error: "server" };
      },
      deleteChild: async function (id) {
        if (!/^[0-9a-f-]{36}$/i.test(String(id || ""))) return { ok: false, error: "invalid" };
        var r = await authed("DELETE", "/rest/v1/kids_children?id=eq." + id);
        if (r.status === 401) return { ok: false, error: "session" };
        return r.status === 204 || r.status === 200 ? { ok: true } : { ok: false, error: "server" };
      },
      /* Löscht Elternkonto, E-Mail-Zuordnung und alle Kinderprofile serverseitig. */
      deleteAccount: async function () {
        var r = await authed("POST", "/rest/v1/rpc/kids_delete_my_account", {});
        if (r.status === 401) return { ok: false, error: "session" };
        if (r.status === 200 && r.json && r.json.ok === true) { save(null); return { ok: true }; }
        return { ok: false, error: "server" };
      }
    };
  }
  function tokenPayload(t) {
    try {
      var p = String(t).split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
      while (p.length % 4) p += "=";
      var json = typeof atob === "function" ? decodeURIComponent(escape(atob(p))) : Buffer.from(p, "base64").toString("utf8");
      return JSON.parse(json) || {};
    } catch (e) { return {}; }
  }
  function emailFromToken(t) { return String(tokenPayload(t).email || ""); }
  function userIdFromToken(t) { return tokenPayload(t).sub || null; }
  return { REDIRECT_URL: REDIRECT_URL, NATIVE_REDIRECT_URL: NATIVE_REDIRECT_URL, create: create, isEnabledHost: isEnabledHost, normalizeEmail: normalizeEmail, AVATARS: AVATARS, AGE_BANDS: AGE_BANDS };
});
