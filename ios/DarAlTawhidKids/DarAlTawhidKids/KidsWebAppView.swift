import SwiftUI
import UIKit
import WebKit
import AVFoundation
import MediaPlayer

struct KidsWebAppView: UIViewRepresentable {
    func makeCoordinator() -> Coordinator {
        Coordinator()
    }

    func makeUIView(context: Context) -> WKWebView {
        let configuration = WKWebViewConfiguration()
        configuration.allowsInlineMediaPlayback = true
        configuration.mediaTypesRequiringUserActionForPlayback = []
        configuration.websiteDataStore = .default()
        configuration.defaultWebpagePreferences.allowsContentJavaScript = true
        configuration.userContentController.add(context.coordinator, name: "darKidsNowPlaying")
        configuration.userContentController.add(context.coordinator, name: "darKidsScreenAwake")
        configuration.userContentController.add(context.coordinator, name: "darKidsPush")
#if !KIDS_CREATOR_TEST
        // KIDS_AUTH_BRIDGE_V1: optional parent account, Sign in with Apple / Google (see KidsAuthBridge.swift).
        configuration.userContentController.add(context.coordinator, name: KidsAuthBridge.handlerName)
        // KIDS_GEO_BRIDGE_V1: one native German location prompt with precise location; no second WebKit prompt.
        configuration.userContentController.add(context.coordinator, name: KidsGeoBridge.handlerName)
        configuration.userContentController.addUserScript(
            WKUserScript(source: KidsGeoBridge.polyfill, injectionTime: .atDocumentStart, forMainFrameOnly: false)
        )
#endif

#if KIDS_CREATOR_TEST
        let officialMarker = ""
#else
        let officialMarker = "window.DAR_OFFICIAL_IOS_APP=true;window.DAR_KIDS_NATIVE_START=true;"
#endif
        let bridge = """
        (function(){
          try{
            window.DAR_KIDS_IOS_APP=true;
            window.DAR_IOS_NATIVE_APP=true;
            \(officialMarker)
            window.DAR_KIDS_NATIVE_NOW_PLAYING=true;
            window.DAR_KIDS_PUSH_NATIVE=true;
            var root=document.documentElement;
            if(root){
              root.classList.add("dar-ios-native-app","kids-ios-app");
            }
          }catch(e){}
        })();
        """
        configuration.userContentController.addUserScript(
            WKUserScript(source: bridge, injectionTime: .atDocumentStart, forMainFrameOnly: true)
        )
        // Home top stability (same file as kids/top-stability-v1.js on the web): gives Home its
        // approved top padding in every data-view state, adds the status-bar scrim, resets small
        // scroll drifts on resume / return to Heute and re-locks the geometry when the safe-area
        // inset changes after load. Injected so the installed app does not wait for a web deploy.
        configuration.userContentController.addUserScript(
            WKUserScript(source: kidsTopStabilityScript, injectionTime: .atDocumentStart, forMainFrameOnly: true)
        )
        // Keep playback/user-agent compatibility, but never use this marker
        // as proof of owner authorization on the website.
#if KIDS_CREATOR_TEST
        configuration.applicationNameForUserAgent = "DarAlTawhidKids-iOS CreatorTest"
        configuration.userContentController.addUserScript(
            WKUserScript(
                source: "window.DAR_KIDS_TEST_CONTAINER=true;document.documentElement.setAttribute('data-kids-container','creator-test');",
                injectionTime: .atDocumentStart,
                forMainFrameOnly: true
            )
        )
#else
        configuration.applicationNameForUserAgent = "DarAlTawhidKids-iOS"
#endif

        let webView = WKWebView(frame: .zero, configuration: configuration)
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.scrollView.bounces = false
        webView.allowsBackForwardNavigationGestures = false
        webView.isOpaque = true
        webView.backgroundColor = UIColor(red: 12 / 255, green: 38 / 255, blue: 54 / 255, alpha: 1)
        webView.scrollView.backgroundColor = webView.backgroundColor
        webView.navigationDelegate = context.coordinator
        webView.uiDelegate = context.coordinator
        webView.alpha = 1

        context.coordinator.attach(webView)
        context.coordinator.installOuterScrollGuard(webView)
        context.coordinator.loadKidsHome(in: webView)
        return webView
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}

    final class Coordinator: NSObject, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler {
        private weak var webView: WKWebView?
        private var outerScrollGuard: NSKeyValueObservation?
        private var hasPresentedInitialPage = false
        private var remoteCommandsReady = false
        private var nowPlayingArt: UIImage?
        private var nowPlayingArtURL = ""
        private var hasKidsNowPlaying = false
        private var currentDeepLink = ""
        private var readingKeepsScreenAwake = false
#if !KIDS_CREATOR_TEST
        private var visitorProgressObservation: NSKeyValueObservation?
#endif
#if KIDS_CREATOR_TEST
        private var pendingCreatorTab: String?
#endif

        func attach(_ webView: WKWebView) {
            self.webView = webView
            NotificationCenter.default.addObserver(
                self, selector: #selector(appBecameActive),
                name: UIApplication.didBecomeActiveNotification, object: nil
            )
            KidsPush.shared.replyHandler = { [weak webView] js in
                webView?.evaluateJavaScript(js, completionHandler: nil)
            }
            KidsPush.shared.openHandler = { [weak webView] url in
                guard let page = webView else { return }
                page.load(URLRequest(
                    url: KidsAppShell.inAppURL(from: url),
                    cachePolicy: .reloadIgnoringLocalCacheData,
                    timeoutInterval: 30
                ))
            }
            NotificationCenter.default.addObserver(
                self,
                selector: #selector(appDidBecomeActive),
                name: UIApplication.didBecomeActiveNotification,
                object: nil
            )
            NotificationCenter.default.addObserver(
                self,
                selector: #selector(appDidEnterBackground),
                name: UIApplication.didEnterBackgroundNotification,
                object: nil
            )
#if KIDS_CREATOR_TEST
            NotificationCenter.default.addObserver(
                self,
                selector: #selector(creatorNavigate(_:)),
                name: Notification.Name("DarKidsCreatorNavigate"),
                object: nil
            )
#else
            NotificationCenter.default.addObserver(
                self,
                selector: #selector(retryVisitorInitialLoad(_:)),
                name: Notification.Name("DarKidsVisitorRetryInitialLoad"),
                object: nil
            )
            // WebKit's real load estimate never reaches 100 before the page is verified.
            visitorProgressObservation = webView.observe(\.estimatedProgress, options: [.new]) { [weak self] page, _ in
                guard let self = self, !self.hasPresentedInitialPage else { return }
                let fraction = min(0.95, max(0.0, page.estimatedProgress))
                DispatchQueue.main.async {
                    NotificationCenter.default.post(
                        name: Notification.Name("DarKidsVisitorLoadProgress"),
                        object: fraction
                    )
                }
            }
#endif
        }

        deinit {
#if !KIDS_CREATOR_TEST
            visitorProgressObservation?.invalidate()
#endif
            NotificationCenter.default.removeObserver(self)
            DispatchQueue.main.async {
                UIApplication.shared.isIdleTimerDisabled = false
            }
            webView?.configuration.userContentController.removeScriptMessageHandler(forName: "darKidsNowPlaying")
            webView?.configuration.userContentController.removeScriptMessageHandler(forName: "darKidsScreenAwake")
            webView?.configuration.userContentController.removeScriptMessageHandler(forName: "darKidsPush")
#if !KIDS_CREATOR_TEST
            webView?.configuration.userContentController.removeScriptMessageHandler(forName: KidsAuthBridge.handlerName)
            webView?.configuration.userContentController.removeScriptMessageHandler(forName: KidsGeoBridge.handlerName)
#endif
        }

        @objc private func appBecameActive() {
            webView?.evaluateJavaScript("window.__kidsTopFix&&window.__kidsTopFix.resume()", completionHandler: nil)
        }

        func loadKidsHome(in webView: WKWebView) {
            webView.alpha = 1
            hasPresentedInitialPage = false
            webView.load(
                URLRequest(
                    url: KidsAppShell.launchURL,
                    cachePolicy: .reloadIgnoringLocalCacheData,
                    timeoutInterval: 30
                )
            )
        }

#if !KIDS_CREATOR_TEST
        @objc private func retryVisitorInitialLoad(_ notice: Notification) {
            guard let page = webView else { return }
            loadKidsHome(in: page)
        }
#endif

#if KIDS_CREATOR_TEST
        // The native menu never grants creator permissions. Only navigation
        // to existing KIDS modules on the separate test Worker is permitted.
        @objc private func creatorNavigate(_ notice: Notification) {
            guard let key = notice.object as? String,
                  ["home", "quran", "stories", "dua", "parents", "academy", "console", "quiz-v4"].contains(key),
                  let page = webView else { return }
            if key == "quiz-v4" {
                // Strict native TEST-only route. No visitor app/web cookies and
                // no review MP3s copied to public or Creator staging assets.
                // The separate Dar Test Worker holds all genuine 450 × 4 clips.
                pendingCreatorTab = "quiz-v4"
                page.load(URLRequest(
                    url: KidsAppShell.v4AuditionURL,
                    cachePolicy: .reloadIgnoringLocalCacheData,
                    timeoutInterval: 30
                ))
                return
            }
            if key == "console" {
                guard let url = URL(string: "https://dar-al-tawhid-kids-creator.sero91ak.workers.dev/kids/test-console/index.html") else { return }
                pendingCreatorTab = nil
                page.load(URLRequest(url: url, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 30))
                return
            }
            if key == "academy" {
                guard let url = URL(string: "https://dar-al-tawhid-kids-creator.sero91ak.workers.dev/kids/akademie/index.html") else { return }
                pendingCreatorTab = nil
                page.load(URLRequest(url: url, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 30))
                return
            }
            let target = key == "home" ? "today" : key
            let onHome = page.url?.host?.lowercased() == "dar-al-tawhid-kids-creator.sero91ak.workers.dev"
                && ["/kids/start", "/kids/start.html", "/kids/", "/kids"].contains(page.url?.path ?? "")
            if onHome {
                activateCreatorTab(target, in: page)
            } else {
                pendingCreatorTab = target
                loadKidsHome(in: page)
            }
        }

        private func activateCreatorTab(_ key: String, in page: WKWebView) {
            // Values come from the hardcoded whitelist, not from a web parameter.
            let query: String
            if key == "quiz-v4" {
                // Only after the separate test page completed its initial load.
                // The Test host's JS loads its genuine V4 review manifest and
                // provides independent touch controls for all four segments.
                query = "try{if(window.openKidsQuizHub){window.openKidsQuizHub()}else{document.getElementById('openQuizButton')?.click()}}catch(e){document.getElementById('openQuizButton')?.click()}"
            } else if key == "dua" {
                query = "document.getElementById('openDuaButton')?.click()"
            } else {
                query = "document.querySelector('.bottom-nav .nav-btn[data-target=\"\(key)\"]')?.click()"
            }
            page.evaluateJavaScript("try{\(query)}catch(e){}", completionHandler: nil)
        }
#endif

        /// The Kids web app scrolls inside its own .shell container; the outer WKWebView scroll view
        /// must always rest at zero. WebKit can nudge it by the top safe-area inset (status bar /
        /// Dynamic Island) after a safe-area or viewport change, which shifts the whole page up
        /// under the clock. Pull it back whenever the document itself has nothing to scroll.
        func installOuterScrollGuard(_ webView: WKWebView) {
            outerScrollGuard = webView.scrollView.observe(\.contentOffset, options: [.new]) { [weak self] scrollView, _ in
                self?.restoreOuterScrollIfNeeded(scrollView)
            }
        }

        private func restoreOuterScrollIfNeeded(_ scrollView: UIScrollView) {
            guard !scrollView.isTracking, !scrollView.isDragging, !scrollView.isDecelerating else { return }
            guard scrollView.contentSize.height <= scrollView.bounds.height + 1,
                  abs(scrollView.contentOffset.y) > 0.5 else { return }
            scrollView.setContentOffset(.zero, animated: false)
        }

        @objc private func appDidBecomeActive() {
            if let scrollView = webView?.scrollView { restoreOuterScrollIfNeeded(scrollView) }
            UIApplication.shared.isIdleTimerDisabled = readingKeepsScreenAwake
            guard hasKidsNowPlaying else { return }
            webView?.evaluateJavaScript(
                "try{if(window.DARKidsAudioRemote&&DARKidsAudioRemote.openCurrent)DARKidsAudioRemote.openCurrent()}catch(e){}",
                completionHandler: nil
            )
        }

        @objc private func appDidEnterBackground() {
            UIApplication.shared.isIdleTimerDisabled = false
        }

        private func applyKidsScreenAwake(_ body: [String: Any]) {
            let enabled = body["enabled"] as? Bool == true
            readingKeepsScreenAwake = enabled
            DispatchQueue.main.async {
                UIApplication.shared.isIdleTimerDisabled = enabled
            }
        }

        private func configurePlaybackSession() {
            let session = AVAudioSession.sharedInstance()
            do {
                try session.setCategory(.playback, mode: .spokenAudio, options: [.allowAirPlay, .allowBluetoothA2DP])
                try session.setActive(true)
            } catch {
                // WKWebView audio may still play; Now Playing should not crash the app if activation fails.
            }
        }

        private func applyKidsNowPlaying(_ body: [String: Any]) {
            if (body["clear"] as? Bool) == true {
                hasKidsNowPlaying = false
                currentDeepLink = ""
                MPNowPlayingInfoCenter.default().nowPlayingInfo = nil
                nowPlayingArt = nil
                nowPlayingArtURL = ""
                return
            }

            configurePlaybackSession()
            installRemoteCommandsIfNeeded()
            UIApplication.shared.beginReceivingRemoteControlEvents()

            let title = body["title"] as? String ?? "Geschichte"
            let artist = body["artist"] as? String ?? "DĀR AL TAWḤĪD Kids"
            let album = body["album"] as? String ?? "Kinder-Hörbuch"
            let elapsed = (body["elapsed"] as? NSNumber)?.doubleValue
                ?? Double(body["elapsed"] as? String ?? "")
                ?? 0
            let duration = (body["duration"] as? NSNumber)?.doubleValue
                ?? Double(body["duration"] as? String ?? "")
                ?? 0
            let playing = body["playing"] as? Bool == true
            let artwork = body["artwork"] as? String ?? ""
            let deepLink = body["deepLink"] as? String ?? ""

            hasKidsNowPlaying = true
            currentDeepLink = deepLink
            if !deepLink.isEmpty {
                UserDefaults.standard.set(deepLink, forKey: "darKidsNowPlayingDeepLink")
            }

            var info: [String: Any] = [
                MPMediaItemPropertyTitle: title,
                MPMediaItemPropertyArtist: artist,
                MPMediaItemPropertyAlbumTitle: album,
                MPNowPlayingInfoPropertyElapsedPlaybackTime: max(0, elapsed),
                MPNowPlayingInfoPropertyPlaybackRate: playing ? 1.0 : 0.0,
                MPNowPlayingInfoPropertyMediaType: MPNowPlayingInfoMediaType.audio.rawValue
            ]
            if duration > 0 {
                info[MPMediaItemPropertyPlaybackDuration] = duration
            }
            if let image = nowPlayingArt, nowPlayingArtURL == artwork {
                info[MPMediaItemPropertyArtwork] = MPMediaItemArtwork(boundsSize: image.size) { _ in image }
            }
            MPNowPlayingInfoCenter.default().nowPlayingInfo = info

            guard !artwork.isEmpty, artwork != nowPlayingArtURL, let url = URL(string: artwork) else {
                return
            }
            nowPlayingArtURL = artwork
            nowPlayingArt = nil
            URLSession.shared.dataTask(with: url) { [weak self] data, _, _ in
                guard let self, let data, let image = UIImage(data: data), self.nowPlayingArtURL == artwork else { return }
                DispatchQueue.main.async {
                    self.nowPlayingArt = image
                    var next = MPNowPlayingInfoCenter.default().nowPlayingInfo ?? info
                    next[MPMediaItemPropertyArtwork] = MPMediaItemArtwork(boundsSize: image.size) { _ in image }
                    MPNowPlayingInfoCenter.default().nowPlayingInfo = next
                }
            }.resume()
        }

        private func installRemoteCommandsIfNeeded() {
            guard !remoteCommandsReady else { return }
            remoteCommandsReady = true

            let center = MPRemoteCommandCenter.shared()
            center.playCommand.isEnabled = true
            center.pauseCommand.isEnabled = true
            center.skipBackwardCommand.isEnabled = true
            center.skipForwardCommand.isEnabled = true
            center.changePlaybackPositionCommand.isEnabled = true
            // Lock screen / Control Center previous + next story (Hörwelt player queue in the web app).
            center.nextTrackCommand.isEnabled = true
            center.previousTrackCommand.isEnabled = true
            center.skipBackwardCommand.preferredIntervals = [15]
            center.skipForwardCommand.preferredIntervals = [15]

            center.playCommand.addTarget { [weak self] _ in
                self?.evaluateAudioJS("try{if(window.DARKidsAudioRemote)DARKidsAudioRemote.play()}catch(e){}")
                return .success
            }
            center.pauseCommand.addTarget { [weak self] _ in
                self?.evaluateAudioJS("try{if(window.DARKidsAudioRemote)DARKidsAudioRemote.pause()}catch(e){}")
                return .success
            }
            center.skipBackwardCommand.addTarget { [weak self] event in
                let interval = (event as? MPSkipIntervalCommandEvent)?.interval ?? 15
                self?.evaluateAudioJS("try{if(window.DARKidsAudioRemote)DARKidsAudioRemote.seekBy(-\(interval))}catch(e){}")
                return .success
            }
            center.skipForwardCommand.addTarget { [weak self] event in
                let interval = (event as? MPSkipIntervalCommandEvent)?.interval ?? 15
                self?.evaluateAudioJS("try{if(window.DARKidsAudioRemote)DARKidsAudioRemote.seekBy(\(interval))}catch(e){}")
                return .success
            }
            center.nextTrackCommand.addTarget { [weak self] _ in
                self?.evaluateAudioJS("try{DARKidsAudioRemote.next&&DARKidsAudioRemote.next()}catch(e){}")
                return .success
            }
            center.previousTrackCommand.addTarget { [weak self] _ in
                self?.evaluateAudioJS("try{DARKidsAudioRemote.previous&&DARKidsAudioRemote.previous()}catch(e){}")
                return .success
            }
            center.changePlaybackPositionCommand.addTarget { [weak self] event in
                guard let position = (event as? MPChangePlaybackPositionCommandEvent)?.positionTime else {
                    return .commandFailed
                }
                self?.evaluateAudioJS("try{if(window.DARKidsAudioRemote)DARKidsAudioRemote.seekTo(\(position))}catch(e){}")
                return .success
            }
        }

        private func evaluateAudioJS(_ source: String) {
            DispatchQueue.main.async { [weak self] in
                self?.webView?.evaluateJavaScript(source, completionHandler: nil)
            }
        }

        func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
            let body = message.body as? [String: Any] ?? [:]
            switch message.name {
            case "darKidsNowPlaying":
                applyKidsNowPlaying(body)
            case "darKidsScreenAwake":
                applyKidsScreenAwake(body)
            case "darKidsPush":
                // Only our own main-frame Kids page may change reminder settings.
                guard message.frameInfo.isMainFrame,
                      let url = message.frameInfo.request.url,
                      KidsAppShell.isOwnHost(url) else { return }
                KidsPush.shared.handle(body)
#if !KIDS_CREATOR_TEST
            case KidsAuthBridge.handlerName:
                KidsAuthBridge.shared.handle(message, in: webView)
            case KidsGeoBridge.handlerName:
                KidsGeoBridge.shared.handle(message, in: webView)
#endif
            default:
                break
            }
        }

        func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
#if KIDS_CREATOR_TEST
            if let tab = pendingCreatorTab {
                pendingCreatorTab = nil
                activateCreatorTab(tab, in: webView)
            }
#endif
            guard !hasPresentedInitialPage else { return }
            hasPresentedInitialPage = true
#if !KIDS_CREATOR_TEST
            // Do not claim success for a blank/error page or an intermediate redirect.
            webView.evaluateJavaScript(
                "Boolean(document.getElementById('view-today') && document.querySelector('#view-today .hero'))"
            ) { value, _ in
                DispatchQueue.main.async {
                    NotificationCenter.default.post(
                        name: Notification.Name((value as? Bool == true)
                            ? "DarKidsVisitorPageLoaded" : "DarKidsVisitorLoadFailed"),
                        object: nil
                    )
                }
            }
#endif
            UIView.animate(
                withDuration: 0.28,
                delay: 0,
                options: [.allowUserInteraction, .beginFromCurrentState, .curveEaseOut]
            ) {
                webView.alpha = 1
            }
        }

        func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
#if !KIDS_CREATOR_TEST
            // A canceled request can be a normal redirect/retry; do not dismiss progress
            // or prematurely mark the initial page as presented.
            if (error as NSError).code == NSURLErrorCancelled { return }
            if !hasPresentedInitialPage {
                NotificationCenter.default.post(name: Notification.Name("DarKidsVisitorLoadFailed"), object: nil)
            }
#endif
            presentWebView(webView)
        }

        func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
#if !KIDS_CREATOR_TEST
            // A canceled request can be a normal redirect/retry; do not dismiss progress
            // or prematurely mark the initial page as presented.
            if (error as NSError).code == NSURLErrorCancelled { return }
            if !hasPresentedInitialPage {
                NotificationCenter.default.post(name: Notification.Name("DarKidsVisitorLoadFailed"), object: nil)
            }
#endif
            presentWebView(webView)
        }

        private func presentWebView(_ webView: WKWebView) {
            guard !hasPresentedInitialPage else { return }
            hasPresentedInitialPage = true
            webView.alpha = 1
        }

        func webView(
            _ webView: WKWebView,
            decidePolicyFor navigationAction: WKNavigationAction,
            decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
        ) {
            guard let url = navigationAction.request.url else {
                decisionHandler(.cancel)
                return
            }

            let scheme = url.scheme?.lowercased() ?? ""
            if scheme == "about" || scheme == "blob" || scheme == "data" {
                decisionHandler(.allow)
                return
            }

            if navigationAction.targetFrame?.isMainFrame == false {
                decisionHandler(.allow)
                return
            }

            if scheme == "daraltawhidkids" || scheme == "daraltawhidkidstest" {
                decisionHandler(.cancel)
                webView.load(
                    URLRequest(
                        url: KidsAppShell.inAppURL(from: url),
                        cachePolicy: .reloadIgnoringLocalCacheData,
                        timeoutInterval: 30
                    )
                )
                return
            }

            if KidsAppShell.isKidsURL(url) {
#if KIDS_CREATOR_TEST
                // CRITICAL: never enter the public visitor host even if an
                // absolute /kids/ deep link is embedded in the test document.
                if !KidsAppShell.isOwnHost(url) {
                    decisionHandler(.cancel)
                    webView.load(URLRequest(
                        url: KidsAppShell.inAppURL(from: url),
                        cachePolicy: .reloadIgnoringLocalCacheData,
                        timeoutInterval: 30
                    ))
                    return
                }
#endif
                decisionHandler(.allow)
                return
            }

            if KidsAppShell.isOwnHost(url) {
                decisionHandler(.cancel)
                loadKidsHome(in: webView)
                return
            }

            if scheme == "tel" || scheme == "mailto" {
                UIApplication.shared.open(url)
                decisionHandler(.cancel)
                return
            }

            // Keep the Kids shell. Do not hand http(s) to Safari.
            decisionHandler(.cancel)
        }

        func webView(
            _ webView: WKWebView,
            createWebViewWith configuration: WKWebViewConfiguration,
            for navigationAction: WKNavigationAction,
            windowFeatures: WKWindowFeatures
        ) -> WKWebView? {
            guard let url = navigationAction.request.url else { return nil }
            if KidsAppShell.isKidsURL(url) || KidsAppShell.isOwnHost(url) {
                webView.load(
                    URLRequest(
                        url: KidsAppShell.inAppURL(from: url),
                        cachePolicy: .reloadIgnoringLocalCacheData,
                        timeoutInterval: 30
                    )
                )
            }
            return nil
        }
    }
}

// Keep in sync with kids/top-stability-v1.js
private let kidsTopStabilityScript = #"""
/* KIDS_TOP_STABILITY_V1 — the Home header can never end up under the status bar / Dynamic Island.
   1) Fixed top safe-area scrim in the theme colour; fades in only while Home is scrolled (invisible at rest).
   2) .shell scroll reset on app resume and on returning to Heute (small drifts only, never a reading position).
   3) Small swipe near the top settles back to 0.
   4) Re-locks the Home geometry when the safe-area inset changes after it was measured (0 -> 62 race).
   Same file is shipped on the web and injected by the iOS app (so it works without a web deploy). */
(function(){
  "use strict";
  if(window.__kidsTopFix)return;
  function R(){return document.documentElement}
  var api=window.__kidsTopFix={version:1};
  var probe=null,scrim=null,lockSa=null,relockTimer=0,settleTimer=0,touching=false,lastScrollAt=0,raf=0;

  function q(s){return document.querySelector(s)}
  function shellEl(){return q(".shell")}
  function ensureProbe(){
    if(probe&&probe.isConnected)return probe;
    var host=document.body||R();if(!host)return null;
    probe=document.createElement("div");
    probe.setAttribute("aria-hidden","true");
    probe.style.cssText="position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top,0px)";
    host.appendChild(probe);
    return probe;
  }
  function saTop(){
    var p=ensureProbe();if(!p)return null;
    var v=parseFloat(getComputedStyle(p).paddingTop);
    return isFinite(v)?v:0;
  }

  /* Remember which safe-area inset the Home geometry was measured with. */
  try{
    var sp=CSSStyleDeclaration.prototype.setProperty;
    CSSStyleDeclaration.prototype.setProperty=function(k){
      if(k==="--kids-home-title-top-fixed"){try{lockSa=saTop()}catch(_){}}
      return sp.apply(this,arguments);
    };
  }catch(_){}


  /* ---------- 0) ROOT CAUSE: Home top padding ----------
     html:not([data-view="today"]) .shell{padding-top:max(58px,env(safe-area-inset-top))!important} is what gives Home
     its approved top (the hero is pulled up by -(safe-top+8px) and the art runs under the status bar). At cold start
     data-view is still unset, so Home gets it. As soon as data-view becomes "today" (any tab switch and back,
     back navigation, resume) the rule stops matching, the generic .shell{padding-top:0!important} wins and the whole
     Home sits one safe-area higher (wordmark under the Dynamic Island). Give Home the same padding in both states. */
  function injectCss(){
    if(q("#kidsTopFixCss"))return true;
    var host=document.head||R();if(!host)return false;
    var st=document.createElement("style");st.id="kidsTopFixCss";
    st.textContent='html[data-view="today"] .shell{padding-top:max(58px,env(safe-area-inset-top,0px))!important}';
    host.appendChild(st);return true;
  }

  function homeActive(){var t=q("#view-today");return !!(t&&t.classList.contains("active"))}
  function homeVisible(){
    var sh=shellEl();if(!sh||document.hidden||!homeActive())return false;
    var el=document.elementFromPoint(Math.round((window.innerWidth||360)/2),Math.round((window.innerHeight||640)/2));
    return !!el&&(sh.contains(el)||el===sh);
  }
  function driftMax(){return Math.max(140,Math.round((window.innerHeight||700)*0.2))}

  /* ---------- 2) reset on resume / returning to Heute ---------- */
  function resetTop(maxY){
    var sh=shellEl();if(!sh||!homeVisible())return;
    var y=Number(sh.scrollTop)||0;
    if(y>1&&y<=maxY){try{sh.scrollTo({top:0,left:0,behavior:"auto"})}catch(_){sh.scrollTop=0}}
    var o=document.scrollingElement;
    if(o&&o!==sh&&(Number(o.scrollTop)||0)>1){try{window.scrollTo(0,0)}catch(_){}o.scrollTop=0}
    updateScrim();
  }
  api.resume=function(){
    resetTop(driftMax());checkSafeArea();
    setTimeout(function(){resetTop(driftMax());checkSafeArea()},350);
    setTimeout(function(){resetTop(driftMax())},1100);
  };

  /* ---------- 4) safe-area race ---------- */
  function relock(){
    clearTimeout(relockTimer);
    relockTimer=setTimeout(function(){
      try{window.dispatchEvent(new Event("orientationchange"))}catch(_){}
      setTimeout(function(){lockSa=saTop();updateScrim()},400);
    },120);
  }
  function checkSafeArea(){
    var s=saTop();if(s===null)return;
    if(lockSa===null){lockSa=s;return}
    if(Math.abs(s-lockSa)>0.5)relock();
  }

  /* ---------- 1) scrim ---------- */
  function themeColor(){
    var app=q(".app"),c="";
    try{
      var bg=getComputedStyle(app||document.body).backgroundImage||"";
      var m=bg.match(/rgba?\([^)]*\)/);if(m)c=m[0];
      if(!c){var b=getComputedStyle(app||document.body).backgroundColor;if(b&&b!=="rgba(0, 0, 0, 0)")c=b}
      if(!c){var b2=getComputedStyle(document.body).backgroundColor;if(b2&&b2!=="rgba(0, 0, 0, 0)")c=b2}
    }catch(_){}
    return c||"rgb(12,38,54)";
  }
  function ensureScrim(){
    if(scrim&&scrim.isConnected)return scrim;
    var host=document.body||R();if(!host)return null;
    if(!q("#kidsTopScrimStyle")){
      var st=document.createElement("style");st.id="kidsTopScrimStyle";
      st.textContent="#kidsTopScrim{position:fixed;left:0;right:0;top:0;height:calc(env(safe-area-inset-top,0px) + 10px);"+
        "pointer-events:none;z-index:9000;opacity:0;transition:opacity .14s linear;"+
        "background:linear-gradient(to bottom,var(--kids-scrim,#0c2636) 0,var(--kids-scrim,#0c2636) calc(100% - 10px),transparent 100%)}"+
        "#kidsTopScrim.on{opacity:1}";
      (document.head||R()).appendChild(st);
    }
    scrim=document.createElement("div");scrim.id="kidsTopScrim";scrim.setAttribute("aria-hidden","true");
    host.appendChild(scrim);
    return scrim;
  }
  function updateScrim(){
    var s=ensureScrim();if(!s)return;
    var sh=shellEl(),sa=saTop()||0;
    var on=!!sh&&sa>=1&&(Number(sh.scrollTop)||0)>1&&homeVisible();
    if(on)s.style.setProperty("--kids-scrim",themeColor());
    s.classList.toggle("on",on);
  }
  function queueUpdate(){
    if(raf)return;
    raf=requestAnimationFrame(function(){raf=0;updateScrim()});
  }

  /* ---------- 3) small swipe settles back to the top ---------- */
  function scheduleSettle(){
    clearTimeout(settleTimer);
    settleTimer=setTimeout(function(){
      if(touching||Date.now()-lastScrollAt<120){scheduleSettle();return}
      var sh=shellEl();if(!sh||!homeVisible())return;
      var y=Number(sh.scrollTop)||0;
      if(y>1&&y<=80){try{sh.scrollTo({top:0,left:0,behavior:"smooth"})}catch(_){sh.scrollTop=0}}
    },140);
  }

  function bind(){
    injectCss();
    var sh=shellEl();
    if(sh){
      sh.addEventListener("scroll",function(){lastScrollAt=Date.now();queueUpdate();if(!touching)scheduleSettle()},{passive:true});
    }
    document.addEventListener("touchstart",function(){touching=true},{passive:true,capture:true});
    document.addEventListener("touchend",function(){touching=false;lastScrollAt=Date.now();scheduleSettle()},{passive:true,capture:true});
    document.addEventListener("touchcancel",function(){touching=false;scheduleSettle()},{passive:true,capture:true});
    document.addEventListener("visibilitychange",function(){if(!document.hidden)api.resume()});
    window.addEventListener("pageshow",function(){api.resume()},{passive:true});
    window.addEventListener("focus",function(){api.resume()},{passive:true});
    window.addEventListener("resize",function(){checkSafeArea();queueUpdate()},{passive:true});
    if(window.visualViewport)window.visualViewport.addEventListener("resize",function(){checkSafeArea();queueUpdate()},{passive:true});
    window.addEventListener("load",function(){checkSafeArea();setTimeout(checkSafeArea,700);setTimeout(checkSafeArea,2000)});
    document.addEventListener("click",function(e){
      var tab=e.target&&e.target.closest&&e.target.closest('.bottom-nav .nav-btn[data-target="today"]');
      if(tab){setTimeout(function(){resetTop(1e6)},60);setTimeout(function(){resetTop(1e6)},960)}
    },true);
    var today=q("#view-today");
    if(today&&typeof MutationObserver==="function"){
      var was=today.classList.contains("active");
      new MutationObserver(function(){
        var now=today.classList.contains("active");
        if(now&&!was){setTimeout(function(){resetTop(driftMax())},60);setTimeout(function(){resetTop(driftMax())},960)}
        was=now;queueUpdate();
      }).observe(today,{attributes:true,attributeFilter:["class"]});
    }
    setInterval(function(){if(!document.hidden){checkSafeArea();queueUpdate()}},1500);
    checkSafeArea();updateScrim();
    if(R())R().setAttribute("data-kids-top-fix","1");
  }

  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bind,{once:true});
  else bind();
})();

"""#
