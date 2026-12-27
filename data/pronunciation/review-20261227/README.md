# DĀR AL TAWḤĪD – Lautschrift R3.0.0 Review 1 (27.12.2026)
 
**Status: Prüfbestand, keine Produktion, kein ElevenLabs-Import.**

- Unveränderte Basis: 10120 Regeln, Git-Blob `4a00628faec818587c335e2ec60cff79af995c07`.
- Neu: 45585 eindeutige Eingabeschreibungen, 34359 verschiedene vokalisierte arabische Zielwortformen.
- Bestand plus Prüfkandidaten: 55705 Eingaberegeln. Das ist keine Aussage über 55705 unterschiedliche Wörter oder akustisch geprüfte Aussprachen.
- 34358 automatisch abgeleitete wissenschaftliche Transliterationen (DMG-nah), 11227 ergänzende Digraph-Schreibungen.
- 20095 nicht eindeutige bzw. kontextabhängige unvokalisierte Kandidaten bleiben außerhalb des Exports; auch bei einer einzigen Wörterbuchlesung kann der Satz eine andere Lesung verlangen.
- 4267 Kandidaten mit rein orthographischer Übereinstimmung zum bestehenden Qurʾān-Suchindex (kein semantischer Nachweis und keine Tilāwah-Freigabe).
 
## Quellen und Lizenz
Arramooz Alwaseet (Taha Zerrouki, Datensammlung Mohamed Kebdani), Release 0.3, Quellenstand https://github.com/linuxscout/arramooz/tree/b055c5dea51b8a9152e7e66a7ca3b6f713fb187d . Die TSV-Dateien nennen die originale Quelldatei und physische Zeile je Eintrag. Arabische Zielformen stammen aus den vokalisierten Feldern (NFC-normalisiert). Der abgeleitete, **separate** Prüfbestand steht unter GPL-2.0; Lizenztext liegt bei. Die DĀR-Produktionsdatei bleibt unverändert und wird hier nicht neu lizenziert. Quelltextdaten: https://github.com/linuxscout/arramooz/tree/b055c5dea51b8a9152e7e66a7ca3b6f713fb187d/data .
 
## Prüf- und Freigabegrenzen
Die wissenschaftsnahe Umschrift wurde regelbasiert aus Schrift und Diakritika abgeleitet (langes ā/ī/ū, š/ḫ/ġ/ṯ/ḏ/ǧ, ʿ/ʾ, Šadda-Verdoppelung). Keine unabhängige linguistische Einzelfreigabe. Die Quellendaten können selbst Fehler enthalten. Kasus-/Pausalformen, Hamzat al-waṣl, Sonderorthographie, Mehrdeutigkeiten, Betonung und Makhāriǧ benötigen Fachprüfung. Digraphen sind alternative Eingabeformen, keine eigenen Wörter. Keine unvokalisierten arabischen Eingaberegeln am produktiven System ergänzen. Keine globale Anwendung auf Deutsch; nur ausdrücklich ar-markierte, isolierte Fuṣḥā-Segmente. Qurʾān-Rezitation ausschließlich echter menschlicher Rezitator, nie TTS. Keine bestehende Regel wurde überschrieben.
 
Die acht PLS-Dateien verwenden Alias-Regeln mit arabischen Zielformen, XML-Format nach ElevenLabs-Dokumentation https://elevenlabs.io/docs/eleven-api/guides/how-to/text-to-speech/pronunciation-dictionaries . Der Anbieter-Import und die tatsächliche Eleven-v4-Aussprache sind ungeprüft (fehlender Dictionary-Read-Scope). Die Paketdateien sind **nicht** zugleich aktive Dictionary-Locators. Vor einem späteren Import muss das Live-Wörterbuch exakt ausgelesen und geschützt werden; nur freigegebene, nicht kollidierende Regeln übernehmen und die neue Version erst nach Abnahme verknüpfen. Keine Audiogenerierung und kein TTS-Request in diesem Auftrag.
 
## Prüfung
`python3 data/pronunciation/review-20261227/validate.py` aus Repository-Root prüft Quellenzeilen-Metadaten, PLS/TSV-Zuordnung, Eindeutigkeit, Altbestand und Summen. Der Validator greift nicht auf das Netzwerk oder ElevenLabs zu. Eine spätere Fachprüfung und ein Anbieter-Import sind ausdrücklich separate Prüfungen.
