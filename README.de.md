# Wait4usLab

![Wait4usLab](docs/images/banner.png)

[English](./README.md) · [Türkçe](./README.tr.md) · **Deutsch**

Ich habe Wait4usLab entwickelt, damit man MATLAB von null an lernen und danach in technischen Fächern benutzen kann. Beim Lösen muss man nicht zwischen Fenstern wechseln.

Links steht die Aufgabe, rechts sind der Editor und das Terminal. Der Code läuft mit dem MATLAB, das auf dem Computer installiert ist. Ohne MATLAB benutzt die App GNU Octave. Die Themen beginnen mit Variablen, und zu jeder Aufgabe kann man die Erklärung neben dem Code öffnen. Die App selbst ist auf Türkisch.

![Code schreiben, eine Grafik zeichnen und die Antwort prüfen](docs/images/demo.gif)

## Funktionen

- Findet MATLAB oder Octave selbst, in den Einstellungen kann man das Programm und den Pfad der Datei auch selbst wählen
- Startet das Programm einmal im Hintergrund, deshalb muss man nicht bei jedem Ausführen warten
- Vergleicht Wert, Größe und Typ der Variablen und nicht den Text auf dem Bildschirm, kleine Rundungsfehler sind erlaubt
- Zeigt nach dem Ausführen alle Variablen mit Name, Größe, Typ und Wert
- Erklärt häufige Fehler auf Türkisch und zeigt auch die originale Meldung
- Stoppt Endlosschleifen, wenn die Zeit vorbei ist, und startet MATLAB oder Octave neu
- Öffnet Hinweise einzeln und die Musterlösung erst, wenn die Aufgabe gelöst ist
- Zeigt falsch gelöste Aufgaben nach 1, 3, 7 und 21 Tagen noch einmal
- Speichert Notizen, Lesezeichen, Entwürfe und Statistiken auf dem Computer, mit Export und Import

Es gibt 500 Aufgaben in 28 Themen. 304 davon gehören zum Hauptweg, 196 sind zusätzliche Übungen. Die Themen sind in fünf Teile aufgeteilt:

- MATLAB-Grundlagen: von Variablen bis zu Matrizen, logischen Arrays und Texten
- Programmieren: Bedingungen, Schleifen, Funktionen, Vektorisierung, Cell-Arrays und Structs, Fehlersuche
- Grafik: Liniendiagramme, mehrere Diagramme, Flächen
- Numerische Methoden: lineare Gleichungssysteme, Kurvenanpassung, Nullstellen, Ableitung und Integral, Differentialgleichungen, Statistik
- Technik: komplexe Zahlen und Zeiger, Schaltungen, Signale und FFT, Daten aus Dateien

Zu jedem Thema gibt es eine Übersicht und kürzere Lektionen zu den Unterthemen, zusammen 220. Die Aufgaben funktionieren in MATLAB und auch in Octave ohne zusätzliche Pakete. Nach einer gelösten Aufgabe zeigt die App einen Link zu einer Aufgabe mit der gleichen Idee bei MATLAB Cody, wenn es eine gibt.

## Screenshots

| ![Die Erklärung neben dem Code](docs/images/question.png) | ![Eine Fläche im Tab für Grafiken](docs/images/plot.png) |
| --- | --- |
| Die Erklärung zu einer Aufgabe öffnet sich neben dem Code | Grafiken haben einen eigenen Tab |
| ![Der Tab mit den Fehlern](docs/images/error.png) | ![Der Tab mit den Variablen](docs/images/variables.png) |
| Ein Fehler auf Türkisch erklärt, mit der originalen Meldung | Die Variablen nach dem Ausführen |
| ![Der Lehrplan](docs/images/curriculum.png) | ![Eine Lektion](docs/images/lesson.png) |
| Der Lehrplan mit Hauptaufgaben und zusätzlichen Übungen | Die Lektionen zeigen auch die Ausgabe der Beispiele |

## So funktioniert es

```mermaid
flowchart LR
    code["Dein Code"] --> judge["Prüfprozess"]
    judge -- "Datei mit der Anfrage" --> engine["MATLAB oder Octave<br>(bleibt offen)"]
    engine -- "Variablen, Ausgabe, Grafik" --> judge
    judge --> result["Vergleich mit den erwarteten Werten"]
```

MATLAB oder Octave läuft in einem eigenen Prozess. Deshalb friert das Fenster nicht ein, wenn der Code hängt. Jeder Test beginnt mit einem leeren Workspace.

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
