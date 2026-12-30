# Wait4usLab

![Wait4usLab](docs/images/banner.png)

**English** · [Türkçe](./README.tr.md) · [Deutsch](./README.de.md)

I built Wait4usLab for learning MATLAB from zero, getting good enough to use it in engineering courses, and solving questions without switching between windows.

The question is on the left, the editor and the terminal are on the right. The code runs in the MATLAB that is installed on the computer, or in GNU Octave if there is no MATLAB. The topics start with variables, and the lesson for each question can be opened next to the code. The app itself is in Turkish.

![Writing code, drawing a figure and checking the answer](docs/images/demo.gif)

## In use

### The lesson is next to the code

Every question has a short lesson about its subtopic. It opens under the question, so you can read it while you write.

![Opening the lesson under a question, writing the loop and checking it](docs/images/lesson.gif)

### Errors are explained

Common errors come with the line number and an explanation in Turkish. The engine's own message is shown below it.

![A matrix product with wrong sizes, its explanation and the fix](docs/images/error.gif)

### You see which value is wrong

The check compares the value, size and type of the variables instead of the text on the screen. The test results show the given values, the expected result and your result. Small rounding differences are accepted.

![A test that expects 2 and gets 3, then the corrected condition](docs/images/compare.gif)

### Variables after a run

After every run, the variables are listed with their name, size, type and value.

![Reading a file and looking at the variables](docs/images/variables.gif)

### Figures have their own tab

![The same data with surf, mesh, contour and imagesc](docs/images/figures.gif)

### Hints before the solution

Hints open one by one. The explanation and the reference solution appear after the question is solved.

![Opening two hints, solving the question and opening the reference solution](docs/images/hints.gif)

### Endless loops are stopped

If a run doesn't finish in time, the app stops it and starts the engine again. The waiting time is cut out of the recording.

![A while loop that never ends is stopped, then corrected](docs/images/loop.gif)

## Topics

There are 500 questions in 28 topics, 304 on the main path and 196 for extra practice.

![The 28 topics in five parts: MATLAB basics, programming, plotting, numerical methods and engineering](docs/images/topics.en.png)

Every topic has an overview and shorter lessons for its subtopics, 220 in total. From a lesson you can go directly to its questions.

![From the curriculum to a lesson and from there to its first question](docs/images/tour.gif)

The questions are written so that they work in MATLAB and in Octave without extra packages. After a solved question, the app links to a MATLAB Cody problem with the same idea, if there is one.

## How an answer is checked

![The code runs in MATLAB or Octave with the values of each test, then the variables are compared with the expected ones](docs/images/check.en.gif)

MATLAB or Octave starts once and stays open in the background, so you don't wait for it on every run. It runs in a process of its own, so code that hangs doesn't freeze the window.

## Wrong answers come back

The questions that are due today are listed on the home page.

![A wrong answer comes back after 1, 3, 7 and 21 days](docs/images/review.en.png)

## Other features

- Finds MATLAB or Octave by itself, the settings let you choose the engine and the path of its file
- Has a contest mode with random questions and a time limit, without hints
- Keeps notes, bookmarks, drafts and statistics on the computer, with export and import

| ![The curriculum page](docs/images/curriculum.png) | ![A lesson page](docs/images/lesson.png) |
| --- | --- |
| The curriculum with main questions and extra practice | Lessons show the output of their examples |
| ![The statistics page](docs/images/stats.png) | ![The contest mode page](docs/images/contest.png) |
| Statistics with an activity calendar and the progress of each topic | Contest mode with duration, number of questions and difficulty |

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
