/* KIDS_PUSH_V1: Kids pushes go ONLY to the separate OneSignal app "TAWḤĪD KIDS" (iOS Kids app),
   never to the adult DĀR AL TAWḤĪD app. Audience = parents who switched the category on (tags). */
const DEFAULT_APP_ID = "f8d837a0-406a-4a8a-8c6a-e0c2f8bc2766";

function key(env) {
  // Own key for the Kids app; the adult app key must never be used here.
  return String(env.ONESIGNAL_KIDS_API_KEY || "")
    .replace(/\s+/g, "")
    .trim();
}

function appId(env) {
  return String(env.ONESIGNAL_KIDS_APP_ID || DEFAULT_APP_ID).trim();
}

function kidsBase(env) {
  return String(env.KIDS_APP_URL || "https://dar-al-tawhid.de/kids/start").replace(/\/$/, "");
}

function ageGroupsFor(item) {
  const groups = [
    { label: "4–5", min: 4, max: 5 },
    { label: "6–8", min: 6, max: 8 },
    { label: "9–10", min: 9, max: 10 }
  ];
  return groups.filter((g) => Number(item?.ageMin || 0) <= g.max && Number(item?.ageMax || 99) >= g.min).map((g) => g.label);
}

async function uuid(seed) {
  const bytes = new TextEncoder().encode(String(seed || ""));
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  const hex = [...digest.slice(0, 16)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    "5" + hex.slice(13, 16),
    ((parseInt(hex.slice(16, 18), 16) & 0x3f) | 0x80).toString(16).padStart(2, "0") + hex.slice(18, 20),
    hex.slice(20, 32)
  ].join("-");
}

function copyFor(item) {
  const kind = String(item?.kind || "story");
  /* KIDS_PUSH_COPY_V1: 1 child-friendly emoji in the notification title only
     (narrow exception to KIDS_NO_SYSTEM_EMOJI; not used in the Kids UI). */
  const titleMap = {
    story: "Eine neue Geschichte ist da 📖",
    quiz: "Ein neues Quiz wartet auf dich 🌟",
    game: "Ein neues Spiel ist da 🎯",
    lesson: "Neues Thema in der Lernakademie 📚"
  };
  const name = String(item?.title || "").trim();
  return {
    title: String(item?.push?.title || titleMap[kind] || "Etwas Neues bei TAWḤĪD KIDS").trim(),
    body: String(item?.push?.body || (name ? `${name} – schau gleich rein!` : "Etwas Neues wartet auf dich.")).trim()
  };
}

function launchUrl(env, item) {
  const u = new URL(kidsBase(env));
  u.searchParams.set("content", String(item?.id || ""));
  u.searchParams.set("kind", String(item?.kind || "story"));
  if (item?.kind === "story") u.searchParams.set("view", "stories");
  if (item?.kind === "quiz") u.searchParams.set("view", "quiz");
  if (item?.kind === "game") u.searchParams.set("view", "games");
  return u.toString();
}

function categoryTag(item) {
  return String(item?.kind || "story") === "lesson" ? "kids_topics" : "kids_content";
}

function audienceFilters(item) {
  // The iOS Kids app sets kids_content / kids_topics = "1" only after a parent opted in.
  return [
    { field: "tag", key: categoryTag(item), relation: "=", value: "1" },
    { operator: "AND" },
    { field: "tag", key: "kids_env", relation: "=", value: "live" }
  ];
}

function kidsPath(env, item) {
  const u = new URL(launchUrl(env, item));
  return u.pathname + u.search;
}

export async function sendKidsContentPush(env, item) {
  if (!item || item?.push?.enabled === false) {
    return { sent: false, skipped: true, reason: "Push für diesen Inhalt deaktiviert" };
  }
  const apiKey = key(env);
  if (!apiKey) return { sent: false, skipped: true, reason: "OneSignal API-Key fehlt" };
  const id = appId(env);
  if (!id) return { sent: false, skipped: true, reason: "OneSignal App-ID fehlt" };

  const copy = copyFor(item);
  const url = launchUrl(env, item);
  const seed = `kids-content:${item.id}:r${item.publishedRevision || item.revision || 1}`;
  const payload = {
    app_id: id,
    target_channel: "push",
    filters: audienceFilters(item),
    headings: { de: copy.title, en: copy.title },
    contents: { de: copy.body, en: copy.body },
    // No `url`: OneSignal would open Safari. The app opens data.kids_path inside the Kids shell.
    data: {
      type: "kids_content",
      kids_path: kidsPath(env, item),
      contentId: item.id,
      kind: item.kind,
      title: item.title,
      ageMin: item.ageMin,
      ageMax: item.ageMax,
      url,
      publishedAt: item.publishedAt
    },
    idempotency_key: await uuid(seed),
    ios_interruption_level: "active",
    ios_sound: "default",
    thread_id: "kids." + (categoryTag(item) === "kids_topics" ? "topics" : "content"),
    name: `kids-content-${item.id}-r${item.publishedRevision || item.revision || 1}`
  };

  const res = await fetch("https://api.onesignal.com/notifications?c=push", {
    method: "POST",
    headers: {
      Authorization: `Key ${apiKey}`,
      "Content-Type": "application/json",
      Accept: "application/json"
    },
    body: JSON.stringify(payload)
  });
  const data = await res.json().catch(() => ({}));
  const recipients = Number(data?.recipients || 0);
  const notificationId = String(data?.id || "").trim();
  const errors = data?.errors || null;
  const sent = res.ok && Boolean(notificationId) && recipients > 0;
  return {
    sent,
    prepared: true,
    httpStatus: res.status,
    recipients,
    notificationId,
    url,
    filters: payload.filters,
    errors,
    reason: sent ? "" : (errors ? JSON.stringify(errors) : recipients === 0 ? "Keine passende Kids-Push-Zielgruppe" : `OneSignal ${res.status}`)
  };
}

export function kidsPushPreview(env, item) {
  const copy = copyFor(item);
  return {
    ...copy,
    url: launchUrl(env, item),
    ageGroups: ageGroupsFor(item),
    filters: audienceFilters(item)
  };
}
