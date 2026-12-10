# TAWḤĪD KIDS · E-Mail-Anmeldung freischalten (nur im Supabase-Dashboard möglich)

Stand 10.12.2026. Datenbank, Seite und Tests sind fertig. Die folgenden Einstellungen lassen sich **nicht** per Datenbank setzen,
nur im Dashboard: https://supabase.com/dashboard/project/djyfkttjbdraynuxrzno

**Geprüft am 10.12.2026:** Der eingebaute Supabase-Versand funktioniert (Test-Mail kam an), aber
- Absender „Supabase Auth“, englischer Text, **nur Link, kein Code**,
- Link führt auf `http://localhost:3000` (Site URL nicht gesetzt) → Anmeldung bricht ab,
- höchstens **2 Mails pro Stunde** für das ganze Projekt, und laut Supabase nur an Adressen von Team-Mitgliedern.

## A · Sofort (5 Minuten, ohne neues Konto)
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

Danach funktioniert die Anmeldung auf `https://dar-al-tawhid.de/kids/eltern-konto.html` für deine eigenen Adressen (Team-Mitglieder).

## B · Für echte Eltern (eigener Absender, nötig wegen 2 Mails/Stunde und Team-Beschränkung)
Kurzfassung von `EMAIL-SETUP-SERHAT.md` (Schlüssel nur selbst in den Dashboards eintragen, nie im Chat):
1. resend.com: Konto anlegen, Domain `dar-al-tawhid.de` (Region EU) hinzufügen.
2. Cloudflare → dar-al-tawhid.de → DNS: die von Resend angezeigten Einträge (DKIM `resend._domainkey`, MX + SPF auf `send`) anlegen, Proxy aus. Zusätzlich TXT `_dmarc` = `v=DMARC1; p=none; rua=mailto:dar.al.tauhid91@gmail.com`.
3. Resend: „Verify DNS Records“, API-Key mit „Sending access“ nur für diese Domain anlegen.
4. Supabase → Authentication → Emails → SMTP Settings: Host `smtp.resend.com`, Port `465`, Benutzer `resend`, Passwort = der Resend-Key, Absender `noreply@dar-al-tawhid.de`, Name `DĀR AL TAWḤĪD KIDS`.
5. Supabase → Authentication → Rate Limits: E-Mails pro Stunde auf `100`.
6. Optional: Cloudflare Email Routing `noreply@dar-al-tawhid.de` → `dar.al.tauhid91@gmail.com` (damit Antworten ankommen; Supabase hat kein Reply-To-Feld).

## Danach
Kurz Bescheid geben: dann wird die Seite hinter dem Elterntor der Kids-App verlinkt (dafür müssen auch
Datenschutzseite und App-Store-Datenschutzangaben angepasst werden: „E-Mail-Adresse der Eltern, nur für die Anmeldung“).
