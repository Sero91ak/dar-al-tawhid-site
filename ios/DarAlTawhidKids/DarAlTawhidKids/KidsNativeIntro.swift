import SwiftUI
import UIKit

// KIDS_NATIVE_CLEAN_START_V2: visitor always runs the original full-screen app.
// Creator controls compile ONLY with KIDS_CREATOR_TEST and cannot leak into App Store.
struct KidsRootView: View {
#if KIDS_CREATOR_TEST
    @State private var showCreatorPanel = false

    var body: some View {
        ZStack(alignment: .bottomTrailing) {
            KidsWebAppView()
                .ignoresSafeArea()
                .background(Color(red: 12.0 / 255, green: 38.0 / 255, blue: 54.0 / 255))

            Button {
                showCreatorPanel = true
            } label: {
                Label("TEST", systemImage: "wrench.adjustable")
                    .font(.system(size: 14, weight: .heavy, design: .rounded))
                    .padding(.horizontal, 13)
                    .padding(.vertical, 10)
                    .foregroundStyle(Color(red: 0.08, green: 0.16, blue: 0.22))
                    .background(Color(red: 0.93, green: 0.81, blue: 0.59))
                    .clipShape(Capsule())
                    .overlay(Capsule().stroke(Color.white.opacity(0.6), lineWidth: 1))
                    .shadow(color: .black.opacity(0.35), radius: 9, y: 3)
            }
            .accessibilityLabel("KIDS Ersteller-Übersicht öffnen")
            .padding(.trailing, 13)
            .padding(.bottom, 102)
        }
        .sheet(isPresented: $showCreatorPanel) {
            KidsCreatorPanel { destination in
                showCreatorPanel = false
                DispatchQueue.main.async {
                    NotificationCenter.default.post(
                        name: Notification.Name("DarKidsCreatorNavigate"),
                        object: destination
                    )
                }
            }
            .presentationDetents([.medium, .large])
            .presentationDragIndicator(.visible)
        }
    }
#else
    // PUBLIC APP 1.0.2: native loading covers the complete first WebView navigation.
    // A separate visitor-only JS bridge disables the web splash to avoid a double opener.
    @State private var visitorStartVisible = true
    @State private var visitorLoadProgress = 0
    @State private var visitorLoadFailed = false
    @State private var visitorLoadSlow = false

    var body: some View {
        ZStack {
            KidsWebAppView()
                .ignoresSafeArea()
                .background(Color(red: 12.0 / 255, green: 38.0 / 255, blue: 54.0 / 255))

            if visitorStartVisible {
                KidsVisitorLaunchSplash(
                    percent: visitorLoadProgress,
                    failed: visitorLoadFailed,
                    slow: visitorLoadSlow,
                    retry: {
                        visitorLoadProgress = 0
                        visitorLoadFailed = false
                        visitorLoadSlow = false
                        NotificationCenter.default.post(
                            name: Notification.Name("DarKidsVisitorRetryInitialLoad"),
                            object: nil
                        )
                    }
                )
                .ignoresSafeArea()
                .transition(.opacity)
                .zIndex(2)
            }
        }
        .onReceive(NotificationCenter.default.publisher(for: Notification.Name("DarKidsVisitorLoadProgress"))) { notice in
            guard visitorStartVisible, !visitorLoadFailed, visitorLoadProgress < 100,
                  let value = notice.object as? Double else { return }
            withAnimation(.easeOut(duration: 0.22)) {
                visitorLoadProgress = min(95, max(visitorLoadProgress, Int(value * 100)))
            }
        }
        .onReceive(NotificationCenter.default.publisher(for: Notification.Name("DarKidsVisitorPageLoaded"))) { _ in
            guard visitorStartVisible, !visitorLoadFailed else { return }
            visitorLoadSlow = false
            withAnimation(.easeOut(duration: 0.2)) {
                visitorLoadProgress = 100
            }
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.35) {
                guard visitorStartVisible else { return }
                withAnimation(.easeInOut(duration: 0.45)) {
                    visitorStartVisible = false
                }
            }
        }
        .onReceive(NotificationCenter.default.publisher(for: Notification.Name("DarKidsVisitorLoadFailed"))) { _ in
            guard visitorStartVisible else { return }
            visitorLoadFailed = true
        }
        .task {
            try? await Task.sleep(nanoseconds: 15_000_000_000)
            if !Task.isCancelled && visitorStartVisible && visitorLoadProgress < 100 {
                visitorLoadSlow = true
            }
        }
    }
#endif
}

#if KIDS_CREATOR_TEST
private struct KidsCreatorPanel: View {
    let navigate: (String) -> Void

    private let gold = Color(red: 0.93, green: 0.81, blue: 0.59)
    private let night = Color(red: 0.05, green: 0.14, blue: 0.20)

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 16) {
                    Text("Eigene iOS-Test-App · getrennte Testdaten")
                        .font(.subheadline)
                        .foregroundStyle(Color.white.opacity(0.84))
                    Text("Hier prüfst du die komplette vorhandene KIDS-Oberfläche. Unterrichtssperren sind noch nicht zentral für den Ersteller freigegeben.")
                        .font(.footnote)
                        .foregroundStyle(Color.white.opacity(0.88))

                    button("Quiz · echte V4-Fuṣḥā-Hörvorschau", "waveform.circle.fill", "quiz-v4")
                    Text("450 Fragen · Frage, Lob, Ermutigung und Erklärung. Audio ist nur zur Hörprüfung, nicht zur endgültigen Kinderfreigabe.")
                        .font(.caption)
                        .foregroundStyle(gold.opacity(0.9))
                    button("Prüfzentrale · Jahresplan & alle Bereiche", "square.grid.2x2.fill", "console")
                    button("Startseite & Testprofile", "house.fill", "home")
                    button("Qurʾān", "book.closed.fill", "quran")
                    button("Hörbücher & Prophetengeschichten", "headphones", "stories")
                    button("Duʿāʾ", "heart.text.square.fill", "dua")
                    button("Elternbereich", "person.2.fill", "parents")
                    button("Akademie · 38 vorhandene Lektionen", "graduationcap.fill", "academy")

                    Divider().overlay(gold.opacity(0.4))
                    Text("Prüfen → Änderungen besprechen → nur nach deiner Freigabe veröffentlichen.")
                        .font(.footnote)
                        .foregroundStyle(gold)
                    Text("Noch offen: echte Ersteller-Freigaben für gesperrte Lektionen und unabhängiger Test-Build vor der Besucher-App. Kein automatisches Live-Publishing.")
                        .font(.caption)
                        .foregroundStyle(Color.white.opacity(0.70))
                }
                .padding(17)
            }
            .background(night)
            .navigationTitle("KIDS TEST")
            .navigationBarTitleDisplayMode(.inline)
            .toolbarBackground(night, for: .navigationBar)
            .toolbarColorScheme(.dark, for: .navigationBar)
        }
        .tint(gold)
    }

    private func button(_ title: String, _ symbol: String, _ destination: String) -> some View {
        Button {
            navigate(destination)
        } label: {
            HStack(spacing: 11) {
                Image(systemName: symbol)
                    .frame(width: 23)
                    .foregroundStyle(gold)
                Text(title)
                    .multilineTextAlignment(.leading)
                    .foregroundStyle(.white)
                Spacer(minLength: 8)
                Image(systemName: "chevron.right")
                    .foregroundStyle(gold)
            }
            .padding(13)
            .frame(maxWidth: .infinity, minHeight: 49, alignment: .leading)
            .background(Color.white.opacity(0.07))
            .clipShape(RoundedRectangle(cornerRadius: 13))
            .overlay(RoundedRectangle(cornerRadius: 13).stroke(gold.opacity(0.35)))
        }
        .buttonStyle(.plain)
    }
}
#endif


#if !KIDS_CREATOR_TEST
/// Illustrated first frame, full-bleed on every screen: no bands, no blur strips, no stretching.
/// Three artworks cover the aspect-ratio classes (tall/standard phone, tablet portrait, wide).
/// Each is cover-scaled and centred, so the launch storyboard (iPhone: phone art, iPad: tablet art)
/// hands over seamlessly. The loading bar sits on the painted carpet at art-relative coordinates,
/// clamped to the visible width; the painted "Deine Lernwelt wird vorbereitet" stays in the picture.
/// Real WebKit progress; the completed page is reported as 100 %.
private struct KidsVisitorLaunchSplash: View {
    let percent: Int
    let failed: Bool
    let slow: Bool
    let retry: () -> Void

    private struct Art {
        let name: String
        let aspect: CGFloat      // art width / height
        let barTop: CGFloat      // top of the track, fraction of art height
        let barWidth: CGFloat    // fraction of art width (clamped to the screen)
        let trackH: CGFloat      // fraction of art height
        let percentH: CGFloat    // fraction of art height
    }

    private static let phone = Art(name: "KidsLaunchArtPhone", aspect: 1122.0 / 2000.0,
                                   barTop: 0.8105, barWidth: 0.86, trackH: 0.031, percentH: 0.026)
    private static let tablet = Art(name: "KidsLaunchArtTablet", aspect: 0.75,
                                    barTop: 0.815, barWidth: 0.56, trackH: 0.028, percentH: 0.024)
    private static let wide = Art(name: "KidsLaunchArtWide", aspect: 16.0 / 9.0,
                                  barTop: 0.858, barWidth: 0.34, trackH: 0.024, percentH: 0.020)

    private static func art(forAspect a: CGFloat) -> Art {
        if a < 0.62 { return phone }
        if a < 0.85 { return tablet }
        return wide
    }

    private let gold = Color(red: 1.0, green: 0.83, blue: 0.44)
    private let paleGold = Color(red: 1.0, green: 0.94, blue: 0.70)

    var body: some View {
        GeometryReader { geo in
            let w = geo.size.width
            let h = geo.size.height
            let art = Self.art(forAspect: w / max(h, 1))
            let scale = max(w / art.aspect, h) // art height after cover-scaling
            let sh = scale
            let sw = scale * art.aspect
            let oy = (h - sh) / 2
            let rowW = min(art.barWidth * sw, w * 0.9)
            let trackH = min(max(sh * art.trackH, 18), 40)
            let edgeFont = min(max(sh * art.trackH * 0.62, 11), 19)
            let percentFont = min(max(sh * art.percentH, 16), 34)

            ZStack(alignment: .topLeading) {
                Image(art.name)
                    .resizable()
                    .scaledToFill()
                    .frame(width: w, height: h)
                    .clipped()

                VStack(spacing: 0) {
                    HStack(spacing: min(max(w * 0.01, 4), 10)) {
                        Text("0%")
                            .font(.system(size: edgeFont, weight: .heavy, design: .rounded))
                            .foregroundStyle(paleGold)
                            .shadow(color: Color(red: 0.01, green: 0.08, blue: 0.18), radius: 4, y: 1)
                            .lineLimit(1)
                            .minimumScaleFactor(0.6)
                            .frame(width: max(24, rowW * 0.11), alignment: .trailing)
                        track(height: trackH)
                        Text("100%")
                            .font(.system(size: edgeFont, weight: .heavy, design: .rounded))
                            .foregroundStyle(paleGold)
                            .shadow(color: Color(red: 0.01, green: 0.08, blue: 0.18), radius: 4, y: 1)
                            .lineLimit(1)
                            .minimumScaleFactor(0.6)
                            .frame(width: max(40, rowW * 0.15), alignment: .leading)
                    }
                    Text("\(percent)%")
                        .font(.system(size: percentFont, weight: .heavy, design: .rounded))
                        .monospacedDigit()
                        .foregroundStyle(gold)
                        .shadow(color: Color(red: 0, green: 0.07, blue: 0.2), radius: 6, y: 2)
                        .padding(.top, min(max(sh * 0.006, 3), 10))
                    if failed || slow {
                        VStack(spacing: 8) {
                            Text(failed ? "Verbindung fehlgeschlagen" : "Laden dauert länger")
                                .font(.system(size: 13, weight: .semibold, design: .rounded))
                                .foregroundStyle(.white)
                            Button(action: retry) {
                                Text("Erneut laden")
                                    .font(.system(size: 13, weight: .bold, design: .rounded))
                                    .padding(.horizontal, 16)
                                    .padding(.vertical, 8)
                                    .background(Capsule().fill(Color(red: 0.97, green: 0.84, blue: 0.51)))
                                    .foregroundStyle(Color(red: 0.03, green: 0.13, blue: 0.23))
                            }
                        }
                        .padding(.horizontal, 16)
                        .padding(.vertical, 10)
                        .background(
                            RoundedRectangle(cornerRadius: 16, style: .continuous)
                                .fill(Color(red: 0.01, green: 0.07, blue: 0.17).opacity(0.86))
                        )
                        .padding(.top, 8)
                    }
                }
                .frame(width: rowW)
                .offset(x: (w - rowW) / 2, y: oy + sh * art.barTop)
                .accessibilityElement(children: .ignore)
                .accessibilityLabel("Ladefortschritt")
                .accessibilityValue("\(percent) Prozent")
            }
            .frame(width: w, height: h, alignment: .topLeading)
        }
        .ignoresSafeArea()
    }

    private func track(height: CGFloat) -> some View {
        GeometryReader { g in
            ZStack(alignment: .leading) {
                Capsule().fill(LinearGradient(
                    colors: [Color(red: 0, green: 0.08, blue: 0.22), Color(red: 0.02, green: 0.28, blue: 0.55)],
                    startPoint: .top, endPoint: .bottom))
                Capsule()
                    .fill(LinearGradient(
                        colors: [Color(red: 1, green: 0.95, blue: 0.64), Color(red: 1, green: 0.87, blue: 0.31),
                                 Color(red: 0.96, green: 0.64, blue: 0.04)],
                        startPoint: .top, endPoint: .bottom))
                    .frame(width: max(0, (g.size.width - 6) * CGFloat(min(max(percent, 0), 100)) / 100))
                    .shadow(color: Color(red: 1, green: 0.74, blue: 0.25).opacity(0.7), radius: 6)
                    .padding(3)
                Capsule().stroke(Color(red: 0.96, green: 0.76, blue: 0.30), lineWidth: 2)
            }
        }
        .frame(height: height)
        .clipShape(Capsule())
    }
}
#endif
