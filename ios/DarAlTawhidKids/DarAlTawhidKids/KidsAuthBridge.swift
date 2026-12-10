import Foundation
import UIKit
import WebKit
import AuthenticationServices

/// KIDS_AUTH_BRIDGE_V1 — native sign-in for the optional parent account (kids/eltern-konto.html).
/// Contract with the web page (kids/eltern-konto.html + kids/kids-parent-account-v1.js):
///   web → native: webkit.messageHandlers.darKidsAuth.postMessage({action:"apple", nonce:<sha256 hex>})
///                 webkit.messageHandlers.darKidsAuth.postMessage({action:"google", url:<Supabase /auth/v1/authorize URL>})
///   native → web (same frame): window.__darKidsAuthReply({ok:true, idToken}) | ({ok:true, callback}) | ({ok:false, error:"cancelled"|"failed"})
/// The native side never sees or stores Supabase sessions; the page exchanges the ID token / PKCE code itself.
/// Only our own host and only the parent-account page may call this bridge.
final class KidsAuthBridge: NSObject, ASAuthorizationControllerDelegate,
    ASAuthorizationControllerPresentationContextProviding, ASWebAuthenticationPresentationContextProviding {

    static let shared = KidsAuthBridge()
    static let handlerName = "darKidsAuth"
    private static let supabaseHost = "djyfkttjbdraynuxrzno.supabase.co"
    private static let callbackScheme = "daraltawhidkids"
    private static let callbackURL = "daraltawhidkids://auth-callback"

    private weak var webView: WKWebView?
    private var replyFrame: WKFrameInfo?
    private var appleController: ASAuthorizationController?
    private var webSession: ASWebAuthenticationSession?

    func handle(_ message: WKScriptMessage, in webView: WKWebView?) {
        guard let webView = webView,
              let pageURL = message.frameInfo.request.url,
              KidsAppShell.isOwnHost(pageURL),
              pageURL.path.lowercased().hasPrefix("/kids/eltern-konto"),
              let body = message.body as? [String: Any],
              let action = body["action"] as? String else { return }
        // A second request while one is running is answered as failed; the first one continues.
        if replyFrame != nil {
            reply(["ok": false, "error": "failed"], webView: webView, frame: message.frameInfo)
            return
        }
        self.webView = webView
        self.replyFrame = message.frameInfo
        switch action {
        case "apple":
            guard let nonce = body["nonce"] as? String,
                  nonce.count == 64, nonce.allSatisfy({ $0.isHexDigit }) else { finish(["ok": false, "error": "failed"]); return }
            startApple(nonce: nonce)
        case "google":
            guard let raw = body["url"] as? String, let url = URL(string: raw), Self.isAllowedAuthorizeURL(url, provider: "google") else {
                finish(["ok": false, "error": "failed"]); return
            }
            startWebSession(url)
        default:
            finish(["ok": false, "error": "failed"])
        }
    }

    static func isAllowedAuthorizeURL(_ url: URL, provider: String) -> Bool {
        guard url.scheme == "https", url.host?.lowercased() == supabaseHost, url.path == "/auth/v1/authorize",
              let items = URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems else { return false }
        func value(_ name: String) -> String? { items.first(where: { $0.name == name })?.value }
        return value("provider") == provider
            && value("redirect_to") == callbackURL
            && value("flow_type") == "pkce"
            && (value("code_challenge")?.count ?? 0) >= 43
    }

    // MARK: Sign in with Apple (native, ID token)

    private func startApple(nonce: String) {
        let request = ASAuthorizationAppleIDProvider().createRequest()
        request.requestedScopes = [.email]
        request.nonce = nonce // already SHA-256 (hex); the page keeps the raw nonce for Supabase
        let controller = ASAuthorizationController(authorizationRequests: [request])
        controller.delegate = self
        controller.presentationContextProvider = self
        appleController = controller
        controller.performRequests()
    }

    func authorizationController(controller: ASAuthorizationController, didCompleteWithAuthorization authorization: ASAuthorization) {
        guard let credential = authorization.credential as? ASAuthorizationAppleIDCredential,
              let data = credential.identityToken,
              let token = String(data: data, encoding: .utf8) else {
            finish(["ok": false, "error": "failed"]); return
        }
        finish(["ok": true, "idToken": token])
    }

    func authorizationController(controller: ASAuthorizationController, didCompleteWithError error: Error) {
        let cancelled = (error as? ASAuthorizationError)?.code == .canceled
        finish(["ok": false, "error": cancelled ? "cancelled" : "failed"])
    }

    func presentationAnchor(for controller: ASAuthorizationController) -> ASPresentationAnchor { anchor() }

    // MARK: Google (and other OAuth providers) via the system browser session

    private func startWebSession(_ url: URL) {
        let session = ASWebAuthenticationSession(url: url, callbackURLScheme: Self.callbackScheme) { [weak self] callback, error in
            DispatchQueue.main.async {
                guard let self = self else { return }
                if let callback = callback, callback.scheme == Self.callbackScheme, callback.host == "auth-callback" {
                    self.finish(["ok": true, "callback": callback.absoluteString])
                } else {
                    let cancelled = (error as? ASWebAuthenticationSessionError)?.code == .canceledLogin
                    self.finish(["ok": false, "error": cancelled ? "cancelled" : "failed"])
                }
            }
        }
        session.presentationContextProvider = self
        session.prefersEphemeralWebBrowserSession = false
        webSession = session
        if !session.start() { finish(["ok": false, "error": "failed"]) }
    }

    func presentationAnchor(for session: ASWebAuthenticationSession) -> ASPresentationAnchor { anchor() }

    // MARK: Helpers

    private func anchor() -> ASPresentationAnchor {
        if let window = webView?.window { return window }
        let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
        return scenes.flatMap { $0.windows }.first(where: { $0.isKeyWindow }) ?? ASPresentationAnchor()
    }

    private func finish(_ result: [String: Any]) {
        let frame = replyFrame
        replyFrame = nil
        appleController = nil
        webSession = nil
        guard let webView = webView else { return }
        reply(result, webView: webView, frame: frame)
    }

    private func reply(_ result: [String: Any], webView: WKWebView, frame: WKFrameInfo?) {
        guard let data = try? JSONSerialization.data(withJSONObject: result),
              let json = String(data: data, encoding: .utf8) else { return }
        let js = "window.__darKidsAuthReply&&window.__darKidsAuthReply(\(json))"
        DispatchQueue.main.async {
            webView.evaluateJavaScript(js, in: frame, in: .page, completionHandler: { _ in })
        }
    }
}
