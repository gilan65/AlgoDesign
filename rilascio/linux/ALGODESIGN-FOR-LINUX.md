# AlgoDesign for Linux

**Design algorithms with flowcharts, run them step by step and translate them into pseudocode, Python, C and TypeScript.**

Version {{versione}} of {{date}}, **for 64-bit Linux**.

It is the same AlgoDesign as the version for Windows: this file says how to start it on Linux, what it needs and what is different on Linux. Writing your first algorithm, step by step, is in the getting-started guide, `guide/GETTING-STARTED.md`; how to use the application is in the student guide, `guide/STUDENT-GUIDE.md`, with the same keys as on Windows; the known defects are in the release notes, `NOTE-DI-RILASCIO.md` (in Italian), in the part “Difetti noti” (known defects).

AlgoDesign is a teaching environment for people learning to program: first you design and test the algorithm as a flowchart, then you see how the same reasoning becomes code.

Project page: https://www.lancellotti.info/AlgoDesign/

## Why AlgoDesign

People who start programming have to learn two things at the same time: to reason in algorithms and to write the solution in a programming language, with its syntax, its punctuation and its error messages. Often the second task hides the first, and they get stuck on a missing parenthesis before even understanding what they wanted the computer to do.

AlgoDesign separates the two tasks: first you **design** the algorithm as a flowchart, **test** it and fix it; only afterwards you see how it becomes code.

## What it is made of

- **A single file, `AlgoDesign.AppImage`**: an AppImage contains the program and the libraries it needs, and it starts without being installed and without administrator rights.
- **Portable**, like the version for Windows: next to the AppImage there is the `data` folder, where AlgoDesign keeps the preferences, the examples and its window's own data (cache and settings). To take it elsewhere you copy the whole folder. If you already have an earlier version, copy the content of its `data` folder into the new one before opening AlgoDesign: you find your settings and the examples again. If the `data` folder is not there, AlgoDesign uses the standard folders of the user, `~/.config/io.github.gilan65.algodesign` and `~/.local/share/io.github.gilan65.algodesign`.
- Interface in **Italian** and **English**.

## Download and start

1. Download the archive `AlgoDesign-{{versione}}-linux-x64.tar.gz` from the releases page, https://github.com/gilan65/AlgoDesign/releases, and, if you want, check its fingerprint: the `.sha256` file next to the archive contains its SHA-256 code, which in the terminal is computed with `sha256sum <archive name>`.
2. Extract the archive wherever you like: with the file manager, right-click → “Extract”, the folder `AlgoDesign-{{versione}}-linux-x64` is created, with the folder `AlgoDesign-{{versione}}` inside; from the terminal, with `tar xzf <archive name>`, only the second one is created.
3. Open the folder `AlgoDesign-{{versione}}` and double-click `AlgoDesign.AppImage`, or, from the terminal, inside the folder: `./AlgoDesign.AppImage`.

**The first click.** Started from the file manager, the keyboard stays with the file manager until you click in the AlgoDesign window: the shortcuts, such as Ctrl+O or F5, work after that click.

**The icon.** In the desktop bar AlgoDesign has a generic icon and the name “algodesign”: an AppImage is not installed and does not add an item to the applications menu.

**If the double-click does not start it** (a text editor opens, or nothing happens), the file has lost the execute permission, for example because it was copied from a USB stick: right-click → Properties → Permissions → “Allow executing file as program”, or, from the terminal, `chmod +x AlgoDesign.AppImage`.

**If it does not start and in the terminal you read a message about FUSE** (for example “dlopen(): error loading libfuse.so.2” or “AppImages require FUSE to run”), the system lacks the library that AppImages use to start. On an Ubuntu 26.04 with the GNOME desktop, tested, it is already there and nothing is needed. Otherwise, two ways:

- install it (the administrator password is needed): on Ubuntu 22.04 and Linux Mint 21 `sudo apt install libfuse2`, on Ubuntu 24.04 `sudo apt install libfuse2t64`;
- or, without installing anything, start AlgoDesign from the terminal with `./AlgoDesign.AppImage --appimage-extract-and-run` (it starts a little more slowly). Started this way, the `.algo` file to open must be written with its full path, even if it is in the folder you are in: `./AlgoDesign.AppImage --appimage-extract-and-run "$PWD/grade average.algo"`.

**If in the terminal you read “libEGL.so.1: cannot open shared object file”**, the basic graphics library is missing, which a desktop always has but a bare-bones system does not: `sudo apt install libegl1`.

**If the window opens white or empty**, it happens with some graphics cards (especially NVIDIA): start it from the terminal with `WEBKIT_DISABLE_DMABUF_RENDERER=1 ./AlgoDesign.AppImage`.

**The command-line tool** is in a separate archive, `AlgoDesign-Tools-{{versione}}-linux-x64.tar.gz`: how to use it is told by its `README.md` and by the guide to `algodesign-tools`, `guide/GUIDA-AD-ALGODESIGN-TOOLS.md` (in Italian).

## Requirements

- **64-bit Linux on an Intel or AMD processor** (x86_64). It does not work on ARM processors (for example Raspberry Pi).
- **A distribution released from 2022 onwards**: AlgoDesign asks for the system library glibc **2.34** or newer, that is for example Ubuntu 22.04 or later, Linux Mint 21 or later, Debian 12 or later, Fedora 35 or later. On older distributions it does not start.
- A graphical desktop (GNOME, KDE, Cinnamon, XFCE…), with its basic graphics (`libEGL`, always present in a desktop).
- **No installation and no administrator rights** (except for the FUSE library, if it is missing: see above).
- **Disk space**: about 100 MB (the AppImage is 82 MB, the window's own data in the `data` folder grows up to about ten MB).
- A screen of at least 960 × 600 points: the window does not shrink below that size.
- No internet connection is needed.

## On Linux, compared with Windows

### What was tested

- **On a real desktop**: Ubuntu 26.04 with GNOME (Wayland), in a virtual machine with a 1280 × 800 screen: the extraction with the file manager, the double-click on the AppImage, the windows to open and save a file, running an array of 1000 elements with the “in a row” trace table, printing to a file, exporting the flowchart to PNG, the command-line tool in the terminal.
- **On freshly installed Ubuntu 22.04 and 24.04**, without WebKit in the system: the downloaded archive, the fingerprint checked, the extraction with `tar`, the start with FUSE as a double-click does, the window drawn.
- **On Ubuntu 22.04, with automatic tests on the AppImage**: running a program, an array of 1000 elements, the window to open a file, nothing written outside the `data` folder.
- **On Ubuntu 24.04, the automatic tests of the interface**, which use the application as a person would, and the generated Python and C code compared with the run in AlgoDesign.

### What is different

- **Printing**: in the **Project** menu “Print…” opens the “Print” window of AlgoDesign, and its “Print…” button opens that of the system. All the sheets are printed in portrait, even if in the first one you choose “On landscape sheets”, and with no header and no footer (the release notes, “Difetti noti”). In the system print window the orientation must be left on “Portrait”: with “Landscape” the sheets stay blank. To get a PDF choose “Print to File”: the suggested name is `output.pdf`, not that of the project. For a PDF with the flowchart alone there is also “Export the flowchart (image or PDF)…”, in the **Project** menu: there the sheet is portrait or landscape depending on its shape.
- **The windows to open and save a file** are those of the desktop (GTK), with the title in the language of AlgoDesign.
- **The Settings and the “Print” window** on a low screen, such as 1280 × 800, are taller than the screen: “Confirm” and “Print…” are reached by scrolling. Esc closes the Settings without applying the choices.
- **Step in and Step out from the keyboard** (F11, Shift+F11): if the desktop keeps them for itself, use the **Step in** and **Step out** buttons of the bar.
- **An HTML page of the command-line tool**, opened with a double-click, may open in the text editor instead of the browser: right-click → “Open With” → the browser.

### Not tested

- **The desktops other than GNOME** (KDE, Cinnamon, XFCE…) and the X11 graphics system.
- **Real graphics cards**: the virtual machine draws with the processor (see above, the white window).
- **High-resolution screens** with scaling turned on.
- **Long or heavy programs** on a real computer (large arrays, loops with many actions, long trace tables).
- **Starting from a USB stick**: some distributions mount USB sticks without the permission to run programs; in that case you copy the folder to the disk.

### What stays on the system

With the `data` folder, AlgoDesign writes nothing of its own outside it. The system, instead, notes some things by itself: the windows to open and save remember the last files used, with the name typed in the window (in `~/.local/share/recently-used.xbel`), and their settings (in `~/.config/dconf/user`); the file manager keeps its information about the files in `~/.local/share/gvfs-metadata`; the font and graphics libraries keep their caches in `~/.cache`. They are traces of the system, not of AlgoDesign.

### If something goes wrong

First look at the part “Difetti noti” (known defects) of the release notes: if the defect is there, it is already known. The release notes are in Italian; besides printing, described above, the known defects are two. The generated Python and C read a real only with the point, `7.5`, while AlgoDesign also accepts the comma. And AlgoDesign may warn that an array filled one element at a time “may have no value yet” even when the program is right: the program runs all the same, and the warning usually goes away by giving the array an initial value. For any other defect the guide to reporting a malfunction, `guide/GUIDE-TO-REPORTING-A-MALFUNCTION.md`, says how to let us know. If AlgoDesign does not start, start it from the terminal and copy the messages it writes into the report.

## How it was developed

AlgoDesign is a *vibe coding* project: the author describes what is needed, makes the teaching decisions and checks every result, while most of the code is written by an artificial intelligence assistant. The development diary is on the site:
https://www.lancellotti.info/blog/tag/algodesign/

## License

The code is released under the **MIT** license: see the file `LICENSE`.
Copyright (c) 2026 Giuseppe Lancellotti.

The guides, this file, the release notes and the changelog (`CHANGELOG.md`) are released under the **Creative Commons Attribution 4.0 International (CC BY 4.0)** license: see the file `LICENSE-DOCS`.

AlgoDesign uses third-party libraries, each with its own license: the list and the license texts are in the file `LICENZE-DI-TERZE-PARTI.txt`. The AppImage also contains some Ubuntu libraries (among them WebKitGTK and GTK, which draw the window): their list, the versions and the copyright files are in the folder `LICENZE-DELLE-LIBRERIE-DI-SISTEMA`.

## The name

"AlgoDesign" is the name of this project, used since 4 October 2026 by Giuseppe Lancellotti:
https://www.lancellotti.info/AlgoDesign/

The MIT license covers the **code**, not the name. Whoever distributes a modified version must give it a different name, so that nobody mistakes it for the original. They may write that it is "based on AlgoDesign", with a link to the project page.

## Author

Giuseppe Lancellotti, teacher of Computer Science: https://www.lancellotti.info
