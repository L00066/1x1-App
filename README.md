# 1x1 Lernapp

Eine Lern-App fürs iPad, mit der Schülerinnen und Schüler das kleine Einmaleins spielerisch üben. Sie läuft im Browser (Safari) und braucht keine Installation und kein Konto.

## Spiele

- **Punktefeld:** Aufgaben als Reihen und Punkte zeigen, zum Beispiel 4 Sechser
- **Rechentricks:** schwierige Aufgaben aus Kernaufgaben ableiten, zum Beispiel 6 · 8 aus 5 · 8 und 1 · 8
- **Rechnen:** Ergebnis eintippen, auf Wunsch mit Tipp am Punktefeld
- **Bilder zuordnen:** Aufgabe mit dem Finger auf das passende Bild ziehen
- **Aufgabe finden:** Bild ansehen und die passende Aufgabe wählen
- **Malen:** eigenes Bild zur Aufgabe malen
- **Memory:** Aufgabe und Ergebnis finden
- **Blitzrunde:** 60 Sekunden mit Kernaufgaben und schon gelösten Aufgaben

## Fachlicher Hintergrund

Die App orientiert sich an veröffentlichten Empfehlungen von PIKAS und Mahiko (DZLM). Sie ist ein unabhängiges Projekt und enthält kein Material von dort.

| Empfehlung | Umsetzung in der App |
| --- | --- |
| Erst verstehen, dann automatisieren | Startseite in „Verstehen“ und „Üben“ geteilt |
| Kernaufgaben (1, 2, 5, 10 mal) zuerst | Sie kommen zuerst dran, die übrigen Aufgaben einer Reihe folgen |
| Schwierige Aufgaben aus Kernaufgaben ableiten | Rechentricks und Tipps am Punktefeld |
| Zwischen Bild, Sprache und Aufgabe wechseln | Zuordnen, Aufgabe finden, Malen, Punktefeld |
| Gruppensprache („4 Sechser“) | In Aufgaben, Tipps und Lösungen |
| Tauschaufgaben nutzen | Anzeige nach richtiger Lösung beim Rechnen |

Quellen:

- [PIKAS: Sicher im 1·1](https://pikas.dzlm.de/unterricht/zahlen-und-operationen/zahlraum-bis-100/sicher-im-1%E2%80%A21)
- [PIKAS: 1·1 richtig üben (PDF)](https://pikas.dzlm.de/pikasfiles/uploads/upload/Material/Haus_3_-_Umgang_mit_Rechenschwierigkeiten/UM/1x1_richtig_ueben/Basisinfos/basisinfos_1x1_ueben.pdf)
- [PIKAS: Schwierige Malaufgaben ableiten (PDF)](https://pikas.dzlm.de/pikasfiles/uploads/upload/Material/Haus_11/Minimodule_Ari_1_2_neu/praxiserprobung_handreichung_ft6_klasse2_schwierige_malaufgaben_ableiten.pdf)
- [PIKAS: Standortbestimmung Schnelles Kopfrechnen 1·1 (PDF)](https://pikas.dzlm.de/pikasfiles/uploads/upload/Material/diagnose_und_foerderung/klasse2/handreichung_jg2_schnelles_kopfrechnen_1x1.pdf)
- [Mathe inklusiv mit PIKAS: Grundlegendes Üben](https://pikas-mi.dzlm.de/leitideen/effektiv-%C3%BCben/grundlegendes-%C3%BCben/hintergrund)
- [Mahiko: Einmaleins](https://mahiko.dzlm.de/node/73)

## Dateien

| Datei | Inhalt |
| --- | --- |
| `index.html` | Grundgerüst der Seite, Hintergrund und kleine Bilder |
| `style.css` | Farben und Gestaltung |
| `app.js` | Spiele, Figuren, Töne |
| `fredoka.woff2` | Schrift (Lizenz: `FREDOKA-LICENSE.txt`) |
| `logo.svg` | Logo mit bunten Zahlen |
| `icon.png` | Symbol für den Home-Bildschirm |

Es gibt keinen Build-Schritt. Zum Ausprobieren `index.html` im Browser öffnen.

## Online stellen mit GitHub Pages

1. Alle Dateien in ein GitHub-Repository hochladen. `index.html` muss auf der obersten Ebene liegen.
2. Im Repository **Settings → Pages** öffnen.
3. Unter **Source** „Deploy from a branch“ wählen, dann den Branch `main` und den Ordner `/ (root)`, und speichern.
4. Nach kurzer Zeit steht dort die Adresse der App.

Auf dem iPad die Adresse in Safari öffnen und über **Teilen → Zum Home-Bildschirm** ablegen.

## Datenschutz

Die App sendet keine Eingaben und lädt nichts von anderen Anbietern. Fortschritt und gemalte Bilder werden nur im Browser des jeweiligen Geräts gespeichert.
