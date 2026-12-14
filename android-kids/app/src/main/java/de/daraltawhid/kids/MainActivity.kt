package de.daraltawhid.kids

import android.annotation.SuppressLint
import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import android.graphics.Color
import android.os.Bundle
import android.os.Message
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
import androidx.core.view.ViewCompat
import androidx.core.graphics.Insets
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebViewCompat

class MainActivity : AppCompatActivity() {
    private lateinit var webView: WebView
    private lateinit var errorOverlay: LinearLayout
    private var pendingUrl: String = KidsShell.START_URL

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
