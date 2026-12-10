# TAWḤĪD KIDS · Anmeldung mit Apple und Google (Einrichtung)

Stand 10.12.2026. Die Buttons „Mit Apple anmelden“ und „Mit Google anmelden“ sind im Eltern-Konto (`kids/eltern-konto.html`) eingebaut, aber **unsichtbar**, solange Supabase den Provider nicht als aktiv meldet (`/auth/v1/settings`). Es sind keine Geheimnisse im Repo.

Supabase-Projekt: `djyfkttjbdraynuxrzno`. Stand beim Prüfen (nur lesend): Apple und Google **nicht** aktiviert, E-Mail aktiv.

## Was in der Web-Seite schon fertig ist
- Eltern-Konto öffnet sich als Ebene in der App (`kids/kids-account-overlay-v1.js`), Zurück verlässt die App nie.
- Buttons nach Marken-Vorgaben, Profilfarben Junge/Mädchen.
- Web: OAuth-Weiterleitung mit PKCE (`flow_type=pkce`), Rücksprung auf `https://dar-al-tawhid.de/kids/eltern-konto.html`.
- iOS-App (braucht neuen Build mit `KidsAuthBridge`, noch nicht gebaut): Apple nativ (ID-Token + Nonce an Supabase `signInWithIdToken`), Google über `ASWebAuthenticationSession` mit Rücksprung `daraltawhidkids://auth-callback`.
- Im Browser bleibt Apple versteckt, bis in `eltern-konto.html` die Konstante `WEB_APPLE` auf `true` gesetzt wird (nur sinnvoll mit Services ID und Schlüssel).

## Was der Inhaber selbst anlegen oder liefern muss
### Apple Developer (Team ALVZ35NL2N)
1. App ID `de.daraltawhid.kids`: Capability **Sign in with Apple** aktivieren.
2. Nur für den Browser-Weg: **Services ID** (z. B. `de.daraltawhid.kids.web`) mit Domain `djyfkttjbdraynuxrzno.supabase.co` und Return-URL `https://djyfkttjbdraynuxrzno.supabase.co/auth/v1/callback`.
3. Nur für den Browser-Weg und für den Widerruf bei Konto-Löschung: **Key (.p8)** mit „Sign in with Apple“, dazu **Key ID** und **Team ID**. Das Client-Secret (JWT) aus dem .p8 läuft nach spätestens 6 Monaten ab und muss erneuert werden.

### Google Cloud Console
1. OAuth-Zustimmungsbildschirm (Consent Screen) mit App-Name, Datenschutz-URL `https://dar-al-tawhid.de/kids/datenschutz.html`, Support-E-Mail.
2. **OAuth-Client vom Typ „Webanwendung“**; autorisierte Weiterleitungs-URI: `https://djyfkttjbdraynuxrzno.supabase.co/auth/v1/callback`.
3. **Client-ID** und **Client-Secret** liefern (nur über ein sicheres Feld, nie im Chat oder Repo).

### Supabase (Authentication)
1. Providers → **Apple**: aktivieren; Client IDs: Bundle-ID `de.daraltawhid.kids` (für die App), optional zusätzlich die Services ID; Secret nur beim Browser-Weg.
2. Providers → **Google**: aktivieren; Client-ID und Secret eintragen.
3. URL Configuration → Redirect URLs ergänzen: `daraltawhidkids://auth-callback` (bestehend: `https://dar-al-tawhid.de/kids/**`).

## Hinweise für App Review und Datenschutz
- Guideline 4.8: Wer Google anbietet, braucht Sign in with Apple (oder gleichwertig). Deshalb beide gemeinsam freischalten.
- Konto-Löschung: Mit Sign in with Apple muss beim Löschen das Apple-Token widerrufen werden (Server-Funktion mit .p8).
- „E-Mail verbergen“ (Apple) erzeugt eine Relay-Adresse und damit ein getrenntes Konto, wenn sie nicht zur OTP-Adresse passt.
- Datenschutzerklärung und App-Privacy-Angaben um Anmeldung über Apple/Google ergänzen.
- Das Eltern-Konto liegt im Eltern-Bereich (Elternschutz); so bleiben Kids-Category-Vorgaben eingehalten.
