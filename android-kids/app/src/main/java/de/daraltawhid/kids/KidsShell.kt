package de.daraltawhid.kids

import android.net.Uri

object KidsShell {
    const val HOST = "dar-al-tawhid.de"
    const val WWW_HOST = "www.dar-al-tawhid.de"
    const val START_URL = "https://dar-al-tawhid.de/kids/"

    fun isOwnHost(uri: Uri?): Boolean {
        if (uri == null) return false
        val scheme = uri.scheme?.lowercase().orEmpty()
        val host = uri.host?.lowercase().orEmpty()
        return (scheme == "https" || scheme == "http") &&
            (host == HOST || host == WWW_HOST)
    }

    fun inAppUrl(incoming: Uri?): String {
        val source = incoming ?: return START_URL
        if (!isOwnHost(source)) return START_URL
        val path = source.path.orEmpty()
        if (path != "/kids" && !path.startsWith("/kids/")) return START_URL
        return source.buildUpon().scheme("https").authority(HOST).build().toString()
    }
}
