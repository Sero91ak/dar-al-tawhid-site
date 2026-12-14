package de.daraltawhid.kids

import android.Manifest
import android.annotation.SuppressLint
import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.pm.PackageManager
import android.os.Build
import android.webkit.GeolocationPermissions
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import androidx.webkit.JavaScriptReplyProxy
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
    private var notificationReply: JavaScriptReplyProxy? = null
    private val notificationChannelId = "kids_local_reminders"

    private fun isTrustedKidsPage(): Boolean {
        if (!::webView.isInitialized) return false
        val uri = webView.url?.let(Uri::parse) ?: return false
        return uri.scheme == "https" && KidsShell.isOwnHost(uri) &&
            (uri.path == "/kids" || uri.path.orEmpty().startsWith("/kids/"))
    }

    private fun hasLocation(): Boolean =
        ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_COARSE_LOCATION) ==
            PackageManager.PERMISSION_GRANTED

    private val requestLocation = registerForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
        val pending = pendingGeo
        pendingGeo = null
        pending?.second?.invoke(pending.first, granted && isTrustedKidsPage(), false)
    }

    private fun notificationsAllowed(): Boolean =
        NotificationManagerCompat.from(this).areNotificationsEnabled() &&
            (Build.VERSION.SDK_INT < 33 || ContextCompat.checkSelfPermission(this,
                Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED)

    private fun replyPermission(proxy: JavaScriptReplyProxy, requested: Boolean = false, message: String = "") {
        if (!isTrustedKidsPage()) return
        val reply = JSONObject().put("status", if (notificationsAllowed()) "granted" else "denied")
            .put("requested", requested).put("message", message)
        try { proxy.postMessage(reply.toString()) } catch (_: IllegalStateException) {}
    }

    private val requestNotifications = registerForActivityResult(ActivityResultContracts.RequestPermission()) {
        val proxy = notificationReply
        notificationReply = null
        proxy?.let { replyPermission(it, true) }
    }

    @SuppressLint("MissingPermission")
    private fun testLocalNotification(proxy: JavaScriptReplyProxy) {
        if (!notificationsAllowed()) {
            replyPermission(proxy, message = "Android-Mitteilungen sind nicht freigegeben.")
            return
        }
        val manager = getSystemService(NotificationManager::class.java)
        manager.createNotificationChannel(NotificationChannel(notificationChannelId,
            "TAWḤĪD KIDS · Lokale Mitteilungen", NotificationManager.IMPORTANCE_DEFAULT))
        if (manager.getNotificationChannel(notificationChannelId)?.importance == NotificationManager.IMPORTANCE_NONE) {
            replyPermission(proxy, message = "Der Kids-Mitteilungskanal ist in Android deaktiviert.")
            return
        }
        val notification = NotificationCompat.Builder(this, notificationChannelId)
            .setSmallIcon(android.R.drawable.ic_dialog_info)
            .setContentTitle("TAWḤĪD KIDS")
            .setContentText("As-Salāmu ʿalaykum! Lokale Prüfmitteilung.")
            .setAutoCancel(true).build()
        NotificationManagerCompat.from(this).notify(1515, notification)
        replyPermission(proxy, message = "Lokale Prüfmitteilung angezeigt. Kein Fern-Push.")
    }

    private fun openAppSettings() {
        try {
            startActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:$packageName")))
        } catch (_: ActivityNotFoundException) {
            try { startActivity(Intent(Settings.ACTION_SETTINGS)) } catch (_: ActivityNotFoundException) {}
        }
    }

    private fun setupDevicePermissionsBridge() {
        if (!WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) return
        WebViewCompat.addWebMessageListener(webView, "DARKidsDevicePermissions",
            setOf("https://dar-al-tawhid.de", "https://www.dar-al-tawhid.de")
        ) { _, message, origin, isMainFrame, proxy ->
            if (!isMainFrame || origin.scheme != "https" || !KidsShell.isOwnHost(origin) ||
                !isTrustedKidsPage()) return@addWebMessageListener
            runOnUiThread {
                if (!isTrustedKidsPage()) return@runOnUiThread
                when (message.data) {
                    "status" -> replyPermission(proxy)
                    "request-notifications" -> {
                        if (Build.VERSION.SDK_INT >= 33 && !notificationsAllowed() &&
                            ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                            if (notificationReply == null) {
                                notificationReply = proxy
                                requestNotifications.launch(Manifest.permission.POST_NOTIFICATIONS)
                            }
                        } else replyPermission(proxy, true)
                    }
                    "test-notification" -> testLocalNotification(proxy)
                    "disable-notifications" -> {
                        NotificationManagerCompat.from(this).cancel(1515)
                        replyPermission(proxy)
                    }
                    "open-settings" -> openAppSettings()
                }
            }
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
            setGeolocationEnabled(true)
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
        setupDevicePermissionsBridge()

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
            if (uri.scheme != "https" || !KidsShell.isOwnHost(uri) || !isTrustedKidsPage()) {
                callback.invoke(origin, false, false)
                return
            }
            if (hasLocation()) {
                callback.invoke(origin, true, false)
                return
            }
            if (pendingGeo != null) {
                callback.invoke(origin, false, false)
                return
            }
            pendingGeo = origin to callback
            requestLocation.launch(Manifest.permission.ACCESS_COARSE_LOCATION)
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
