import Foundation
import UIKit
import UserNotifications
import BackgroundTasks

/// KIDS_PRAYER_V1 – prayer-time reminders for TAWḤĪD KIDS, entirely on the device.
///
/// Privacy contract:
/// - Local notifications only (UNUserNotificationCenter). Nothing is sent to any server or push service.
/// - The place (rounded coordinates, time zone, city label) and the choices stay in UserDefaults.
/// - Times come from KidsPrayerEngine (same maths as the main app), no third-party request.
/// - The iOS permission prompt only appears after a parent saved in the Eltern area.
final class KidsPrayer {
    static let shared = KidsPrayer()

    private static let prefsKey = "kids.prayer.prefs.v1"
    private static let placeKey = "kids.prayer.place.v1"
    private static let idPrefix = "kids.prayer."
    static let refreshTaskId = "kids.prayer.refresh"
    /// iOS keeps at most 64 pending local notifications per app; 7 belong to the learning reminder.
    private static let budget = 50
    private static let horizonDays = 14

    struct Prefs: Equatable {
        var enabled: [String: Bool] = Dictionary(uniqueKeysWithValues: KidsPrayerEngine.keys.map { ($0, false) })
        var advance = 0
        var any: Bool { enabled.values.contains(true) }

        init() {}
        init(_ raw: [String: Any]?) {
            for key in KidsPrayerEngine.keys { enabled[key] = raw?[key] as? Bool == true }
            let a = (raw?["advance"] as? Int) ?? Int((raw?["advance"] as? Double) ?? 0)
            advance = [0, 5, 10, 15].contains(a) ? a : 0
        }
        var dictionary: [String: Any] {
            var d: [String: Any] = ["advance": advance]
            for key in KidsPrayerEngine.keys { d[key] = enabled[key] == true }
            return d
        }
    }

    struct Place: Equatable {
        var lat: Double
        var lon: Double
        var tz: String
        var name: String
        var angle: Double
        var asr: Double

        init?(_ raw: [String: Any]?) {
            guard let raw,
                  let lat = (raw["lat"] as? NSNumber)?.doubleValue,
                  let lon = (raw["lon"] as? NSNumber)?.doubleValue,
                  lat.isFinite, lon.isFinite, abs(lat) <= 90, abs(lon) <= 180,
                  let tz = raw["tz"] as? String, TimeZone(identifier: tz) != nil else { return nil }
            self.lat = (lat * 1000).rounded() / 1000
            self.lon = (lon * 1000).rounded() / 1000
            self.tz = tz
            self.name = String(((raw["name"] as? String) ?? "").prefix(80))
            let a = (raw["angle"] as? NSNumber)?.doubleValue ?? 12
            self.angle = (10...20).contains(a) ? a : 12
            let f = (raw["asr"] as? NSNumber)?.doubleValue ?? 1
            self.asr = f == 2 ? 2 : 1
        }
        var timeZone: TimeZone { TimeZone(identifier: tz) ?? .current }
        var dictionary: [String: Any] {
            ["lat": lat, "lon": lon, "tz": tz, "name": name, "angle": angle, "asr": asr]
        }
    }

    private static let display: [String: (name: String, label: String)] = [
        "fajr": ("Fajr", "Morgengebet"),
        "dhuhr": ("Dhuhr", "Mittagsgebet"),
        "asr": ("ʿAṣr", "Nachmittagsgebet"),
        "maghrib": ("Maghrib", "Abendgebet"),
        "isha": ("ʿIshāʾ", "Nachtgebet")
    ]
    // MARK: Notification copy (ages 6–7)
    //
    // KIDS_PRAYER_COPY_V1: a narrow, documented exception to KIDS_NO_SYSTEM_EMOJI.
    // 1–2 child-friendly Unicode emojis are allowed ONLY in these notification
    // texts (not in the Kids UI). Emojis: Fajr 🌤️, Dhuhr ☀️, ʿAṣr 🌞 (sun with rays,
    // distinct from Fajr on iOS), Maghrib 🌥️, ʿIshāʾ 🌙. Address the child alone;
    // the app does not pray with the child. Three variants rotate by local day so a
    // reschedule does not shuffle the wording. No invented ḥadīth: simple
    // encouragement (Wuḍūʾ, Gebetsmatte, together). `{min}` becomes
    // "5 Minuten" / "1 Minute".

    struct NoticeCopy {
        let title: String
        let body: String
    }

    private static let nowCopy: [String: [(String, String)]] = [
        "fajr": [
            ("Zeit für Fajr 🌤️", "Das Morgengebet beginnt jetzt. Mach Wuḍūʾ und komm zur Gebetsmatte. 🕌"),
            ("Fajr ist da 🌤️", "Der neue Tag beginnt mit dem Gebet. Mach Wuḍūʾ und bete Fajr. 🤲"),
            ("Komm zum Morgengebet 🌤️", "Steh auf, mach Wuḍūʾ und komm zur Gebetsmatte.")
        ],
        "dhuhr": [
            ("Zeit für Dhuhr ☀️", "Das Mittagsgebet beginnt jetzt. Mach Wuḍūʾ und komm zur Gebetsmatte. 🕌"),
            ("Dhuhr ist da ☀️", "Eine kleine Pause für das Gebet. Mach Wuḍūʾ und bete Dhuhr. 🤲"),
            ("Komm zum Mittagsgebet ☀️", "Die Sonne steht hoch. Mach Wuḍūʾ und bete Dhuhr.")
        ],
        "asr": [
            ("Zeit für ʿAṣr 🌞", "Das Nachmittagsgebet beginnt jetzt. Mach Wuḍūʾ und komm zur Gebetsmatte. 🕌"),
            ("ʿAṣr ist da 🌞", "Mach Wuḍūʾ und bete ʿAṣr, bevor der Abend kommt. 🤲"),
            ("Komm zum Nachmittagsgebet 🌞", "Mach Wuḍūʾ und bete ʿAṣr. Eine schöne Pause am Nachmittag.")
        ],
        "maghrib": [
            ("Zeit für Maghrib 🌥️", "Die Sonne ist untergegangen. Mach Wuḍūʾ und komm zur Gebetsmatte. 🕌"),
            ("Maghrib ist da 🌥️", "Das Abendgebet beginnt jetzt. Mach Wuḍūʾ und bete Maghrib. 🤲"),
            ("Komm zum Abendgebet 🌥️", "Der Tag geht zu Ende. Mach Wuḍūʾ und bete Maghrib.")
        ],
        "isha": [
            ("Zeit für ʿIshāʾ 🌙", "Das Nachtgebet beginnt jetzt. Mach Wuḍūʾ und komm zur Gebetsmatte. 🕌"),
            ("ʿIshāʾ ist da 🌙", "Bevor du schlafen gehst, mach Wuḍūʾ und bete ʿIshāʾ. 🤲"),
            ("Komm zum Nachtgebet 🌙", "Mach Wuḍūʾ und bete ʿIshāʾ. Danach kannst du ruhig schlafen.")
        ]
    ]

    private static let beforeCopy: [String: [(String, String)]] = [
        "fajr": [
            ("Gleich ist Fajr 🌤️", "In {min} beginnt das Morgengebet. Mach schon Wuḍūʾ, dann bist du bereit. 🕌"),
            ("Bald ist Fajr 🌤️", "In {min} ist Zeit für das Morgengebet. Werd langsam wach und mach dich bereit. 🤲"),
            ("Fajr kommt gleich 🌤️", "Noch {min} bis zum Morgengebet. Leg deine Gebetsmatte schon bereit.")
        ],
        "dhuhr": [
            ("Gleich ist Dhuhr ☀️", "In {min} beginnt das Mittagsgebet. Mach schon Wuḍūʾ, dann bist du bereit. 🕌"),
            ("Bald ist Dhuhr ☀️", "In {min} ist Zeit für das Mittagsgebet. Leg deine Gebetsmatte bereit. 🤲"),
            ("Dhuhr kommt gleich ☀️", "Noch {min} bis zum Mittagsgebet. Komm, mach dich bereit.")
        ],
        "asr": [
            ("Gleich ist ʿAṣr 🌞", "In {min} beginnt das Nachmittagsgebet. Mach schon Wuḍūʾ, dann bist du bereit. 🕌"),
            ("Bald ist ʿAṣr 🌞", "In {min} ist Zeit für das Nachmittagsgebet. Leg deine Gebetsmatte bereit. 🤲"),
            ("ʿAṣr kommt gleich 🌞", "Noch {min} bis zum Nachmittagsgebet. Komm, mach dich bereit.")
        ],
        "maghrib": [
            ("Gleich ist Maghrib 🌥️", "In {min} geht die Sonne unter und Maghrib beginnt. Mach schon Wuḍūʾ. 🕌"),
            ("Bald ist Maghrib 🌥️", "In {min} beginnt das Abendgebet. Leg deine Gebetsmatte bereit. 🤲"),
            ("Maghrib kommt gleich 🌥️", "Noch {min} bis zum Abendgebet. Komm, mach dich bereit.")
        ],
        "isha": [
            ("Gleich ist ʿIshāʾ 🌙", "In {min} beginnt das Nachtgebet. Mach schon Wuḍūʾ, dann bist du bereit. 🕌"),
            ("Bald ist ʿIshāʾ 🌙", "In {min} ist Zeit für das Nachtgebet. Leg deine Gebetsmatte bereit. 🤲"),
            ("ʿIshāʾ kommt gleich 🌙", "Noch {min} bis zum Nachtgebet. Danach darfst du schlafen.")
        ]
    ]

    static func notice(for key: String, before advance: Int?, on day: KidsPrayerEngine.LocalDay) -> NoticeCopy {
        let bank = (advance != nil ? beforeCopy[key] : nowCopy[key]) ?? []
        guard !bank.isEmpty else { return NoticeCopy(title: "", body: "") }
        let idx = variantIndex(day: day, key: key) % bank.count
        var body = bank[idx].1
        if let n = advance {
            body = body.replacingOccurrences(of: "{min}", with: n == 1 ? "1 Minute" : "\(n) Minuten")
        }
        return NoticeCopy(title: bank[idx].0, body: body)
    }

    /// Stable per local day and prayer, so refreshing the schedule keeps the same wording.
    private static func variantIndex(day: KidsPrayerEngine.LocalDay, key: String) -> Int {
        let salt = KidsPrayerEngine.keys.firstIndex(of: key) ?? 0
        return abs(day.year * 400 + day.month * 32 + day.day + salt * 3)
    }


    var prefs: Prefs {
        get { Prefs(UserDefaults.standard.dictionary(forKey: Self.prefsKey)) }
        set { UserDefaults.standard.set(newValue.dictionary, forKey: Self.prefsKey) }
    }
    var place: Place? {
        get { Place(UserDefaults.standard.dictionary(forKey: Self.placeKey)) }
        set {
            if let newValue { UserDefaults.standard.set(newValue.dictionary, forKey: Self.placeKey) }
            else { UserDefaults.standard.removeObject(forKey: Self.placeKey) }
        }
    }

    private let queue = DispatchQueue(label: "kids.prayer.schedule")
    private var observing = false

    // MARK: Lifecycle

    /// Called from the app delegate. Registers the background refresh and the foreground refresh.
    func bootstrap() {
        guard !observing else { return }
        observing = true
        registerBackgroundRefresh()
        NotificationCenter.default.addObserver(forName: UIApplication.didBecomeActiveNotification, object: nil, queue: .main) { [weak self] _ in
            self?.reschedule()
        }
        NotificationCenter.default.addObserver(forName: UIApplication.didEnterBackgroundNotification, object: nil, queue: .main) { [weak self] _ in
            self?.scheduleBackgroundRefresh()
        }
        reschedule()
#if DEBUG
        if CommandLine.arguments.contains("-KidsPrayerSelfTest") { selfTest() }
#endif
    }

#if DEBUG
    /// Debug builds only, launch argument -KidsPrayerSelfTest. Prints what would be scheduled for
    /// Meckenheim (all five prayers, 5 min before) and schedules ONE reminder about a minute ahead.
    /// Persists nothing: the stored choices and the real pending reminders stay untouched.
    private func selfTest() {
        var p = Prefs()
        for key in KidsPrayerEngine.keys { p.enabled[key] = true }
        p.advance = 5
        guard let place = Place(["lat": 50.629, "lon": 7.026, "tz": "Europe/Berlin", "name": "Meckenheim"]) else { return }
        let requests = Self.buildRequests(prefs: p, place: place, from: Date())
        print("KIDSPRAYER requests-built=\(requests.count) budget=\(Self.budget)")
        for r in requests.prefix(12) {
            let t = (r.trigger as? UNCalendarNotificationTrigger)?.dateComponents
            print("KIDSPRAYER \(t?.year ?? 0)-\(t?.month ?? 0)-\(t?.day ?? 0) \(String(format: "%02d:%02d", t?.hour ?? 0, t?.minute ?? 0)) | \(r.content.title) | \(r.content.body)")
        }
        UNUserNotificationCenter.current().getNotificationSettings { s in
            print("KIDSPRAYER authorization=\(s.authorizationStatus.rawValue)")
            self.sendTest()
            print("KIDSPRAYER test reminder requested for ~60 s ahead at \(Date())")
        }
    }
#endif

    private func registerBackgroundRefresh() {
        // Registering an identifier that is not in Info.plist raises an exception, so check first.
        let ids = Bundle.main.object(forInfoDictionaryKey: "BGTaskSchedulerPermittedIdentifiers") as? [String] ?? []
        guard ids.contains(Self.refreshTaskId) else { return }
        BGTaskScheduler.shared.register(forTaskWithIdentifier: Self.refreshTaskId, using: nil) { [weak self] task in
            guard let self else { task.setTaskCompleted(success: false); return }
            self.scheduleBackgroundRefresh()
            task.expirationHandler = { }
            self.reschedule { task.setTaskCompleted(success: true) }
        }
    }

    private func scheduleBackgroundRefresh() {
        let ids = Bundle.main.object(forInfoDictionaryKey: "BGTaskSchedulerPermittedIdentifiers") as? [String] ?? []
        guard ids.contains(Self.refreshTaskId), prefs.any else { return }
        let request = BGAppRefreshTaskRequest(identifier: Self.refreshTaskId)
        request.earliestBeginDate = Date(timeIntervalSinceNow: 12 * 3600)
        try? BGTaskScheduler.shared.submit(request)
    }

    // MARK: Web bridge

    func handle(action: String, body: [String: Any]) -> Bool {
        switch action {
        case "prayerStatus":
            reply()
        case "prayerPlace":
            if let p = Place(body["place"] as? [String: Any]) {
                place = p
                reschedule { self.reply() }
            }
        case "prayerSave":
            save(Prefs(body["prefs"] as? [String: Any]), place: Place(body["place"] as? [String: Any]))
        case "prayerTest":
            sendTest()
        default:
            return false
        }
        return true
    }

    private func save(_ new: Prefs, place newPlace: Place?) {
        if let newPlace { place = newPlace }
        guard new.any else {
            prefs = new
            reschedule { self.reply(message: "Alle Gebetszeiten-Erinnerungen sind ausgeschaltet.", saved: true) }
            return
        }
        guard place != nil else {
            reply(message: "Bitte wählt zuerst einen Ort für die Gebetszeiten.")
            return
        }
        UNUserNotificationCenter.current().getNotificationSettings { settings in
            let apply: (Bool) -> Void = { granted in
                DispatchQueue.main.async {
                    guard granted else {
                        self.reply(message: "iOS hat Mitteilungen nicht erlaubt. Ihr könnt das in den iOS-Einstellungen ändern.")
                        return
                    }
                    self.prefs = new
                    self.reschedule { self.reply(message: "Gespeichert. Die Gebetszeiten-Erinnerungen sind eingeschaltet.", saved: true) }
                    self.scheduleBackgroundRefresh()
                }
            }
            switch settings.authorizationStatus {
            case .authorized, .provisional, .ephemeral: apply(true)
            case .denied: apply(false)
            default:
                UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound, .badge]) { granted, _ in apply(granted) }
            }
        }
    }

    // MARK: Times

    func todayTimes(now: Date = Date()) -> [[String: Any]] {
        guard let place else { return [] }
        let tz = place.timeZone
        let day = KidsPrayerEngine.localDay(for: now, timeZone: tz)
        let m = KidsPrayerEngine.minutes(on: day, lat: place.lat, lon: place.lon, timeZone: tz, angle: place.angle, asrFactor: place.asr)
        return KidsPrayerEngine.keys.map { key in
            var row: [String: Any] = ["key": key, "name": Self.display[key]!.name, "label": Self.display[key]!.label]
            if let minute = m[key] { row["time"] = KidsPrayerEngine.hhmm(minute) }
            return row
        }
    }

    // MARK: Scheduling

    /// Replaces all pending prayer reminders with the next ones, in time order, up to the budget.
    func reschedule(completion: (() -> Void)? = nil) {
        let prefs = self.prefs, place = self.place
        let center = UNUserNotificationCenter.current()
        center.getPendingNotificationRequests { pending in
            let old = pending.map(\.identifier).filter { $0.hasPrefix(Self.idPrefix) && $0 != Self.refreshTaskId && !$0.hasPrefix("kids.prayer.test.") }
            center.removePendingNotificationRequests(withIdentifiers: old)
            guard prefs.any, let place else { DispatchQueue.main.async { completion?() }; return }
            let requests = Self.buildRequests(prefs: prefs, place: place, from: Date())
            for r in requests.prefix(Self.budget) { center.add(r) }
            DispatchQueue.main.async { completion?() }
        }
    }

    static func buildRequests(prefs: Prefs, place: Place, from now: Date) -> [UNNotificationRequest] {
        let tz = place.timeZone
        var cal = Calendar(identifier: .gregorian)
        cal.timeZone = TimeZone.current   // the trigger is interpreted on the device clock
        var items: [(Date, String, UNMutableNotificationContent)] = []
        let first = KidsPrayerEngine.localDay(for: now, timeZone: tz)
        for offset in 0..<horizonDays {
            let day = KidsPrayerEngine.addDays(first, offset)
            let m = KidsPrayerEngine.minutes(on: day, lat: place.lat, lon: place.lon, timeZone: tz, angle: place.angle, asrFactor: place.asr)
            var previous = -1
            for key in KidsPrayerEngine.keys {
                guard let minute = m[key] else { continue }
                // Polar edge cases can produce times that wrap past midnight; never schedule those.
                guard minute > previous else { continue }
                previous = minute
                guard prefs.enabled[key] == true, let at = KidsPrayerEngine.instant(day: day, minute: minute, timeZone: tz) else { continue }
                if prefs.advance > 0 {
                    let before = at.addingTimeInterval(-Double(prefs.advance) * 60)
                    let copy = notice(for: key, before: prefs.advance, on: day)
                    let c = UNMutableNotificationContent()
                    c.title = copy.title
                    c.body = copy.body
                    items.append((before, "\(idPrefix)\(day.isoString).\(key).before", c))
                }
                let copy = notice(for: key, before: nil, on: day)
                let c = UNMutableNotificationContent()
                c.title = copy.title
                c.body = copy.body
                items.append((at, "\(idPrefix)\(day.isoString).\(key).now", c))
            }
        }
        let horizon = now.addingTimeInterval(8)
        return items
            .filter { $0.0 > horizon }
            .sorted { $0.0 < $1.0 }
            .map { (date, id, content) in
                content.sound = .default
                content.threadIdentifier = "kids.prayer"
                content.userInfo = ["kids_local": "prayer", "kids_path": "/kids/start"]
                let comps = cal.dateComponents([.year, .month, .day, .hour, .minute], from: date)
                return UNNotificationRequest(identifier: id, content: content, trigger: UNCalendarNotificationTrigger(dateMatching: comps, repeats: false))
            }
    }

    /// One reminder about a minute ahead so a parent can see how it looks.
    private func sendTest() {
        UNUserNotificationCenter.current().getNotificationSettings { settings in
            guard [.authorized, .provisional, .ephemeral].contains(settings.authorizationStatus) else {
                DispatchQueue.main.async { self.reply(message: "Bitte erlaubt zuerst Mitteilungen und speichert.") }
                return
            }
            let c = UNMutableNotificationContent()
            c.title = "Zeit für Maghrib 🌥️"
            c.body = "Das ist nur eine Probe. So erinnert dich TAWḤĪD KIDS an die Gebetszeiten. 🕌"
            c.sound = .default
            c.threadIdentifier = "kids.prayer"
            c.userInfo = ["kids_local": "prayer", "kids_path": "/kids/start"]
            let t = UNTimeIntervalNotificationTrigger(timeInterval: 60, repeats: false)
            UNUserNotificationCenter.current().add(UNNotificationRequest(identifier: "kids.prayer.test.\(UUID().uuidString)", content: c, trigger: t))
            DispatchQueue.main.async { self.reply(message: "Die Probe-Mitteilung kommt in etwa einer Minute.") }
        }
    }

    // MARK: Reply

    func reply(message: String? = nil, saved: Bool = false) {
        UNUserNotificationCenter.current().getPendingNotificationRequests { pending in
            let count = pending.filter { $0.identifier.hasPrefix(Self.idPrefix) && !$0.identifier.hasPrefix("kids.prayer.test.") }.count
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
                    "today": self.todayTimes(),
                    "scheduled": count,
                    "saved": saved
                ]
                if let place = self.place { detail["place"] = place.dictionary }
                if let message { detail["message"] = message }
                guard let data = try? JSONSerialization.data(withJSONObject: detail),
                      let json = String(data: data, encoding: .utf8) else { return }
                let js = "try{window.dispatchEvent(new CustomEvent('dar-kids-prayer-native',{detail:\(json)}))}catch(e){}"
                DispatchQueue.main.async { KidsPush.shared.replyHandler?(js) }
            }
        }
    }
}
