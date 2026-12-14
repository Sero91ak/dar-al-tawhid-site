package de.daraltawhid.kids

import android.annotation.SuppressLint
import android.Manifest
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.pm.PackageManager
import android.os.Build
import android.webkit.GeolocationPermissions
import org.json.JSONObject
import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import android.graphics.Color
import android.os.Bundle
import android.os.Message
import android.provider.Settings
import android.view.View
import android.view.ViewGroup
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.LinearLayout
import androidx.activity.OnBackPressedCallback
import androidx.activity.SystemBarStyle
import androidx.activity.enableEdgeToEdge
import androidx.appcompat.app.AppCompatActivity
import androidx.appcompat.app.AlertDialog
import androidx.core.view.ViewCompat
import androidx.core.graphics.Insets
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature

class MainActivity : AppCompatActivity() {
    private lateinit var webView: WebView
    private lateinit var errorOverlay: LinearLayout
    private var pendingUrl: String = KidsShell.START_URL
    private var pendingGeo: Pair<String, GeolocationPermissions.Callback>? = null
    private val devicePrefs by lazy { getSharedPreferences("kids_device_permissions", MODE_PRIVATE) }
    private val notifications by lazy { getSystemService(NotificationManager::class.java) }
    private val notifyChannel = "kids_parent_test"
    private val geoRequest = 481
    private val notifyRequest = 482

    private fun trustedKidsPage(): Boolean {
        val uri = webView.url?.let(Uri::parse) ?: return false
        return uri.scheme == "https" && KidsShell.isOwnHost(uri) && uri.path.orEmpty().startsWith("/kids/")
    }
    private fun notifyAllowed(): Boolean =
        notifications.areNotificationsEnabled() &&
        (Build.VERSION.SDK_INT < 33 || checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED)

    private fun replyDevice(message: String = "") {
        if (!::webView.isInitialized || !trustedKidsPage()) return
        val status = when {
            !notifyAllowed() -> "nicht erlaubt"
            devicePrefs.getBoolean("notifications", false) -> "erlaubt · Prüfmitteilungen aktiv"
            else -> "System erlaubt · App ausgeschaltet"
        }
        val payload = JSONObject().put("notifications", status).put("message", message)
        webView.evaluateJavascript("window.dispatchEvent(new CustomEvent('dar-kids-device-native',{detail:$payload}))", null)
    }

    private fun handleDeviceAction(action: String) {
        when (action) {
            "status" -> replyDevice()
            "open-settings" -> try {
                startActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:$packageName")))
            } catch (_: ActivityNotFoundException) { replyDevice("Bitte die Android-App-Einstellungen manuell öffnen.") }
            "request-notifications" -> {
                if (notifyAllowed()) {
                    devicePrefs.edit().putBoolean("notifications", true).apply()
                    replyDevice("Systemfreigabe erteilt. Fernversand noch nicht verbunden.")
                } else if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                    requestPermissions(arrayOf(Manifest.permission.POST_NOTIFICATIONS), notifyRequest)
                } else replyDevice("Bitte Mitteilungen in den Android-App-Einstellungen erlauben.")
            }
            "disable-notifications" -> {
                devicePrefs.edit().putBoolean("notifications", false).apply()
                notifications.cancel("kids-permission", 481)
                replyDevice("Prüfmitteilungen ausgeschaltet.")
            }
            "test-notifications" -> {
                if (!notifyAllowed() || !devicePrefs.getBoolean("notifications", false)) {
                    replyDevice("Mitteilungen zuerst erlauben."); return
                }
                notifications.createNotificationChannel(NotificationChannel(notifyChannel, "Kids · Prüfmitteilungen", NotificationManager.IMPORTANCE_DEFAULT))
                val test = Notification.Builder(this, notifyChannel)
                    .setSmallIcon(android.R.drawable.ic_dialog_info)
                    .setContentTitle("TAWḤĪD KIDS")
                    .setContentText("Deine Prüfmitteilung ist angekommen.")
                    .setAutoCancel(true).build()
                notifications.notify("kids-permission", 481, test)
                replyDevice("Prüfmitteilung an Android übergeben.")
            }
        }
    }

    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<out String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == geoRequest) {
            val p = pendingGeo; pendingGeo = null
            val allowed = checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED
            if (p != null) p.second.invoke(p.first, allowed && trustedKidsPage(), false)
        } else if (requestCode == notifyRequest) {
            devicePrefs.edit().putBoolean("notifications", notifyAllowed()).apply()
            replyDevice(if (notifyAllowed()) "Systemfreigabe erteilt." else "Mitteilungen nicht erlaubt.")
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.dark(Color.TRANSPARENT),
            navigationBarStyle = SystemBarStyle.dark(Color.TRANSPARENT)
        )
        setContentView(R.layout.activity_main)
        webView = findViewById(R.id.webView)
        errorOverlay = findViewById(R.id.errorOverlay)
        findViewById<Button>(R.id.retryButton).setOnClickListener {
            errorOverlay.visibility = View.GONE
            webView.loadUrl(pendingUrl)
        }

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            allowFileAccess = false
            allowContentAccess = false
            mediaPlaybackRequiresUserGesture = false
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            cacheMode = WebSettings.LOAD_DEFAULT
            userAgentString = "$userAgentString TawhidKidsAndroid/${BuildConfig.VERSION_NAME}"
            setSupportMultipleWindows(true)
            javaScriptCanOpenWindowsAutomatically = false
        }
        webView.webViewClient = KidsWebViewClient()
        webView.webChromeClient = KidsChromeClient()

        // Origin-scoped device permission bridge, no background location or push provider.
        if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
            WebViewCompat.addWebMessageListener(
                webView, "DARKidsDeviceSettings",
                setOf("https://dar-al-tawhid.de", "https://www.dar-al-tawhid.de")
            ) { _, message, sourceOrigin, isMainFrame, _ ->
                if (!isMainFrame || sourceOrigin.scheme != "https" || !KidsShell.isOwnHost(sourceOrigin)) return@addWebMessageListener
                val action = message.data ?: return@addWebMessageListener
                runOnUiThread { if (trustedKidsPage()) handleDeviceAction(action) }
            }
        }

        // A narrowly scoped native bridge. Only the trusted HTTPS Kids
        // main frame may request the settings screen; no setting is changed.
        if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
            WebViewCompat.addWebMessageListener(
                webView, "DARKidsFocusSettings",
                setOf("https://dar-al-tawhid.de", "https://www.dar-al-tawhid.de")
            ) { _, message, sourceOrigin, isMainFrame, _ ->
                if (!isMainFrame || sourceOrigin.scheme != "https" ||
                    !KidsShell.isOwnHost(sourceOrigin) ||
                    message.data != "open-security-settings") return@addWebMessageListener
                val current = webView.url?.let(Uri::parse) ?: return@addWebMessageListener
                if (current.scheme != "https" || !KidsShell.isOwnHost(current) ||
                    !current.path.orEmpty().startsWith("/kids/")) return@addWebMessageListener
                runOnUiThread {
                    AlertDialog.Builder(this)
                        .setTitle("Für Eltern")
                        .setMessage("Android-Sicherheitseinstellungen öffnen? Suche dort nach App anheften oder Bildschirm fixieren.")
                        .setNegativeButton("Abbrechen", null)
                        .setPositiveButton("Einstellungen öffnen") { _, _ ->
                            try {
                                startActivity(Intent(Settings.ACTION_SECURITY_SETTINGS))
                            } catch (_: ActivityNotFoundException) {
                                try {
                                    startActivity(Intent(Settings.ACTION_SETTINGS))
                                } catch (_: ActivityNotFoundException) {
                                    // Manual instructions remain in the learning guide.
                                }
                            }
                        }
                        .show()
                }
            }
        }


        // A modern WebView forwards overlapping system bars and cutouts to CSS
        // safe-area-inset-* itself. Never add native padding on top of that.
        // On older engines, inset the WebView exactly once via layout margins
        // so interactive content cannot end up under a system bar or notch.
        val webViewMajor = WebViewCompat.getCurrentWebViewPackage(this)
            ?.versionName?.substringBefore('.')?.toIntOrNull() ?: 0
        if (webViewMajor < 144) {
            ViewCompat.setOnApplyWindowInsetsListener(webView) { view, insets ->
                val types = WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout()
                val safe = insets.getInsets(types)
                val params = view.layoutParams as ViewGroup.MarginLayoutParams
                if (params.leftMargin != safe.left || params.topMargin != safe.top ||
                    params.rightMargin != safe.right || params.bottomMargin != safe.bottom) {
                    params.setMargins(safe.left, safe.top, safe.right, safe.bottom)
                    view.layoutParams = params
                }
                WindowInsetsCompat.Builder(insets).setInsets(types, Insets.NONE).build()
            }
        }
        ViewCompat.requestApplyInsets(webView)

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (webView.canGoBack()) webView.goBack() else finish()
            }
        })

        pendingUrl = KidsShell.inAppUrl(intent?.data)
        webView.loadUrl(pendingUrl)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        pendingUrl = KidsShell.inAppUrl(intent.data)
        webView.loadUrl(pendingUrl)
    }

    override fun onResume() {
        super.onResume()
        webView.onResume()
        replyDevice()
    }

    override fun onPause() {
        webView.onPause()
        super.onPause()
    }

    private fun openOutside(uri: Uri) {
        try {
            startActivity(Intent(Intent.ACTION_VIEW, uri))
        } catch (_: ActivityNotFoundException) {
        }
    }

    private inner class KidsWebViewClient : WebViewClient() {
        override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
            val uri = request.url ?: return false
            if (KidsShell.isOwnHost(uri)) return false
            if (request.isForMainFrame) openOutside(uri)
            return true
        }

        override fun onReceivedError(
            view: WebView,
            request: WebResourceRequest,
            error: WebResourceError
        ) {
            if (request.isForMainFrame) errorOverlay.visibility = View.VISIBLE
        }
    }

    private inner class KidsChromeClient : WebChromeClient() {
        override fun onGeolocationPermissionsShowPrompt(origin: String, callback: GeolocationPermissions.Callback) {
            val uri = Uri.parse(origin)
            if (!trustedKidsPage() || uri.scheme != "https" || !KidsShell.isOwnHost(uri)) {
                callback.invoke(origin, false, false); return
            }
            if (checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED) {
                callback.invoke(origin, true, false); return
            }
            if (pendingGeo != null) { callback.invoke(origin, false, false); return }
            pendingGeo = Pair(origin, callback)
            requestPermissions(arrayOf(Manifest.permission.ACCESS_COARSE_LOCATION), geoRequest)
        }

        override fun onGeolocationPermissionsHidePrompt() {
            pendingGeo = null
        }

        override fun onCreateWindow(
            view: WebView,
            isDialog: Boolean,
            isUserGesture: Boolean,
            resultMsg: Message
        ): Boolean {
            val popup = WebView(view.context)
            popup.webViewClient = object : WebViewClient() {
                override fun shouldOverrideUrlLoading(popupView: WebView, request: WebResourceRequest): Boolean {
                    val uri = request.url ?: return true
                    if (KidsShell.isOwnHost(uri)) view.loadUrl(uri.toString()) else openOutside(uri)
                    return true
                }
            }
            val transport = resultMsg.obj as WebView.WebViewTransport
            transport.webView = popup
            resultMsg.sendToTarget()
            return true
        }
    }
}
