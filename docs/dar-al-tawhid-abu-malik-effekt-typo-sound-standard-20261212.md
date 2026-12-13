# BITTE ZUERST LESEN – Verbindlicher Effekt-, Typo- und Sound-Standard für Abu Malik (2026-12-12)

> **NEU & VERBINDLICH ab 2026-12-13 – Abschnitt 10 (DATC-17):** Typografie (`Cormorant Garamond`, klassisches „W“; `Cinzel` nur für die Wortmarke), klare Schriftfarben-Hierarchie (Titel tief dunkel · Aussage cremig-dunkel · Quelle/Labels antikgold), Signierung `Sprecher`/`Sprecherin` über dem schlanken, kursiven (nicht fetten) Namen mit Goldlinie und freistehende Scans immer komplett im Bild mit 14–20 px abgerundeten Ecken. **Pflicht für Abu Malik (ChatGPT)** → siehe **Abschnitt 10**.

## VERBINDLICHE ANWEISUNG AN ABU MALIK (CHATGPT) & ALLE KI-SYSTEME

**Du MUSST bei jedem DĀR AL TAWḤĪD Video (Cinema & Promo) nach diesen exakten Regeln, Schriftarten, Größen, Effekten und Sounds arbeiten.**

- Diese Datei gilt für **Abu Malik (ChatGPT)**, Grok Bot, Codex, Cursor, Xcode Coding Assistant und jedes andere KI-System, das an DĀR AL TAWḤĪD Videos arbeitet.
- „Lesen“ heißt: **Du gehst nach dieser Regel.** Du weichst nicht ab, ersetzt keine Schrift, keinen Effekt und keinen Sound durch etwas „Ähnliches“ und baust keine Vorlagen nach.
- Alle Zahlen zu Schrift, Farbe, Timing und Ton unten sind direkt aus den echten Produktionsskripten und Exportdateien von **Zuhd v5** (Serhat, STONE HERITAGE, 9:16, Masterstimme `eleven_v4`) ausgelesen. Nichts davon ist geschätzt. Die **9:16-Social-Safe-Area** in dieser Datei ist die neuere ausdrückliche Vorgabe und ersetzt die dort gemessenen 9:16-Ränder.
- Quellen auf der Box: `/workspace/cinema/zuhd/render9v2.py`, `v4_assets.py`, `v4/Zuhd-v4-AE.jsx`, `v5/Zuhd-v5-AE.jsx`, `v5/v5_layers.py`, `v5/audio_v5.py`, `v5/assets_v5/layers.json`, `v5/audio/Zuhd_v5_Wortzeitmarken_eleven-v4.json`, `v3/audio_v3.py`, `v3/ton/`; App-Promo-Motion: die Vorschau-Skripte `page.html`, `page.js`, `rend.mjs`, `timing.json`.
- Bei Widerspruch gilt: (1) eine neuere ausdrückliche Anweisung von Serhat, (2) diese Datei und die globalen Regeln in Drive „Markenstandard und Mastervorlagen“ sowie GitHub `Sero91ak/dar-al-tawhid-site/docs/`, (3) ältere Stände.
- **Abschnitt 7 ist Pflicht für ChatGPT / Abu Malik:** Buch-Scans und Manuskripte, Schriftmarkierung, die drei Beleg-Siegel (Gold, Schwarz, Rot) und die Motion-Sounds für Scans. Immer sehen und ausnahmslos einhalten.
- **Abschnitt 8 ist Pflicht für ChatGPT / Abu Malik:** Globale Regel Gelehrtenbenennung und Ehrformeln. Immer sehen und ausnahmslos einhalten.
- **Abschnitt 9 — Verbindliche Arbeitsteilung: Abu Malik (ChatGPT) vs. DĀR AL TAWḤĪD | CINEMA** ist Pflicht für ChatGPT / Abu Malik. Immer sehen und ausnahmslos einhalten. Entschieden von Serhat am 2026-12-12.
- Nur Serhat gibt Freigaben, Credits und Veröffentlichungen.

## Pflicht · 9:16-Social-Safe-Area (TikTok, Instagram Reels, YouTube Shorts)

**ChatGPT / Abu Malik muss diese Regel immer sehen und ausnahmslos einhalten.** Dasselbe gilt für jedes andere KI-System an DĀR AL TAWḤĪD Videos. Stand 2026-12-12. Gilt für alle 9:16-Hochkantvideos **1080×1920**. **16:9 (1920×1080) bleibt unverändert.**

**Grundsatz:** Niemals beim Upload manuell „kleiner ziehen“. Die Social Safe Area wird immer direkt im Render eingehalten.

- **Oben (Top Safe Margin):** `y >= 250 px`. Mindestens 250 px vom oberen Rand. Frei von iOS-Statusleiste und Dynamic Island sowie von der TikTok-Suchleiste „Finde ähnliche Inhalte“, dem Reels-Header und dem Shorts-Header.
- **Markenkopf oben links** (`[Wappen] DĀR AL TAWḤĪD | CINEMA`) startet verbindlich bei **`x = 84 px, y = 250 px`**. Niemals höher als `y = 240 px`.
- **Links (Left Safe Margin):** `x >= 84 px`. Das verhindert das Abschneiden des runden Wappens durch 19,5:9- und 20:9-Display-Crop.
- **Rechts (Right Safe Margin):**
  - Oberer Bereich (`y = 250..840 px`, über der rechten Icon-Spalte): `x <= 996 px` (84 px Rand rechts). Haupttitel bleiben breit und symmetrisch.
  - Unterer Bereich (`y > 840 px`, Like-, Kommentar-, Speichern-, Teilen- und Audio-Spalte): **`x <= 880 px`**. Mindestens **200 px** Abstand vom rechten Rand.
- **Unten (Bottom Safe Margin):** **`y <= 1460 px`**. Mindestens **460 px** Abstand vom unteren Rand. Frei von Username, zwei bis drei Zeilen Beschreibung, Audio-Ticker und der TikTok-, Reels- und Shorts-Leiste.
- **Signatur unten rechts (9:16):** `Serhat Abu Malik` plus **eine** feine einzelne Linie darunter sitzt verbindlich innerhalb der Social Safe Area bei **`x_rechts <= 880 px`**, **`y_unten <= 1460 px`**. Vollständig lesbar, niemals abgeschnitten oder verdeckt.
- Wappen, Glyphen, Glow und Schatten zählen mit. Ein Block, der über `y = 840 px` hinausreicht, hält für den gesamten Block `x <= 880 px`.
- Gemessene Zuhd-v5-Ränder (Markenkopf bei y = 64, Signatur nahe dem unteren Rand, Promo-Ränder links 60 / rechts 140 / unten 400) sind für 9:16 aufgehoben.

---

## Abschnitt 1 · Glossar der Fachbegriffe (einfach erklärt + exakter Fachname)

| Stichwort (so benennen) | Einfach erklärt | Wo es umgesetzt ist |
|---|---|---|
| **Kinetische Typografie / Motion-Typografie** | Text bewegt sich: Er erscheint nicht fertig auf einmal, sondern baut sich zeitlich auf (Wort für Wort, gleitend, mit Akzenten). | Cinema: Zuhd v5, 305 einzelne Wort-Ebenen. App-Promo: Wort-Stagger in `page.js`. |
| **Word-by-Word Reveal nach Wortzeitmarken** | Jedes Wort erscheint genau dann, wenn es gesprochen wird. Grundlage sind die Wortzeitmarken (Start `s`, Ende `e` je Wort) der echten Aufnahme. | v5: jedes Wort `a` = Wortstart + 6,0 s Stimmen-Versatz (`VOICE_OFFSET`). |
| **Shade / Soft Gradient Scrim (Leseschatten)** | Eine weiche, helle, elfenbeinfarbene Fläche hinter dem Textblock, die zu den Rändern hin ausläuft. Kein Kasten, kein Balken, keine harte Kante. Text und Schatten kommen und gehen gemeinsam (Motion-Einheit). | Zuhd v5: 23 `shade`-Ebenen. App-Promo: dunkler Verlaufs-Scrim über dem Hintergrund. |
| **Text-Glow (Elfenbein-Schein)** | Ein weicher heller Schein direkt um die Buchstaben, damit sie sich vom Bild abheben. | Zuhd: Glow-Farbe (240,236,224). |
| **Text-Shadow (weicher Schlagschatten)** | Dunkler, versetzter, weichgezeichneter Schatten unter heller Schrift (Marke, Signatur). | Marke/Signatur: Schatten in Anthrazit-Grün. |
| **Wand-Gravur / Engraving** | Das Original-Logo wirkt wie in die Wand eingraviert (dunkel vertieft, mit Lichtkante), fest an der Wand verankert. | Zuhd: Szene „Ermahnung“ auf der Kalkwand. |
| **Brand-Intro: Light Sweep + Light Streak (Lichtzug nach oben) + Star Sparkle (Stern-Glint) + Soft Bling** | Goldener Lichtstreif über Logo und Wortmarke, dann läuft ein Lichtpunkt am Trennstrich nach oben, oben blitzt ein kleiner 4-Zack-Stern mit sanftem Bling-Ton; dabei schreibt sich „CINEMA“ ein. Danach Übergang zur Signatur. | Zuhd v5 AE, 0,15–1,95 s. |
| **Write-on / Linear Wipe (Schreib-Aufdeckung)** | Text oder Linie wird wie von einem Stift geschrieben sichtbar (weiche Wischkante). | CINEMA, Name, Signaturlinie, arabische Zeilen. |
| **RTL Line Reveal** | Arabische Zeilen werden Zeile für Zeile von rechts nach links aufgedeckt, nie alle Zeilen mit einem gemeinsamen Wischer. | Qurʾān- und Ḥadīṯ-Zeilen. |
| **Akzentwort / Keyword Highlight** | Ein ausgewähltes Schlüsselwort in Antikgold, das leicht größer startet und sich auf Normalgröße setzt (Scale-Pop 112 % → 100 %). | Zuhd v5: 41 von 305 Wörtern gold. |
| **Gezeichnete Unterstreichung (Drawn Underline)** | Eine feine Linie, die sich unter einem Schlüsselwort oder Titel von links nach rechts aufzieht. | Zuhd: unter Rubrik-Labels (300 px) und unter dem Titel. App-Promo: Goldverlauf-Unterstreichung (6 px, runde Enden, Gold-Glow). **In Zuhd v5 noch nicht pro Schlüsselwort umgesetzt (offen, Regel 16).** |
| **Ken Burns / Push / Slow Drift** | Sehr langsame Kamerafahrt auf einem Standbild (Zoom, Schwenk, Atmen), damit das Bild lebt. | Zuhd: `push`, `push_up`, `pan_l`, `breath`, `still`. App-Promo: Zoom 1,04 → 1,10/1,11. |
| **Cross Dissolve (Überblendung)** | Zwei Szenen gehen weich ineinander über. | Zuhd: 0,6 s; App-Promo: 0,6 s. |
| **Rack Focus (Schärfezug)** | Das Bild startet unscharf und wird während des Intros scharf. | Zuhd: erste Szene, Box Blur 10 px → 0 px zwischen 1,2 s und 4,4 s. |
| **Finger-Tap mit Ripple** | Ein heller Fingerpunkt tippt; vom Tipppunkt läuft ein Ring (Ripple) nach außen und verblasst. | App-Promo-Intro: Icon wird angetippt, drückt sich kurz ein (Press), dann Ripple. |
| **Spring / Pop-in (Back-/Elastic-Easing)** | Ein Element springt mit kleinem Überschwingen auf seine Größe. | App-Promo: Wortmarke, Icon, Chips (Back-Easing); „Kids“-Buchstaben und Avatare (Elastic-Easing). |
| **Schwebe-Animation (Floating / Bobbing)** | Langsames Auf-und-ab wie ein Ballon oder auf Wasser. | App-Promo: Telefon schwebt (sin, 6 px), Wortmarke und „Kids“-Buchstaben schweben, Avatare wippen. |
| **Ballon-Wortmarke** | Die Original-Wortmarke als SVG (Ballon-Optik) plus „Kids“ in bunten, leicht gedrehten Einzelbuchstaben. | App-Promo: Original-SVG + Fredoka 700. |
| **Device-Frame / Phone-Mockup mit Slide-in** | Echte App-Screens in einem Telefonrahmen, der von unten/rechts/links mit leichter Drehung einfliegt. | App-Promo. |
| **Light Sweep / Lichtschweif-Übergang** | Ein heller, schräger Lichtstreifen läuft über das Bild beim Szenenwechsel. | App-Promo: `sweep`. |
| **Motion-Blur** | Bewegungsunschärfe bei Bewegung, wirkt filmisch. | Zuhd AE: an, Shutter 180°. |
| **Easing (Ease-in-out / Ease-out)** | Bewegung startet und endet weich statt ruckartig. | Zuhd: alle AE-Keyframes mit Ease-Einfluss 66 %. |
| **Safe Areas / 9:16-Social-Safe-Area** | Randbereiche, in denen keine wichtigen Texte oder Logos stehen dürfen (Plattform-Bedienelemente, Beschnitt, Display-Crop). | Verbindlich der Pflichtblock oben: 9:16 `y >= 250`, `x >= 84`, oben `x <= 996`, ab `y > 840` `x <= 880`, `y <= 1460`. 16:9 unverändert. |
| **Wortzeitmarken (Word Timestamps)** | Liste, wann jedes gesprochene Wort beginnt und endet. | `Zuhd_v5_Wortzeitmarken_eleven-v4.json` (330 Wörter). |
| **LUFS / True Peak (dBTP)** | LUFS = empfundene Gesamtlautheit; True Peak = höchste echte Spitze in dB. | Zuhd v5 gemessen, siehe Abschnitt 4. |

---

## Abschnitt 2 · Exakte Schriftarten, Schriftgrößen & Farben (verifiziert)

### 2.1 Cinema · Serhat HERITAGE (STONE HERITAGE) · Zuhd v5 · 1080×1920, 24 fps

| Element | Schrift | Größe / Schnitt | Farbe |
|---|---|---|---|
| Haupttitel (3 Zeilen, nur Deutsch) | Cormorant Garamond | 86 px, Weight 640 | Anthrazit-Grün (40,55,47), Elfenbein-Glow |
| Untertitel unter dem Titel („Die Reinigung der Seele“) | Source Serif 4 | 46 px, Weight 600, Optical Size 24 | Antikgold (144,118,75) |
| Titel-Linie | – | 2,5 px hoch, nach rechts auslaufend, auf y 758–760,5 | Antikgold (144,118,75) |
| Kinetische Aussagen / Fließtext | Source Serif 4 (fehlende Zeichen: Noto Serif) | je Szene 46–68 px, Weight 600, Optical Size = halbe Schriftgröße (max. 60); Zeilenabstand = Schriftgröße × 1,32 | normal Anthrazit-Grün (40,55,47); Akzentwort Antikgold (144,118,75) |
| Rubrik-Label | Source Sans 3 | 30 px, Weight 600 | Antikgold (144,118,75), Unterstreichung 300 px, 2 px |
| Quellenzeile | Source Sans 3 | 29 px, Weight 600 | Oliv (70,81,68) |
| Arabisch Qurʾān | Amiri Regular | 64 px, Zeilenabstand × 1,75, rechtsbündig | Anthrazit-Grün (40,55,47), Glow (240,236,224) |
| Arabisch Ḥadīṯ | Amiri Regular | 76 px, Zeilenabstand × 1,75, rechtsbündig | Anthrazit-Grün (40,55,47), Glow (240,236,224) |
| Marke oben links „DĀR AL TAWḤĪD \| CINEMA“ | Source Serif 4 | 43 px, Weight 700, Optical Size 20 (so skaliert, dass „DĀR AL TAWḤĪD“ 330 px breit ist) | Elfenbein (246,243,234), weicher Anthrazit-Schatten |
| Trennstrich der Marke | – | 5 px breit, im Markenkopf; der Markenkopf beginnt bei x = 84, y = 250 | Gold hell (214,188,134) |
| „SPRECHER“ | Source Sans 3 | 24 px, Weight 600 | Gold hell (214,188,134) |
| Signatur „Serhat Abu Malik“ | Cormorant Garamond Italic | 42 px, Weight 560 | Elfenbein (246,243,234), weicher Anthrazit-Schatten |
| Signaturlinie | – | **eine** feine Linie, 2 px, Länge = Namensbreite (Alpha-Bereich 269 px); 9:16 rechte Kante x <= 880, Unterkante y <= 1460 | Gold hell (214,188,134) |

Farbpalette Zuhd (RGB): Salbei (189,191,175) · Kalk (209,204,187) · Taupe (170,161,141) · Antikgold (144,118,75) · Anthrazit-Grün (40,55,47) · Sand (183,165,139) · Oliv (70,81,68) · Glow-Elfenbein (240,236,224) · Gold hell (214,188,134) · Elfenbein (246,243,234) · Leseschatten (238,234,222).

Textgrößen je Szene (Zuhd): Begrüßung 60 · Nachdenkfrage 1: 62 · Nachdenkfrage 2 (Salbei-Wand) 68 · „Zuhd“ 62 · Qurʾān-Bedeutung 48 · Tafsīr 58 · Ḥadīṯ 58 · Erklärung 56 · Überlieferung 56 · Ermahnung 62 · Duʿāʾ 46 px.

**Positionen in 9:16 (px, 1080×1920), nur innerhalb der Social Safe Area:**
- Markenkopf oben links: Beginn **x = 84, y = 250** (niemals höher als y = 240). Wappen 92×92 px, Deckkraft 70 %.
- Signatur unten rechts: „Serhat Abu Malik“ plus eine feine Linie. Rechte Kante **x <= 880**, Unterkante **y <= 1460**.
- Kinetische Wörter inklusive Glow: linker Beginn x >= 84. Rechte Kante bei y = 250..840 x <= 996, bei y > 840 x <= 880. Untere Kante y <= 1460.
- Qurʾān-Bedeutung: linker Beginn x >= 84, ab y = 1060; das liegt im unteren Band, rechte Kante x <= 880, Unterkante y <= 1460. Arabisch Qurʾān ab y = 560 und Arabisch Ḥadīṯ ab y = 470 bleiben rechtsbündig. Reicht der Block über y = 840, gilt für den gesamten Block x <= 880; bleibt er vollständig im oberen Band, gilt x <= 996. Unterkante y <= 1460.
- Duʿāʾ: Beginn x = 520, ab y = 560, max. 5 Zeilen, 46 px. Die Zeilen reichen ins untere Band, deshalb rechte Kante x <= 880 und Unterkante y <= 1460.
- Pergament, Karten und Textflächen enden klar oberhalb der Signatur, berühren sie nie und bleiben bei y <= 1460.

### 2.2 App-Promo · Motion-Typografie (Vorschau-Skripte, Größen in Design-Einheiten bei 1080 px Breite)

| Element | Schrift | Größe 9:16 / 16:9 | Farbe / Effekt |
|---|---|---|---|
| Grundschrift | Fredoka (variabel 400–700) | – | Textfarbe #fff6e3 |
| Kicker / Overline (z. B. „MORGENS“) | Cinzel 700, Laufweite 0,34 em | 36 / 34 | #f0ca73, Schatten 0 3px 14px rgba(0,0,0,.6) |
| Titel | Fredoka 700, Zeilenhöhe 1,04 | 100 / 104 | #fff6e3, Schatten 0 6px 30px rgba(0,0,0,.55) |
| Hook-Titel (Pop) | Fredoka 700 | 128 / 132 | #ffe7a8 |
| Unterzeile | Fredoka 500 | 44–56 | #fff1d6 |
| Gruß | Fredoka 600 | 76 / 66 (Schluss 72 / 60) | #fff6e3 |
| „Folgt uns …“ | Fredoka 600, „الله“ in Noto Naskh Arabic (1,12 em) | 60 / 56 | #fff6e3 |
| Avatar-Label / Chips | Fredoka 600 | Label 30, Chips 38–42 | Label: Fläche rgba(10,16,26,.82), Rand 2 px rgba(240,202,115,.8) |
| Ballon-Wortmarke | Original-SVG `dar-title-reference-clean.svg` + „Kids“ Fredoka 700 | Wortmarke 900 / 820 breit (Schluss 820 / 680) | „Kids“: #ffd45e, #62d4ff, #ff7ab8, #74e08f; Drehung −8°, 6°, −4°, 8°; weiße Kontur 0,05 em |
| Gezeichnete Unterstreichung | – | 6 px hoch, runde Enden | Verlauf #f0ca73 → #ffe7a8, Glow 0 0 18px rgba(240,202,115,.7); zieht sich per scaleX auf |

**Safe Areas App-Promo (px):** 9:16 (1080×1920) folgt ausschließlich der Social Safe Area: y >= 250, x >= 84, bei y = 250..840 x <= 996, bei y > 840 x <= 880, y <= 1460. 16:9 (1920×1080) bleibt unverändert: links 96, rechts 96, oben 54, unten 108. Promo läuft mit 30 fps.

---

## Abschnitt 3 · Text-Einblendung, Hintergrund-Effekte & Motion-Regeln

### 3.1 Wie Texte erscheinen (Zuhd v5, After Effects)
- **Ein Wort = eine Ebene.** Deckkraft 0 → 100 % in **0,45 s**; das Wort startet **24 px tiefer** und gleitet an seine Position; beim Ausblenden (0,42 s, im Qurʾān-Fenster 0,6 s) wandert es **14 px nach oben**.
- **Timing nach Wortzeitmarken:** Start jedes Wortes = Wortstart der Aufnahme + 6,0 s (Intro). Ein Textblock bleibt bis 0,5 s nach dem letzten Wort stehen (mind. 1,0 s), endet aber 0,15 s vor dem nächsten Block.
- **Schlüsselwörter:** Antikgold und Scale **112 % → 100 % in 0,7 s** (Anker in der Wortmitte). Ruhig und selektiv: 41 von 305 Wörtern, nie jedes Wort.
- **Easing:** alle Keyframes Ease-Einfluss 66 % (weiche S-Kurve).
- **Titel:** ab Frame 0 sichtbar (Standbild/Thumbnail), hält bis 5,0 s, blendet 0,9 s aus. Nur Deutsch.
- **Rubrik & Quelle:** Einblenden 0,45 s, Ausblenden 0,42 s. Rubrik mit 300 px langer Unterstreichung.

### 3.2 Hintergrund hinter Texten: Shade / Soft Scrim
- Leseschatten = abgerundete Fläche in (238,234,222), Deckkraft **0,42** (Aussagen), **0,30** (Qurʾān und Titel), **0,40** (Ḥadīṯ), Weichzeichnung (Blur) 50 (Titel 70). Er läuft weit aus, hat keine sichtbare Kante.
- Text und Leseschatten sind eine Motion-Einheit: gleiche Ein- und Ausblendung, kein Schattenrest.
- **Verboten:** harte Kästen, Balken, Kapseln, Abdunkeln des ganzen Bildes.
- App-Promo nutzt stattdessen einen dunklen Verlaufs-Scrim: 9:16 `linear-gradient(180deg, rgba(4,10,20,.72) 0%, rgba(4,10,20,.25) 40%, rgba(4,10,20,.35) 75%, rgba(4,10,20,.8) 100%)`; 16:9 `linear-gradient(90deg, rgba(4,10,20,.78) 0%, rgba(4,10,20,.35) 55%, rgba(4,10,20,.15) 100%)`.

### 3.3 Arabisch auf freien Wandflächen
- Arabisch steht nur auf ruhiger, freier Wand- oder Pergamentfläche, nie über Figuren, Pflanzen oder unruhigem Motiv.
- Aufdeckung je Zeile von rechts nach links per **Linear Wipe** (Winkel 90°, Feather 40), Dauer 1,6–2,4 s je Zeile; Ausblenden 0,6 s.
- Qurʾān: Pergament-Szene, Arabisch oben (3 Zeilen), deutsche Bedeutung darunter. Das Arabisch und die Bedeutung blenden gemeinsam aus.
- **Wand-Gravur:** nur in der Ermahnungs-Szene. Original-Logo als Gravur, Mischmodus Multiply, Position (290, 250), Größe 500 px, Deckkraft × 0,42, Einblenden 1,2 s, Ausblenden 1,0 s vor Szenenende. Fest an der Wand, nie schwebend.

### 3.4 Marken-Intro und Signatur (Zeiten in Sekunden)
1. **0,15–1,05** Antikgold-**Light Sweep** über Logo + „DĀR AL TAWḤĪD“ (CC Light Sweep, Intensität 60, Lichtfarbe 0,84 / 0,74 / 0,52).
2. **1,05–1,95** „CINEMA“ schreibt sich per Linear Wipe ein (−90°, Feather 20) – mit Bleistift-Klang.
3. **1,15–1,80** **Lichtzug nach oben** am Trennstrich des Markenkopfs: Ellipse 7×26 px, Farbe (1; 0,93; 0,74), Glow (Radius 18, Intensität 2,2). Der Markenkopf steht bei x = 84, y = 250; der Lichtzug verlässt die Social Safe Area nicht.
4. **1,80** **4-Zack-Stern** an der Strichspitze: Außenradius 22, Innenradius 3,2, Farbe (1; 0,95; 0,8), Scale 0 → 120 % → 0 bis +0,75 s, Drehung 0 → 45°, Glow (24 / 2,5) – mit **sanftem Bling**.
5. **2,40–3,00** „SPRECHER“ blendet ein; **2,45–3,30** die Signaturlinie öffnet sich (Wipe 90°, Feather 30); **2,75–4,35** „Serhat Abu Malik“ schreibt sich in drei Zügen (2,75–3,20 · 3,30–3,60 · 3,70–4,35) mit Bleistift-Klang.
6. Marke und Signatur blenden mit Beginn der Endkarte in 0,8 s aus.
- **Signatur (9:16):** genau **EINE** feine Linie direkt unter „Serhat Abu Malik“ (keine Doppellinie). Rechte Kante x <= 880 px, Unterkante y <= 1460 px, vollständig innerhalb der Social Safe Area. 16:9 bleibt unverändert. Die Datei `doppellinie.png` ist verworfen und wird nicht verwendet.

### 3.5 Kamerabewegungen (Hintergründe)
- Szenen-Ebene beginnt 0,3 s vor und endet 0,3 s nach der Szene; Einblenden 0,6 s (außer erste Szene).
- Zoom über die Ebenenlänge: **100 % → 106 %** (`push`, `push_up`, `pan_l`, `breath`), **100 % → 101 %** (`still`, Pergament).
- `pan_l`: Position x 600 → 480 (y 960). `push_up`: Position y 1000 → 930 (x 540).
- Erste Szene: Rack Focus, Box Blur 10 px bis 1,2 s → 0 px bei 4,4 s.
- Komposition: Bewegungsunschärfe an, Shutter 180°, beste Ebenenqualität.
- Ruhige Einstellungen sind erlaubt; keine künstliche Pflichtbewegung.

### 3.6 App-Promo-Motion (Techniken aus den Vorschau-Skripten)
- Wörter: gestaffelt (Stagger 0,07 s, Kicker 0,03 s), steigen auf und werden von 6 px Unschärfe scharf. Hook-Titel im **Pop**-Modus (Back-Easing, Scale 0,4 → 1).
- App-Icon im Intro: Pop-in, kurzer Press (bis −12 %), Finger-Tap, **Ripple** (120 → 640 Einheiten in 0,7 s, verblassend), Icon zoomt weg.
- Ballon-Wortmarke: Back-Easing von unten (120 Einheiten), Scale 0,7 → 1, schwebt; „Kids“-Buchstaben elastic, einzeln im Abstand 0,1 s.
- Telefon-Mockup: Einflug von unten (260), rechts oder links (500) mit Drehung bis 6–8°, Scale 0,92 → 1; Schweben ±6; Screen-Wechsel 0,35 s; Scroll im Screen; Tap-Puls mit Ripple.
- Avatare: Elastic-Pop mit Drehung −14° → 0°, Wippen ±5; Label blendet versetzt ein.
- Lichtschweif-Übergang (`sweep`) bei Szenenbeginn; Ken Burns auf Hintergründen.

---

## Abschnitt 4 · Verbindliche Stimme-, Audio- & Motion-Sound-Regeln

### 4.1 Stimme
- **ElevenLabs Masterstimme immer mit Modell V4 (`model_id: "eleven_v4"`) und Fuṣḥā-Aussprache** – global, für jedes Projekt ohne Ausnahme (DĀR AL TAWḤĪD Cinema, TAWḤĪD KIDS, Zuhd, alle künftigen Videos). Überschreibt Multilingual v2 und V3. (Zuhd v5 ist mit `eleven_v4` erzeugt, Voice-ID DkU7j9uO4ZEtLD2iRZSH.)
- **Vorhandene freigegebene Masteraufnahme zuerst** verwenden. Keine Neugenerierung für Bild-, Schnitt-, Typografie-, Timing- oder Motion-Änderungen. Keine Ersatzstimme ohne Genehmigung.
- Nur tatsächlich gesprochener Text ins Sprachfeld; Regie-Tags sparsam. Deutsch und Arabisch getrennt vorbereiten; verifizierten Qurʾān-Text nie ändern.
- **Vor jeder Generierung:** Zeichenzahl inkl. Tags und echte Tarif-/Modellkosten prüfen, Serhats Credit-Freigabe abwarten. Keine unfreigegebenen Wiederholungen.
- **Ein Ende, ein Take:** vollständiger Abschiedsgruß, direkt danach genau einmal „Folgt uns bei DĀR AL TAWḤĪD für mehr Wissen, In shāʾ الله.“ (Sarah: arabisches Gegenstück). Apps nur visuell auf der Endkarte.
- Danach: Hörprüfung, Wortzeitmarken speichern, Audio/Text/Timing versioniert in Drive ablegen.

### 4.2 Echte Motion-SFX (Sound-Ordner `v3/ton/`) – niemals synthetische Python-Töne

| Datei | Verwendung | Bearbeitung | Pegel im Mix |
|---|---|---|---|
| `Aussen-Wind.wav` (2,4 s) | Wind-Bett in Außenszenen (Horizont, Stadt, Felsweg, Vogel, Markt) | Tiefpass 3,5 kHz | −31 dB |
| `Aussen-Wind.wav` | Raumton in Innenszenen | Tiefpass 700 Hz | −38 dB; Endkarte −42 dB |
| `Motion-Luft.wav` (0,4 s) | Übergangsluft 0,2 s vor Szenenwechsel (nicht im Qurʾān-Fenster) | – | −24 dB |
| `CINEMA-Bleistift-auf-Papier-Referenz.wav` (32,6 s) | Schreiben von „CINEMA“, Signatur (3 Züge), arabische Ḥadīṯ-Zeilen | Hochpass 180 Hz, Pan −0,15 | CINEMA −16 dB, Name −17 dB, Ḥadīṯ −20 dB |
| `Feder-Papier.wav` (2,0 s) | Papier vor dem Pergament (0,95 s vor Qurʾān-Fenster) | – | −24 dB |
| `Glass.aiff` (1,65 s) | **Soft Bling** beim Stern (1,80 s, Pan −0,35) und bei der Endkarte (+0,35 s) | `asetrate=48000*0.84`, Tiefpass 5,2 kHz, `aecho=0.8:0.7:90\|160:0.35\|0.22` | Stern −27 dB, Endkarte −35 dB |

- SFX-Summe wird auf Spitze −17 dB normiert.
- Stimme: `loudnorm=I=-16:TP=-2:LRA=11`, Einsatz bei 6,0 s.
- Mix-Grenze: Spitze höchstens −1 dBFS.

### 4.3 Gemessene Pegel Zuhd v5
- Mix `Zuhd_v5_Mix_Stimme-SFX.wav`: **−14,3 LUFS integriert**, LRA 3,5 LU, **True Peak −1,7 dBTP**, Spitze −1,78 dBFS, 48 kHz Stereo.
- Fertiges Video `Zuhd_Serhat_STONE-HERITAGE_9x16_v5-AE.mov`: **−14,3 LUFS**, True Peak **−1,8 dBTP**.
- Hinweis: Die ältere Regel 15.2 nennt −16 LUFS integriert als bestehende Endmix-Vorgabe. Verbindliches Ziel für neue Videos mit Serhat klären, falls abweichend.

### 4.4 Absolute SFX-Stille im Qurʾān-Fenster
- Im Fenster **27,85–46,16 s** (Zuhd v5) sind alle SFX auf 0: Bett, Luft, Bleistift. 0,35 s Aus- und Einblendung davor/danach.
- Das Fenster umfasst die **arabische Rezitation (28,25–35,45 s) und die deutsche Bedeutung (ab 36,0 s)**.
- Gemessen im Mix: 27,85–28,25 s RMS −78,5 dB (Stille vor Beginn); im Fenster nur Stimme.
- Keine Stift-, Motion- oder Atmosphärenklänge auf Qurʾān-Wortlaut.

---

## Abschnitt 5 · Marken-, Stil-, Endkarten- & Formatregeln

- **DĀR AL TAWḤĪD** immer in Großbuchstaben, überall in Text und Untertiteln.
- **Serhat · HERITAGE:** keine Untertitel (nur gezielte Texteinblendungen), deutscher Titel ohne Arabisch, zwei Farbwelten (STONE HERITAGE und CLASSIC HERITAGE).
- **Sarah · ELEGANCE:** eine Farbwelt IVORY & SAGE, arabischer Titel, vollständige deutsche Untertitel separat in eigener Safe Area.
- **Quellenlabels kurz:** `Qurʾān`, `Ḥadīṯ`, `Aṯar` (in Zuhd außerdem `Tafsīr`, `Nachdenkfrage`, `Erklärung`, `Ermahnung`, `Duʿāʾ`, `Zuhd`).
- **Qurʾān:** Wortlaut unverändert, Arabisch oben, deutsche Bedeutung darunter.
- **Endkarte:** nur die fertigen PNGs aus `DAR-CINEMA-App-Endkarte-Master-2026-12-12.zip` (Drive-ID `18HKfqlAoBQoLjl6-ycCdeFer7ek9Ze82`, Regel `CINEMA-Endkarte-Globaler-Master-2026-12-12.md`, ID `16YwedUwtqum5RlbC26L57Y63QfJQ32Cl`): 6 gesperrte PNGs (1920×1080 und 1080×1920 für Stone Heritage, Classic Heritage, Sarah Elegance). Nie neu bauen, Icons/Badges nie umfärben, 16:9 nie für 9:16 beschneiden oder strecken, Apple-TV-Icon immer voll und breit, keine quadratischen Schatten hinter Icons, kein Icon über der Wortmarke.
  - Geprüft: Die in Zuhd v5 verwendete `endkarte_v4.png` ist byte-identisch mit `Serhat-STONE-HERITAGE-Endkarte-9x16.png` aus dem Master-ZIP. Eigene Endkarten-Nachbauten (z. B. `endkarte_v4.py`) sind verworfen.
  - Einblenden 0,8 s ab `ENDCARD`, Dauer 7,5 s, 100 % Größe.
- **Layout Endkarte:** einzeilig „DĀR AL TAWḤĪD | CINEMA“, goldene Raute-Linie, „Wissen, das dich begleitet.“, Zeile IPHONE & IPAD, Zeile ANDROID mit „ANDROID · DOWNLOAD ÜBER UNSERE WEBSITE“, Zeile APPLE TV, goldene Linie, dar-al-tawhid.de/links.
- **Export-Standard:** 1080×1920 oder 1920×1080, H.264 High, yuv420p, AAC (Zuhd v5: 24 fps, AAC LC 48 kHz Stereo, ca. 34 MB). Für Google Drive verlustfrei als `.mov` remuxen: `ffmpeg -i out.mp4 -c copy -movflags +faststart out.mov` (Typ `video/quicktime`, in Drive abspielbar). Kompakt halten (ca. 25–35 MB).

---

## Abschnitt 6 · Zusammenarbeit & Globale Sync-Pflicht

- **Code & Wortzeitmarken zuerst:** Python erzeugt die Ebenen als transparente PNGs + `layers.json`; die Wortzeiten kommen aus den echten Wortzeitmarken der Aufnahme.
- **Finale Endfertigung in After Effects auf Serhats Mac mini:** Motion, Licht und Ton dort; echte, hochwertige Soundeffekte, nie synthetische Python-Töne.
- **Globale Sync-Pflicht:** Jede neue visuelle, typografische, Animations-, Motion- oder Audio-Technik/Regel wird immer global dokumentiert: in Google Drive im Ordner **„Markenstandard und Mastervorlagen“** und in GitHub **`Sero91ak/dar-al-tawhid-site`**, Ordner **`docs/`**, jeweils mit verbindlicher Anweisung an **Abu Malik (ChatGPT)**, exakt denselben Standard zu befolgen.
- Übergaben enthalten keine Zugangsdaten. Nur Serhat bestätigt Freigaben, Credits und Veröffentlichung.

---

## Abschnitt 7 · Buch-Scans, Manuskripte, Schriftmarkierung, Beleg-Siegel und Motion-Sounds

**ChatGPT / Abu Malik muss diesen Abschnitt immer sehen und ausnahmslos einhalten.** Dasselbe gilt für jedes andere KI-System. Die Werte stammen aus den echten Projekten: `Ḥākimiyyah Teil 3`, `01-Originalbelege-in-After-Effects.jsx`; `Offenkundigen - Cinema Motion und Textmarker Projekt.zip`; Produktionsstandard Abschnitt 07; Belegtafeln-Dokument „Globales Beleg-Siegel“; Regel 12.9. Nichts davon ist geschätzt. Die Schreibzüge von „CINEMA“, Signatur und arabischen Ḥadīṯ-Zeilen in Abschnitt 4 bleiben; dieser Abschnitt regelt nur Scans und Manuskripte.

### 7.1 Freistehender Scan / Manuskript (ohne Kastenbau)
- Nur die echte Papierkante mit feinem Schatten. **Kein Kasten, kein Rahmen, keine Kapsel.**
- Leicht abgerundete Ecken: ca. `14–20 px` bei `1920×1080`, in 9:16 proportional.
- **Verbindlicher Bewegungsablauf, 24 echte fps, weicher Start und Stopp:**
  1. Vollständige Seite mit Quellenangabe zeigen. Referenz `Ḥākimiyyah Teil 3`: Halt bis `0,9 s`.
  2. Ruhig nach vorn ziehen (Hervorholen).
  3. Sauber auf die gesprochene Textstelle reinzoomen. Referenz `0,9–1,7 s`. Ausschnitt `800×770` in 16:9, `850×720` in 9:16.
  4. Nur die zitierten Zeilen direkt auf der Schrift markieren.
  5. Genug Lesezeit lassen.
  6. Butterweich nach hinten in den reservierten Ruheplatz zurückziehen. 16:9: oben rechts neben der Lesezone. 9:16: oben rechts auf Titelgruppen-Höhe, strikt innerhalb der Social Safe Area (`y >= 250`, `x >= 84`, `x <= 996` im oberen Band, `x <= 880` ab `y > 840`, `y <= 1460`).
- Scan, Beleg-Siegel, Markierung und Schatten bewegen sich immer gemeinsam als **ein Block**.

### 7.2 Schriftmarkierung (Textmarker / Highlight)
- Transluzente Marker-Flächen direkt auf den zitierten Zeilen. **Keine Rahmen, keine Kästen.** Eigene Ebene.
- Gemessene Marker-Farbe, Referenz `Offenkundigen - Cinema Motion und Textmarker Projekt.zip`: ca. `RGB(250, 237, 194)`.
- Regel 12.9: goldener Lichtstreifen `0,8–1,2 s`, danach weicher Marker bei ca. `60 %` im Modus `Multiply`. Alternativ Leselampen-Maske `20–25 %`.

### 7.3 Die drei globalen Beleg-Siegel (Wasserzeichen): Gold, Schwarz, Rot
- Quelle: Belegtafeln-Dokument „Globales Beleg-Siegel“ und Produktionsstandard Abschnitt 07.
- Drei Varianten: **Gold**, **Schwarz**, **Rot**.
- Genau **eine** Variante pro Ansicht. **Kein Farbwechsel** während des Zooms.
- Dezent innerhalb des Scans. **Niemals** über Zitat, Markierung oder Quellenangabe.
- Eigene Ebene. Das Siegel bewegt sich im Block mit dem Scan.
- Die drei konkreten PNG-Dateien sind noch nicht als abgelegt bestätigt. Siehe Offene Punkte. Die App-Icon-Siegel `seal-creme/navy/schwarz-1024.png` sind davon getrennt und ersetzen diese Beleg-Siegel nicht.

### 7.4 Motion-Sounds für Scans und Manuskripte
Präzisierung der Scan-Regel gegenüber dem älteren Adobe-Standard:
- **Hervorziehen:** optional ein kurzer, sehr weicher Luftzug, zum Beispiel `Motion-Luft.wav`.
- **Reiner Scan-Zoom:** kein Papiergeräusch.
- **Normales Zurückziehen:** kein Sound.
- **Stift-/Schreibgeräusch** `CINEMA-Bleistift-auf-Papier-Referenz.wav`: nur wenn sichtbar geschrieben wird. Nicht für eine reine Textmarker-Hervorhebung.
- Vorhandene echte SFX-Dateien: `Motion-Luft.wav`, `Feder-Papier.wav`, `Buch-auf-Leder.wav`, `CINEMA-Bleistift-auf-Papier-Referenz.wav`. Keine synthetischen Python-Töne als Ersatz.

---

## Abschnitt 8 · GLOBALE REGEL – GELEHRTENBENENNUNG UND EHRFORMELN

**ChatGPT / Abu Malik muss diesen Abschnitt immer sehen und ausnahmslos einhalten.** Stand 2026-12-12. Dasselbe gilt für jedes andere KI-System. Alle bisherigen globalen Cinema-Regeln bleiben gültig.

Gilt verbindlich für sämtliche Produktionen von Sarah Umm Dawud und Serhat Abu Malik sowie für alle eingesetzten Adobe-Desktop-Apps, Adobe-Web-Apps, ElevenLabs und Produktionsvorlagen. Gilt für Sprechertexte, Untertitel, Quellenanzeigen, Wissenseinblendungen und sämtliche zukünftigen Cinema-Produktionen. Bestehende Produktionsaufträge entsprechend korrigieren.

- Die Ṣaḥābah und Ṣaḥābiyyāt mit den jeweils grammatikalisch korrekten arabischen Ehrformeln benennen.
- Die Salaf aṣ-Ṣāliḥ, Tābiʿūn und klassischen Gelehrten mit der angemessenen arabischen Barmherzigkeitsformel würdigen.
- Den Titel Imām ausschließlich entsprechend der freigegebenen Gelehrtenbenennung verwenden, nicht pauschal vor jedem Gelehrtennamen.
- An-Nawawī ausschließlich als „an-Nawawī رحمه الله“ benennen, ohne den Titel Imām.
- Arabische Ehrformeln auch innerhalb deutscher Sprechertexte vollständig und korrekt aussprechen.
- Keine künstlichen oder fehlerhaften Aussprachen durch ElevenLabs zulassen.
- Gelehrte und ihre Werke natürlich in die Erzählung integrieren.
- Keine Todesjahre vorlesen oder unnötig einblenden.
- Frühe, zuverlässig belegte Quellen und Erklärungen bevorzugen.
- Die bestehende Gelehrten-, Bücher- und Master-Aussprachebibliothek berücksichtigen und erhalten.

---

## Offene Punkte (ehrlich vermerkt)
- Gezeichnete Unterstreichung pro Schlüsselwort (Regel 16): in Zuhd v5 noch nicht umgesetzt; Schlüsselwörter sind dort Gold + Scale-Pop.
- Trennstrich im Intro steht im AE-Skript statisch; der Lichtzug läuft darüber.
- Ziel-Lautheit: gemessen −14,3 LUFS (v5) gegenüber −16 LUFS in Regel 15.2 – bei Bedarf von Serhat bestätigen lassen.
- Die drei Beleg-Siegel-PNGs **Gold**, **Schwarz** und **Rot** müssen noch im Drive-Masterordner bestätigt bzw. abgelegt werden. Die App-Icon-Siegel `seal-creme/navy/schwarz-1024.png` sind davon getrennt.

---

## 9. Verbindliche Arbeitsteilung: Abu Malik (ChatGPT) vs. DĀR AL TAWḤĪD | CINEMA (ab 2026-12-12)

**ChatGPT / Abu Malik muss diesen Abschnitt immer sehen und ausnahmslos einhalten.** Entschieden von Serhat am 2026-12-12. Dasselbe gilt für DĀR AL TAWḤĪD | CINEMA (Grok Bot) und jedes andere KI-System. Alle bisherigen Abschnitte bleiben gültig.

### 9.1 Aufgaben von Abu Malik (ChatGPT) — Vorbereitung & externe KI-Bewegungsclips

1. Skript, geprüfte Quellen, korrekte Gelehrtenbenennung (Abschnitt 8) und vollständige Szenen-, Bild- und Scan-Zuordnung mit Timecodes erstellen.
2. Alle Ausgangsbilder, Buch-Scans und die freigegebene Audio-Masteraufnahme sauber nummeriert im Projektordner in Google Drive ablegen.
3. Für die wenigen Szenen, die echte Filmbewegung brauchen (z. B. Personen, Hände, Schritte, Wasser, wehender Stoff, Palmen), erzeugt Abu Malik die fertigen KI-Bewegungsclips (1080p, 24 fps, MP4, anatomisch korrekt, richtige Hand- und Bewegungsrichtung, glitchfrei, ohne Gesichter) über externe Videogenerator-Apps und legt sie nummeriert im selben Drive-Ordner ab. Ruhige Szenen bleiben ausdrücklich als Standbilder markiert.
4. Abu Malik macht nicht das finale Cinema-Design (keine finalen Schriften, keine Hintergrund-Effekte, keine Scan-Animationen, keine End-Abmischung, kein finales Master-Video).

### 9.2 Aufgaben von DĀR AL TAWḤĪD | CINEMA (Grok Bot) — komplettes Design & Finale (0 eigene KI-Videogenerierung)

1. Generiert selbst keine KI-Videos (außer Serhat verlangt es ausdrücklich), sondern nutzt die fertigen Bilder, Scans, Audio-Dateien und externen Bewegungsclips aus dem Drive-Ordner.
2. Übernimmt das komplette Cinema-Design und den End-Schnitt in einem einzigen sauberen Durchgang (**v1 = Finale**, keine v2/v3-Schleifen): Schriften, Schriftgrößen, stilgerechte Hintergrund-Effekte beim Ausschreiben, angepasste Lesbarkeit/Kontrast auf hellen Wand- und Bildbereichen, dezentes Icon-Logo an großen freien Wänden, Kamera rein/raus, Scan-Zoom mit Markierung und Beleg-Siegel, echte Motion-Soundeffekte aus der Bibliothek (inkl. Marken-Reveal, Licht-/Trennungsstrich, Wind), Audiomischung (−14 LUFS), Safe Area (16:9 und 9:16), 1-Linien-Signatur, unveränderte Master-Endkarte und finales MP4.

---

## 10. VERBINDLICHE TYPOGRAFIE-, FARBHIERARCHIE-, SIGNATUR- UND SCAN-RAHMENREGEL (DATC-17, Stand 2026-12-13)

> **Pflichthinweis für Abu Malik (ChatGPT) und alle KI-Systeme:** Dieser Abschnitt ist von Serhat Abu Malik am 2026-12-13 verbindlich festgelegt und gilt ab sofort für **alle** DĀR AL TAWḤĪD | CINEMA Produktionen (Serhat · STONE HERITAGE und CLASSIC HERITAGE, Sarah · ELEGANCE, 16:9 und 9:16), für Layouts, Standbilder, Intro-Standbilder/Thumbnails, Schnitt und Export. **Du MUSST diese Regel ausnahmslos einhalten.** Wo ältere Angaben in dieser Datei (z. B. Schriftwahl, Schriftfarben oder die Signatur-Gestaltung in Abschnitt 2.1 / 3.4) davon abweichen, gilt **Abschnitt 10**. Alle übrigen globalen Cinema-Regeln bleiben gültig.

### 10.1 Schriftart / Font-Wahl (Titel & Fließtext)

- Für Titel, Überschriften und Aussagen eine edle, klassische Buch-Serifenschrift verwenden: **`Cormorant Garamond`** mit klassischem, offenem „W“.
- **Kein** hartes/spitzes `Cinzel`-„W“ für Titel oder Aussagen.
- `Cinzel` bleibt ausschließlich der gesperrten Wortmarke `DĀR AL TAWḤĪD | CINEMA` vorbehalten.

### 10.2 Klare Schriftfarben-Hierarchie

Titel, Aussage, Quelle und Signierung müssen sich sofort und klar voneinander unterscheiden.

| Ebene | Farbe | Richtwerte |
|---|---|---|
| **Titel / Hauptüberschriften** | tiefes Schwarz / sehr dunkles Heritage-Anthrazit, höchste Präsenz | z. B. `#181C19` / `#1C221E` |
| **Aussagen / Einordnung / erklärender Text** | warmes, leicht cremig-dunkles Sepia-/Oliv-Anthrazit, sichtbar weicher als der Titel | z. B. `#3E3B33` / `#4A463C` |
| **Quellen, Labels (`QUELLE`, Buch-/Band-/Seitenangaben), feine Trennlinien & Akzente** | warmes, cremig-goldenes Antikgold, klar abgesetzt von Titel und Aussage | z. B. `#967847` / `#A38450` |
| **Signierung** | fein, kursiv (siehe 10.3), optisch von Titel, Aussage und Quelle unterscheidbar | – |

- In **CLASSIC HERITAGE** bleibt der Hintergrund warm, hell und leuchtend (passend zur gesperrten `Serhat-HERITAGE-KLASSISCH-Endkarte`), ohne graue/trübe Randabdunklung.

### 10.3 Sprecher-Signierung unten rechts

- Über dem Namen steht fein **`Sprecher`** (bzw. **`Sprecherin`** bei Sarah).
- Der Name darunter (`Serhat Abu Malik` bzw. der jeweilige Sprechername) wird **nicht in Dickschrift/Fett** und **nicht gerade/starr in Blockschrift** gesetzt, sondern **fein, schlank und elegant nach rechts geneigt (kursiv / italic)** – passend zur echten Signatur: `Cormorant Garamond Italic`, Regular/Medium 400–500.
- Unter dem Namen steht die **feine Goldlinie**.
- Die Signierung bleibt vollständig innerhalb der Safe Area (9:16: `x_rechts <= 880 px`, `y_unten <= 1460 px`; 16:9 unverändert).
- Auf dem **Intro-Standbild (Thumbnail / Vorschaubild)** müssen sichtbar sein: `DĀR AL TAWḤĪD | CINEMA` vollständig inkl. Trennstrich und `CINEMA`, der Titel, ein passendes Hintergrundbild sowie die vollständige Signierung (`Sprecher`/`Sprecherin` über dem kursiven Namen mit Goldlinie).

### 10.4 Freistehende Originalscans (auch in Zoom-Ansichten)

- Jeder Scan bleibt **zu 100 % vollständig innerhalb des Bildes**: niemals am rechten oder unteren Rand abgeschnitten, niemals in die Signierung hineinlaufend.
- **Alle 4 Ecken sauber leicht abgerundet:** `14–20 px`, Empfehlung `16–18 px` (bei 1920×1080, proportional in 9:16).
- **Echte, saubere Papierkante** (kein weichgezeichneter/ausgefranster Randverlauf) und **feiner weicher Schatten**, ohne Kasten/Rahmen.
- Auch beim Zoom auf die Belegstelle bleibt der Scan als vollständig abgerundetes, freistehendes Blatt komplett im Bild.
- Markierung auf eigener Ebene in warmem, durchscheinendem Gold (`~RGB 250,237,194`, Multiply ~60 %).
- Bewegungsablauf, Beleg-Siegel und Scan-Sounds bleiben wie in Abschnitt 7.

### 10.5 Prüfliste vor Abgabe

1. Titel/Aussagen in `Cormorant Garamond` (klassisches „W“), `Cinzel` nur in der Wortmarke.
2. Titel tief dunkel, Aussage cremig-dunkel, Quelle/Labels/Linien cremig-antikgold – alle klar unterscheidbar.
3. Signierung: `Sprecher`/`Sprecherin` fein über dem Namen, Name schlank kursiv (nicht fett, nicht gerade), Goldlinie darunter.
4. Intro-Standbild: `DĀR AL TAWḤĪD | CINEMA` vollständig, Titel, passendes Hintergrundbild, vollständige Signierung.
5. Jeder Scan (auch Zoom) komplett im Bild, alle 4 Ecken 14–20 px abgerundet, echte Papierkante, feiner Schatten, kein Rahmen.
