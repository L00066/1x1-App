# 1x1 Lernapp

Eine Lern-App fürs iPad, mit der Schülerinnen und Schüler das kleine Einmaleins spielerisch üben. Sie läuft im Browser (Safari) und braucht keine Installation und kein Konto.

## Spiele

- **Rechnen:** Ergebnis eintippen, auf Wunsch mit Bild als Hilfe
- **Bilder zuordnen:** Aufgabe mit dem Finger auf das passende Bild ziehen
- **Aufgabe finden:** Bild ansehen und die passende Aufgabe wählen
- **Malen:** eigenes Bild zur Aufgabe malen
- **Memory:** Aufgabe und Ergebnis finden
- **Blitzrunde:** so viele Aufgaben wie möglich in 60 Sekunden

## Dateien

| Datei | Inhalt |
| --- | --- |
| `index.html` | Grundgerüst der Seite, Hintergrund und kleine Bilder |
| `style.css` | Farben und Gestaltung |
| `app.js` | Spiele, Figuren, Töne |
| `fredoka.woff2` | Schrift (Lizenz: `FREDOKA-LICENSE.txt`) |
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
