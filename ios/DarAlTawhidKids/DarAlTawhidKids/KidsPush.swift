import Foundation
import UIKit
import UserNotifications
import OneSignalFramework

/// KIDS_PUSH_V1 – parent-controlled reminders for TAWḤĪD KIDS.
///
/// Privacy contract (Kids category, 4+):
/// - Nothing is requested at launch. The iOS permission prompt only appears after a parent
///   passed the parent gate on the website and pressed "Speichern" in the Eltern area.
/// - OneSignal runs with consent required. Consent is only given when a parent switches on
///   "Neue Geschichten" or "Neue Themen". The daily learning reminder is purely local.
/// - No external ID, no e-mail, no name, no location, no in-app messages. Only category tags.
/// - Creator test builds never contact OneSignal (different bundle ID); they get local reminders only.
final class KidsPush: NSObject, UNUserNotificationCenterDelegate {
    static let shared = KidsPush()

    static let oneSignalAppId = "f8d837a0-406a-4a8a-8c6a-e0c2f8bc2766"
    private static let prefsKey = "kids.push.prefs.v1"
    private static let consentKey = "kids.push.remoteConsent.v1"
    private static let learnPrefix = "kids.learn."
    private static let allowedTimes: Set<String> = ["07:30", "12:00", "15:00", "16:00", "16:30", "17:00", "17:30", "18:00", "18:30", "19:00"]

    struct Prefs: Equatable {
        var content = false
        var topics = false
        var learning = false
        var time = "16:30"

        var wantsRemote: Bool { content || topics }
        var any: Bool { content || topics || learning }

        init() {}
        init(_ raw: [String: Any]?) {
            content = raw?["content"] as? Bool == true
            topics = raw?["topics"] as? Bool == true
            learning = raw?["learning"] as? Bool == true
            let t = raw?["time"] as? String ?? "16:30"
            time = KidsPush.allowedTimes.contains(t) ? t : "16:30"
        }
        var dictionary: [String: Any] {
            ["content": content, "topics": topics, "learning": learning, "time": time]
        }
    }

    /// Delivers a reply event to the web page (set by the WKWebView coordinator).
    var replyHandler: ((String) -> Void)?
    /// Opens a Kids URL inside the app (set by the WKWebView coordinator).
    var openHandler: ((URL) -> Void)? {
        didSet {
            if let url = pendingOpenURL, let open = openHandler {
                pendingOpenURL = nil
                DispatchQueue.main.async { open(url) }
            }
        }
    }
    private var pendingOpenURL: URL?
    private var didBootstrap = false
    private var oneSignalStarted = false
    private let clickListener = KidsPushClickListener()

    var prefs: Prefs {
        get { Prefs(UserDefaults.standard.dictionary(forKey: Self.prefsKey)) }
        set { UserDefaults.standard.set(newValue.dictionary, forKey: Self.prefsKey) }
    }

    // MARK: Launch

    func bootstrap(launchOptions: [UIApplication.LaunchOptionsKey: Any]?) {
        guard !didBootstrap else { return }
        didBootstrap = true
        UNUserNotificationCenter.current().delegate = self
#if !KIDS_CREATOR_TEST
        // Only start the SDK on devices where a parent already opted in to remote reminders.
        if UserDefaults.standard.bool(forKey: Self.consentKey) {
            startOneSignal(launchOptions: launchOptions)
        }
#endif
        // Keep the local learning reminders in sync with the stored choice (e.g. after an update).
        scheduleLearning(prefs)
        // KIDS_PRAYER_V1: local prayer-time reminders (device only), refreshed on open and in background.
        KidsPrayer.shared.bootstrap()
    }

#if !KIDS_CREATOR_TEST
    private func startOneSignal(launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil) {
        guard !oneSignalStarted else { return }
        oneSignalStarted = true
        OneSignal.setConsentRequired(true)
        OneSignal.setConsentGiven(true)
#if DEBUG
        OneSignal.Debug.setLogLevel(.LL_WARN)
#else
        OneSignal.Debug.setLogLevel(.LL_NONE)
#endif
        OneSignal.initialize(Self.oneSignalAppId, withLaunchOptions: launchOptions)
        OneSignal.Notifications.addClickListener(clickListener)
    }
#endif

    // MARK: Web bridge

    func handle(_ body: [String: Any]) {
        let action = body["action"] as? String ?? ""
        switch action {
        case "status":
            reply()
        case "enable":
            enable(Prefs(body["prefs"] as? [String: Any]))
        case "disable":
            disableAll()
        case "test":
            sendLocalTest()
        case "prayerStatus", "prayerPlace", "prayerSave", "prayerTest":
            _ = KidsPrayer.shared.handle(action: action, body: body)
        case "openSettings":
            DispatchQueue.main.async {
                if let url = URL(string: UIApplication.openSettingsURLString) {
                    UIApplication.shared.open(url)
                }
            }
        default:
            break
        }
    }

    private func enable(_ new: Prefs) {
        guard new.any else { disableAll(); return }
        UNUserNotificationCenter.current().getNotificationSettings { settings in
            let apply: (Bool) -> Void = { granted in
                DispatchQueue.main.async {
                    guard granted else {
                        self.reply(message: "iOS hat Mitteilungen nicht erlaubt. Ihr könnt das in den iOS-Einstellungen ändern.")
                        return
                    }
                    self.prefs = new
                    self.scheduleLearning(new)
                    self.applyRemote(new)
                    self.reply(message: "Gespeichert. Die Erinnerungen sind eingeschaltet.", saved: true)
                }
            }
            switch settings.authorizationStatus {
            case .authorized, .provisional, .ephemeral:
                apply(true)
            case .denied:
                apply(false)
            default:
                UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound, .badge]) { granted, _ in
                    apply(granted)
                }
            }
        }
    }

    private func applyRemote(_ p: Prefs) {
#if !KIDS_CREATOR_TEST
        if p.wantsRemote {
            UserDefaults.standard.set(true, forKey: Self.consentKey)
            startOneSignal()
            OneSignal.User.addTags([
                "kids_content": p.content ? "1" : "0",
                "kids_topics": p.topics ? "1" : "0",
                "kids_env": "live",
                "kids_lang": "de"
            ])
            OneSignal.User.pushSubscription.optIn()
        } else if oneSignalStarted || UserDefaults.standard.bool(forKey: Self.consentKey) {
            startOneSignal()
            OneSignal.User.addTags(["kids_content": "0", "kids_topics": "0"])
            OneSignal.User.pushSubscription.optOut()
        }
#endif
    }

    private func disableAll() {
        var p = prefs
        p.content = false
        p.topics = false
        p.learning = false
        prefs = p
        scheduleLearning(p)
        applyRemote(p)
        reply(message: "Alle Erinnerungen sind ausgeschaltet.", saved: true)
    }

    private func reply(message: String? = nil, saved: Bool = false) {
        UNUserNotificationCenter.current().getNotificationSettings { settings in
            let permission: String
            switch settings.authorizationStatus {
            case .authorized: permission = "granted"
            case .denied: permission = "denied"
            case .provisional: permission = "provisional"
            case .ephemeral: permission = "ephemeral"
            default: permission = "notDetermined"
            }
            var detail: [String: Any] = [
                "permission": permission,
                "prefs": self.prefs.dictionary,
                "saved": saved
            ]
#if KIDS_CREATOR_TEST
            detail["remote"] = false
#else
            detail["remote"] = self.oneSignalStarted
#endif
            if let message { detail["message"] = message }
            guard let data = try? JSONSerialization.data(withJSONObject: detail),
                  let json = String(data: data, encoding: .utf8) else { return }
            let js = "try{window.dispatchEvent(new CustomEvent('dar-kids-push-native',{detail:\(json)}))}catch(e){}"
            DispatchQueue.main.async { self.replyHandler?(js) }
        }
    }

    // MARK: Local learning reminder

    // KIDS_PUSH_COPY_V1: 1 child-friendly emoji allowed ONLY in these local
    // notification texts (narrow exception to KIDS_NO_SYSTEM_EMOJI; not in the UI).
    private static let learnCopy: [(String, String)] = [
        ("Hallo, kleiner Lernstern 🌟", "Deine Lernakademie freut sich auf dich."),
        ("Zeit für die Lernakademie 📚", "Ein neues Stück Wissen wartet auf dich. Öffne die Lernakademie und lerne weiter."),
        ("Kleine Schritte, großer Lohn 🌱", "Schon ein paar Minuten Lernen machen dein Herz froh."),
        ("Bereit zum Lernen? 📚", "In der Lernakademie wartet heute dein nächstes Thema."),
        ("Weiter geht's! 🌟", "Mach dort weiter, wo du aufgehört hast. Du schaffst das!"),
        ("Wissen ist ein Licht ✨", "Komm in die Lernakademie und entdecke heute etwas Schönes."),
        ("Lernzeit! 📚", "Hör zu, schau hin und lerne etwas Neues über deinen Dīn.")
    ]

    private func scheduleLearning(_ p: Prefs) {
        let center = UNUserNotificationCenter.current()
        let ids = (1...7).map { "\(Self.learnPrefix)\($0)" }
        center.removePendingNotificationRequests(withIdentifiers: ids)
        guard p.learning else { return }
        let parts = p.time.split(separator: ":").compactMap { Int($0) }
        guard parts.count == 2 else { return }
        for weekday in 1...7 {
            let copy = Self.learnCopy[weekday - 1]
            let content = UNMutableNotificationContent()
            content.title = copy.0
            content.body = copy.1
            content.sound = .default
            content.threadIdentifier = "kids.learning"
            content.userInfo = ["kids_local": "learning", "kids_path": "/kids/akademie/index.html"]
            var when = DateComponents()
            when.weekday = weekday
            when.hour = parts[0]
            when.minute = parts[1]
            let trigger = UNCalendarNotificationTrigger(dateMatching: when, repeats: true)
            center.add(UNNotificationRequest(identifier: "\(Self.learnPrefix)\(weekday)", content: content, trigger: trigger))
        }
    }

    private func sendLocalTest() {
        let content = UNMutableNotificationContent()
        content.title = "As-Salāmu ʿalaykum!"
        content.body = "So sehen die Erinnerungen von TAWḤĪD KIDS aus."
        content.sound = .default
        content.userInfo = ["kids_local": "test", "kids_path": "/kids/start"]
        let trigger = UNTimeIntervalNotificationTrigger(timeInterval: 3, repeats: false)
        UNUserNotificationCenter.current().add(
            UNNotificationRequest(identifier: "kids.test.\(UUID().uuidString)", content: content, trigger: trigger)
        )
    }

    // MARK: Opening

    func open(kidsPath raw: String) {
        guard let url = KidsAppShell.urlForPushPath(raw) else { return }
        DispatchQueue.main.async {
            if let open = self.openHandler { open(url) } else { self.pendingOpenURL = url }
        }
    }

    func userNotificationCenter(
        _ center: UNUserNotificationCenter,
        willPresent notification: UNNotification,
        withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void
    ) {
        completionHandler([.banner, .list, .sound])
    }

    func userNotificationCenter(
        _ center: UNUserNotificationCenter,
        didReceive response: UNNotificationResponse,
        withCompletionHandler completionHandler: @escaping () -> Void
    ) {
        let info = response.notification.request.content.userInfo
        // Remote OneSignal taps are handled by KidsPushClickListener; only local ones here.
        if info["kids_local"] != nil, let path = info["kids_path"] as? String {
            open(kidsPath: path)
        }
        completionHandler()
    }
}

final class KidsPushClickListener: NSObject, OSNotificationClickListener {
    func onClick(event: OSNotificationClickEvent) {
        let data = event.notification.additionalData ?? [:]
        if let path = data["kids_path"] as? String {
            KidsPush.shared.open(kidsPath: path)
        }
    }
}

final class KidsAppDelegate: NSObject, UIApplicationDelegate {
    func application(
        _ application: UIApplication,
        didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
    ) -> Bool {
        KidsPush.shared.bootstrap(launchOptions: launchOptions)
        return true
    }
}
