# Wait4usLab

![Wait4usLab](docs/images/banner.png)

**English** · [Türkçe](./README.tr.md) · [Deutsch](./README.de.md)

I built Wait4usLab for learning MATLAB from zero, getting good enough to use it in engineering courses, and solving questions without switching between windows.

The question is on the left, the editor and the terminal are on the right. The code runs in the MATLAB that is installed on the computer, or in GNU Octave if there is no MATLAB. The topics start with variables, and the lesson for each question can be opened next to the code. The app itself is in Turkish.

![Writing code, drawing a figure and checking the answer](docs/images/demo.gif)

## Features

- Finds MATLAB or Octave by itself, the settings let you choose the engine and the path of its file
- Starts the engine once and keeps it in the background, so you don't wait for it on every run
- Compares the value, size and type of variables instead of the text on the screen, and accepts small rounding differences
- Shows the variables after a run with their name, size, type and value
- Explains common errors in Turkish and also shows the engine's own message
- Stops endless loops when the time is up and starts the engine again
- Opens hints one by one, and the reference solution only after the question is solved
- Brings wrong answers back after 1, 3, 7 and 21 days
- Keeps notes, bookmarks, drafts and statistics on the computer, with export and import

There are 500 questions in 28 topics, 304 on the main path and 196 for extra practice. The topics are split into five parts:

- MATLAB basics: from variables to matrices, logical arrays and text
- Programming: conditions, loops, functions, vectorization, cell arrays and structs, debugging
- Plotting: line plots, multiple plots, surfaces
- Numerical methods: linear systems, curve fitting, root finding, derivatives and integrals, differential equations, statistics
- Engineering: complex numbers and phasors, circuits, signals and FFT, data from files

Every topic has an overview and shorter lessons for its subtopics, 220 in total. The questions are written so that they work in MATLAB and in Octave without extra packages. After a solved question, the app links to a MATLAB Cody problem with the same idea, if there is one.

## Screenshots

| ![Lesson open next to the code](docs/images/question.png) | ![A surface in the figure tab](docs/images/plot.png) |
| --- | --- |
| The lesson for a question opens next to the code | Figures have their own tab |
| ![The errors tab](docs/images/error.png) | ![The variables tab](docs/images/variables.png) |
| An error explained in Turkish, with the engine's own message | The variables that are left after a run |
| ![The curriculum page](docs/images/curriculum.png) | ![A lesson page](docs/images/lesson.png) |
| The curriculum with main questions and extra practice | Lessons show the output of their examples |

## How it works

```mermaid
flowchart LR
    code["Your code"] --> judge["Judge process"]
    judge -- "request file" --> engine["MATLAB or Octave<br>(stays open)"]
    engine -- "variables, output, figure" --> judge
    judge --> result["Comparison with the expected values"]
```

The engine runs in a process of its own, so code that hangs doesn't freeze the window. Every test starts with a clean workspace.

## Installation

You need Windows 10 or 11 (64-bit) and one of these two:

- MATLAB R2019a or newer
- [GNU Octave](https://octave.org/download) (free)

The engine doesn't come with the app, it has to be installed separately. If neither of them is there, the app explains what to do when it starts for the first time.

There is no ready-made download yet. The command `npm run package` below creates two files in `dist`: `Wait4usLab-setup.exe` installs the app, and `Wait4usLab-windows.zip` works without installation, you unzip it and open `Wait4usLab.exe`. The app isn't signed, so Windows may show a warning. Choose "More info", then "Run anyway".

### From source

You need [Node.js](https://nodejs.org) 22.12 or newer.

```bash
git clone https://github.com/ilkeerbedir/Wait4usLab.git
cd Wait4usLab
npm install
npx install-electron
npm run build
npm start
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the app in development mode |
| `npm run typecheck` | Checks the TypeScript types |
| `npm test` | Runs the unit tests and solves every question with the real engine |
| `npm run test:ui` | Opens the app and tries its features one by one |
| `npm run package` | Creates the installer and the zip in `dist` |

The tests use the MATLAB or Octave in `PATH`. For another file, put its path into the variable `W4U_ENGINE`.

## Adding questions

Questions are JSON files. The format is described in [docs/question-format.md](docs/question-format.md) (Turkish), and [docs/ornek-paket.json](docs/ornek-paket.json) has one example for each of the 11 question types.

## Project structure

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

Built with Electron, React, TypeScript, Vite, Monaco Editor, xterm.js and SQLite (`node:sqlite`).

## Known issues

- The automatic tests solve every question with Octave 11.3 on Linux. MATLAB and other Octave versions can differ in small details. "Bütün soruları bu motorda sına" in the settings solves all questions with the installed engine and writes everything that doesn't match into a file.
- Your code runs with your own user rights. It can read and delete your files, use the network and start other programs, and the app doesn't prevent that. Don't run code you don't trust.
- Only the time is limited: 5 seconds for a test, 10 seconds for a run, more for code that draws figures. There is no memory limit.
- When the time is up, the engine is closed and started again. The output up to that point is lost, and MATLAB may need a while to start.
- `input`, `keyboard` and `pause` without a value don't work, because the code runs without asking questions.

## License

[GPLv3](./LICENSE)

MATLAB is a registered trademark of The MathWorks, Inc. This project is not affiliated with The MathWorks.
