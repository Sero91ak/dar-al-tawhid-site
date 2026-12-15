# TAWḤĪD KIDS · E-Mail-Anmeldung freischalten (nur im Supabase-Dashboard möglich)

Stand 10.12.2026. Datenbank, Seite und Tests sind fertig. Die folgenden Einstellungen lassen sich **nicht** per Datenbank setzen,
nur im Dashboard: https://supabase.com/dashboard/project/djyfkttjbdraynuxrzno

**Geprüft am 10.12.2026:** Der eingebaute Supabase-Versand funktioniert (Test-Mail kam an), aber
- Absender „Supabase Auth“, englischer Text, **nur Link, kein Code**,
- Link führt auf `http://localhost:3000` (Site URL nicht gesetzt) → Anmeldung bricht ab,
- höchstens **2 Mails pro Stunde** für das ganze Projekt, und laut Supabase nur an Adressen von Team-Mitgliedern.

## A · Grundeinstellungen (erledigt am 10.12.2026, hier zum Nachlesen)
1. **Authentication → URL Configuration**
   - Site URL: `https://dar-al-tawhid.de/kids/eltern-konto.html`
   - Redirect URLs hinzufügen: `https://dar-al-tawhid.de/kids/**` und `https://dar-al-tawhid-kids-creator.sero91ak.workers.dev/kids/**`
2. **Authentication → Emails → Templates** – bei **Magic Link** und **Confirm signup** jeweils Betreff und Text ersetzen:
   - Betreff: `Dein Anmeldecode für TAWḤĪD KIDS: {{ .Token }}`
   - Text (HTML):
```html
<div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;color:#0c2636">
  <p style="font-size:20px;font-weight:700;color:#0c2636;margin:0 0 4px">DĀR AL TAWḤĪD KIDS</p>
  <p style="margin:0 0 16px;color:#5a6b74">Elternkonto</p>
  <p>Assalāmu ʿalaikum,</p>
  <p>hier ist dein Anmeldecode für das Elternkonto:</p>
  <p style="font-size:32px;letter-spacing:8px;font-weight:700;background:#f7efdc;border-radius:12px;padding:12px 0;text-align:center">{{ .Token }}</p>
  <p>Gib den Code in der App ein. Oder tippe hier: <a href="{{ .ConfirmationURL }}">Jetzt anmelden</a></p>
  <p>Der Code gilt nur kurz und nur einmal. Du hast ihn nicht angefordert? Dann ignoriere diese E-Mail – ohne Code kann sich niemand anmelden.</p>
  <p style="color:#5a6b74;font-size:13px">Fragen? Schreibe an dar.al.tauhid91@gmail.com</p>
</div>
```
3. **Authentication → Sign In / Providers → Email:** „Email OTP Expiration“ = `900` (15 Minuten).

Mit dem eigenen Absender (Abschnitt B) funktioniert die Anmeldung für beliebige Eltern-Adressen.

## B · Aktuelles Setup: Versand über Gmail-SMTP (umgesetzt am 10.12.2026)
Eingestellt per Supabase-Management-API (`PATCH /v1/projects/djyfkttjbdraynuxrzno/config/auth`), keine Geheimnisse im Repo:
- SMTP: Host `smtp.gmail.com`, Port `587`, Benutzer und Absender `dar.al.tauhid91@gmail.com`, Absendername `TAWḤĪD Kids`.
- Das Passwort ist ein Google-App-Passwort (Konto `dar.al.tauhid91@gmail.com`, 2-Schritt-Bestätigung nötig). Es steht **nur** im Supabase-Dashboard (Authentication → Emails → SMTP) und in der Umgebungsvariable `KIDS_GMAIL_SMTP_APP_PASSWORD` der Agenten-Box. Nie in Chat oder Repo. Erneuern: https://myaccount.google.com/apppasswords.
- Rate-Limit: 30 E-Mails pro Stunde (Gmail erlaubt etwa 500 pro Tag); pro Adresse mindestens 60 s Abstand.
- Site URL `https://dar-al-tawhid.de/kids/eltern-konto.html`; Redirect-URLs `https://dar-al-tawhid.de/kids/**` und `https://dar-al-tawhid-kids-creator.sero91ak.workers.dev/kids/**`.
- OTP-Ablauf 900 s, Code 8-stellig.
- Deutsche Templates für Magic Link, Confirm signup, Recovery und Reauthentication, jeweils mit Hinweis: „Falls diese Mail im Spam-Ordner gelandet ist, markiere sie bitte als ‚Kein Spam‘ …“.
- Vorherige Werte (Supabase-Standard: kein SMTP, Site URL `http://localhost:3000`, OTP 3600 s, 2 Mails pro Stunde, englische Templates) liegen in der Sicherung der Box unter `/workspace/kids-email-smtp/` (ohne Geheimnisse).

Bekannte Einschränkung: Mails über Gmail-SMTP kommen bei manchen Empfängern im Spam-Ordner an (keine eigene Domain-Authentifizierung). Deshalb steht der Spam-Hinweis in den Mails und auf der Seite. Später besser: eigener Absender auf `dar-al-tawhid.de` (SPF/DKIM), zum Beispiel über IONOS-Postfach oder einen Mail-Dienst mit Domain-Verifizierung.

## Danach
Die Seite ist ab SW v1491 im Bereich „Eltern“ (hinter dem Elternschutz) verlinkt: „Eltern-Konto per E-Mail“. Datenschutzseite ergänzt. Noch offen für den App Store: In App Privacy zusätzlich „E-Mail-Adresse · App-Funktionalität · nicht mit Tracking verknüpft“ angeben.
