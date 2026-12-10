import Foundation

/// KIDS_PRAYER_V1 – exact Swift port of the prayer-time calculation used by the main
/// DĀR AL TAWḤĪD app (cloudflare/prayer-push-scheduler.js: sunTime / solarNoon / asrTime /
/// formatHour, served as /api/prayer/times and shown on the Kids home screen).
/// Same inputs (lat, lon, time zone, Fajr/ʿIshāʾ angle, ʿAṣr factor), same minute rounding,
/// so notifications fire at exactly the minute the app displays. Pure math, no network.
enum KidsPrayerEngine {
    static let keys = ["fajr", "dhuhr", "asr", "maghrib", "isha"]

    struct LocalDay: Equatable {
        var year: Int
        var month: Int
        var day: Int
        var isoString: String { String(format: "%04d-%02d-%02d", year, month, day) }
    }

    private static func toRad(_ d: Double) -> Double { d * .pi / 180 }
    private static func toDeg(_ r: Double) -> Double { r * 180 / .pi }
    private static func fixAngle(_ a: Double) -> Double { ((a.truncatingRemainder(dividingBy: 360)) + 360).truncatingRemainder(dividingBy: 360) }
    private static func fixHour(_ h: Double) -> Double { ((h.truncatingRemainder(dividingBy: 24)) + 24).truncatingRemainder(dividingBy: 24) }

    private static func utcMillis(_ y: Int, _ m: Int, _ d: Int) -> Double {
        var c = Calendar(identifier: .gregorian)
        c.timeZone = TimeZone(secondsFromGMT: 0)!
        let date = c.date(from: DateComponents(year: y, month: m, day: d, hour: 0, minute: 0, second: 0))!
        return date.timeIntervalSince1970 * 1000
    }

    private static func dayOfYear(_ d: LocalDay) -> Double {
        let start = utcMillis(d.year, 1, 1) - 86_400_000   // JS: Date.UTC(year, 0, 0)
        return ((utcMillis(d.year, d.month, d.day) - start) / 86_400_000).rounded(.down)
    }

    private static func tzOffsetMin(_ date: Date, _ tz: TimeZone) -> Double {
        (Double(tz.secondsFromGMT(for: date)) / 60).rounded()
    }

    private static func utcFromLocal(_ d: LocalDay, _ hourDec: Double, _ tz: TimeZone) -> Date {
        let fh = fixHour(hourDec)
        let h = fh.rounded(.down)
        let m = ((fh - h) * 60).rounded()
        let mins = h * 60 + m
        let midnight = utcMillis(d.year, d.month, d.day)
        let guess = Date(timeIntervalSince1970: (midnight + mins * 60_000) / 1000)
        let ms = midnight + mins * 60_000 - tzOffsetMin(guess, tz) * 60_000
        return Date(timeIntervalSince1970: ms / 1000)
    }

    private static func sunTime(_ d: LocalDay, _ lat: Double, _ lon: Double, _ angle: Double, morning: Bool, _ tz: TimeZone) -> Double? {
        let N = dayOfYear(d)
        let lngHour = lon / 15
        let t = N + (((morning ? 6.0 : 18.0) - lngHour) / 24)
        let M = (0.9856 * t) - 3.289
        var L = M + (1.916 * sin(toRad(M))) + (0.020 * sin(toRad(2 * M))) + 282.634
        L = fixAngle(L)
        var RA = toDeg(atan(0.91764 * tan(toRad(L))))
        RA = fixAngle(RA)
        RA = (RA + ((L / 90).rounded(.down) * 90 - (RA / 90).rounded(.down) * 90)) / 15
        let sinDec = 0.39782 * sin(toRad(L))
        let cosDec = cos(asin(sinDec))
        let cosH = (cos(toRad(90 + angle)) - sinDec * sin(toRad(lat))) / (cosDec * cos(toRad(lat)))
        if cosH > 1 || cosH < -1 { return nil }
        let H = (morning ? 360 - toDeg(acos(cosH)) : toDeg(acos(cosH))) / 15
        let T = H + RA - (0.06571 * t) - 6.622
        let noon = utcFromLocal(d, 12, tz)
        return fixHour((T - lngHour) + tzOffsetMin(noon, tz) / 60)
    }

    private static func solarNoon(_ d: LocalDay, _ lat: Double, _ lon: Double, _ tz: TimeZone) -> Double {
        guard let sr = sunTime(d, lat, lon, 0.833, morning: true, tz),
              let ss = sunTime(d, lat, lon, 0.833, morning: false, tz) else { return 12 }
        return fixHour((sr + ss) / 2)
    }

    private static func asrTime(_ d: LocalDay, _ lat: Double, _ lon: Double, _ factor: Double, _ tz: TimeZone) -> Double {
        let noon = solarNoon(d, lat, lon, tz)
        let dec = 23.45 * sin(toRad((360.0 / 365.0) * (284 + dayOfYear(d))))
        let ang = toDeg(atan(1 / (factor + tan(toRad(abs(lat - dec))))))
        let cosH = (sin(toRad(ang)) - sin(toRad(lat)) * sin(toRad(dec))) / (cos(toRad(lat)) * cos(toRad(dec)))
        if cosH > 1 || cosH < -1 { return fixHour(noon + 4) }
        return fixHour(noon + toDeg(acos(cosH)) / 15)
    }

    /// Minute of day (0...1439) exactly as `formatHour` displays it.
    private static func minuteOfDay(_ h: Double) -> Int {
        var t = Int((fixHour(h) * 60 + 0.5).rounded(.down))   // JS Math.round
        t = ((t % 1440) + 1440) % 1440
        return t
    }

    static func hhmm(_ minute: Int) -> String { String(format: "%02d:%02d", minute / 60, minute % 60) }

    /// The five prayers for one local day. A value is nil when the sun never reaches the
    /// angle (polar regions); the main app shows no time in that case either.
    static func minutes(on day: LocalDay, lat: Double, lon: Double, timeZone: TimeZone, angle: Double = 12, asrFactor: Double = 1) -> [String: Int] {
        let method = angle > 0 ? angle : 12
        let asr = asrFactor > 0 ? asrFactor : 1
        var out: [String: Int] = [:]
        if let h = sunTime(day, lat, lon, method, morning: true, timeZone) { out["fajr"] = minuteOfDay(h) }
        out["dhuhr"] = minuteOfDay(solarNoon(day, lat, lon, timeZone))
        out["asr"] = minuteOfDay(asrTime(day, lat, lon, asr, timeZone))
        if let h = sunTime(day, lat, lon, 0.833, morning: false, timeZone) { out["maghrib"] = minuteOfDay(h) }
        if let h = sunTime(day, lat, lon, method, morning: false, timeZone) { out["isha"] = minuteOfDay(h) }
        return out
    }

    static func localDay(for date: Date, timeZone: TimeZone) -> LocalDay {
        var c = Calendar(identifier: .gregorian)
        c.timeZone = timeZone
        let p = c.dateComponents([.year, .month, .day], from: date)
        return LocalDay(year: p.year!, month: p.month!, day: p.day!)
    }

    static func addDays(_ d: LocalDay, _ n: Int) -> LocalDay {
        var c = Calendar(identifier: .gregorian)
        c.timeZone = TimeZone(secondsFromGMT: 0)!
        let base = c.date(from: DateComponents(year: d.year, month: d.month, day: d.day, hour: 12))!
        let x = c.date(byAdding: .day, value: n, to: base)!
        let p = c.dateComponents([.year, .month, .day], from: x)
        return LocalDay(year: p.year!, month: p.month!, day: p.day!)
    }

    /// Absolute instant of a displayed wall-clock minute in the place's time zone (DST safe).
    static func instant(day: LocalDay, minute: Int, timeZone: TimeZone) -> Date? {
        var c = Calendar(identifier: .gregorian)
        c.timeZone = timeZone
        return c.date(from: DateComponents(year: day.year, month: day.month, day: day.day, hour: minute / 60, minute: minute % 60))
    }
}
