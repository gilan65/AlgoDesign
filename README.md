# AlgoDesign

**English** · [Italiano](LEGGIMI.md)

**An open-source (MIT licence) cross-platform alternative to Flowgorithm, which is free but not open source and runs only on Windows.** Flowcharts, step-by-step execution, translation into pseudocode, Python, C and TypeScript. It works offline and with no installer, even on lab PCs without administrator rights.

![AlgoDesign paused at a breakpoint: the flowchart with the current block, the value of a data item under the mouse pointer, the Python code with the current line highlighted and the console](docs/img/en/finestra-in-pausa.png)

**Download version 1.1.2:** [Windows](https://github.com/gilan65/AlgoDesign/releases/download/v1.1.2/AlgoDesign-1.1.2-windows-x64.zip) · [Linux](https://github.com/gilan65/AlgoDesign/releases/download/v1.1.2/AlgoDesign-1.1.2-linux-x64.tar.gz) · [macOS](https://github.com/gilan65/AlgoDesign/releases/download/v1.1.2/AlgoDesign-1.1.2-macos-universal.dmg) · [all files and earlier versions](https://github.com/gilan65/AlgoDesign/releases)

**Start in 3 steps**

1. Download the file for your system (for the Mac, the one ending in `.dmg`).
2. On Windows and Linux extract it wherever you like: the Desktop, a documents folder, a USB stick. On the Mac double-click the downloaded file: a small window opens at the top left, with the steps in Italian.
3. On Windows and Linux open the folder `AlgoDesign-1.1.2` and double-click `AlgoDesign.exe` or `AlgoDesign.AppImage`; on the Mac follow the six steps of that window, which are in English in [“On the Mac”](#on-the-mac).

Then open an example from the **Project** menu, “Examples…”, or follow the getting-started guide, [`GETTING-STARTED.md`](docs/GETTING-STARTED.md). At the first start Windows and macOS warn you because the app is not signed: what to do is explained in [“Download and start”](#download-and-start); on the Mac, never choose “Move to Trash”.

Version 1.1.2 of 30 December 2026, for 64-bit Windows 10 and 11, for 64-bit Linux and for macOS 13.3 or later.

AlgoDesign is a teaching environment for people learning to program: first you design and test the algorithm as a flowchart, then you see how the same reasoning becomes code. It is a **local and lightweight** application: it works without internet, with no installer and, on Windows and Linux, without administrator rights.

Project page: https://www.lancellotti.info/AlgoDesign/

## Why AlgoDesign

People who start programming have to learn two things at the same time: to reason in algorithms and to write the solution in a programming language, with its syntax, its punctuation and its error messages. Often the second task hides the first, and they get stuck on a missing parenthesis before even understanding what they wanted the computer to do.

AlgoDesign separates the two tasks: first you **design** the algorithm as a flowchart, **test** it and fix it; only afterwards you see how it becomes code.

## What it does

- **Data view** next to the drawing: constants and variables, each with its type (integer, real, character, string, boolean, also as an array or a matrix; a record, also in a table), its initial value and its role.
- **Flowchart editor** with the blocks used in class: start and end, assignment, read, write, selection (“If”), loops with the check at the top (“While”) and at the bottom (“Repeat”), the loops that count (“For”) and that go through an array or a string (“For each”), the call of a procedure, comment. You work with the mouse or the keyboard, also on several blocks together; errors are shown on the block and in the status bar, with the precise cause and a hint.
- **Procedures and functions**: an algorithm is split into named pieces, each in its own tab, with its data and its parameters, by value, by reference or output; a procedure does a job, a function computes a result, also a string or an array. They can call themselves (recursion), and they are imported from another project or from a libraries folder.
- **Step-by-step run**: all at once, one action at a time or animated, in and out of procedures and functions, with breakpoints; you follow the active block, type the values in the console and the trace table shows how the data change as the rules are applied; the table can be exported for a spreadsheet. The value of a data item is read with the mouse pointer on its name, or from the keyboard.
- **Test cases**: an algorithm, or one of its procedures or functions on its own, is tested on the values it reads and the expected output, like a small test, even before writing the rules; a finished run can be saved as a test case.
- **Translation** of the flowchart into pseudocode (in Italian or in English), Python, C and, if they are turned on, TypeScript and “Academic”, the pseudocode of the school selections of the Italian Olympiad in Informatics, next to the drawing, with the current line highlighted during the run; the code is copied or saved to a file. Which languages are shown, and in what order, is chosen in the Settings.
- **Printing and exporting**: the project is printed, also to a PDF, with the data, the flowcharts, the code and the test cases, also with the flowchart and the code side by side; the flowchart is exported as a PNG or SVG image, or as a PDF on an A4 sheet.
- **Examples** ready to open and change, in groups.
- **For everyone, also on the whiteboard**: the inclusion options, designed for people with low vision or reading difficulties, enlarge the whole interface up to 200% or only the text of the blocks and space out the text; AlgoDesign follows the system's high contrast. For the interactive whiteboard, a checkbox makes the lines thicker and the text larger.
- Interface in **Italian** and **English**.

Types and rules are those of the C language, plus a string type, so that the step from the flowchart to the code is natural. The generated code, however, is made to be read and does not check the calculations that break the rules (an integer outside its range, an integer division by zero, an index outside the array and a few others, listed in the release notes): AlgoDesign always stops them, the generated Python, C and TypeScript do not, and on those calculations they may give different results from each other.

To begin, the **getting-started guide**, [`GETTING-STARTED.md`](docs/GETTING-STARTED.md) (in Italian [`PER-COMINCIARE.md`](docs/PER-COMINCIARE.md)), walks you through writing your first algorithm, step by step, with pictures of the window. How to use AlgoDesign is in the **student guide**, `STUDENT-GUIDE.md` (in Italian `GUIDA-PER-LO-STUDENTE.md`): in the package it is in the `guide` folder, in the repository in the `docs` folder. Inside AlgoDesign the guide opens from the **Help** menu, “Student guide”, in the language of the interface. How to use “Academic” to practise for the selections is in the **guide to “Academic”**, `GUIDA-AD-ACCADEMICO.md`; the command-line tool in the **guide to `algodesign-tools`**, `GUIDA-AD-ALGODESIGN-TOOLS.md`. Both are in Italian, next to the student guide. The news of each version is in the change log, `CHANGELOG.md` (in Italian).

## Download and start

AlgoDesign is downloaded from the releases page, https://github.com/gilan65/AlgoDesign/releases: for Windows the zip `AlgoDesign-1.1.2-windows-x64.zip`, for Linux the archive `AlgoDesign-1.1.2-linux-x64.tar.gz`, for macOS the file `AlgoDesign-1.1.2-macos-universal.dmg`, each with its fingerprint, the `.sha256` file next to it. Among the other files there is also the zip for macOS, `AlgoDesign-1.1.2-macos-universal.zip`, with the same content as the `.dmg` file: it is for those who look for it, and whoever downloads AlgoDesign for the Mac uses the `.dmg` file.

**Where the files come from.** Every archive on the releases page (the zip, the `.tar.gz`, the `.dmg`) has a provenance attestation: it says that the archive was built on GitHub, by the `release` workflow of this repository, from the version's tag, and that it has not changed since. With the GitHub CLI you check it with `gh attestation verify <file name> -R gilan65/AlgoDesign`. It is not code signing: Windows and macOS still warn you the first time you start AlgoDesign.

**The core for Node.** There is also a package for every system, `AlgoDesign-Core-1.1.2.zip`, with its fingerprint: `algodesign-core.cjs` is the core of AlgoDesign in a single file, with no interface, to open, check and translate into code projects from another application with Node. It is not needed to use AlgoDesign. How to use it is told by the `README.md` of the package.

### On Windows

1. Download the zip and, if you like, check its fingerprint: the `.sha256` file contains its SHA-256 code, which in PowerShell is computed with `Get-FileHash <zip name>` (PowerShell writes it in uppercase, the file in lowercase: upper and lower case do not matter).
2. Extract the zip wherever you like (the Desktop, a documents folder, a USB stick): with “Extract All” in File Explorer a folder with the name of the zip is created, with the folder `AlgoDesign-1.1.2` inside.
3. Open the folder `AlgoDesign-1.1.2` and double-click `AlgoDesign.exe`.

**The command-line tool.** Next to the AlgoDesign zip there is a separate package, `AlgoDesign-Tools-1.1.2-windows.zip`, with its fingerprint: `algodesign-tools.exe` has three commands. `accademico` reads a text written in “Academic” and turns it into an AlgoDesign library, to open and run step by step; `stampa` writes from a project a page to print with two code texts side by side and a page that tests the JavaScript in the browser; `flowgorithm` converts Flowgorithm files (`.fprg`) into AlgoDesign projects. It is used from PowerShell; how is told by the `README.md` of the package and by the guide to `algodesign-tools`, which the package carries.

**The Windows warning at the first start.** AlgoDesign is not digitally signed, and Windows warns when a program downloaded from the internet without a signature is started. If the window “Windows protected your PC” appears, choose “More info” and then “Run anyway”. To avoid it, before extracting the zip open its Properties (right-click on the zip), tick “Unblock” at the bottom of the “General” tab and confirm with “OK”.

<p><img src="docs/img/en/windows-1-avviso.png" width="320" alt="The Microsoft Defender SmartScreen window “Windows protected your PC”, with the “More info” link"> <img src="docs/img/en/windows-2-esegui-comunque.png" width="320" alt="The same window after “More info”: App AlgoDesign.exe, Publisher Unknown publisher, the “Run anyway” and “Don't run” buttons"></p>

*The two Windows windows at the first start: first “More info”, then “Run anyway”.*

**If Windows blocks AlgoDesign without the “Run anyway” button.** It happens on a Windows 11 with “Smart App Control” turned on, which is usually there only on recently installed PCs: it blocks the programs that are not digitally signed and that Microsoft does not know, and it does not allow an exception for a single program. To use AlgoDesign on that PC the control must be turned off, in “Windows Security”, “App & browser control”. Turning it off removes that protection for all programs, not only for AlgoDesign: on a Windows 11 updated at least to April 2026 it can be turned on again whenever you want, on an older one, once turned off, it cannot be turned on again without reinstalling Windows. If the PC is not yours (for example in a lab), ask whoever manages it.

**The `data` folder.** Next to `AlgoDesign.exe` there is the `data` folder: there AlgoDesign keeps the preferences, the examples and the data of its window, and it writes nothing of its own in the user profile or in the Windows registry. To move AlgoDesign elsewhere you copy the whole folder, also onto a USB stick (tested on NTFS, exFAT and FAT32 sticks; on exFAT and FAT32 a file saved over one whose extension is written with other capitals, for example `media.ALGO`, keeps its previous name). If the `data` folder is not there, AlgoDesign uses the standard folders of the user profile. If you already have an earlier version, copy the content of its `data` folder into the new one before opening AlgoDesign: you find your settings and the examples again.

**The windows to open and save a file** are those of Windows, not of AlgoDesign: they have the look and the language of the system, even when AlgoDesign is in another language. Before saving a project with a name that cannot be a file name, AlgoDesign suggests another name, which can be changed.

Windows itself, instead, records some things in the user registry even for a portable program: its windows to open and save a file, or to choose a folder, remember the last files and folders used (also the PDF of a print); the list of started programs remembers the path of `AlgoDesign.exe`; the WebView2 component remembers when it was used and, with printing, records a signature of its settings. These are traces of Windows, not of AlgoDesign.

### On Linux

1. Download the archive and, if you like, check its fingerprint: in the terminal, `sha256sum <archive name>` computes the code to compare with the `.sha256` file.
2. Extract the archive wherever you like: with the file manager, right-click → “Extract”, a folder with the name of the archive is created, with the folder `AlgoDesign-1.1.2` inside; from the terminal, with `tar xzf <archive name>`, only the second one is created.
3. Open the folder `AlgoDesign-1.1.2` and double-click `AlgoDesign.AppImage`, an AppImage that starts without installing it and without administrator rights.

On Linux too AlgoDesign is portable, with the `data` folder next to the AppImage. How to start it, what to do if the AppImage does not start (the execute permission, the FUSE library, the white window) and what is different on Linux from Windows, such as the windows to open and save a file, is in the file `ALGODESIGN-FOR-LINUX.md` (in Italian `ALGODESIGN-PER-LINUX.md`) inside the archive. The command-line tool for Linux is in a separate archive, `AlgoDesign-Tools-1.1.2-linux-x64.tar.gz`, and is used from the terminal with `./algodesign-tools`.

### On the Mac

For the Mac there are two files with the same app: the file `AlgoDesign-1.1.2-macos-universal.dmg`, which opens with a window showing the steps and offers to copy AlgoDesign among your apps, and the zip `AlgoDesign-1.1.2-macos-universal.zip`. You will need the name and password of whoever manages the Mac (for example a parent), once for each new version.

**With the `.dmg` file**

Download the file `AlgoDesign-1.1.2-macos-universal.dmg`; if Safari asks whether to allow the download, choose “Allow”. Then click the downloads button at the top right of Safari, the circle with the downward arrow (with another browser, open the Downloads folder) and double-click the downloaded file: a small window opens at the top left with these same steps, with the same numbers, in Italian. If you want to check its fingerprint: in the Terminal, `shasum -a 256 <file name>` computes the code to compare with the `.sha256` file.

1. In the window with the steps double-click `AlgoDesign` (do not drag it): it is the same for Macs with Apple chips and for those with Intel processors.
2. The Mac says it was not opened, because it is not signed by Apple: click “Done” (or “OK”). In this window and in those of steps 4 and 5 the Mac talks about malware and possible harm: it says so of every app that Apple has not checked. On macOS 13 and 14 it also talks about updating the software: nothing needs updating.
3. Right after: the Apple menu (the apple at the top left), System Settings; in the Search field type “security” and click “Security settings”, the one with “Privacy & Security” underneath: the “Security” section opens; there click “Open Anyway”. If “Open Anyway” is no longer there, double-click AlgoDesign in the window with the steps again and come back here.
4. If the Mac asks for confirmation, “Open Anyway” again.
5. Type the name and password of whoever manages the Mac. On macOS 13 and 14 the window of step 2 then comes back, now with “Open”: click it. If it does not come back, repeat steps 1, 2 and 3: this time the password is not needed.
6. AlgoDesign opens and, at the top of its window, offers to put itself among your apps: click “Copy to Applications and reopen”. AlgoDesign copies itself into the Applications folder and reopens from there.

<p><img src="docs/img/en/mac-1-non-aperta.png" width="220" alt="The macOS window “AlgoDesign” Not Opened, with only the “Done” button"> <img src="docs/img/en/mac-2-apri-comunque.png" width="420" alt="System Settings, Privacy &amp; Security: “AlgoDesign” was blocked to protect your Mac, with the “Open Anyway” button"> <img src="docs/img/en/mac-3-vuoi-aprire.png" width="220" alt="The macOS window Open “AlgoDesign”?, with the “Open Anyway” and “Done” buttons"></p>

*The windows of macOS 27 at steps 2, 3 and 4, with AlgoDesign opened from the `.dmg` file; on macOS 13 and 14 the words are different, the steps the same.*

<p><img src="docs/img/en/mac-4-copia.png" width="760" alt="At the top of the AlgoDesign window: “Put AlgoDesign among your apps: next time it opens right away, without the password.”, with the “Copy to Applications and reopen” and “Not now” buttons"></p>

**With the zip**

1. Download the zip `AlgoDesign-1.1.2-macos-universal.zip`. Safari extracts it by itself into the Downloads folder and moves the zip to the Trash: that is normal. With another browser, double-click the zip in the Downloads folder.
2. Open the folder `AlgoDesign-1.1.2` and double-click `AlgoDesign`. In the window “AlgoDesign” Not Opened choose “Done”. ⚠️ With the zip this window also offers **“Move to Trash”, and it is the blue button: do not choose it**: the app would end up in the Trash. On macOS 13 and 14 the window says that “AlgoDesign” can't be opened and talks about updating the software: choose “OK”, nothing needs updating.
3. Right after, in System Settings, as in step 3 of the `.dmg` file: the search “security”, “Security settings”, “Open Anyway”. In the window Open “AlgoDesign”? choose “Open Anyway” again, not “Move to Trash” (here too it is the blue button). Then type the name and password of whoever manages the Mac; if “Open” then appears, click it.

If you have already moved it to the Trash, open the Trash, right-click `AlgoDesign` and choose “Put Back”, then start again from step 2.

<p><img src="docs/img/en/mac-zip-1-non-aperta.png" width="220" alt="With the zip, the macOS window “AlgoDesign” Not Opened, with the “Move to Trash” button, in blue, and “Done”"> <img src="docs/img/en/mac-zip-3-vuoi-aprire.png" width="220" alt="With the zip, the macOS window Open “AlgoDesign”?, with the “Move to Trash” button, in blue, “Open Anyway” and “Done”"></p>

**Next time** open AlgoDesign from the Applications folder (or from the Dock, or with Spotlight: ⌘ Space, then type AlgoDesign), not from the downloaded file: opened again from that file after a restart, macOS blocks it again and asks for the password. After the copy, the downloaded file can be deleted. With the zip, if you have not copied it among your apps, the following times a double-click on AlgoDesign in the folder where you opened it is enough.

**If you do not manage the Mac**, AlgoDesign copies itself into the Applications folder of your user, which the Finder does not show among the Applications: the next times open it with Spotlight, as the message after the copy says. If an older version is in the Applications folder of the Mac, to replace it macOS asks for the name and password of whoever manages the Mac: the request comes from AlgoDesign, which puts the new version in place of the old one, and you can accept it.

**Older copies.** If you used an earlier version of AlgoDesign from a folder (for example the zip extracted in Downloads), move that folder to the Trash: with more copies on the Mac, Spotlight may open the old one.

AlgoDesign is not installed: it is a single app copied into the Applications folder with your consent, and it is removed by moving it to the Trash. The preferences and the examples are in the user's Library, not in a `data` folder. How to open it the first time, step by step, what stays on the Mac and how to remove it, and what is different on the Mac from Windows, such as the keys, is in the file `ALGODESIGN-FOR-MAC.md` (in Italian `ALGODESIGN-PER-MAC.md`), further down in the window with the steps; on macOS 13 it opens with right-click › “Open With” › TextEdit. The command-line tool for the Mac is in a separate zip, `AlgoDesign-Tools-1.1.2-macos-universal.zip`, and is used from the Terminal with `./algodesign-tools`.

## Requirements

On Windows:

- **64-bit Windows 10 or Windows 11.**
- **Microsoft Edge WebView2**, the Windows component that draws the AlgoDesign window: without it, AlgoDesign does not open. It is already present on Windows 11 and, almost always, on an updated Windows 10. To check whether it is there: in the Windows Settings, “Apps”, then “Installed apps” (on Windows 10 “Apps & features”), search for “WebView2”: the item is “Microsoft Edge WebView2 Runtime”. If it is missing, it can be downloaded for free from the Microsoft site, https://developer.microsoft.com/microsoft-edge/webview2/, in the “Evergreen” part. It can also be installed without administrator rights: in that case, according to Microsoft, it applies only to the user who installs it.
- **No installation and no administrator rights**: AlgoDesign also works with a user without rights, from any folder or from a USB stick.
- **Disk space**: about 20 MB (the program is 9 MB, the window data in the `data` folder grows up to about ten MB).

On Linux:

- **64-bit Linux on an Intel or AMD processor** (x86_64), not ARM.
- **A distribution released from 2022 onwards**, with the system library glibc 2.34 or newer: for example Ubuntu 22.04, Linux Mint 21, Debian 12, Fedora 35 or later.
- A graphical desktop (GNOME, KDE, Cinnamon, XFCE…).
- **No installation and no administrator rights**, except for the FUSE library on the systems that do not have it.
- **Disk space**: about 100 MB (the AppImage is 82 MB).

On the Mac:

- **macOS 13.3 Ventura or later**, on a Mac with an Apple chip or an Intel processor. On an older macOS, macOS does not open the app and says so.
- **No installer**: the app offers to copy itself into the Applications folder; the name and password of whoever manages the Mac are needed once for each new version, to unblock it at the first start.
- **Disk space**: about 25 MB (the app is 22 MB).

On all three:

- A screen of at least 960 × 600 points: the window does not shrink below that size.
- No internet connection is needed.

## The trace table in a spreadsheet

“Export the table…” writes the trace table to a CSV file, which opens with a spreadsheet. The cell separator is chosen in the Settings, “Trace table” tab, the decimal separator in the “General” tab; at first they follow the interface language: in English the comma and the point, which English Excel opens with a double click.

A cell that starts with `=`, `+`, `-` or `@` and is not a number (for example a text written by the program, such as `=1+2` or `-a`) is written in the file preceded by an apostrophe, so that the spreadsheet does not take it as a formula to compute. Microsoft Excel and LibreOffice Calc open it as text and show the apostrophe in front: `'=1+2`.

## Good to know

- **Where this version was tested**, system by system:
  - **Windows**: Windows 11 Home 26H2, with WebView2 159; the user without administrator rights and the NTFS, exFAT and FAT32 USB sticks on an earlier version, with the same `data` folder. Windows 10 was not tested.
  - **Linux**: Ubuntu 26.04 with the GNOME desktop (Wayland), in a virtual machine, also with the printed sheets compared one by one with those of Windows; the start on freshly installed Ubuntu 22.04 and 24.04; on Ubuntu 22.04 and 24.04, the automatic tests, which use the application as a person would. The other desktops and distributions were not tested.
  - **macOS**: macOS 13.3 and 27 in Italian and macOS 27 in English, in virtual Macs on a Mac with an Apple chip, as someone learning uses it: the `.dmg` file downloaded with Safari, the unblocking at the first start and the copy into Applications; in Italian, also the reopening after a restart and the printed sheets compared one by one with those of Windows; on macOS 13.2.1, the refusal by macOS; on macOS 15 with an Apple chip, the automatic tests, also in the part for Intel with Rosetta. On an earlier version, the download with Chrome and, on macOS 27, a user who does not manage the Mac. A Mac with a real Intel processor was not tested.
- The defects already known and not yet fixed are in the part “Difetti noti” (known defects) of the release notes, `NOTE-DI-RILASCIO.md` (in Italian), next to the application.
- Not tested: shutting down or restarting Windows with unsaved changes (better save first) and a file dragged onto the window (to open it use “Open”). The browser keys that would reload the window or go back (F5, Ctrl+R, “Refresh” and “Back” of some keyboards, Alt+arrow) are stopped by AlgoDesign: F5 runs the program.
- The generated code has no limit on actions: a loop that does not end, which AlgoDesign stops after a million actions, must be stopped by hand in the generated Python, C and TypeScript.

## Reporting a malfunction

If AlgoDesign does not behave as it should, it can be reported so that it gets fixed: from the **Help** menu you save a file with what happened and you attach it to a report on GitHub, https://github.com/gilan65/AlgoDesign/issues/new, with a sentence about what you expected. AlgoDesign sends nothing on its own. The whole path is in the **guide to reporting a malfunction**, [`GUIDE-TO-REPORTING-A-MALFUNCTION.md`](docs/GUIDE-TO-REPORTING-A-MALFUNCTION.md) (in Italian [`GUIDA-PER-SEGNALARE-UN-MALFUNZIONAMENTO.md`](docs/GUIDA-PER-SEGNALARE-UN-MALFUNZIONAMENTO.md)): in the package it is in the `guide` folder, in the repository in the `docs` folder.

For a question, an idea or to tell how you use AlgoDesign, there are the Discussions instead: https://github.com/gilan65/AlgoDesign/discussions.

## How it was developed

AlgoDesign is a *vibe coding* project: the author describes what is needed, makes the teaching decisions and checks every result, while most of the code is written by an artificial intelligence assistant. The development diary is on the site:
https://www.lancellotti.info/blog/tag/algodesign/

## For developers

### Prerequisites

- [Bun](https://bun.sh) 1.4.2 and stable [Rust](https://rustup.rs) (1.99.0).
- Windows 10 or 11 with WebView2.
- For the test run, the comparison of the generated code: a gcc and a clang (C11) and Python 3, given with the variables `ALGODESIGN_CC` (the compiler executables, separated as in the `PATH`) and `ALGODESIGN_PYTHON`, or in the file `app/.collaudo/toolchain.json` (`{ "c": [ … ], "python": "…" }`, not versioned), or found in the `PATH`; and Node.js 24, for the TypeScript and the JavaScript.
- Only for the test in the Linux container: Docker Desktop.

### Commands

All the commands are given in the `app/` folder, after `bun install`.

| What | Command |
|---|---|
| The app in development, in a window | `bun tauri dev` |
| Browsers for the interface tests (only the first time) | `bun --bun playwright install chromium webkit` |
| Test cases of the example corpus (`casi/`), or of a given project | `bun run casi`, `bun run casi <project.algo>` |
| From a text in “Academic” an AlgoDesign library (the options in chapter 6 of the guide to “Academic”) | `bun run accademico <text.txt>`, `bun run accademico -h` |
| From a project two code texts side by side and the test page (the options in the guide to `algodesign-tools`) | `bun run tools stampa <project.algo>`, `bun run tools stampa -h` |
| From Flowgorithm files AlgoDesign projects (the options in the guide to `algodesign-tools`) | `bun run flowgorithm <file.fprg>`, `bun run flowgorithm -h` |
| Test run (types, unit tests, test cases, comparison of the generated code, build, tests of the Rust shell, interface tests in Chromium) | `bun run collaudo` |
| Full test run, with the interface tests in WebKit too | `bun run collaudo --completo` |
| Comparison of the generated code with the run on the test cases | `bun run differenziale` |
| Release executable for Windows | `bun tauri build --no-bundle` → `shell/target/release/algodesign.exe` |
| Release packages for Windows: the one of AlgoDesign, the one of the command-line tool and the one of the core for Node, from the same tree (folders, zips and fingerprints in `dist/` at the root; the first carries this file, `LEGGIMI.md`, the two student guides, the guide to “Academic”, the one to the Flowgorithm files, the one to the tool and the two to report a malfunction from `docs/`, the two “getting started” guides with the `img/` folder and the release notes, the second the executable of the tool, the three guides and the two short texts, the third the file for Node, the two short texts and the licenses; the texts are given to the tool) | `bun run pacchetto --testi ../rilascio/windows` (with `--prova` from a tree with changes, in `dist/prova/`) |
| The JSON Schema of the format, after a change to the file reader | `bun ./strumenti/schema-del-formato.ts` |

### The tests on the product

- `bun run prova-portabile`: builds the executable, starts it with and without `data` and checks language, preferences (with the menu of the languages of the generated code), the student guide opened from the Help menu, opening and saving a file given at the start, building a whole program from the interface with its test case, run from its row before and after the rules, and one with two procedures and a function, the supplied examples in their groups, running a program with the values typed in the console and exporting its trace table, without violations of the content security policy, the window answering within a second while running an array of 1000 elements, in the two forms of the table, closing the window with and without changes, the F5 key that runs and does not reload the window, exporting the flowchart in SVG, in PNG and in PDF, printing to PDF from the Edge print window (by default the flowchart only, then flowchart and code side by side), and the traces, in the profile and next to the executable. The traces are searched in the folders of application data and temporary files (`%APPDATA%`, `%LOCALAPPDATA%`, `%TEMP%`): no folder of the app and no new item at their first level; it does not look inside the folders that already exist. It looks at the user registry only around printing, with three snapshots from a new profile: every change outside the background noise must be allowed (the signature of the WebView2 settings and the traces that Windows records for every program). Printing needs the user in front of the PC for four gestures (Ctrl+P, “Print…”, “Save as PDF”, “Save”): the test warns them with a window and waits for “OK”. `--senza-build` uses the executable already built, `--radice <folder>` creates the test folder elsewhere (for example on the USB stick), `--pacchetto <folder>` tests the folder composed by the package tool, copied whole.
- `bun run prova-linux` (Docker Desktop started): builds the app in an Ubuntu 22.04 container and checks the language, running a program with the values typed in the console, the window answering within a second with an array of 1000 elements, printing up to the system print window, and the traces, with and without `data`.

### Technical choices, in short

- Desktop shell **Tauri 2**; interface React + TypeScript + Ark UI, with **Bun** for packages, development server, build and tests.
- The flowchart is a **syntax tree**; the core (model, type checking, interpreter, code generators) is pure TypeScript, separate from interface and shell.
- Types and semantics of **C11**, plus a `string` type.
- A project is a single `.algo` file, in JSON: the format is explained field by field in `FORMATO-FILE-ALGO.md` (in Italian), and written as a JSON Schema in `algo.schema.json`, in the `docs/` folder of the project repository.

## Code signing policy

AlgoDesign is not digitally signed. Code signing depends on how widely the project is used, because free certificates for open source software are reserved for projects that are already well known: it will come in a later version, once AlgoDesign is more widely used.

Privacy: this program will not transfer any information to other networked systems unless specifically requested by the user or the person installing or operating it.

## License

© 2026 Giuseppe Lancellotti. Two licenses, depending on the kind of content:

| Content | License | Text |
|---|---|---|
| **Code**: sources, scripts, build and test configurations | [MIT](https://opensource.org/license/mit) | [`LICENSE`](LICENSE) |
| **Documentation**: the Markdown files (`*.md`) of the repository, including manuals and guides in `docs/` | [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/) | [`LICENSE-DOCS`](LICENSE-DOCS) |

AlgoDesign uses third-party libraries, each with its own license: in the package, the list and the license texts are in the file `LICENZE-DI-TERZE-PARTI.txt`.

## The name

"AlgoDesign" is the name of this project, used since 4 October 2026 by Giuseppe Lancellotti:
https://www.lancellotti.info/AlgoDesign/

The MIT license covers the **code**, not the name. Whoever distributes a modified version must give it a different name, so that nobody mistakes it for the original. They may write that it is "based on AlgoDesign", with a link to the project page.

## Author

Giuseppe Lancellotti, teacher of Computer Science: https://www.lancellotti.info
