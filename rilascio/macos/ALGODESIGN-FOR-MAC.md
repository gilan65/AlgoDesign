# AlgoDesign for macOS

**Design algorithms with flowcharts, run them step by step and translate them into pseudocode, Python, C and TypeScript.**

Version {{versione}} of {{date}}, **for macOS** 13.3 or later, on Macs with Apple chips and on those with Intel processors.

It is the same AlgoDesign as the versions for Windows and for Linux: this file says how to start it on the Mac, what it needs and what is different on the Mac. Writing your first algorithm, step by step, is in the getting-started guide, `guide/GETTING-STARTED.md`; how to use the application is in the student guide, `guide/STUDENT-GUIDE.md`, which lists the Mac keys in the chapter “On the Mac”; the known defects are in the release notes, `NOTE-DI-RILASCIO.md` (in Italian), in the part “Difetti noti” (known defects).

AlgoDesign is a teaching environment for people learning to program: first you design and test the algorithm as a flowchart, then you see how the same reasoning becomes code.

Project page: https://www.lancellotti.info/AlgoDesign/

## Why AlgoDesign

People who start programming have to learn two things at the same time: to reason in algorithms and to write the solution in a programming language, with its syntax, its punctuation and its error messages. Often the second task hides the first, and they get stuck on a missing parenthesis before even understanding what they wanted the computer to do.

AlgoDesign separates the two tasks: first you **design** the algorithm as a flowchart, **test** it and fix it; only afterwards you see how it becomes code.

## What it is made of

- **A single app, `AlgoDesign`**, for Macs with Apple chips and for those with Intel processors. It has no installer: opened from the downloaded file the first time, it offers to copy itself into the Applications folder, and it is removed by moving it to the Trash.
- **The preferences, the examples and the window's own data** (cache and settings) are in the user's Library folder, as for the other Mac apps: on the Mac there is no `data` folder as in the versions for Windows and for Linux. Where they are, and how to remove them, is told further down in “What stays on the Mac”.
- Interface in **Italian** and **English**; the menu at the top of the screen is in the language of AlgoDesign, the macOS windows to open and save a file are in the language of the system if it is Italian or English, otherwise in English.

## Download and start

You will need the name and password of whoever manages the Mac (for example a parent), once for each new version.

Download the file `AlgoDesign-{{versione}}-macos-universal.dmg` from the releases page, https://github.com/gilan65/AlgoDesign/releases; if Safari asks whether to allow the download, choose “Allow”. Then click the downloads button at the top right of Safari, the circle with the downward arrow (with another browser, open the Downloads folder) and double-click the downloaded file. A small window opens at the top left: its steps are in Italian, and they are the same ones, with the same numbers, that you read below. This file is further down in the same window, together with the guides.

If you want to check the fingerprint of the file: the `.sha256` file next to the `.dmg` file, on the releases page, contains its SHA-256 code, which in the Terminal is computed with `shasum -a 256 <file name>`. Among the other files of the release there is also the zip `AlgoDesign-{{versione}}-macos-universal.zip`, with the same content as the `.dmg` file (further down, “With the zip”).

**At the first start macOS blocks AlgoDesign.** AlgoDesign is not signed by Apple (Apple's signature requires a paid subscription), and macOS does not open by itself an app downloaded from the internet without that signature. It is opened from System Settings, once for each new version:

1. In the window with the steps double-click `AlgoDesign` (do not drag it: the reason is further down).
2. The Mac says it was not opened: click **“Done”** (or **“OK”**). From macOS 15 on the window is “AlgoDesign” Not Opened; on macOS 13 and 14 it says that “AlgoDesign” can't be opened, and talks about updating the software: nothing needs updating. In this window and in those of steps 4 and 5 the Mac talks about malware and possible harm: it says so of every app that Apple has not checked.
3. Right after, open System Settings from the Apple menu (the apple at the top left). In the Search field type “security” and click “Security settings”, the one with “Privacy & Security” underneath. In the “Security” section that opens, next to the line that says AlgoDesign was blocked, click **“Open Anyway”**. If “Open Anyway” is not there (it can happen if you come back to the Settings much later, for example when whoever manages the Mac arrives), double-click AlgoDesign in the window with the steps again, choose “Done” (or “OK”) again and go back to the Settings.
4. If the Mac asks for confirmation, with the window Open “AlgoDesign”?, **“Open Anyway”** again (on macOS 13 and 14 it does not ask).
5. Type the name and password of whoever manages the Mac. On macOS 13 and 14 the window of step 2 then comes back, now with **“Open”**: click it.
6. At the top of the AlgoDesign window click **“Copy to Applications and reopen”**: AlgoDesign copies itself into the Applications folder and reopens from there.

**With the zip**: Safari extracts it by itself into the Downloads folder and moves the zip to the Trash (that is normal; with another browser, double-click the zip). Open the folder `AlgoDesign-{{versione}}` and double-click `AlgoDesign`: steps 2 to 5 are the same, but from macOS 15 on **“Move to Trash” is there and it is the blue button, in both windows**: ⚠️ never choose it: the app would end up in the Trash. If you have already chosen it, in the Trash right-click `AlgoDesign` › “Put Back”, then start again. With the zip, if you do not copy it among your apps, the following times a double-click on AlgoDesign in its folder is enough.

**The copy into Applications.** Opened from the downloaded file, AlgoDesign shows at the top of its window “Put AlgoDesign among your apps: next time it opens right away, without the password.”: click **“Copy to Applications and reopen”**. AlgoDesign copies itself into the Applications folder, reopens from there and tells you how to open it next time. With “Not now” it stays open from the downloaded file, and the offer comes back the next time you open it from there.

- **The following times** open AlgoDesign from the Applications folder, from the Dock or with Spotlight (⌘ Space, then type AlgoDesign), **not from the downloaded file**: opened again from that file after a restart, macOS blocks it again and asks for the password. Afterwards, the downloaded file can be deleted.
- **If you do not manage the Mac**, the Applications folder of the Mac does not accept copies from you: AlgoDesign copies itself into the Applications folder of your user, and the message after the copy says how to open it next time. The Finder does not show that folder among the Applications: the following times open AlgoDesign with Spotlight.
- **If AlgoDesign is already in Applications**: with the same version the notice says to open that one; an older version is replaced, after closing it if it is open (if the Applications folder belongs to the Mac and not to you, macOS asks for the name and password of whoever manages the Mac: the request comes from AlgoDesign, which puts the new version in place of the old one, and you can accept it); a newer one is never replaced.
- **Older copies**: if you used an earlier version of AlgoDesign from a folder (for example the zip extracted in Downloads), move that folder to the Trash. With more copies on the Mac, Spotlight and a double-click on a project may open the old one.
- **Do not drag AlgoDesign into Applications with the Finder**: the dragged copy carries the mark “downloaded from the internet” with it and macOS blocks it again, this time with “Move to Trash” in blue. If you have already done it, move that copy to the Trash and make the copy again with the button, opening AlgoDesign from the downloaded file.

**Opening a project from the Finder.** Once AlgoDesign has been opened the first time, a `.algo` file opens with a double-click in the Finder, with right-click › “Open With” › AlgoDesign, or by dragging it onto the icon of the app: with the app closed AlgoDesign starts with that project, with the app already open it opens it as **Open** does. If the double-click opens another app, for example another copy of AlgoDesign, choose the right one with “Open With”.

**The command-line tool** is in a separate zip, `AlgoDesign-Tools-{{versione}}-macos-universal.zip`: how to use it is told by its `README.md` and by the guide to `algodesign-tools`, `guide/GUIDA-AD-ALGODESIGN-TOOLS.md` (in Italian).

## Requirements

- **macOS 13.3 Ventura or later.** On an older macOS, macOS itself does not open the app and says that this version of the application cannot be used with that version of macOS.
- **A Mac with an Apple chip** (M1 and later) **or with an Intel processor**: the same app works on both kinds of Mac, without choosing a different version.
- **No installer**: the name and password of whoever manages the Mac are needed, once for each new version, to unblock it at the first start.
- **Disk space**: about 25 MB (the app is 22 MB), plus the window's own data that macOS keeps in the Library.
- A screen of at least 960 × 600 points: the window does not shrink below that size.
- No internet connection is needed.

## On the Mac, compared with Windows

### What was tested

- **The first start with the `.dmg` file**, on macOS 13.3 and on macOS 27, in virtual Macs on a Mac with an Apple chip, as someone who has never used it would do it: the file downloaded with Safari, the unblocking in System Settings, the copy into Applications, the reopening from there and with Spotlight after a restart. On macOS 27 also in English, up to the copy into Applications.
- **Use**, on macOS 13.3 and on macOS 27, in Italian and partly in English, in the same virtual Macs: printing to PDF (compared sheet by sheet with Windows), the message that tells where the PDF is, the keys to run the program, long names, quitting with ⌘Q with unsaved changes.
- **On an earlier version**, 1.1.0 or 1.1.1, in the same virtual Macs: the file downloaded with Chrome, a user who does not manage the Mac and who finds AlgoDesign again with Spotlight (on macOS 27), a file opened from the Terminal, the windows to open and save a file, exporting the flowchart to PNG, the Tab key in the windows, the command-line tool in the Terminal.
- **On macOS 13.2.1**, the version of macOS just before 13.3: the refusal by macOS.
- **On macOS 15 with an Apple chip, with automatic tests**: the start, also in the part for Intel processors (with Rosetta), quitting and the menus with the real keys, and the tests of the interface, which use the application as a person would.

### What is different

- **The keys**: ⌘ instead of Ctrl, and the function keys with **fn**; the student guide lists them in the chapter “On the Mac”.
- **The menu at the top of the screen** has three items: AlgoDesign (About, Settings and Quit), Edit and Window. The other commands are in the bar inside the window.
- **Printing**: “Print…” opens the macOS print window. To get a PDF click “PDF”: the suggested name is that of the project and, when the PDF is saved, AlgoDesign tells its name and folder, with “Show in folder”. The sheets are the same as on Windows; in the thumbnails a landscape sheet is shown smaller inside a portrait one, but on paper and in the PDF it is landscape. From macOS 15 on, at the first print, macOS asks whether to allow AlgoDesign to find devices on local networks, because the print window also looks for network printers: “Allow” is needed for one of these; for a PDF “Don't Allow” is enough.
- **The Tab key** moves only between the fields, and skips the buttons, until “Keyboard navigation” is turned on in System Settings, “Keyboard”: it is a choice of macOS, which holds for all apps.
- **The windows to open and save a file** are those of macOS, in the language of the system.

### Not tested

- **A Mac with a real Intel processor**: the part for Intel is tested with Rosetta on a Mac with an Apple chip.
- **A real Mac**: the tests of use are done in virtual Macs.
- **macOS 14, 15 and 26 by hand**: there this version was not tested in use (on macOS 14 the interface in the engine of Safari, on macOS 26 version 1.0.0); the automatic tests run on macOS 15.
- **Long or heavy programs** on a real Mac (large arrays, loops with many actions, long trace tables).

### What stays on the Mac

AlgoDesign keeps its data in the user's Library, in four places with its name, `io.github.gilan65.algodesign`:

- `~/Library/Application Support/io.github.gilan65.algodesign`: the preferences and the examples;
- `~/Library/Caches/io.github.gilan65.algodesign` and `~/Library/WebKit/io.github.gilan65.algodesign`: the window's own data (cache and settings);
- `~/Library/Preferences/io.github.gilan65.algodesign.plist`: the settings that macOS keeps for every app.

The files you save stay where you put them. **To remove AlgoDesign** from the Mac: move AlgoDesign to the Trash from the Applications folder, and the downloaded file from Downloads; then in the Finder choose “Go”, “Go to Folder…”, copy `~/Library` from here, paste it and press Return: in the folders `Application Support`, `Caches`, `WebKit` and `Preferences` move the items above to the Trash (the one in `Preferences` may be missing). If the AlgoDesign disk is still on the Desktop, eject it. If you do not manage the Mac, AlgoDesign is in the Applications folder of your user: you open it the same way, pasting `~/Applications`. The answers given to the Terminal for the Documents and Downloads folders stay in System Settings, “Privacy & Security”, “Files & Folders” (“Files and Folders” on macOS 13).

### If something goes wrong

First look at the part “Difetti noti” (known defects) of the release notes: if the defect is there, it is already known. The release notes are in Italian; there are two known defects. The generated Python and C read a real only with the point, `7.5`, while AlgoDesign also accepts the comma. And AlgoDesign may warn that an array “may have no value yet” when, inside a loop, an element is read on a line before the one that fills it, even if the program is right: the program runs all the same, and the warning goes away if you fill the first elements before the loop. For any other defect the guide to reporting a malfunction, `guide/GUIDE-TO-REPORTING-A-MALFUNCTION.md`, says how to let us know. If AlgoDesign does not start, start it from the Terminal with the path of the program inside the app (with the app in Applications: `/Applications/AlgoDesign.app/Contents/MacOS/algodesign`; with the window with the steps open: `/Volumes/AlgoDesign/AlgoDesign.app/Contents/MacOS/algodesign`) and copy the messages it writes into the report. If the copy into Applications does not work, the message at the top of the window says why and what to do.

## How it was developed

AlgoDesign is a *vibe coding* project: the author describes what is needed, makes the teaching decisions and checks every result, while most of the code is written by an artificial intelligence assistant. The development diary is on the site:
https://www.lancellotti.info/blog/tag/algodesign/

## License

The code is released under the **MIT** license: see the file `LICENSE`.
Copyright (c) 2026 Giuseppe Lancellotti.

The guides, this file, the release notes and the changelog (`CHANGELOG.md`) are released under the **Creative Commons Attribution 4.0 International (CC BY 4.0)** license: see the file `LICENSE-DOCS`.

AlgoDesign uses third-party libraries, each with its own license: the list and the license texts are in the file `LICENZE-DI-TERZE-PARTI.txt`.

## The name

"AlgoDesign" is the name of this project, used since 4 October 2026 by Giuseppe Lancellotti:
https://www.lancellotti.info/AlgoDesign/

The MIT license covers the **code**, not the name. Whoever distributes a modified version must give it a different name, so that nobody mistakes it for the original. They may write that it is "based on AlgoDesign", with a link to the project page.

## Author

Giuseppe Lancellotti, teacher of Computer Science: https://www.lancellotti.info
