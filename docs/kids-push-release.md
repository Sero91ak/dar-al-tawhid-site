# TAWḤĪD KIDS: gemeinsame Mitteilungen, getrennte Freigabe

Es bleibt eine Kids-App mit einer Inhaltsquelle und einem OneSignal-Kids-Projekt.
iOS ist der bereits eingerichtete APNs-Kanal. Android im Browser ist derselbe
Kids-Projektkanaltyp Web Push, nicht Android-System-Push. Beide Berechtigungen
werden weiterhin auf dem jeweiligen Gerät freiwillig erteilt. Ein veröffentlichter
Inhalt und der Versand einer Mitteilung sind verschiedene Vorgänge.

## Freigabe für die Browser-Registrierung

- Geschütztes GitHub Actions Secret: `DAR_KIDS_PUSH_UNLOCK_PASSWORD`.
  Der Wert besteht aus kryptografisch zufälligen 32 Bytes als 64 kleine Hex-Zeichen.
  Nie in Chat, Commit, PR oder CI-Ausgaben aufnehmen.
- GitHub Actions Variable: `DAR_KIDS_PUSH_UNLOCK_SHA256`, SHA-256 des
  **hexkodierten Kennwort-Texts**, ohne abschließenden Zeilenumbruch.
- Freigabemarker: `push-global-freigabe kids-push-freigabe`.
  Ein expliziter Kids-Release muss beide enthalten, auch wenn Teile des Codes
  nach einem früher blockierten Deploy bereits in main liegen.
- Titel im **verschlüsselten** DĀR-Admin-Tresor: **TAWḤĪD KIDS · Push-Freigabe
  (GitHub Actions)**. Der Tresor speichert lokal; auf dem Gerät eintragen, auf
  dem der Tresor genutzt wird. Keine Speicherung in normalen Notizen oder
  in der unverschlüsselten lokalen Liste. Der Prüffingerabdruck ist kein
  Anmeldekennwort und muss nicht im Tresor stehen.

Diese Freigabe kann kein vorhandenes Kennwort ersetzen. Erwachsenenspuren,
APNs/FCM-Konfiguration, Gebetszeit-Versand, Versandzielgruppen und Einträge für
Benachrichtigungsinhalte sind nicht Teil des Kids-Browser-Freigabeschlüssels.
Gemischte sensible Änderungen erfordern die ursprüngliche Freigabe zusätzlich.

## Produktionsabnahme

Zuerst die neuen CI-Gates mit einer bewusst freigegebenen Kids-Veröffentlichung
prüfen. Erst nach dem kanonischen erfolgreichen Deploy die zusätzliche
Subdomain verbinden und die Website-URL ausschließlich in OneSignal Kids Web
umstellen. Die gebundenen iOS/APNs-Einstellungen bleiben unverändert.

Dann Browser-Opt-in, Widerruf sowie die Registrierung von Android-Browser und
iOS im selben Kids-Projekt getrennt nachweisen. Versand ausschließlich an
explizit zugelassene Kids-Testgeräte und erst nach gesonderter Freigabe.
