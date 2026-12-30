# Wait4usLab

![Wait4usLab](docs/images/banner.png)

[English](./README.md) · [Türkçe](./README.tr.md) · **Deutsch**

Ich habe Wait4usLab entwickelt, damit man MATLAB von null an lernen und danach in technischen Fächern benutzen kann. Beim Lösen muss man nicht zwischen Fenstern wechseln.

Links steht die Aufgabe, rechts sind der Editor und das Terminal. Der Code läuft mit dem MATLAB, das auf dem Computer installiert ist. Ohne MATLAB benutzt die App GNU Octave. Die Themen beginnen mit Variablen, und zu jeder Aufgabe kann man die Erklärung neben dem Code öffnen. Die App selbst ist auf Türkisch.

![Code schreiben, eine Grafik zeichnen und die Antwort prüfen](docs/images/demo.gif)

## In der App

### Die Erklärung steht neben dem Code

Zu jeder Aufgabe gibt es eine kurze Erklärung zum Unterthema. Sie öffnet sich unter der Aufgabe, und man kann sie beim Schreiben lesen.

![Die Erklärung unter einer Aufgabe öffnen, die Schleife schreiben und prüfen](docs/images/lesson.gif)

### Fehler werden erklärt

Bei häufigen Fehlern zeigt die App die Zeile und eine Erklärung auf Türkisch. Darunter steht die originale Meldung.

![Eine Matrixmultiplikation mit falschen Größen, die Erklärung und die Korrektur](docs/images/error.gif)

### Man sieht, welcher Wert falsch ist

Die App vergleicht Wert, Größe und Typ der Variablen und nicht den Text auf dem Bildschirm. Bei den Tests stehen die vorgegebenen Werte, das erwartete Ergebnis und das eigene Ergebnis. Kleine Rundungsfehler sind erlaubt.

![Ein Test erwartet 2 und bekommt 3, danach wird die Bedingung korrigiert](docs/images/compare.gif)

### Variablen nach dem Ausführen

Nach jedem Ausführen zeigt die App alle Variablen mit Name, Größe, Typ und Wert.

![Eine Datei lesen und die Variablen ansehen](docs/images/variables.gif)

### Grafiken haben einen eigenen Tab

![Die gleichen Daten mit surf, mesh, contour und imagesc](docs/images/figures.gif)

### Hinweise vor der Lösung

Die Hinweise öffnen sich einzeln. Die Begründung und die Musterlösung kommen erst, wenn die Aufgabe gelöst ist.

![Zwei Hinweise öffnen, die Aufgabe lösen und die Musterlösung ansehen](docs/images/hints.gif)

### Endlosschleifen werden gestoppt

Wenn der Code nicht rechtzeitig fertig ist, stoppt ihn die App und startet MATLAB oder Octave neu. Die Wartezeit ist in der Aufnahme nicht zu sehen.

![Eine endlose while-Schleife wird gestoppt und dann korrigiert](docs/images/loop.gif)

## Themen

Es gibt 500 Aufgaben in 28 Themen. 304 davon gehören zum Hauptweg, 196 sind zusätzliche Übungen.

![Die 28 Themen in fünf Teilen: MATLAB-Grundlagen, Programmieren, Grafik, Numerische Methoden und Technik](docs/images/topics.de.png)

Zu jedem Thema gibt es eine Übersicht und kürzere Lektionen zu den Unterthemen, zusammen 220. Von einer Lektion kommt man direkt zu ihren Aufgaben.

![Vom Lehrplan zu einer Lektion und von dort zur ersten Aufgabe](docs/images/tour.gif)

Die Aufgaben funktionieren in MATLAB und auch in Octave ohne zusätzliche Pakete. Nach einer gelösten Aufgabe zeigt die App einen Link zu einer Aufgabe mit der gleichen Idee bei MATLAB Cody, wenn es eine gibt.

## So wird eine Antwort geprüft

![Der Code läuft mit den Werten von jedem Test in MATLAB oder Octave, danach werden die Variablen mit den erwarteten verglichen](docs/images/check.de.gif)

MATLAB oder Octave startet einmal und bleibt im Hintergrund offen, deshalb muss man nicht bei jedem Ausführen warten. Das Programm läuft in einem eigenen Prozess. Deshalb friert das Fenster nicht ein, wenn der Code hängt.

## Falsch gelöste Aufgaben kommen wieder

Die Aufgaben für heute stehen auf der Startseite.

![Eine falsch gelöste Aufgabe kommt nach 1, 3, 7 und 21 Tagen wieder](docs/images/review.de.png)

## Weitere Funktionen

- Findet MATLAB oder Octave selbst, in den Einstellungen kann man das Programm und den Pfad der Datei auch selbst wählen
- Hat einen Wettbewerbsmodus mit zufälligen Aufgaben und Zeitlimit, ohne Hinweise
- Speichert Notizen, Lesezeichen, Entwürfe und Statistiken auf dem Computer, mit Export und Import

| ![Der Lehrplan](docs/images/curriculum.png) | ![Eine Lektion](docs/images/lesson.png) |
| --- | --- |
| Der Lehrplan mit Hauptaufgaben und zusätzlichen Übungen | Die Lektionen zeigen auch die Ausgabe der Beispiele |
| ![Die Statistik](docs/images/stats.png) | ![Der Wettbewerbsmodus](docs/images/contest.png) |
| Statistik mit Kalender und Fortschritt für jedes Thema | Wettbewerbsmodus mit Zeit, Anzahl der Aufgaben und Schwierigkeit |

## Installation

Du brauchst Windows 10 oder 11 (64 Bit) und eines von diesen beiden Programmen:

- MATLAB R2019a oder neuer
- [GNU Octave](https://octave.org/download) (kostenlos)

MATLAB und Octave sind nicht in der App enthalten, du musst eines davon extra installieren. Wenn beide fehlen, erklärt die App beim ersten Start, was du tun kannst.

Es gibt noch keinen fertigen Download. Der Befehl `npm run package` weiter unten erstellt zwei Dateien in `dist`: `Wait4usLab-setup.exe` installiert die App. `Wait4usLab-windows.zip` funktioniert ohne Installation, du entpackst die Datei und öffnest `Wait4usLab.exe`. Die App ist nicht signiert, deshalb zeigt Windows vielleicht eine Warnung. Klicke auf "Weitere Informationen" und dann auf "Trotzdem ausführen".

### Aus dem Quellcode

Du brauchst [Node.js](https://nodejs.org) 22.12 oder neuer.

```bash
git clone https://github.com/ilkeerbedir/Wait4usLab.git
cd Wait4usLab
npm install
npx install-electron
npm run build
npm start
```

| Befehl | Was er macht |
| --- | --- |
| `npm run dev` | Startet die App im Entwicklungsmodus |
| `npm run typecheck` | Prüft die TypeScript-Typen |
| `npm test` | Startet die Unit-Tests und löst jede Aufgabe mit MATLAB oder Octave |
| `npm run test:ui` | Öffnet die App und testet die Funktionen nacheinander |
| `npm run package` | Erstellt den Installer und die Zip-Datei in `dist` |

Die Tests benutzen das MATLAB oder Octave aus `PATH`. Für eine andere Datei schreibst du ihren Pfad in die Variable `W4U_ENGINE`.

## Aufgaben hinzufügen

Die Aufgaben sind JSON-Dateien. Das Format steht in [docs/question-format.md](docs/question-format.md) (auf Türkisch). In [docs/ornek-paket.json](docs/ornek-paket.json) gibt es für jeden der 11 Aufgabentypen ein Beispiel.

## Projektstruktur

```text
src/shared/      types, MATLAB lexer, comparison of values, error messages, pack schema
src/main/        Electron main process: window, SQLite, packs, IPC
src/judge/       separate process that finds the engine, runs and checks code
src/preload/     bridge between interface and main process
src/renderer/    React interface (components, pages, theme.ts, store.ts)
engine/          w4u_server.m, runs inside MATLAB or Octave
packs/           questions, curriculum, lessons and the data for the checks
test/            unit tests and end-to-end tests
```

Die App benutzt Electron, React, TypeScript, Vite, Monaco Editor, xterm.js und SQLite (`node:sqlite`).

## Bekannte Probleme

- Die automatischen Tests lösen alle Aufgaben unter Linux mit Octave 11.3. In MATLAB und in anderen Octave-Versionen kann es kleine Unterschiede geben. In den Einstellungen gibt es "Bütün soruları bu motorda sına" (alle Aufgaben testen). Damit löst die App alle Aufgaben mit dem installierten Programm und schreibt die Unterschiede in eine Datei.
- Dein Code läuft mit deinen eigenen Benutzerrechten. Er kann deine Dateien lesen und löschen, das Netzwerk benutzen und andere Programme starten. Die App verhindert das nicht. Führe keinen Code aus, dem du nicht vertraust.
- Nur die Zeit ist begrenzt: 5 Sekunden für einen Test, 10 Sekunden für das Ausführen, bei Grafiken mehr. Es gibt kein Speicherlimit.
- Wenn die Zeit vorbei ist, wird MATLAB oder Octave geschlossen und neu gestartet. Die Ausgabe bis zu diesem Punkt geht verloren, und der Start von MATLAB kann etwas dauern.
- `input`, `keyboard` und `pause` ohne Wert funktionieren nicht, weil der Code ohne Fragen läuft.

## Lizenz

[GPLv3](./LICENSE)

MATLAB ist eine eingetragene Marke von The MathWorks, Inc. Dieses Projekt hat keine Verbindung zu The MathWorks.
