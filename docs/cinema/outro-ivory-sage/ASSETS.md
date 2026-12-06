# Geprüfte Produktionsquellen
Stand 6. Dezember 2026. Nur Quellenhinweise, keine Fremdmedien im Repository.

| Element | Offizielle Quelle | Maske im Werbelayout |
| --- | --- | --- |
| iOS/iPadOS | [Deutscher App Store, ID 6805988753](https://apps.apple.com/de/app/id6805988753). In der Produktseite referenzierte 400-px-Quelle `400x400Icon.ApSiOS01-75.webp`. | Apples eigenes, bereits maskiertes RGBA-Medium; transparente Ecken belegt. Keine Ersatzkurve. |
| Android-Web-App | [Projektmanifest](https://github.com/Sero91ak/dar-al-tawhid-site/blob/main/manifest.json) und [offizieller Installationsbereich](https://dar-al-tawhid.de/links/): `assets/app-icons/type-creme-ar/icon-1024.png`, als maskable im Projektmanifest. | Runde Präsentationsmaske wie im offiziellen Installationsbereich (CSS `border-radius:50%`). Nicht mit einer geräteübergreifend einheitlichen Android-Launcher-Maske verwechseln. |
| tvOS | [Apple-TV-Ansicht derselben Produkt-ID](https://apps.apple.com/de/app/id6805988753?platform=tv), Anforderungen tvOS 17.0 oder neuer. Artwork aus der von Apple ausgewiesenen Familie `App_Icon-marketing.lsr`. | Querformat. Apple Store Web CSS `tv-rect` verwendet elliptische Ecken `9% / 16%`. Nicht auf ein Quadrat zwingen. |
| Apple-Badge | [Apple Marketing Resources](https://developer.apple.com/app-store/marketing/guidelines/). Deutsches, schwarzes Originalbadge. | Unverändert, nicht animieren, nur einmal je Film/Layout. Kein zusätzliches TV-Badge. |

[Apple Icon Guidelines](https://developer.apple.com/design/human-interface-guidelines/app-icons/) · [Android Adaptive Icons](https://developer.android.com/develop/ui/compose/system/icon_design_adaptive)

Vor einer Veröffentlichung: Store-Ziel, lokale Nutzungsberechtigung und notwendige Apple-Markennennung für den konkreten Vertriebskanal prüfen. Im privaten Paket beiliegende Artworks nicht aus dem öffentlichen Vorlagencode heraus verteilen.
