// Isolierter Integrationsentwurf: keine Live-Konfiguration oder Scheduler.
const V16 = "https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js";
const WORKER = "/kids-push/onesignal/OneSignalSDKWorker.js";
const SCOPE = "/kids-push/onesignal/";
const SHARED_ORIGINS = new Set(["https://dar-al-tawhid.de", "https://www.dar-al-tawhid.de"]);
const ADULT = "786d7cd6-0455-4434-ab14-0c10a7bc6b1e";
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

export function eligible({ env, config, parentOpen }) {
  const { location, navigator } = env;
  if (!parentOpen || config?.approved !== true || !uuid.test(config.appId || "") ||
      config.appId.toLowerCase() === ADULT || !location ||
      !location.origin.startsWith("https://") || SHARED_ORIGINS.has(location.origin) ||
      location.origin !== config.origin ||
      !location.pathname.startsWith("/kids/") || !env.isSecureContext ||
      !navigator?.serviceWorker || !env.PushManager || !env.Notification ||
      env.DAR_KIDS_IOS_APP || env.DAR_KIDS_TEST_CONTAINER ||
      /iPad|iPhone|iPod/i.test(navigator.userAgent || "")) return false;
  return true;
}

export function bootstrapBrowserSDK(env) {
  return new Promise((resolve, reject) => {
    let timer;
    function finish(fn, value) { env.clearTimeout(timer); fn(value); }
    (env.OneSignalDeferred ||= []).push(sdk => finish(resolve, sdk));
    const script = env.document.createElement("script");
    script.src = V16;
    script.async = true;
    script.onerror = () => finish(reject, new Error("SDK load failed"));
    timer = env.setTimeout(() => finish(reject, new Error("SDK timed out")), 12000);
    env.document.head.append(script);
  });
}

export function createKidsBrowserPush({ env, config, parentIsOpen, loadSDK = () => bootstrapBrowserSDK(env) }) {
  let process, sdk, pending, ready = false;
  const allowed = () => eligible({ env, config, parentOpen: parentIsOpen() });
  const result = () => {
    const sub = sdk?.User.PushSubscription;
    const optedIn = sub?.optedIn === true && uuid.test(sub.id || "");
    return { status: optedIn ? "subscribed" : env.Notification.permission };
  };
  return {
    // Separate erklärende Eltern-Schaltfläche. Lädt das SDK erst nach Einwilligung.
    prepare() {
      if (!allowed()) return Promise.resolve({ status: "unavailable" });
      return process ||= (async () => {
        if (!sdk) {
          sdk = await loadSDK();
          sdk.setConsentRequired(true);
          await sdk.init({
          appId: config.appId,
          serviceWorkerPath: WORKER,
          serviceWorkerParam: { scope: SCOPE },
          autoResubscribe: false,
          notifyButton: { enable: false },
          welcomeNotification: { disable: true },
          promptOptions: { slidedown: { prompts: [] } }
          });
        }
        if (!allowed()) { process = undefined; return { status: "unavailable" }; }
        await sdk.setConsentGiven(true);
        ready = true;
        return { status: "ready" };
      })().catch(error => { process = undefined; ready = false; throw error; });
    },
    // Direkter zweiter Eltern-Klick, keine automatische Browser-Abfrage.
    enable() {
      if (!allowed() || !sdk || !ready || env.Notification.permission === "denied" ||
          !sdk.Notifications.isPushSupported()) {
        return Promise.resolve({ status: "unavailable" });
      }
      if (!pending) {
        try {
          pending = Promise.resolve(sdk.User.PushSubscription.optIn()).then(result)
            .finally(() => { pending = undefined; });
        } catch (error) { return Promise.reject(error); }
      }
      return pending;
    },
    status() { return allowed() && ready ? result() : { status: "unavailable" }; },
    async disable() {
      if (!allowed() || !sdk) return { status: "unavailable" };
      if (pending) await pending.catch(() => {});
      await sdk.User.PushSubscription.optOut();
      await sdk.setConsentGiven(false);
      process = undefined;
      ready = false;
      return { status: "off" };
    }
  };
}
