import Foundation
import CoreLocation
import WebKit

/// KIDS_GEO_BRIDGE_V1 — exact device location for prayer times / Qibla without a second WebKit prompt.
/// navigator.geolocation (and permissions.query for "geolocation") are replaced in our own pages by a
/// small polyfill that asks CLLocationManager natively (one iOS prompt, German, precise location).
/// Contract:
///   web → native: webkit.messageHandlers.darKidsGeo.postMessage({action:"get", id:<n>, maximumAge:<ms>})
///                 webkit.messageHandlers.darKidsGeo.postMessage({action:"state"})
///   native → web: window.__darKidsGeoReply(id, {ok:true, lat, lon, acc, alt, altAcc, ts}) | (id, {ok:false, code:1|2|3})
///                 window.__darKidsGeoState = "granted" | "denied" | "prompt"
final class KidsGeoBridge: NSObject, CLLocationManagerDelegate {
    static let shared = KidsGeoBridge()
    static let handlerName = "darKidsGeo"
    static let fullAccuracyPurposeKey = "KidsPrayerAndQibla"

    private let manager = CLLocationManager()
    private weak var webView: WKWebView?
    private var waiting: [(id: Int, frame: WKFrameInfo)] = []
    private var lastLocation: CLLocation?
    private var asked = false

    override init() {
        super.init()
        manager.delegate = self
        manager.desiredAccuracy = kCLLocationAccuracyBest
    }

    static let polyfill = #"""
    (function(){
      try{
        var mh=window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.darKidsGeo;
        if(!mh||window.__darKidsGeoPolyfill)return;
        window.__darKidsGeoPolyfill=true;
        if(!window.__darKidsGeoState)window.__darKidsGeoState="prompt";
        var seq=0,pending={},watches={};
        function err(c){return{code:c,message:c===1?"User denied Geolocation":c===3?"Timeout":"Position unavailable",PERMISSION_DENIED:1,POSITION_UNAVAILABLE:2,TIMEOUT:3}}
        function pos(r){return{coords:{latitude:r.lat,longitude:r.lon,accuracy:r.acc,altitude:r.alt==null?null:r.alt,altitudeAccuracy:r.altAcc==null?null:r.altAcc,heading:null,speed:null},timestamp:r.ts||Date.now()}}
        window.__darKidsGeoReply=function(id,r){
          var p=pending[id];if(!p)return;delete pending[id];clearTimeout(p.t);
          try{if(r&&r.ok)p.s&&p.s(pos(r));else p.e&&p.e(err(r&&r.code||2))}catch(e){}
        };
        function get(s,e,o){
          var id=++seq,to=o&&isFinite(o.timeout)&&o.timeout>0?o.timeout:60000;
          pending[id]={s:s,e:e,t:setTimeout(function(){if(pending[id]){delete pending[id];try{e&&e(err(3))}catch(x){}}},Math.max(to,20000))};
          try{mh.postMessage({action:"get",id:id,maximumAge:o&&o.maximumAge>0?o.maximumAge:0})}catch(x){delete pending[id];e&&e(err(2))}
          return id;
        }
        var geo={
          getCurrentPosition:function(s,e,o){get(s,e,o)},
          watchPosition:function(s,e,o){var w=++seq+100000;var tick=function(){get(function(p){if(watches[w])s(p)},function(x){if(watches[w]&&e)e(x)},o)};watches[w]=setInterval(tick,15000);tick();return w},
          clearWatch:function(w){if(watches[w]){clearInterval(watches[w]);delete watches[w]}}
        };
        try{Object.defineProperty(navigator,"geolocation",{value:geo,configurable:true})}catch(x){}
        if(navigator.permissions&&navigator.permissions.query){
          var q=navigator.permissions.query.bind(navigator.permissions);
          navigator.permissions.query=function(d){
            if(d&&d.name==="geolocation")return Promise.resolve({name:"geolocation",state:window.__darKidsGeoState||"prompt",onchange:null,addEventListener:function(){},removeEventListener:function(){}});
            return q(d);
          };
        }
        try{mh.postMessage({action:"state"})}catch(x){}
      }catch(e){}
    })();
    """#

    func handle(_ message: WKScriptMessage, in webView: WKWebView?) {
        guard let webView = webView,
              let pageURL = message.frameInfo.request.url,
              KidsAppShell.isOwnHost(pageURL),
              let body = message.body as? [String: Any],
              let action = body["action"] as? String else { return }
        self.webView = webView
        if action == "state" { pushState(); return }
        guard action == "get", let id = body["id"] as? Int else { return }
        let maxAge = (body["maximumAge"] as? Double) ?? 0
        if let loc = lastLocation, maxAge > 0, Date().timeIntervalSince(loc.timestamp) * 1000 <= maxAge,
           manager.authorizationStatus == .authorizedWhenInUse || manager.authorizationStatus == .authorizedAlways {
            reply(id: id, frame: message.frameInfo, location: loc)
            return
        }
        waiting.append((id, message.frameInfo))
        proceed()
    }

    private func proceed() {
        guard !waiting.isEmpty else { return }
        switch manager.authorizationStatus {
        case .notDetermined:
            asked = true
            manager.requestWhenInUseAuthorization()
        case .denied, .restricted:
            failAll(code: 1)
        default:
            if manager.accuracyAuthorization == .reducedAccuracy {
                manager.requestTemporaryFullAccuracyAuthorization(withPurposeKey: Self.fullAccuracyPurposeKey) { [weak self] _ in
                    self?.manager.requestLocation()
                }
            } else {
                manager.requestLocation()
            }
        }
    }

    func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        pushState()
        if manager.authorizationStatus != .notDetermined { proceed() }
    }

    func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        guard let loc = locations.last else { return }
        lastLocation = loc
        let list = waiting
        waiting.removeAll()
        list.forEach { reply(id: $0.id, frame: $0.frame, location: loc) }
    }

    func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) {
        let code = (error as? CLError)?.code == .denied ? 1 : 2
        if (error as? CLError)?.code == .locationUnknown, !waiting.isEmpty { return } // keeps trying
        failAll(code: code)
    }

    private func failAll(code: Int) {
        let list = waiting
        waiting.removeAll()
        list.forEach { send(id: $0.id, frame: $0.frame, payload: ["ok": false, "code": code]) }
    }

    private func reply(id: Int, frame: WKFrameInfo, location loc: CLLocation) {
        var payload: [String: Any] = [
            "ok": true,
            "lat": loc.coordinate.latitude,
            "lon": loc.coordinate.longitude,
            "acc": loc.horizontalAccuracy,
            "ts": Int(loc.timestamp.timeIntervalSince1970 * 1000)
        ]
        if loc.verticalAccuracy >= 0 { payload["alt"] = loc.altitude; payload["altAcc"] = loc.verticalAccuracy }
        send(id: id, frame: frame, payload: payload)
    }

    private func stateString() -> String {
        switch manager.authorizationStatus {
        case .authorizedWhenInUse, .authorizedAlways: return "granted"
        case .denied, .restricted: return "denied"
        default: return "prompt"
        }
    }

    private func pushState() {
        let js = "window.__darKidsGeoState=\"\(stateString())\""
        DispatchQueue.main.async { [weak self] in self?.webView?.evaluateJavaScript(js, completionHandler: nil) }
    }

    private func send(id: Int, frame: WKFrameInfo, payload: [String: Any]) {
        guard let data = try? JSONSerialization.data(withJSONObject: payload),
              let json = String(data: data, encoding: .utf8) else { return }
        let js = "window.__darKidsGeoReply&&window.__darKidsGeoReply(\(id),\(json))"
        DispatchQueue.main.async { [weak self] in
            self?.webView?.evaluateJavaScript(js, in: frame, in: .page, completionHandler: { _ in })
        }
    }
}
