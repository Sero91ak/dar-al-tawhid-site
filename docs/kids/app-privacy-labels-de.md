# TAWḤĪD KIDS – Vorschlag „App-Datenschutz“ (Nutzungsdaten-Angaben) und PrivacyInfo

Stand 28.11.2026, nach Abschalten der Kinder-Konten (kein Supabase), Entfernen von Cloudflare-Analytics, Google Fonts, Typekit, Open-Meteo und everyayah.com.

## Tatsächliche Datenverarbeitung
| Was | Wohin | Gespeichert? |
|---|---|---|
| Profil (optionaler Vorname, Fortschritt, Einstellungen) | nur lokal im Gerät (localStorage) | nur auf dem Gerät |
| Seiten, Schriften, Audio, Bilder | eigene Domain `dar-al-tawhid.de` (Cloudflare Hosting) | normale Server-Zugriffsprotokolle (IP, Zeit) kurzzeitig durch den Hoster |
| Veröffentlichte Inhalte (Feed) | eigener Dienst, nur GET, keine Nutzerdaten | nein |
| Ortsfreigabe (optional) | auf 3 Dezimalstellen (~110 m) gerundete Koordinaten an eigenen Endpunkt `/api/prayer/times`; Antwort wird nur berechnet | nein, keine Speicherung, keine Verknüpfung |
| Ortssuche | lokal auf dem Gerät (kein Dienst) | nein |
| Lernerinnerung (optional, Eltern) | lokal auf dem Gerät geplant | nein |
| Gebetszeiten-Erinnerung (optional, Eltern) | lokal auf dem Gerät berechnet (gleiche Formel wie die Haupt-App) und als lokale Mitteilungen geplant; Ort und Auswahl nur in UserDefaults; keine Übertragung | nein |
| Mitteilungen „Neue Geschichten“ / „Neue Themen“ (optional, Eltern) | OneSignal (Auftragsverarbeiter): APNs-Token, OneSignal-Subscription-ID, Gerätetyp, iOS-/App-Version, Sprache, Zeitzone, Tags `kids_content`/`kids_topics`/`kids_env`/`kids_lang`; kein External-ID, keine E-Mail | bei OneSignal, bis Opt-out/App gelöscht |
| Mikrofon, Kamera, Kontakte, Fotos | nicht verwendet | – |
| Werbe-ID / Tracking | nicht verwendet | – |

## Empfehlung App Store Connect
**Konservative Variante (empfohlen):** „Wir erheben Daten“:
- **Standort → Genauer Standort**
  - Zweck: **App-Funktionalität** (Gebetszeiten)
  - Mit der Identität des Nutzers verknüpft: **Nein**
  - Zum Tracking verwendet: **Nein**

- **Kennungen → Geräte-ID** (KIDS_PUSH_V1, OneSignal-Subscription/Push-Token)
  - Zweck: **App-Funktionalität** (Mitteilungen)
  - Mit der Identität des Nutzers verknüpft: **Nein**
  - Zum Tracking verwendet: **Nein**

Alle anderen Kategorien: nicht erhoben.

Hinweis Kids-Kategorie (Richtlinie 1.3/5.1.4): OneSignal läuft mit `setConsentRequired(true)`; ohne Eltern-Opt-in startet das SDK nicht. Kein In-App-Messaging-, kein Location-Modul, kein `login`/External-ID. In App Review Notes erwähnen: „Push nur nach Elternfreigabe (Elterngate), nur Inhalts-Hinweise, keine Werbung, keine personenbezogenen Daten“.

**Alternative:** „Daten werden nicht erhoben“ ist vertretbar, weil die Koordinaten nur in Echtzeit berechnet und nicht gespeichert werden und nur an den eigenen Server gehen. Da Apple „erheben“ als „Übertragung vom Gerät“ definiert, ist die konservative Variante sicherer. Das entspricht `PrivacyInfo.xcprivacy`.

Tracking: **Nein**. Tracking-Domains: keine.

## PrivacyInfo.xcprivacy (im Repo angepasst)
- `NSPrivacyTracking` = false, keine Tracking-Domains
- `NSPrivacyCollectedDataTypes`: PreciseLocation und DeviceID (Push), jeweils nicht verknüpft, kein Tracking, Zweck AppFunctionality
- `NSPrivacyAccessedAPITypes`: UserDefaults mit Grund `CA92.1` (unverändert)

## Datenschutz-URL
`https://dar-al-tawhid.de/kids/datenschutz.html` (Deutsch, in der App über „Eltern“ hinter dem Elterngate verlinkt).

## Altdaten
Frühere Test-Konten lagen bei Supabase. Die Kids-App ruft Supabase nicht mehr auf, die Altdaten existieren aber serverseitig weiter. Entscheidung offen: löschen oder behalten. Die Datenschutzseite bietet Löschung auf Anfrage an.
