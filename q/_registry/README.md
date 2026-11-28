# DAR AL TAWḤĪD Kurzlink-Registry (`/q/<nummer>`)

Dieser Ordner ist die zentrale Ablage für alle nummerierten Quellen-Kurzlinks.

Die lesbare GitHub-Übersicht für Menschen steht eine Ebene höher in:

- `q/README.md`

Diese Registry hier ist die technische Verwaltung für Nummern, Vorlage und Zuordnung.

## Ziel
- Keine manuelle Zettel-Liste mehr
- Fortlaufende Nummern im Repo speichern
- Jeder Kurzlink ist dauerhaft nachvollziehbar
- Jede Aussage/Beitrag-Quelle ist verpflichtend registriert
- Jede Quellen-Seite bleibt optisch einheitlich, ausführlich und mit anklickbaren Icon-Links

## Struktur
- `shortlinks.json` → alle bisherigen Zuordnungen (`/q/<n>` → Zielseite)
- `next-number.txt` → nächste freie Nummer
- `shortlink-template.html` → Vorlage für neue `q/<n>/index.html`
- `register-shortlink.mjs` → erstellt automatisch neuen Kurzlink + Registry-Eintrag

## Pflichtstandard für jede `/q/<nummer>/index.html`-Quellenseite

Jede nummerierte Quellenseite muss diesen Aufbau verwenden:

1. Die Seite ist für Besucher geschrieben: Aussage, Einordnung, Nutzen/Abgrenzung, direkte Quellenstellen und Kurzfazit.
2. Besuchertexte dürfen keine internen Arbeitsnotizen enthalten, z. B. keine Hinweise wie „PDF wird erst eingefügt, wenn …“, keine Prüfhinweise an den Ersteller und keine Entschuldigungs- oder Arbeitsprozess-Sätze.
3. Quellenangaben nennen primär Originalwerke und frühe/klassische Quellen: Qurʾān, Sunnah, Ṣaḥābah, Tābiʿīn, Salaf, Hadithwerke, Tafsīrwerke, Atharwerke und anerkannte klassische Sharḥ-Werke.
4. Fatwā-Seiten werden nicht als Quellenangabe geführt. Islamweb darf nur als Bibliotheksseite eines Originalwerks genutzt werden, nicht als Fatwā-Verweis.
5. Web-/Textnachweise erscheinen ausschließlich als Linkkarten in `<div class="qsource-links">` mit `<a class="qsource-link web">`.
6. PDF- und Scan-Nachweise dürfen nur eingebaut werden, wenn der Link direkt zur konkreten Seite der Aussage führt, z. B. mit einem geprüften PDF-Seitenanker `#page=<nummer>`.
7. Keine PDF-/Scan-Karte darf nur auf eine allgemeine Buchseite, Downloadseite, Bandübersicht oder ungefähr passende Stelle führen. Wenn die konkrete PDF-Seite nicht sicher verifiziert ist, bleibt die Besucher-Seite ohne PDF-/Scan-Karte.
8. Direktlinks mit Textfragment (`#:~:text=`) oder geprüften PDF-Seitenankern (`#page=`) sind Pflicht, sobald die Stelle sicher bestimmt ist.
9. Keine alten Listen wie `<ul class="qsource-link-list">` für Quellenlinks verwenden.
10. Keine Text-Footer wie `Telegram Instagram WhatsApp Website` verwenden.
11. Nach den Originalnachweisen muss **immer** der thematisch passende interne Lernbereich verlinkt sein: `<a class="qsource-learning" href="/lernen/<passender-slug>/" ...>`. Die Lernseite muss existieren, das Wissen der jeweiligen Quelle behandeln und zu derselben Q-Nummer zurückverlinken. Wenn keine passende Lernseite existiert, **vor Veröffentlichung eine eigene passende Lernseite anlegen**. Der Lernbereich ist keine weitere Überlieferungsquelle.
12. Ganz am Schluss folgt **immer die vollständige Icon-Leiste** `<nav class="qsource-social">` mit fünf **funktionierenden Links**: Telegram `https://t.me/dar_al_tauhid`, Instagram `https://www.instagram.com/dar_at_tawhid/`, WhatsApp-Kanal `https://whatsapp.com/channel/0029VbBK0YaDp2Q8A0kW1F3g`, Website `/desktop-preview/` (öffentliche Desktop-Webseite; `/` öffnet in der iOS-App die App selbst) und ganz rechts App Store `https://apps.apple.com/de/app/d%C4%81r-al-taw%E1%B8%A5%C4%ABd/id6805988753` mit dem offiziellen App-Icon `/assets/app-icons/type-creme-ar/icon-180.png`. Eine einzelne Homepage-Schaltfläche reicht nicht aus. Die Icons werden über die zentrale CSS gerendert; zugängliche Beschriftung ist Pflicht.
13. Die sichtbare geteilte Quellenadresse lautet ohne Protokoll `dar-al-tawhid.de/q/<nummer>/` (mit Schluss-Slash); die technischen URLs verwenden HTTPS. Keine reinen beschrifteten Markdown-Links zum Weiterkopieren.
14. Originalnachweise müssen verifiziert, markiert und in den vorgesehenen Linkkarten erfasst sein; die Lernseite ersetzt niemals Quellen-/Isnād-Belege.
15. Quellenlinks werden nicht automatisch in Beiträgen veröffentlicht, sondern erst nach Freigabe des Nutzers; eine Q-Seite oder Lernseite löst **keine OneSignal-Nachricht** aus.

## Standard-Lernbereich direkt vor den Social-Icons

```html
<a class="qsource-learning" href="/lernen/wissen-adab/" aria-label="Lernbereich öffnen">
  <strong>Wissen vertiefen: passender Lernbereich ↗</strong>
  <span>Freiwillig lernen und den Inhalt anhand von Verständnisfragen überprüfen.</span>
</a>
```

Das Beispiel ist an **Q46 (Ibn Sīrīn)** gebunden; es darf bei anderen Aussagen nicht pauschal übernommen werden. Jede Lektion benutzt `assets/learning-heritage.css` und verlinkt zurück auf ihre eigene `/q/N/`-Quellenkarte.

## Standard-Social-Icon-Leiste

```html
<nav class="qsource-social" aria-label="Social Links">
  <a class="telegram" href="https://t.me/dar_al_tauhid" target="_blank" rel="noopener noreferrer" aria-label="Telegram"></a>
  <a class="instagram" href="https://www.instagram.com/dar_at_tawhid/" target="_blank" rel="noopener noreferrer" aria-label="Instagram"></a>
  <a class="whatsapp" href="https://whatsapp.com/channel/0029VbBK0YaDp2Q8A0kW1F3g" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"></a>
  <a class="web" href="/desktop-preview/" aria-label="Website"></a>
  <a class="appstore" href="https://apps.apple.com/de/app/d%C4%81r-al-taw%E1%B8%A5%C4%ABd/id6805988753" target="_blank" rel="noopener noreferrer" aria-label="DĀR AL TAWḤĪD im App Store"><img src="/assets/app-icons/type-creme-ar/icon-180.png" alt="" width="30" height="30" loading="lazy" decoding="async"></a>
</nav>
```

## Pflichtdaten pro Linkeintrag (`shortlinks.json`)
- `number` → fortlaufende Nummer
- `shortPath` → z. B. `/q/2/`
- `targetPath` → Zielseite unter `/quelle/...` oder dieselbe `/q/<nummer>/`-Seite
- `title` → kurzer Titel
- `topic` → Thema für GitHub-Übersicht
- `speaker` → Sprecher / Überlieferer für GitHub-Übersicht
- `postReference` → interne Beitrags-/Statement-Referenz (z. B. `statement-002`)
- `statementSummary` → Kernaussage in Kurzform
- `sourceLabel` → Quellenangabe in Kurzform, ohne Fatwā-Verweis
- `status` → `active` oder `archived`
- `createdAt` → UTC-Zeitstempel

## Standardablauf für neuen Link
1. Befehl ausführen:

```bash
node q/_registry/register-shortlink.mjs \
  --target /quelle/meine-quellenseite/ \
  --title "Kurztitel zur Aussage" \
  --topic "Thema der Aussage" \
  --speaker "Sprecher oder Überlieferer" \
  --postReference statement-00X \
  --summary "Kernaussage in 1 Satz" \
  --source "Primärquelle in Kurzform" \
  --learning /lernen/passender-bereich/
```

2. Script erzeugt automatisch:
   - `q/<nummer>/index.html`
   - neuen Eintrag in `shortlinks.json`
   - `next-number.txt` +1
   - `q/index.html` zeigt auf den neuesten Kurzlink
   - `q/README.md` zeigt die Nummer mit Thema und Sprecher in GitHub

## Kurzformat für Posts
- Immer ohne Schema schreiben, **mit Schluss-Slash**:
  - `dar-al-tawhid.de/q/1/`
  - `dar-al-tawhid.de/q/2/`
  - ...

## Hinweis
- `q/index.html` ist der Kurz-Einstieg.
- `q/<nummer>/index.html` ist der stabile, versionierte Link.
- In GitHub immer zuerst `q/README.md` prüfen: dort steht `q/<nummer>` mit Thema und Sprecher.

## Lernseiten: gemeinsame Quiz-Vorlage (LEARNING_QUIZ_SHARED_V1, 28.11.2026)
- Layout, Hell/Dunkel (gleicher Zustand wie die Q-Karten: `dar-quellen-royal-theme`), RTL/Arabisch-Schrift, Fortschritt, Antwortkarten, Erklärung, Ergebnis und Barrierefreiheit liegen zentral in `assets/learning-quiz.css` und `assets/learning-quiz.js`.
- Jede Ja/Nein-Lernseite enthält nur noch ihre unveränderten Daten (`<script type="application/json" id="data">`) und eine kleine Konfiguration (`id="lq-config"`: Q-Nummer, Antwortschlüssel, Feld der Aussagen, Feld/Felder der Erklärungen).
- Neue Lernseite erzeugen: `node q/_registry/render-learning-quiz.mjs --new <slug> --q <N> --data daten.json --keys true,false,true,false` (optional `--question 1 --explain 2`). Bestehende alte Ja/Nein-Seite übernehmen: `--migrate lernen/<slug>/index.html` (Datenblock bleibt bytegleich).
- Ältere Lernseiten mit eigener Quizlogik laden dieselben Dateien als Skin (`body.lq-skin`) und deklarieren ihre echten Sprachen in `<html data-lq-locales="…">`. Fehlt eine Sprache, wird Deutsch mit kurzem Hinweis gezeigt statt Platzhaltern.
- Ab Q47 enthält die Quizseite keinen `<a href="/q/N/">`; der dezente Rückweg „Quelle QN ↗“ ist ein Button (QUIZ_SOURCE_SEPARATION_GATE).
- Prüfung: `node q/_registry/check-learning-quiz.cjs` (alle Lernseiten).
