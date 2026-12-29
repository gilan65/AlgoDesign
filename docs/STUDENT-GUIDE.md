# AlgoDesign: student guide

This guide explains how to use AlgoDesign to design an algorithm, test it and see it translated into code.

## 1. The idea: first the data, then the rules

In AlgoDesign an algorithm is designed in two steps, in two views side by side:

- in the **data view**, on the left, you say **what** is needed: the data, each with a name, a type and a role (an input data item, an output one, a working one);
- in the **flowchart**, on the right, you say **how** the problem is solved: the rules, that is the blocks that read, compute and write.

The words this guide uses are these: a **data item** is a constant or a variable; a **rule** is a block of the flowchart; an **action** is a step of the run (a rule being executed, or an initial value being assigned).

## 2. The window

- **The toolbar**, at the top, with the commands in groups, in working order: **Project** (a menu with New, Open, Open recent ▸, Examples… (§12), Save, Save as, Save as library…, Export the flowchart (image or PDF)…, Export the table…, Print… (§13), Properties, Add a record (§5), New procedure or function…, Procedures and functions…, Import procedures and functions…, Close, which closes the project and brings back a new untitled one (the message at the bottom says where to find it again), and Exit, which closes AlgoDesign; outside the menu there are also the Function and Save buttons), **Edit** (Undo, Redo, Cut, Copy, Paste and Delete), **Run** (Run, Step, Animate with its speed, Stop, Pause here, Clear pauses, and at the end Step in and Step out when the project has procedures or functions), **Views** (Data, Table, Code), and on the right **Settings** and **Help**. With the mouse pointer on a button you read its name and its key.
- **The data view**, on the left, with two tabs: “Data” and “Test cases”. The “Data” button closes and reopens it; its right edge can be dragged to widen it.
- **The flowchart**, on the right, with the zoom in the bottom bar (zoom out, the percentage, which goes back to 100% with a click, zoom in, “Fit to window”). When the project has procedures or functions, above the flowchart there is a tab for each of them (§9).
- **The status bar**, at the bottom: the file name, “modified” if there are unsaved changes, the errors and warnings of the project (a click on “Show the list”, or on “Read the warning” and “Read the error” if there is only one, lists them, and a click on an item leads to the block or the data item), the state of the run, “Recording” if execution recording is on (§15), the size of the whole interface, “Aa 100%”, where a click opens the menu with the six steps from 100% to 200% and with the three levels of text spacing (the same choices as in the Settings, §14; with spaced text a double arrow appears next to the step), and at the far right the interface language: “ITA” or “ENG”, and a click opens the menu with the two languages (the same choice as in the Settings).
- **The student guide**: from the **Help** menu, or with **F1**, in a window on the right that stays open while you work, and widens by dragging its left edge (or, with the focus on the edge, with the arrow keys) until AlgoDesign is closed; **Getting started**, in the same menu, opens it at the first project step by step (§3, §12).

Every command can also be given from the keyboard: Tab moves from one element to the next, Enter opens and confirms, Esc cancels. The element you reached with Tab, a flowchart block too, has a blue frame around it (light blue with the dark theme). After a mouse click the frame does not appear, because you already know where you clicked, and it comes back at the first Tab: there is nothing to turn on or off. The guide writes the keys of Windows and Linux; on the Mac they change, as §16 says.

## 3. The first project, step by step <!-- #per-cominciare -->

As an example, a program that reads a whole number and writes whether it is even or odd. The same example, with a figure for each step, is in the getting started guide, `GETTING-STARTED.md`, which in the package is in the `guide` folder, in the repository in the `docs` folder.

### The project

From the **Project** menu choose **New** (Ctrl+N). Write the name of the project, which is required, and, if you like, the author; confirm with **Create**. **More options ▼** also shows the description, the notes, the library box and the options, which you usually don't need. The same information can be changed later with **Properties**, which also has three options that change the result: how many decimal digits a real number has when it is written (2 unless you say otherwise), the character that fills an array of characters and the places of the call stack (§10).

Save the project with **Save as** (Ctrl+Shift+S): the file has the `.algo` extension. From then on **Save** (Ctrl+S) writes the same file. After saving, the message at the bottom gives the file name and the folder (“Saved “grade average.algo” in the folder “C:\Documents”.”), and next to it the **Show in folder** button opens the folder: on Windows in File Explorer, with the file already selected, on the Mac in the Finder, with the file selected, on Linux in the file manager. The same message, with the button, comes after every save and every export: the code (§8), the trace table as CSV (§6), the flowchart (§13), the file for a report (§15), a PDF saved from the print window (§13). The message of a save, an opening or a closing disappears by itself after 10 seconds (it stays while the mouse pointer is over it), and every message closes when a window opens. A new project still called “Untitled” takes the name of the file when it is first saved. When a project without an author is first saved, before the system dialog, AlgoDesign asks **Who is the author?**. The name is required: it goes into the file and at the top of the PDF from “Export the flowchart” (§13). AlgoDesign remembers it: the next time it is already written and Enter is enough. A file already saved does not ask again; the author is changed from **Properties**. The file takes the name of the project; if that name has characters a file name cannot have, or is a name Windows reserves (such as `CON` or `NUL`), before the system dialog AlgoDesign says so and suggests another name, which can be changed: **Which names can be used?** tells the rules.

A saved project is opened again with **Open** (Ctrl+O), or from **Open recent ▸**, in the same menu, which lists the last five projects opened or saved, with the name and the folder: a file that is no longer there leaves the list and the message at the bottom says so. AlgoDesign also opens a project at startup, if it receives the `.algo` file: on Windows by dragging the file onto `AlgoDesign.exe`, or by right-clicking the file, “Open with” and then `AlgoDesign.exe`; from the terminal by writing the file after the name of AlgoDesign, with its path if it is in another folder and in quotes if it has spaces: `.\AlgoDesign.exe "grade average.algo"` in PowerShell on Windows, `./AlgoDesign.AppImage "grade average.algo"` on Linux; on the Mac the program inside the app, `…/AlgoDesign.app/Contents/MacOS/algodesign "grade average.algo"` (§16 says how). On Windows and on Linux double-clicking a `.algo` file is not enough: AlgoDesign is not installed, and the system does not know that the file is its own; on the Mac it is enough, once the app has been opened the first time (§16).

### The data <!-- #dati -->

A new program has an empty flowchart, with the sentence “Start by adding the first data item.”: the link opens the card of a new data item (once the first data item is written, only the sentence about the “+” stays). In the “Data” tab press **Add a data item** and fill in the fields (Shape and Nature are behind **More options ▼**, because they usually stay single and variable):

- **Name**: letters without accents, digits and the underscore, starting with a letter (`number`, `age`, not `età`), at most 63 characters; spaces before and after the name are removed automatically, a space inside the name is an error; it cannot be a reserved word of a language of the generated code (`if`, `while`, `int`, `return`, `new`…) or the name of an operator written as a word (`mod`, `length`…): this way the name goes unchanged into the generated code;
- **Type**: integer, real, character, string or boolean, or a record of the project (§5);
- **Shape**: single, array with the number of elements (at most 1000), or matrix with the rows and the columns (§5);
- **Kind**: variable or constant (a constant always has a value);
- **Initial value**: optional for a variable; for an array, the list of values in braces, `{7, 8, 6}` (written without braces it works just the same);
- **Role**: input (the program reads it), output (it writes it), input and output, or working (it serves the calculations), the initial choice. A constant has no role.

For the example a single data item is enough: `number`, integer, input. A data item is reopened with a double click or with Enter on its row; the **⋯** at the end of the row (or the right mouse button) opens the row's menu, which duplicates it, moves it up or down and removes it. A data item that no rule uses is removed without a question: the message at the bottom says so, and **Undo** in the toolbar (Ctrl+Z) brings it back. In the fields of a data item already written, **Delete the data item** is at the bottom right, set apart and written in red. The **“?”** next to “Confirm” tells what to write in the fields.

A data item that no block uses, or that receives a value no block reads, has a warning: usually it is a forgotten data item, or a calculation that is not needed. On the row the warning is a triangle ⚠ before the name, an error a circle with the exclamation mark; a click on the sign shows the message, with **Explanation** and the chapter of the guide that talks about it.

What each type means:

| Type | What it holds | Example values |
|---|---|---|
| integer | a whole number from −2 147 483 648 to 2 147 483 647 | `0`, `-15`, `2026` |
| real | a number with a fractional part, written with a point in the rules (in a Read also with a comma) | `3.14`, `-0.5`, `2.0` |
| character | a single character, also an accented letter | `'a'`, `'è'`, `' '` |
| string | a text, at most 255 characters unless you say otherwise | `"hello"`, `"perché"` |
| boolean | true or false | `true`, `false` |

### The rules <!-- #regole -->

In the flowchart, between “Start” and “End”, there is a **“+”**, faint, as at every point where a block can be inserted; with the mouse pointer over it, it becomes full (in the Settings, §14, you choose how large it is, or that it appears only with the mouse pointer over it). A click on the “+” opens the list of blocks, with the small shape of each one next to its name (with the mouse pointer over an item, a sentence says what the block does):

| Block | What it does | In the field you write |
|---|---|---|
| Assignment | computes a value and gives it to a data item | the target (`sum`) and the value (`sum + mark`) |
| Read | waits for a value typed in the console and gives it to a data item | the data item to read |
| Write | writes one or more values in the console | the values, one per field, and “New line” if a new line follows |
| If | chooses between two paths | the condition |
| While | repeats its body as long as the condition is true, checking it before each round | the condition |
| Repeat | repeats its body as long as the condition is true, checking it after each round (so at least once) | the condition |
| For | repeats its body counting: an integer data item, the counter, goes from the first value to the last, one step at a time | the counter (`i`), the first and the last value (`1` and `n`), and the step if it is not 1 |
| For each | repeats its body once for each element of an array, or for each character of a string | the data item that receives the element (`mark`) and the array or the string (`marks`) |
| Procedure | calls a procedure of the project: the procedure does its job, then the run comes back here | the procedure, chosen from the list, and an argument for each of its parameters |
| Comment | a note for the reader; it is not run | the text |

A Write with several values has a field per value (**Add a value** opens another one): to write `Result = 42`, with `num` worth 42, the first field is `"Result = "` and the second `num`. The values are written one after the other just as they are, with no extra spaces: the space before 42 is there because it is inside the quotes. In the flowchart the block reads `write "Result = ", num ↵`, where `↵` means that a new line follows.

Often a Write just before a Read is its question: `write "Mark: "`, then `read mark`. In the Settings, “Appearance” tab, the box **Show the question in the Read block** (off at first) draws the two as a single block, on two lines: above, the question (`"Mark:"`; several values separated by a comma, and `↵` if it goes to a new line), below, `read mark`. It happens only when the console stays the same, that is when the Write goes to a new line or ends with a space (at the end of the last text, `"Mark: "`, or as a value on its own, `" "`). The other Writes stay separate blocks. In the fields of the Read, above “Data item to read”, there is then a field for each value of the question (**Question 1**, **Question 2**…, each with its ×), **Add a question** and **New line**. Without “New line” the value is typed on the same line, after a space AlgoDesign adds by itself. The block is moved, copied, deleted and undone all together, and between the question and the read there is no “+”: to insert a block between the two, turn the box off. Step by step the run stops first on the question and then on the read, on the same block, with the current line circled. The file and the generated code do not change: it is only another way to draw the same two blocks.

In the “If” block the **True** branch is on the right and the **False** one on the left. In loops, True means “another round”. The “For” and “For each” loops have their own chapter, §4; procedures and functions §9.

For the example:

1. insert a **Read** of the data item `number`;
2. below it, an **If** with the condition `number mod 2 == 0`;
3. in the True branch a **Write** with the value `"even"` and “New line”; in the False branch a **Write** with `"odd"` and “New line”.

A block is opened with a double click or with Enter; **Enter** confirms, **Esc** cancels. The **“?”** next to “Confirm” tells what to write in the fields of that block. If what you write has an error, under the fields the error appears in a sentence, as you type: the sentence tells the precise cause when AlgoDesign recognizes it, such as “A parenthesis is opened and never closed.” or “The name has a space.”, and this holds for expressions, names, data, arguments and loops; the same sentence is in the status bar. **Explanation** opens the hint for that cause and, when the cause is not known, the possible causes; **In the guide** opens the chapter that talks about it. In the flowchart the sign on the block (⚠ a warning, the circle with the exclamation mark an error) shows the message when clicked. In the fields of a Read, **Data item to read** offers the list of the data. In a block just inserted, instead, the error appears when you confirm: the fields stay open to fix it, and a second confirmation keeps the block as it is, marked in the flowchart. A block is moved by dragging it onto another “+” (or from the keyboard with Space), copied, cut and pasted onto a “+” (or with **Paste** in the toolbar, after the chosen block), deleted with Del, without a question: the message at the bottom says that **Undo** brings it back. The right mouse button on a block (or, from the keyboard, the Menu key or Shift+F10) opens its menu: Cut, Copy, Delete. **Undo** (Ctrl+Z) and **Redo** (Ctrl+Y) go back and forward by one change.

**Several blocks together.** Shift+click on another block also chooses the blocks between the two; from the keyboard, Shift+↑ and Shift+↓ widen the choice one block at a time. You choose neighboring blocks, in the same sequence: a block inside a loop or an “If” brings the choice to the loop or the “If” that contains it, with all its content. Each chosen block has the border, and a command applies to all of them in a single step: they are dragged onto a “+” (from the keyboard Space, then Tab to a “+” and Enter), cut, copied, deleted with Del, and Undo brings them all back. The right mouse button opens the menu of the chosen blocks. In the Settings (§14) the box “With a frame around them” also encloses them in a dashed frame.

### How expressions are written <!-- #espressioni -->

- Numbers are written with a point: `3.5`; characters in single quotes, `'a'`; strings in double quotes, `"hello"`.
- The operations: `+`, `-`, `*`, `/`, and `mod` for the remainder of the division between integers. Between two integers `/` is integer division (`7 / 2` is `3`), as in C; to get `3.5` one of the two must be real (`to_real 7 / 2`).
- `+` between two strings, or between a string and a character, joins them: literals, data and elements, such as `"Hello, " + name` or `name + " " + surname`. Two characters, instead, are not joined (in C they are two numbers): to make a string of them you start from a string, `"" + c1 + c2`. A number is not joined to a string: to write it next to a text you put two values in the same Write (`"Average: "` and `average`). If the result exceeds the maximum length of the data item that receives it, the program stops.
- The comparisons: `==` (equal), `!=` (different), `<`, `<=`, `>`, `>=`. A single `=` is an error: to give a value to a data item there is the assignment.
- Conditions are combined with `and`, `or`, `not`.
- The operations written as words: `to_integer`, `to_real`, `to_character`, `to_string`, `to_array`, `length`, `absolute_value`, `square_root`, `x raised_to y`, `round`, `round_down`, `round_up`, `integer_part`, and the constant `pi`. With the interface in Italian they are written in Italian (`converti_a_intero`, `lunghezza`, …).
- The code of a character: `to_integer 'A'` is `65`, the code of `A` in the ASCII table; `to_character 65` does the opposite and is `'A'`. This is how you go from a lowercase letter to its uppercase one, whose code is smaller by 32: if `c >= 'a' and c <= 'z'`, the uppercase of `c` is `to_character (to_integer c - 32)`. From an uppercase letter to the lowercase one you add 32. The parentheses are needed: an operation written as a word applies only to what comes right after it. Writing `c - 32`, as you do in C, is an error here: a character is not a number until you convert it.
- An element of an array is written with its index in square brackets, starting from 0: `marks[0]`, `marks[i]`.
- As you type, a round or square bracket, a double quote or a single quote close by themselves, with the cursor in between: it happens at the end of the text, before a space, a closing or a comma, not in front of a word. Typing the closing one steps over it, ⌫ right after the opening removes both, and a selected text is enclosed. In the list of an array the brace closes by itself too. In the Settings, “Editing” tab, the box “Close them by themselves as you type” turns it off.

## 4. The “For” and “For each” loops <!-- #cicli-per -->

Many loops count: “for i going from 1 to n”, “for each mark of the class”. With the “While” such a loop needs three blocks around the body: the starting value of the counter, the condition, the increase at the end of the round. The **“For”** and **“For each”** loops write it in a single block, and in the flowchart they show inside themselves the “While” that does the same thing: they are not a new way of repeating, but a short way to write a loop you already know how to make.

### The “For” loop

In the fields of the block:

- **Counter**: an integer data item, a variable (`i`);
- **From**: the first value (`1`, or an expression such as `length word - 1`);
- **To**: the last value (`n`);
- **Step**: how much the counter changes at each round, a whole number other than 0; empty means 1, and `-1` counts backwards.

In the flowchart the “For” is a **dashed frame** with the heading on the edge (“for i from 1 to n”, “for i from 3 to 1 step -1”: step 1 is not written) and inside, one below the other, the parts of the equivalent “While”:

1. the start, `i ← 1`;
2. the diamond of the check, `i <= n` (with a negative step `i >= 1`): True means another round;
3. the body, with the blocks of the loop;
4. the increase, `i ← i + 1`, and back to the diamond.

Three rules, the same as for the “While” the frame shows:

- **the check is made again at each round**, with the values of that moment: if the body changes `n`, the next round sees the new value;
- **the counter is not changed in the body**: an assignment or a read of the counter, or another “For” with the same counter, are an error, because the loop keeps the count;
- **after the loop the counter holds the first value that makes the check false**: after “for i from 1 to 5”, `i` is 6 (if that value goes beyond the integers, the run stops with an error on the “For”).

The fields of the loop open from the heading, with a double click or with Enter, and also with a double click on the start, on the diamond or on the increase. The blocks of the body are inserted from the “+” signs inside the frame.

### The “For each” loop

In the fields of the block:

- **Element**: the data item that receives an element at each round, of the same type as the elements (`mark` for an array of integers, a character `c` for a string);
- **Array or string**: the data item to go through (`marks`, `word`).

The “For each” is a dashed frame too, with the heading “for each c in word”, and inside the “While” that does the same. The loop keeps the **position** of the element by itself, which is called `_index` (inside another “For each”, `_index2`): it is not a data item of the project, and in the generated code it has the same name. The parts are:

1. the start, `_index ← 0`;
2. the diamond, `_index < 5` for an array of 5 elements, `_index < length word` for a string;
3. the element taken, `c ← word[_index]`;
4. the body;
5. the increase, `_index ← _index + 1`.

As in the “For”, the check is made again at each round (if the body shortens the string, the loop ends sooner) and the element is not changed in the body. The fields open from the heading.

### Copying an array by its name

An array is copied into another by its name, with an assignment: `others ← marks`, if the two have the same type and the same number of elements. The copy, however, does not happen all at once: it goes one element at a time, like a “For each”. That is why in the flowchart the assignment sits in a dashed frame like the one of the loops, with the words “copy element by element” on the edge. In the **compact** form, the initial choice, the frame holds only the assignment. In the **expanded** form it holds the “While” that makes the copy, with the heading “others ← marks: copy element by element”:

1. the start, `_index ← 0`;
2. the diamond, `_index < 3` for an array of 3 elements;
3. the copy of an element, `others[_index] ← marks[_index]`;
4. the increase, `_index ← _index + 1`.

In both forms each part is an action, step by step, and the breakpoint stops “Run” at each check, as in a loop. In the trace table the `_index` column is there only with the expanded form, where the drawing shows it. The array returned by a function is also assigned by its name (`doubled_marks ← doubles(marks)`, §9), but there the result arrives ready: it is a single action, with no frame.

### Open or closed

In the Settings, “Appearance” tab, loops can be drawn in other ways; the program stays the same, only the drawing changes:

- **“For” loops**: open, as above (it is the initial choice), or **closed**, with only the heading above the body and the line going back to the top;
- **“For each” loops**: open with the element's position, as above; open **in words** (“another element in word”, “c ← next element of word”); or closed;
- **Copy of an array or a record by its name**: compact, with only the assignment in the frame (it is the initial choice), or expanded, with the “While” that copies one element at a time or, for a record, one assignment per field;
- **Frame of the loops**: with a colored background, besides the dashed border.

### Step by step and trace table

With Step (F10) the run stops on each part of the loop: the start, each check, the element taken, the increase; the current part is highlighted like a block (with the closed loop, and for the parts the drawing in words does not show, the heading is highlighted). The breakpoint of a loop sits on the heading and stops “Run” at each check: at each round, and one last time when the check is false and the loop ends. In the trace table each part that runs has its row; with the “For each” drawn with the position, there is also the `_index` column.

### Two examples

Among the supplied examples (§12), in the “For and For each loops” group, two use these loops:

- **Word backwards** reads a word, writes it backwards with a “For” that counts down (`for i from length parola - 1 to 0 step -1`) and counts its vowels with a “For each” on the characters: with `ciao` it writes `oaic` and `Vocali: 3`;
- **Average of marks with For loops** is the “Average of marks” example with the two counting loops written as “For”: opening both examples you compare the same algorithm written in the two ways.

## 5. Records, matrices and tables <!-- #record-matrici-tabelle -->

So far each data item held one value, or an array of values all of one type. Three shapes keep together values that belong together: the **record** gathers under one name values of different types (a student has a name, a class and a mark); the **matrix** lays out values of the same type in rows and columns (the marks of four students in three subjects); the **table** is an array of records (the whole class, one student per element). They are used like arrays: one piece at a time, by its name.

### The record

A record is a new type, defined once for the whole project. From the **Project** menu choose **Add a record**: at the top of the data view the “Records” table appears, with one row per record; below the row its card opens. There you write the **record name** (`student`) and the **fields**, one per row, each with its name, its type and, for a string, its maximum length. **Add a field** adds one; ↑ and ↓ move it, × removes it. A field has one of the five types of §3: it cannot be an array or another record. **Delete the record**, at the bottom right and written in red, takes it out of the project. The row of a record opens again with a double click or with Enter; its menu duplicates it, moves it and deletes it like the one of a data item. In the Settings, “Editing” tab, the box of the “Records” group (off at the start) puts **Add a record** also in the data view of a project that has none yet. A record on its own has no limit on the number of fields, nor on the characters of all its fields together: each string field has its own maximum length, and the limit on the elements in the Settings applies to a table of records (below), not to a single record.

Once the record is defined, its name is among the types of a data item: a data item `s` of type `student` has the three fields; a field is written with the name of the data item, a dot and the name of the field: `s.name`, `s.mark`. A field goes wherever a data item of its type goes: in an assignment (`s.mark ← s.mark + 1`), in a Read (`read s.name`), in a Write, in a condition. The initial value of a record is the list of its fields between braces, in their order: `{"Anna", "3A", 7}`.

The whole record is written by its name only where it passes all together: in a copy (`b ← s`), as the argument of a procedure or of a function (by value, *ref* or *out*) and as the result of a function, which in its window can return a record. A record is not read or written all together; two records are not compared with `==`: one field at a time is read, written and compared.

The copy `b ← s` goes one field at a time, as the copy of an array goes one element at a time (§4): in the flowchart the assignment sits in a dashed frame with the words “copy field by field”. In the expanded form the frame holds one assignment per field, `b.name ← s.name`, `b.class ← s.class`, `b.mark ← s.mark`; step by step each one is an action. A field without a value stops the copy on that field.

### The matrix

In the fields of a data item the **Shape** “matrix” asks for the **Rows** and the **Columns**: `m`, matrix of 2 × 3 integers, has 2 rows of 3 elements. An element is written with two indices, first the row and then the column, both from 0: `m[1][2]` is the last one. The limit on the elements is on the total: 40 rows by 26 columns are 1040 elements, too many.

The initial value is written **by rows**, each row between braces: `{{7, 8, 6}, {5, 9, 4}}` (with at least two rows the outer braces can be left out); or it is a single value, repeated in every element.

A row, `m[1]`, is an array: it goes wherever an array of its length goes. It is copied into an array (`v ← m[1]`) and the other way round (`m[0] ← v`), it is passed to a procedure, it is walked through with a “For each”. The “For each” walks through one row, not the whole matrix: for all the elements two loops are needed, one for the rows and inside it one for the columns. The whole matrix is copied by its name into another one with the same rows and the same columns, it is passed as a parameter (by value, *ref* or *out*) and it can be the result of a function. In the expanded form the copy `b ← a` has two loops, one inside the other: the one of the rows with `_index` and, inside, the one of the columns with `_index2`, which copies `b[_index][_index2] ← a[_index][_index2]`.

In a matrix of strings `m[1][0]` is a string; in an array of strings `v[1][0]` is the first character of the string `v[1]`.

### The table

A table is an array of records: the **Shape** “array” with a record as its type. `pupils`, array of 3 `student`, holds three students: `pupils[1]` is the second one, a record; `pupils[1].mark` is its mark (first the index, then the field). The limit is on the total of the values, the records times the fields: 400 records of 3 fields are 1200 values, too many.

The initial value is written **by records**, each record between braces: `{{"Anna", "3A", 7}, {"Bruno", "3B", 5}, {"Carla", "3A", 8}}`; or it is a single record repeated in every element, `{"-", "0X", 0}`.

A record of the table goes wherever a record goes: it is copied (`r ← pupils[1]`, `pupils[0] ← r`, `pupils[0] ← pupils[2]`, each one a copy field by field), passed and returned. The whole table is copied by its name into another one of the same record and the same size, it is passed as a parameter (by value, *ref* or *out*) and it can be the result of a function. In the expanded form the copy `u ← t` is the loop of the records with one assignment per field inside: `u[_index].name ← t[_index].name`, then the class and the mark. The “For each” on a table gives a record at each round, taken in a single action: `for each s in pupils` copies the record into `s` before the body; changing `s` does not change the table.

An example: sorting a class by mark with the bubble sort algorithm compares `t[j].mark > t[j + 1].mark` and swaps the two records with a spare record, `r ← t[j]`, `t[j] ← t[j + 1]`, `t[j + 1] ← r`.

### Running

In the **trace table** a record has one column per field, `s.name`, `s.class`, `s.mark`, gathered under the name of the data item. How a matrix and a table are shown is chosen in the Settings, “Trace table” tab:

- **How a matrix is shown in the table**: a column for each row, with the values in a row and the changed element highlighted (it is the initial choice); a column for each element, like an array; or the whole matrix in a single column, with the rows separated by “‖”;
- **How a table of records is shown in the trace table**: a column for each record, with its fields side by side (it is the initial choice); a column for each field of each record, like an array; or a column for each field, with the records side by side.

With the mouse pointer on the name of a matrix or of a table, the value box shows a grid: for a matrix one row of the grid per row and one column per column (“matrix of 2 × 3 elements”); for a table one record per row, with the names of the fields at the top (“student · table of records (3)”). For a record, one field per row.

A procedure or a function run on its own (§9) asks for a record, matrix or table parameter one piece at a time, each with its name: `s.name`, `m[0][1]`, `t[0].name`; for a record and for a table there is no “To every element”. The result is written in the same way, one line per piece: `→ .name = Bruno` for a record, `→ [0][1] = 4` for a matrix, `→ [0].name = Anna` for a table and `t[0].name = Anna` for a parameter by reference or output parameter. They are also the lines of the expected output of the test cases; a new case has an input for each piece that is asked.

### The generated code

In the pseudocode the records are defined at the top, `RECORD student` … `END RECORD`, one field per line with its type; the types of the data items are written as in the data view: `pupils: array of 3 student`, `m: matrix of 2 × 3 integers`. In Python a record is a data class (`@dataclass`), with the fields without a value at `None`; a matrix is a list of lists, a table a list of objects of that class. In C a record is a `struct` with the name of the record (`typedef struct { … } student;`), a matrix has two indices (`int m[2][3]`), a table is an array of `student`. In TypeScript a record is a class with its fields (`class student`, `mark!: number`), a matrix is an array of arrays (`number[][]`), a table an array of objects of that class (`student[]`). The copies are written out in full, as in the expanded flowchart: one line per field, two loops for a matrix. “Academic” has no records, matrices or tables: for a project that uses them it says what is missing and where.

## 6. Running

When the project has no errors you run it:

- **Run** (F5) goes to the end, or to the next breakpoint;
- **Step** (F10) takes a single action: each press, one action;
- **Animate** moves forward by itself, at the speed chosen in the menu next to it (Slow, Normal, at first, or Fast), and it also enters the procedures and functions that are called, like Step in (§9); a click pauses it. While a window is open (printing, the Settings…) it waits, and it resumes when the window closes;
- **Stop** (Shift+F5) goes back to editing;
- **Pause here** (F9) sets or removes a breakpoint on the chosen block: a red dot on the left of the block. “Run” and “Continue” stop there before executing it. “Clear pauses” removes them all.

To stop just once before a distant block, without counting the steps, the block's menu (right click) has **Run to here**: it runs the program, or continues from the pause, and stops before that block; the point is only for that time. On a comment, or with the program changed during a pause, the item is turned off and says why.

With procedures and functions there are also **Step in** (F11) and **Step out** (Shift+F11), to enter a call and leave it: §9.

**Correcting during a pause.** While paused, the flowchart, the data and the test cases can be changed. If the change alters the program, “Continue” becomes **Rerun** (F5) and “Values from before the change” appears above the table: Rerun, after asking whether to save, runs the changed program again with the same reads, without typing them again, and stops at the same pass of the same block, with the values recalculated. If it can't get there, the message says why. The pass is counted on the block: if the change alters the turns of a loop or the calls, the same pass can fall in another turn or another call, with no message. A read data item that was then renamed gets its lines under the new name, and the values written by hand follow it. If you removed a read, the line that had been given to it is kept aside: once the read is back (also with Undo), Rerun gives it again without asking for it. Undo, back to the earlier program, brings “Continue” back. If in that run you also wrote values by hand (further on), after the question about saving Rerun asks what to do with them: **Keep the changed values** applies them again at the same point; **Recalculate, with the same reads** reruns without them; **Enter the reads again** starts from the beginning, and the reads are typed again.

At the start the data view closes, and on the right of the flowchart a panel opens with the **trace table** above and the **console** below; at the end (or with Stop) the data view goes back to how it was before “Run”. The current block, the one that will run at the next step, is highlighted in yellow with an orange border, and the flowchart scrolls by itself to keep it in the middle band of the view. While paused, at the top of the flowchart a yellow **strip** says before which rule: for example “Paused before “somma ← somma + voto” (action 20).”; the drawing starts below the strip, which never covers the block. When the program reads a data item, the current block is the Read that asks for it, and at the bottom of the console there is the line where you type the value: type it and press **Enter**. A value that does not fit (letters instead of a number) is pointed out, and the same read is repeated.

The **trace table** has one row per action: the number, the rule, the value of each data item after the action (the changed value is highlighted, “uninitialized” where there is no value yet), the outcome of the condition and what is written or read. The first row is “Start”; then each initial value has its own row. While paused, at the bottom, the row **“▶ …”**, yellow like the current block, gives the rule that will run: it is the action **to do**, with no values (in their place it says “not run yet”), and at the next step it becomes a row like the others; it is not an action, and the CSV file does not have it. After each step the table scrolls sideways by itself to the column of the data item just changed (or of the condition, or of what is written) and marks it with a blue border: the order of the columns does not change. “Export the table…” (Project menu) writes it to a CSV file that opens with a spreadsheet.

**The “Last step” box.** In the Settings, “Trace table” tab, the box **The “Last step” box next to the rule just run** (off at first) shows, step by step, next to the rule just run, its data with their values and, for the changed one, the before and after, for example “somma 7 → 15”; for a diamond also the condition. It is also turned on and off with **Last step**, on the right of the pause strip, or with the **round button** at the bottom left of the flowchart, which is there while stepping; the box in the Settings follows them. A click on the name of a data item in the drawing is still the value box (further on).

The columns of the table are widened and narrowed by dragging the right edge of their header, and moved by dragging the header (except “#” and “Rule”); the columns of an array move together. From the keyboard: Tab to the “Rule” header, the arrows from one column to the next, and Enter (or the Menu key, or Shift+F10) opens the column's menu, with Move left, Move right, Wider and Narrower; with the mouse the same menu opens with the right button. Order and widths stay until AlgoDesign is closed, and the CSV “the same as the table” follows the order you see.

With the mouse pointer on the name of a data item in a block, a box tells its type and value; a click on the name pins it, and with a long array it can be scrolled to the last element. From the keyboard, **Shift+F9** on the block that has the focus opens the box of the block's first data item, with the focus inside; another Shift+F9 moves to the next data item, and **Esc** closes the box and goes back to the block. The box is there during the run and, once the run is over, until the project changes.

**Writing a value by hand.** While paused, and also while the program is waiting for a read, a value can be corrected in the trace table, without changing the program: it is useful to try the rest of the algorithm in the same run, or to make up for a wrong but accepted read without starting again. Double-click a cell of the current row, the last action done (above the “▶” row), and type the value: Enter or a click outside confirm, Esc cancels. From the keyboard, Tab leads to a cell of the current row, the side arrows to the others and Enter opens the field. It can be repeated as many times as you like, on the same cell or on others, and the run goes on from there. A value that is not valid is rejected with the reason: the field stays open and the run does not stop.

The changed cell has a color of its own, lime green, and also says the earlier value in words: “100 (was 3)”, on the row of the change. With several changes, “was” is the first value. The value box, with the mouse pointer on the name of the data item, has the same color and the same words. A cell with several values (a row of a matrix, a record of a table, an array in a row) first opens a list with the name and the value of each element, from which you choose which one to change. In the CSV file the numbers stay numbers, and the “Changed values” column, at the end, says what changed.

These cannot be changed: the constants, the position of a loop (`_indice`) and the values in the run of a test case: the status bar says why. The rows above the current one are already past: there a double click does nothing. With the program changed nothing can be changed until you press Rerun. A limit: in a pause halfway through a block, on the resumption after a function (§9), the part of the expression already calculated does not change: in `a + f(x)`, after `f` returns, the value of `a` has already been taken. The same goes for the index of a read that is waiting: in `read v[i]`, changing `i` does not change the element that will receive the value.

If the program does something that cannot be done (an integer leaving its range, a division by zero, an index outside the array, a data item read before it has a value), the run stops on the block, and the console tells in a sentence what happened; **Explanation**, next to it, opens the rest with a **hint** to fix it. While the program is advancing, or waiting for a read, the flowchart and the data can only be looked at: to change them pause, press Stop or wait for the end.

**Rerunning after an error.** After an error that stopped the program, F5 starts again from the beginning and the reads are typed again. In the Settings, “Editing” tab, the box **After an error, offer to rerun without typing the inputs again**, off at first, changes this: once the program is corrected, “Rerun” runs it again with the same reads up to the block of the error, at the same pass, and pauses there. If it can't get there, the message says why. It does not apply to a test case, nor to a run that ended without errors.

## 7. Test cases: testing an algorithm

A **test case** is a test: the values the program reads, that is those the user would type in the console, in order, and the **expected output**, that is the exact text the program must write. It can be written before the rules, as soon as the data exist: this way you decide what the program must do before deciding how.

In the “Test cases” tab press **Add a test case** and fill in:

- the **name** and, if you like, a description;
- the **values the program reads (input)**, in order, each with the data item it goes to (**Add an input**);
- the **expected output**: the exact text, with a line break where the program goes to a new line (under the field a line says whether the last line ends with a line break, which the field does not show).

**Confirm (Ctrl+Enter)** confirms the test case from any field, also from the expected output, where Enter goes to a new line. **Delete the test case** is at the bottom right, set apart and written in red.

For the even or odd example: a case with the input `7` for `number` and the expected output `odd` followed by a line break; another one with `10` and `even`. The row of a test case shows the inputs and the expected output: “number: 7 → odd”.

On the row of a case, **Run** runs it like F5, with the table and the console and the case's inputs instead of the ones to type; the other button runs it **one action at a time**, like F10. **Run all** and **Run selected** run them one after the other: the selected ones are those with the box ticked on their row; while there is none the button is off. Next to a case that has run a dot tells the last outcome: **green** as expected, **red** different from expected, **yellow** if the project has changed after a red; a gray ✓ if it has changed after a green. A case that has never run has no mark. A click on a case shows under it the differences between expected and got, with the first one marked; a double click opens its fields. A case can also expect an error: after a run stopped by an error, **Expect this error** writes it into the expected output.

**A test case from a run.** When a run with F5 or F10 is over, without a test case, at the bottom of the console there is **Save the run as a test case**: a click leads to the “Test cases” tab with a new case already prepared, with the values typed in the console, each with its data item, and as expected output what the program wrote, with the error if the run stopped on an error, and with the warnings of the project. The fields of the case are open, with the suggested name (“case 3”) already selected, to be changed. **New test case from the last run** in the “Test cases” tab does the same. The case goes to the program, or to the procedure or function run on its own. While paused, after “Stop”, after a test case has run, when the console has lost part of the output, or when some values were changed by hand, the command in the console is not there and the one in the tab is off, and its tooltip says why; if the program or the limits change after the end, it must be run again. If a case with the same inputs and the same result already exists, AlgoDesign chooses that one and says so. In the Settings, “Editing” tab, the box **Offer to save a run as a test case**, on at first, removes the two commands.

The menu of a case's row, which opens with the **⋯** at the end of the row (or with the right button) like that of a data item, duplicates it, moves it and removes it, without a question: the message at the bottom says that Undo brings it back (the question comes back if in the Settings the confirmation is always asked). Undo also brings back the tick of a case that was removed or renamed, as it was before the change; the other cases keep the tick they have.

A procedure or a function also has its own test cases, which test it on its own: §9.

## 8. The generated code

The **Code** button, in the group of the views, opens on the right of the flowchart the panel of the **generated code**, with the tabs of the languages: at first **Pseudocode** (in the language of the interface), **Python** and **C**, but which languages have a tab, and in what order, is chosen in the Settings (§14); at the start the first one is shown. The code follows every change of the flowchart; with a project that has errors, instead of the code there is the invitation to fix them. A long line does not wrap: the code box scrolls sideways, with the scroll bar in view. “Code” and “Table” take turns in the same panel. Among the languages that can be turned on in the Settings there is also **Academic**, the pseudocode of the school selections of the Italian Olympiad in Informatics: how to use it for practice is explained in the guide to “Academic”, the file `GUIDA-AD-ACCADEMICO.md` (in Italian), which in the package is in the `guide` folder (and also in the package of the `algodesign-tools` tool), in the repository in the `docs` folder. **TypeScript** is turned on in the same way, and it runs with Node.js (see below).

During the run with Step or with Animate the code highlights the line (or the lines) of the current block; with Run, the line where the run stops on a breakpoint or on an error. This way you see, action by action, what each block corresponds to.

The “For” and “For each” loops become, in the pseudocode, `FOR i FROM 1 TO n` … `END FOR` and `FOR EACH c IN word` … `END FOR EACH`; in Python and in TypeScript a `while`, with the counter increased at the end of the body; in C a `for`. The “For each” goes through the array or the string with its position, `_index`, as in the open flowchart. During the run the line of the current part of the loop is highlighted: the start, the check, the element taken or the increase. How procedures and functions become code is told in §9.

**Copy the code** puts the code on the clipboard, to paste it into another application; **Save the code…** writes it to a file (`.txt`, `.py`, `.c` or `.ts`), in the folder you choose. The Python code runs with Python 3.11 or later; the C compiles with a C11 compiler (for example `gcc -std=c11 program.c -lm`); the TypeScript runs with Node.js 24.

The generated code is made to be read: it does not check the calculations C leaves without a rule (an integer leaving its range, an integer division by zero, an index outside the array, a real outside the range of the integers converted to an integer, a data item read before it has a value), nor a real that becomes infinite or is not a number. A comment at the top of the Python, C and TypeScript program says so. AlgoDesign instead always stops them, and also stops a loop that does not end, after a million actions: that is why it is worth testing the algorithm in AlgoDesign first, with its test cases.

### TypeScript with Node.js

TypeScript starts turned off: it is turned on in the Settings (§14) and has its own tab, and **Save the code…** proposes a `.ts` file, for example `media.ts`. It is run by **Node.js 24**, which AlgoDesign does not carry and which is downloaded from the site `https://nodejs.org`: there is also a zip that needs no installation and no administrator rights, and it works from a USB stick too. In **PowerShell**, in the folder of the file, type `node media.ts`.

With the zip, instead of `node` type the path of `node.exe` in quotes, with `&` in front: `& "D:\node\node.exe" media.ts`. A name with spaces goes in quotes: `node "media voti.ts"`. The program reads from the console one line for each read. To give it the values from a file go through `cmd`, because PowerShell has no `<`: `cmd /c "node media.ts < ingresso.txt"`. If the program stops on an error it writes “Error at line N: reason”, and N is the line of the file.

Node runs the file without checking its types. If you want the check, ask `tsc`. Once in the folder, for the two packages it needs, type `npm.cmd install --no-save typescript @types/node`; then, for each check, `npx.cmd tsc --strict --noEmit --module preserve --moduleDetection force --erasableSyntaxOnly --types node media.ts`. With no errors `tsc` writes nothing: it produces no file, and the program to run with `node` stays the same.

In PowerShell type `npm.cmd` and `npx.cmd`, not `npm` and `npx`: on a freshly installed Windows those stop with an error about running scripts. With the zip, `npx.cmd` has to find Node: first type `$env:PATH = "D:\node;$env:PATH"`, which lasts as long as the PowerShell window stays open; then the commands are the same. If a folder higher up contains a `package.json` file, the packages end up there and Node also writes a warning (`MODULE_TYPELESS_PACKAGE_JSON`): the program still works.

**On Linux and on the Mac** the commands are typed in the terminal, in the folder of the file, and without `.cmd`: `npm` and `npx` instead of `npm.cmd` and `npx.cmd`. To read the values from a file, `node media.ts < ingresso.txt` is enough.

### JavaScript and the `algodesign-tools` tool

**JavaScript** is the same program as the TypeScript without the types, line by line: it is not one more language and it has no tab. It is shown by `algodesign-tools`, the command-line tool of AlgoDesign, in a separate package, explained in its guide, `GUIDA-AD-ALGODESIGN-TOOLS.md` (in Italian). From the folder of the tool, `.\algodesign-tools stampa media.algo --lingua en` writes two HTML pages, which open with a double click:

- `media (TypeScript and JavaScript).html`: the two texts in two columns, to print with Ctrl+P on paper or to a PDF;
- `media (test).html`: the **test page**, which runs the JavaScript in the browser. In the **Input** box write the values before **Run**, one line for each read of the program, and what the program writes appears in **Output**. **Stop** interrupts a program that does not end.

The page is tested in Chrome, Edge and Firefox. In Safari it is not tested: for the line of an error the page might show “?”, with the right reason.

**On Linux and on the Mac** the tool is in its archive for that system and starts from the terminal, in its folder, with `./algodesign-tools stampa media.algo`. On Linux, if a double click on an HTML page opens it in a text editor, right-click the page, choose “Open With” and then the browser.

To run the JavaScript with Node, select with the mouse the code box of the test page (the line numbers do not enter the selection), paste it into a file `media.js` and type `node media.js`.

The same command, with `--linguaggi pseudocodice c`, puts two languages of your choice side by side with the lines aligned block by block. The other two commands of the tool bring into AlgoDesign programs written elsewhere: `accademico` a text written in “Academic”, `flowgorithm` the files of Flowgorithm (`.fprg`), explained in the guide to the files of Flowgorithm, `GUIDA-AI-FILE-DI-FLOWGORITHM.md` (in Italian).

## 9. Procedures and functions <!-- #procedure-e-funzioni -->

A long algorithm reads better split into pieces, each with a name that says what it does: “read the number of marks”, “is the mark valid?”, “write the stars”. In AlgoDesign the pieces are of two kinds, and the difference lies in the problem, not in the programming language:

- a **procedure does a job**: it reads, writes, changes the data it receives. It has no result, and it is called with a block of the flowchart, the “Procedure” block;
- a **function computes a result** from the data it receives, and does nothing else: it does not read, does not write, does not change the data of whoever calls it. Its result (an integer, a real, a character, a boolean, a string, an array, or else a record, a matrix or a table, §5) is used inside an expression, like `valido(voto)` in the condition of an “If”.

A function that reads or writes is an error, with the hint to turn it into a procedure. A procedure can call other procedures and functions; a function only other functions. A procedure or a function that calls itself, directly or through others (A calls B and B calls A), uses **recursion**: §10 tells about it.

The program written so far is the **main program**: it is the one that runs first, and it calls the procedures and the functions.

### An example: the average of marks with functions

Among the supplied examples (§12), in the “Functions and procedures” group, **Average of marks with functions** is the “Average of marks” split into three pieces (the names inside the examples are in Italian):

- the procedure **leggi_numero**(*out* numero) asks how many marks to read, until the number is between 1 and 30, and gives it to whoever calls it;
- the function **valido**(voto) returns a boolean: `voto >= 1 and voto <= 10`;
- the procedure **stelle**(quante) writes as many stars as `quante` says.

The main program calls `leggi_numero(out n)` with a “Procedure” block, uses `valido(voto)` in the condition of the “If” inside the loop, and at the end calls `stelle(somma / contati)`. With the marks 7, 11, 5 and 8 it writes the same result as the “Average of marks”, plus a line of six stars.

### Creating a procedure or a function

- The **Function** button, next to “Save”, creates a function: you write the name and what it returns (the type, a record too); behind **More options ▼** the shape (single, array with the number of elements or matrix with the rows and the columns; for a string the maximum length is in the “Advanced options”) and the **default value**, which takes the place of the function in expressions if one day you delete it (for a new function 0, 0.0, `' '`, `""` or false; a function that returns an array, a matrix or a record has none). A name already in use is not accepted: the sentence under the field says what uses it (a data item, a shared constant, a data item of another procedure or function, a procedure or function) and proposes a name, for example “compute_media” for a function, “update_media” for a procedure.
- In the flowchart, the **“+”** has the **Procedure** block, before “Comment”: in its fields you choose the procedure from the list, and at the bottom of the list **New procedure…** creates it; the block calls it, and you move to its tab.
- The **Project** menu has **New procedure or function…**, which asks what it does: “Does a job on the data it receives (procedure)” or “Computes a result from the data it receives (function)”.

A function is called by writing its name in an expression, with the arguments in parentheses: `valido(voto)`. A name that is not a function of the project is an error: AlgoDesign does not create a function from a written name, because a mistyped word would be enough.

In the flowchart a procedure starts with “Procedure **leggi_numero**(*out* numero)” and ends with “End”; a function starts with “Function *boolean* ← **valido**(voto)” and ends with “Returns voto >= 1 and voto <= 10”. What the function returns is written by opening “Returns”, with a double click or with Enter: while it is empty, in a function just created, the block has a grey circle with a pencil and the status bar says “1 to complete”; the program runs once it is written. The block that calls a procedure has two lines on its sides and an arrow: “↪ **leggi_numero**(*out* n)”. The names of procedures and functions are in bold, also inside expressions.

### Parameters: by value, *ref* and *out*

A procedure or a function has **its own data**: those of the main program are not visible there. What it needs it receives through the **parameters**, which in its data view are in the “Parameters” table, above the working data, in the order in which they are passed; for a function, below there is “Returns: …”. A parameter is created with **Add a parameter**, or by choosing for a data item the kind “parameter by value”, “parameter by reference” or “output parameter”.

- **By value** (with no word) the parameter receives **a copy**: the procedure can change it, but the data item of whoever calls stays as it was. This holds for every type, also for an array and for a string (the example “A procedure receives copies” shows it). The argument can be an expression: `stelle(somma / contati)`.
- **By reference** (*ref*) the data item **goes in and out**: the procedure uses the value it has, and what it does to the parameter it does to the data item of whoever calls. That is why the data item must already have a value when the procedure is called: if it has none it is an error, which is seen before running when no path of the flowchart gives it one, otherwise during the run, on the call.
- **Output** (*out*) the data item **only goes out**: the parameter starts without a value (reading it before giving it one is an error), and what the procedure gives it goes to the data item of whoever calls. It is the right way for a procedure that reads a value and hands it over, like `leggi_numero`.

For *ref* and for *out* the argument must be a data item that can be changed, that is a variable or a part of it: an element of an array, a row or an element of a matrix, a record of a table or a field (`n`, `v[i]`, `m[i]`, `m[i][j]`, `t[i]`, `s.mark`), and in the drawing of the block the argument has *ref* or *out* in front of it (it is not written in the field). Only procedures have parameters by reference or output parameters.

When a data item without a value goes to a *ref* and the procedure does not use that value, because it gives it a new one before reading it on every path, under the error in the status bar there is the fix **Replace ref with out for …**: a click, or Enter, changes the parameter into *out* and removes its input from the procedure's test cases, and Undo brings everything back. If the procedure gives it a value only on some paths, or if the parameter is an array, the fix is not there: with *out* the incoming value would be lost; give the data item a value before the call. On the procedure's tab the fix names the parameter (“for numero”), elsewhere the argument as the call writes it (“for n”). It is the typical fix for a project written with an earlier version of AlgoDesign, which did not check this rule.

In the fields of the “Procedure” block there is a field per parameter, with its name and the way it receives it (“numero, output”). The arguments must be as many as the parameters, in the same order and of the right type; a real parameter by value also accepts an integer, with a warning, because the type changes without being written. Moving a parameter up or down swaps the arguments of every call; removing it asks whether to remove its argument from every call too.

A constant can be **global** (the box next to the kind): then it can be used in every procedure and function, and it appears in every tab.

### The result: a string or an array too

A function can also return a **string**, with its maximum length (255 characters unless you say otherwise), or an **array**, of the type and with the number of elements written in the function's window. In the flowchart the start says “Function array of 3 integers ← **doubles**(w)” or “Function string ← **greeting**(name)”; the length of the string is told by the data view, “Returns: string, at most 20 characters”. For an array, “Returns” has the name of an array of the function with the same type and the same size: `Returns r`. A function can also return a record, a matrix or a table: §5 tells how.

The result goes wherever a string or the name of an array goes: in an assignment (`doubled_marks ← doubles(marks)`), as an argument (`show(doubles(marks))`), as the array of a “For each” (`for each x in doubles(marks)`: the function is called only once, at the start), and with the index, `doubles(marks)[1]` or `greeting("Bo")[6]`, first the call and then the element. Whoever receives an array always receives a copy: changing it changes nothing inside the function. A string longer than the maximum length of the result stops the run on the end of the function, before whoever calls it receives it.

### The tabs and the list

When the first procedure or function is created, above the flowchart a row of **tabs** appears: the first on the left is always “Main program”, then one for each open procedure or function. The × closes the tab (the procedure or the function stays in the project); the “+” after the last tab creates a new one. The data view and the test cases follow the tab: for a function, its data and its cases. Above the data of a procedure or a function a sentence says whose they are and that the data of the main program are on the “Main program” tab, above the flowchart.

At the end of the row, on the right, **Procedures and functions (n) ▼** opens the list of all of them, in alphabetical order, the procedures separated from the functions, each with whoever calls it, and a search at the top: a click opens its tab.

### Renaming, changing, duplicating, deleting

The right mouse button on an item of the list or on a tab opens the menu with **Open**, **Rename…**, **Properties…**, **Duplicate** and **Delete…** (on a tab also “Close the tab”). The same commands are in the **Procedures and functions…** window of the Project menu: a table with the name, the kind, the parameters, what it returns, who calls it and the test cases, and a “⋯” at the end of each row.

- **Rename** changes the name in all the calls too.
- **Properties** changes what it returns, the default value and also what it does: a procedure can become a function, and the other way round; what no longer fits becomes an error to fix. When a function becomes a procedure, the “→ …” lines of what it returned leave the expected output of its test cases (a procedure returns nothing); in the other direction the cases stay as they were, because what the function will return is not known yet.
- **Delete** asks, lists where it is called and warns that the calls that remain will be errors. For a procedure there is the tick **Also delete all the calls**; for a function **Remove it from the expressions**, replacing it with its default value or deleting the assignments that contain it; for a function that returns an array, which has no default value, the assignments are deleted, and elsewhere the call stays, to be fixed. A second confirmation tells what is removed; in conditions the replacement is confirmed one by one.

After each of these commands **Undo** (Ctrl+Z) brings everything back as it was, and shows the tab that changed.

### Running

**Run** (F5) on the main program's tab runs the program, which goes in and out of the procedures and functions it calls; on the tab of a procedure or of a function it runs it **on its own** (further on). With the run stopped or finished, F5 starts the same run again, even from another tab; while paused it continues it, or reruns it if the program has changed (§6).

Step by step, on a block that calls a procedure or a function:

- **Step** (F10) runs all of it, and stops on the next action (with a function inside an expression, even before on the resumption of the block: further below);
- **Step in** (F11) stops on its first action;
- **Step out** (Shift+F11) goes on until the return to whoever called it.

The “Step in” and “Step out” buttons are in the toolbar, at the end of the run commands, when the project has procedures or functions (when they appear, the other commands do not move); the keys always work (when stopped, F11 starts like F10). The flowchart **follows the action**: when the run enters a procedure its tab opens, and on return it goes back to whoever calls. Breakpoints also work inside procedures and functions.

When a function is called inside an expression, the block that calls it runs in two stages: first the call, then the rest of the block, with the value the function returned. That is why, after the return, the run also stops **partway through the block**: Step on that block stops twice, first on the resumption and then on the next action; Step out from inside the function and Animate stop on the resumption. In the flowchart the block is highlighted without the tip of the incoming arrow, with the sign “↩” at the bottom right, like the “↩” row of the table; the strip at the top of the flowchart says so, for example “The function “fatt” returned 1: paused partway through “Assignment: f ← n * fatt(n - 1)” (action 11).”. With two calls in the same expression, like `double(1) + triple(2)`, the run stops after each one, and from the first resumption Step runs the whole second call, while Step in enters it. Run and breakpoints do not stop on the resumption.

At the top of the run panel, **Where you are** tells the calls in progress, for example “Main program › leggi_numero”: a click on a name shows that tab, on the block of the call.

With the mouse pointer on the name of a data item you read its type and value also inside a procedure or a function in progress; for a parameter by reference or an output parameter an extra line tells which data item it is: “Output: it is “n” of “Main program”” (for a *ref*, “By reference: …”). A read inside a procedure asks for the value with the name written in the block (“Value of “numero””) and, next to it, tells which data item of whoever calls receives it.

The same holds for the name of a **called function** in a block: during the run, with the mouse pointer on its name a box says “greeting(…)”, the type of the result and the value it returned in the last execution of that block; before the call ends there, “It has not returned a value here yet”. If the block calls it several times, the values are all there, in the order in which the calls end (“Call 1”, “Call 2”). This way you see the value the block works on: in `write greeting("Bo")[6]` the box shows “Hello Bo”, from which the block takes the character `B`.

### The trace table with procedures and functions

The table stays a single one, with one row per action also inside the calls:

- the columns are **in groups**: those of the main program, then “Condition” and “Writes”, then a group for each procedure or function, with its name at the top; the cells of a group are empty when that procedure is not in progress;
- a click on the name of a group closes it into a narrow column, with “⋯” where the procedure is in progress, colored where one of its data items changes; another click reopens it, and a closed group stays closed in the following runs too;
- the rows of each call **level** have a different background (light blue, teal, lilac, pink, then light blue again); the rows of the main program have none;
- the call is a row, “↪ leggi_numero(out n)”, and the end of a function is the row “Returns …”; when a function is called inside an expression, after the return a row “↩ …” resumes the block of whoever calls, with the outcome of the condition, what is written or the data item changed, and at the end the value the function returned: “↩ write s, " ", greeting("Bo")[6] ↵  (greeting → Hello Bo)”, for an array the elements in a row, “(doubles → 14 · 8 · 18)”. The value is in the CSV too.

The exported CSV has all the columns, also those of a closed group. In the generated code, during a call, the lines of the calls in progress at the levels above are marked too, each with the background of its level and a small bar on the left.

### A procedure or a function on its own, and its test cases

A procedure or a function can be tested **on its own**, before using it in the program: F5 on its tab. The parameters are asked in the console one at a time, like reads; next to the first element of an array the “To every element” button gives the same value to all of them. An output parameter is not asked: it starts without a value anyway. At the end the console writes the result: “→ true” for what a function returns, and for an array one line per element, “→ [0] = 4”; for a procedure, “numero = 4” for each parameter by reference or output parameter. Before these lines the console always goes to a new line: the results start on a new line, and if the procedure had already gone to a new line, or has written nothing, you see an empty line. These lines are the same in every language.

The **test cases of a procedure or of a function** are in the “Test cases” tab when its tab is shown, and they are like those of the program: a new case already has an input for each parameter that is asked, in order, followed by the reads; the expected output is what it writes, then “→ value” or “name = value”. For `valido`: the input `7` and the expected `→ true`, or `11` and `→ false`. They run like the others, one at a time or all together, with their dot. A case written with an earlier version, which gave a parameter by reference the input “no value”, now stops on the error of the *ref* without a value; in the fields of the case the “no value” box is still there on that input, so that it can be removed.

When a program (or a procedure) calls a procedure that reads into one of its working data items, or into one of its parameters by value, the values of those reads go there too: in the fields of a case the choice of the data item of an input has, after the data of the tab, a group **Working data of leggi** for each called procedure. If that data item changes name, the inputs of the cases follow it, except when another data item with the same name, in another called procedure, also receives a read: then the inputs stay as they were, and a message says so and suggests choosing the new name in the test case, where the value belonged to the renamed data item.

The name of a case of the program can contain “/” (“marks 6/7”), but it cannot be the name of a procedure or function followed by “/” and the name of one of its cases (`valido/sette`): it would be mistaken for that case, and the field says so. A file that already has such a name opens all the same.

### The generated code

In the code, procedures and functions come after the main program. In the pseudocode they are `PROCEDURE leggi_numero(out numero: integer)` and `FUNCTION boolean ← valido(voto: integer)`, which ends with `RETURNS …`, and the call of a procedure is `CALL leggi_numero(out n)`; a string or array result is written with the words of the data view, `FUNCTION array of 3 integers ← doubles(…)`. Python has no parameters by reference: a procedure returns the values of its parameters by reference and output parameters, and whoever calls it assigns them again; an output parameter is not even passed (`n = leggi_numero()`). TypeScript does the same; with more values the call is `[v, n] = conta(v);`. In C a parameter by reference or an output parameter is a pointer (`void leggi_numero(int *numero)`, called with `leggi_numero(&n)`). An array passed by value is copied at the beginning of the called procedure, in Python, in C and in TypeScript, so that the copy is really a copy; a string only in C, because in Python and in TypeScript a string cannot be changed. For the same reason a function that returns an array gives in Python a new list (`return list(r)`) and in TypeScript a new array (`return Array.from(r);`); in C, which cannot return an array, the function returns a structure that contains it, and whoever calls it takes the array from it (`doubles(marks).v`; a string the same way, `.s`). The copy `others ← marks` is a real loop, one line for each of its parts, as in the expanded flowchart.

## 10. Recursion

A procedure or a function can call itself. The factorial of n is n times the factorial of n − 1, and the factorial of 1 is 1: the function “fatt” writes it exactly like that, `n * fatt(n - 1)`, and when `n <= 1` it returns 1 without calling itself any more. Every recursion has these two parts: the case in which the function no longer calls itself, and the call with a data item closer to that case. Each call in progress has its own data: while `fatt(3)` works, the `n` of `fatt(4)` is still 4 and waits for the result. Recursion can also go through other procedures or functions: “even” calls “odd”, which calls “even” again.

### Two examples

Among the supplied examples (§12), in the “Functions and procedures” group:

- **Factorial with recursion**: the main program reads `n`, computes `r ← fatt(n)` and writes `r`; the function “fatt” has an “If” with the condition `n <= 1`, and in the True branch `f ← 1`, in the False one `f ← n * fatt(n - 1)`; then it returns `f`. With 10 it writes 3628800;
- **Fibonacci sequence with recursion** reads `n` and writes the first n Fibonacci numbers, one per line: the function “fibonacci” calls itself twice, `fibonacci(n - 1) + fibonacci(n - 2)`, down to 0 and 1. Its test case “ventisei” stops: the work grows very fast with each number, and after 24 numbers it goes beyond a million actions.

AlgoDesign recognizes recursion by itself and says so, in the status bar and in the “Procedures and functions” list, under “called by”: “The function “fatt” calls itself”, or “The function “even” calls “odd”, which calls “even” again”. It is a piece of information, not an error. If the project has several recursions, the status bar tells the first and how many more there are (“, and 2 more recursions”); **Show the recursions** opens the list of all of them, above the bar, and **Hide the recursions** closes it.

### Running step by step

Each call in progress is a **level**. Step in (F11) on `fatt(n - 1)` goes down one level; Step out (Shift+F11) goes up one, stopping partway through `f ← n * fatt(n - 1)`, on the resumption (§9).

- **Where you are** tells all the calls in progress up to seven levels; with more levels it shows the first two, “… 496 calls …” and the last three. A click on “…” opens the list “The other calls”, an item per level (“Level 37: fatt”), and an item shows that call.
- In the **trace table** the group of “fatt” shows the data of the call of the action in progress, the deepest one.
- With the mouse pointer on the name of a data item you read the value of the call of the action in progress. Choosing a level in “Where you are”, you read that of the chosen level, with the line “Call at level 37 of 500”, until the run takes another action. For a parameter by reference the line also tells the level: “By reference: it is “x” of “down” at level 3”.

### When the recursion does not end

If the case that stops the recursion is missing, or if the call does not get closer to it, the calls never end. Each call in progress takes a place on the **call stack**, which has 500 places unless the project Properties give another number, from 5 to 500: AlgoDesign stops the run on the call that no longer fits, with “The procedure or function has been called 500 times without any call ending.”, with the number of the project. With few places the end is seen at once even with **Step**: the example “Recursion without an exit” has 10. The generated code uses the same number. The stack also keeps the data of each call in progress, and for those it has 256 KB: when each call receives copies of large arrays or strings, or gets them from the functions it calls, the run stops sooner, with “The data of the calls in progress no longer fit on the stack.”. A procedure that does not change the array it receives can take it by reference (*ref*), and then the calls do not make a copy each. Only the calls of the procedures and functions that call themselves, directly or through others, count: a program without recursion does not have these limits. A job that is too long, like the Fibonacci sequence with a large number, stops instead after a million actions, like a loop that does not end.

### The generated code

In the pseudocode, in Python and in TypeScript the call stays `fatt(n - 1)`; in C it has an extra first argument, the line of the call: `fatt(__LINE__, n - 1)`. Unlike the other errors of §8, the generated code does check these two limits: the Python, the C and the TypeScript count the calls in progress like AlgoDesign and stop at the same point, with the same sentence and the line of the call.

## 11. Libraries: importing procedures and functions

A well-written procedure or function is useful in several programs: `leggi_numero`, `valido`, a sort. Instead of writing it again, you **import** it: AlgoDesign copies part of another project into the open one. Afterwards, the copy belongs to the project: if the other one changes, the project does not.

### A library

A **library** is a project like the others, an `.algo` file, which collects procedures and functions to be used elsewhere (its main program can be empty, or test them). It is told apart by a mark, which is set with the box **It is a library** in the “Properties” window, under the notes, or with the command **Save as library…** of the Project menu, which ticks the box and saves with a name (starting from the libraries folder, if there is one). “Save” and “Save as” leave the mark as it is; it is removed from the box. The mark only says where the library is: procedures and functions can be imported from any project, marked or not.

### Importing

From the Project menu, **Import procedures and functions…** opens the import window (**Import…** in the “Procedures and functions…” window does the same). At the top you choose where from:

- from the **libraries folder**, divided into groups like that of the examples (§12), with the search at the top: **Choose** next to a library;
- or with **From another file…** from any project on the disk. When the folder has no libraries the window only says “Choose the project to copy procedures and functions from: the copy belongs to this project, if the other one changes this one does not.” and has the single button **Choose the file…**; the folder, the group and “Add the open project” are behind **More options ▼**.

Below, **What to import** lists the procedures and functions of the chosen project, each with its tick (**Change** goes back to choosing the project). If two have the same name, the second stays in the list turned off, with “Another one above has the same name: only that one is imported.” below it. Ticking one, **What goes into the project** tells what goes in and why: with it also go in the procedures and functions it calls, even through others (“Goes in: … calls it.”), and the shared constants they use (“Goes in: … uses it.”). What is already in the program, identical, does not go in again. The main program of the chosen project and its test cases never go in.

If the program already has a procedure, a function or a shared constant with the same name but different, the summary says so and asks what to do:

- **Rename the imported one** (the initial choice): it goes in with a new name, suggested with `_2` at the end and changeable; inside what is imported, the new name takes the place of the old one;
- **Replace the one in the program**: it goes in instead of the one that was there, and the program's calls go to it. The summary warns if it has another heading (then the calls will need fixing), and says that the test cases of the one in the program are deleted, and that the program's results may change (also for a constant);
- **Do not import it: use the one in the program**: if it has another heading, the summary warns that the calls in what is imported will need fixing.

If after the import the program had errors it did not have before (for example a call with the wrong arguments), the summary says so below: the test cases do not run until you fix them. “Import” stays active: you can import and fix afterwards.

When test cases go in and the chosen project has in its Properties an option different from the program's (the decimal digits of reals, the fill character or the places of the call stack), the summary has a line for each one, with the two values: an imported case may give a result different from expected, and you fix its expected output, or the option in the Properties. The options of the program stay its own.

If the name already belongs to a data item or to another kind (an imported function named like a data item of the program), it can only be renamed. The box **with their test cases**, ticked at first, also brings the test cases of what goes in.

**Import** does everything in a single step: **Undo** (Ctrl+Z) removes everything that went in. When nothing goes in, because everything is already in the program, the summary says so and “Import” stays off. What goes in is added at the end of the list of procedures and functions; breakpoints do not go in.

### The libraries folder

The libraries folder is chosen in the Settings, “General” tab (§14): for example a folder shared with the class. At first it sits next to the examples folder, and it does not exist until the first library goes in; AlgoDesign does not supply any. A project marked as a library goes in with **Add the open project**, at the bottom of the import window (behind “More options ▼” while the folder has no libraries), in the group chosen next to it (“My libraries”, another group that exists, or a new one with “New group…”); if the file name is already used, the new file becomes “Name (2).algo”. With a project that is not marked the command is off, and the line next to it says to tick “It is a library” in the Properties. Libraries are not deleted from the window: they are deleted from the folder, with the system.

## 12. The examples

From the **Project** menu, or from the **Help** menu, **Examples…** opens the examples window: the projects of a folder, divided into **groups**, one for each of its subfolders. At the first start the folder receives twelve examples supplied with AlgoDesign, in three groups (the data, procedures and functions inside them have Italian names: a project does not change with the interface language):

- **First steps**: “Average of marks”, “Even or odd”, “First square over 20”, “Factorial of 13”;
- **For and For each loops**: “Average of marks with For loops”, “Word backwards”;
- **Functions and procedures**: “Average of marks with functions”, “A procedure receives copies”, “A function that calls another”, “Factorial with recursion”, “Fibonacci sequence with recursion”, “Recursion without an exit”.

A group is opened and closed with a click on its name; the **search** at the top finds an example by its name or its description. **Open** opens a copy of it, as a new project, and the example's file stays as it is: to keep your changes use “Save as”. At the bottom of the window, the line “Copy the open project to the examples, to find it here, in the group” with the list of groups (“My examples”, or a new one with “New group…”) and the **Copy** button puts a copy of it among the examples (the project's file stays where it is). The **⋯** at the end of the row of an example opens its menu: **Show in folder** opens the example's folder in the file manager (on Windows and on the Mac with the file already selected), **Delete** deletes the example. **Delete the group** deletes a group you created, with its examples (not the groups of the supplied examples). Deleting an example and deleting a group both ask first. With many examples the list scrolls and the commands of the window stay in place. **Restore the supplied examples** puts back the original ones, each in its group.

In a folder used by an earlier version, the supplied examples move by themselves into their groups, your files stay where they are, and the new examples arrive with “Restore the supplied examples”. The folder is chosen in the Settings, “General” tab (§14), next to the libraries one: for example a folder shared with the class.

From the **Help** menu, **Student guide** (also with the **F1** key) opens this guide in a window on the right, in the language of the interface: on the left the chapters (a click leads to the chapter, and while the text scrolls the chapter being read is marked), on the right the text, with the search above it (a word, then Enter to go to the next one). **Getting started** opens it at §3, the first project step by step. The window stays open while you work: the app and its keys still work, and if the language changes the guide changes with it, staying on the same chapter; the small bar with the run commands, if the guide opens over it, moves to the left. It closes with “Close”, next to the title, or with Esc, and when opened again it goes back to where it was. Finally, **About AlgoDesign** tells the version, its date and the licenses. The two items left in the menu, to record the runs and to report a malfunction, are in §15.

## 13. Printing and exporting

The project can be printed on paper or to a PDF, and the flowchart can be exported as an image or as a PDF, to put in a report or a presentation. The two commands are in the **Project** menu; during a run they are there in pause, not while the program goes on (nor during “Run all”).

### Printing

**Print…** (Ctrl+P) opens the “Print” window. At the top you choose **Which procedures and functions**: **All**, or **Only the one shown**, that is the one of the open tab. With “All”, the box **Each procedure and function on a new sheet** makes each one start on a sheet of its own. Below are the parts to print, in the order in which they come out, each with its box:

- **Project**: the name, the author, the description and the notes;
- **Data**: the tables of the data view, with at the top a table for each record of the project, with its fields and their type;
- **Flowchart**: behind **More options ▼**, with **Fit to the page** each flowchart stays on one page, even if the text gets small; otherwise the **Minimum size of the flowchart text**, from 6 to 12 pt (8 at first; it is the size of the letters, as in Word), decides when a flowchart goes on more pages: to keep the text from going below that size, the flowchart goes on more pages. A flowchart too wide for the page is printed with smaller text; the window says how small. In pause, **With the execution marks** also prints the current block and the breakpoints;
- **Code in**, with the menu of the languages turned on in the Settings next to it (§14): the generated code, on portrait or landscape sheets;
- **Flowchart and code side by side**: instead of the flowchart and the code, on landscape sheets, the flowchart on the left and the code on the right, in the language chosen next to “Code in”. Choosing it also ticks “Flowchart” and “Code in”; if you untick one of the two, it is unticked too. Python, C and TypeScript end with the **Support functions**, at the bottom, with the code only;
- **Test cases**: for each case the name, the description, the values the program reads and the expected output.

At first only the **Flowchart** is chosen: the other parts are ticked as needed. The code, if you tick it, is in the language of the tab shown in the code panel. If the program cannot be written in the chosen language, or if the project has errors, the list of what must be changed is printed instead of the code. Further down you choose the colors (in color, in shades of gray, in black and white) and what goes in the footer (the page number, the date and time). Each sheet has at the top the name of the project and that of the part. The choices stay until AlgoDesign is closed.

### A PDF

**Print…**, at the bottom of the window, opens the Edge print window, the Windows component that draws the AlgoDesign window: there you choose the printer and see the sheets as they will come out. To get a PDF choose the destination **Save as PDF**, then **Save**: in the Windows window the proposed name is that of the project. On the sheets there are only the AlgoDesign header and footer, not the date, the title and the address that Edge adds to web pages.

**On Linux** **Print…** opens the print window of the system. To get a PDF choose the destination **Print to File**: the proposed name is that of the project. Then click **Print**. The sheets are the same as on Windows, and each one is already portrait or landscape: it is not chosen there. A flowchart that shrinks to fit the sheet may have slightly smaller text, because the system font is different.

**On the Mac** **Print…** opens the print window of macOS: to get a PDF click **“PDF”**, and the proposed name is that of the project. The sheets are the same as on Windows; a flowchart that shrinks to fit the sheet may have slightly smaller text, because the system font is different (§16).

When the PDF is saved, the message at the bottom tells the file name and the folder (“PDF saved to “grade average.pdf”, in the folder “C:\Documents”.”), with **Show in folder** next to it (§3). If the sheets cannot be prepared, AlgoDesign says so and **Try again…** opens the “Print” window again, with the same choices. On Linux it does so also when the PDF was not saved or the printer did not receive the sheets.

### Exporting the flowchart

**Export the flowchart (image or PDF)…** exports the flowchart of the tab shown. The window says which flowchart it is and lets you choose the **Format**, **PNG (image)**, **SVG (always sharp)** or **PDF (document)**, which is the one at first, the **Colors** (in color, in shades of gray, in black and white) and the **Transparent background**; without the box the background is white. **Export…** opens the system window to save, with the name of the project and, for a procedure or a function, its name in brackets: for example “media (leggi_numero).png”. The PNG is drawn at twice the size, so that it stays sharp; a large flowchart is reduced, because a PNG image has a limit: the message at the bottom says the size in pixels and suggests SVG. The SVG can be enlarged as much as you like without losing sharpness. The PDF puts the whole flowchart on one A4 sheet, portrait or landscape depending on its shape, ready to print; with **With the project name and the author** (ticked at first) a line at the top of the sheet gives the project name and the author, for example “average — Mario Rossi”. The sheet is white: for the PDF the transparent background cannot be chosen. For a PDF with the data, the test cases or the code too, use **Print…** and choose to save as PDF. In pause the image has the execution marks: the current block and the breakpoints. The choices stay until AlgoDesign is closed.

## 14. The Settings

The **Settings** button opens a window with six tabs; the choices apply after **Confirm** and stay after a restart:

- **General**, the first: the language (Italian or English; it can also be changed from the status bar, §2), right below it the **interface and text size** (further below), then the **languages of the generated code** (§8): a row for each language, with the box that gives it a tab in the code panel and the ↑ and ↓ buttons that move it up and down the list, which is the order of those tabs; at least one language stays on. Then the decimal separator (further below), the projected screen, for the whiteboard (further below), the look of the toolbar buttons and the run commands in a small bar above the flowchart, on the Mac the **scroll bars** (Always visible, the default, or Only while scrolling, as macOS shows them unless you choose otherwise), the “+” to add blocks (Large, the default, Small, or Only when the mouse pointer passes over the flowchart: they all appear as soon as the mouse pointer enters the flowchart), the libraries folder (§11) and the examples one (§12);
- **Appearance**, how the flowchart looks, in two parts: **Colors**, the flowchart colors (Soft, High contrast, Black and white) and the block colors (further below); **How the rules are drawn**, long conditions on one or two lines, the initial values shown in the flowchart below “Start” or hidden, and the initial value of an array in a list or with a single value, how the “For” and “For each” loops and their frame are drawn (§4), the copy of an array or a record by its name, compact or expanded (§4), the frame around the selected blocks (§3), the question in the Read block (§3);
- **Editing**: where the fields of a block are written (in a box next to the block or in a panel on the right) and those of a data item (in a card below the row or in every cell), whether “Add a record” is in the data view even without records (§5), when to ask for confirmation before deleting a data item, whether brackets and quotes close by themselves as you type (§3), whether to offer to save a run as a test case (§7, in the “Test cases” group), whether to offer to rerun after an error without typing the reads again (§6);
- **Limits**: the elements of an array, the characters of a string and the characters of an array of strings (elements × maximum length), which can only be lowered; and the places of the call stack a new project starts with, from 5 to 500, which each project then changes in its Properties (§10);
- **Trace table**: the “Last step” box while stepping (§6), how an array, a matrix and a table are shown (§5), what the CSV file has, the columns that stay in place, the cell separator of the CSV;
- **Console**: what a line that is too long does.

Every tab has the same height: when there are more items than fit, they scroll inside the tab, and **Confirm** and **Cancel** stay in view at the bottom, as in every window.

**The block colors.** In the “Appearance” tab, under “Flowchart colors”, the **Block colors** box has a row per kind: Start and end, Assignment, Procedure, Read, Write, If, Loops (the diamond of each loop), Comment and Frame of the loops. Each row has a sample block, drawn with the color it will have, and the hues to choose from: the first, **As in the set**, keeps the color of the set chosen above; then seventeen hues for the blocks (nine soft and eight deep) and eight for the line of the frame of the loops. A chosen hue holds with every set: changing the set it stays, and the other kinds take the colors of the new one. **All as in the set** brings every kind back to the color of the set. At first, in “Soft”, start and end are gray, the assignment mauve, the procedure sand, the read green, the write light blue, the “If” orange, the loops deep orange and the comment white; in “High contrast” the same colors are stronger. Yellow is not there: it is the color of the current block during the run.

**The interface and text size.** In the “General” tab, right below the language, the **Interface and text size** frame has three choices. **Whole interface** enlarges everything, the toolbar, the data, the flowchart, the trace table, the windows and the guide, in six steps: 100% (the default), 110%, 125%, 150%, 175% and 200%. The same steps can be chosen with the keys, without opening the Settings: **Ctrl +** enlarges by one step, **Ctrl −** shrinks by one step, **Ctrl 0** returns to 100%; and from the **Aa** button in the status bar, next to the language, which shows the chosen step and with a click shows the others (§2). **Text of the flowchart blocks** enlarges only the text inside the blocks, and leaves the lines and the distances as they are, so more blocks stay in view than with the flowchart zoom: **Normal**, the default, **Larger (×1.25)** or **Much larger (×1.5)**; at ×1.5 long conditions go on two lines more often. **Text spacing** puts letters, words and lines of the guide further apart, and the rows of the trace table and of the console: **Normal**, the default, **Wider** or **Much wider**, which also spaces out the letters of the table and of the console; it can also be chosen from the **Aa** button, which with spaced text shows a double arrow next to the step. The choices also apply with the projected screen (further below) and add up with it. Exported images, printouts, the PDF and the file do not change. With a large interface in a small window everything stays within reach: when the toolbar buttons no longer fit in their rows they show only the icon, and their name appears when the mouse pointer passes over them; the status bar goes on two lines and long menus, such as “Project”, scroll. On a small screen, such as the school lab laptop, at 200% the trace table shows two rows and the console one; at 150% they show five and three. With Windows high contrast the app uses the colors chosen by the system: the toolbar buttons that are on, the “▶” row and the changed cells of the trace table take the highlight color, and the pause strip has a border.

**The decimal separator.** In the “General” tab, below the language, the size and the languages of the code, **Decimal separator** says how the reals the program shows are written: in the console, in the trace table, in its CSV file and on the flowchart while running. **As the interface language**, the default, writes the point in English (`7.50`) and the comma in Italian; **Always the point** writes `7.50` in both languages; **Always the comma** writes `7,50`. The numbers written in the rules keep the point, as they are written (§3), and so does the generated code. In a Read of a real, and in test cases, you can write `7.5` or `7,5`; in the expected output of a test case the reals can be written with the point or with the comma. The generated code, instead, reads reals only with the point: in Python or in C an input `7,5` is an invalid value.

**The projected screen (whiteboard).** To explain a program on an interactive whiteboard or with a projector, in the “General” tab, in the **Whiteboard or projector** box, the box **Projected screen (whiteboard)** (off at first) makes the flowchart lines thicker and darker, with larger arrowheads, writes the text inside the shapes in bold and enlarges the text of the trace table, of the console and of the pause strip, also in bold; besides, **Fit to window** also enlarges beyond 100%, so that the flowchart fills the view. With the box on, the box **Black text on a lighter background** (off at first) appears, which in the flowchart writes the text in black and lightens the background of the shapes, and so does the choice **Text of the trace table and console**: **Larger (×1.25)**, the default, which keeps more columns in view, or **Much larger (×1.5)**, easier to read from the back of the classroom. The run column widens too, up to half the window, so that the data columns stay in view; if that is not enough, widen it further by dragging its edge. Exported images, printouts and the file do not change.

**The system's high contrast.** AlgoDesign follows the system's high contrast, with no choice in the Settings. On Windows, with the contrast themes (Windows Settings › Accessibility › Contrast themes), Windows chooses the colors. On the Mac, with **Increase contrast** (System Settings › Accessibility › Display), and on Linux, with **High Contrast** (Settings › Accessibility), AlgoDesign writes every text with the highest contrast and darkens the borders of buttons and fields, the lines of the tables and the separators; the flowchart, the printouts and the files stay the same. On Linux the change applies from the next time AlgoDesign is opened.

## 15. Reporting a malfunction

If AlgoDesign does something it should not, it can be reported so that it gets fixed. This is not the case of an error of the program, which the console stops and explains (§6).

1. Right after the malfunction, without pressing Stop, from the **Help** menu choose **Save to report a problem…**: the window says what the file contains, **Show the content ▼** shows its exact text and **Save…** writes it. The file is given to whoever helps you, for example the teacher, or attached to a report. If the app window has become the page “Something went wrong…”, the command is a button of the page.
2. If the malfunction can be repeated, choose **Turn on execution recording**, repeat what you did and save again: the second file is more detailed. The status bar says “Recording” and how many executions there are: the first is the last one made before turning it on, which counts too (“1 execution (the one just made)”); the runs are only in memory and are lost on closing. Attach the second file if the malfunction happened again, otherwise the first.
3. Open https://github.com/gilan65/AlgoDesign/issues/new, write what you did and what you expected and attach the file. AlgoDesign sends nothing on its own. A report is public, and the file contains the project: read it first.

The whole path is in the guide to reporting a malfunction, `GUIDE-TO-REPORTING-A-MALFUNCTION.md`, which in the package is in the `guide` folder, in the repository in the `docs` folder.

## 16. On the Mac

On the Mac AlgoDesign works the same way, with the Mac keys. With the mouse pointer on a button, the hint already writes the Mac key: for example “Save (⌘S)”. How to download it, how to open it the first time and what stays on the Mac is told by the `ALGODESIGN-FOR-MAC.md` file, in the downloaded file, further down in the window with the steps.

### The keys

| On Windows and Linux | On the Mac | What it does |
|---|---|---|
| Ctrl+N, Ctrl+O, Ctrl+S | ⌘N, ⌘O, ⌘S | New, Open, Save |
| Ctrl+Shift+S | ⇧⌘S | Save as |
| Ctrl+P | ⌘P | Print |
| Ctrl+Z | ⌘Z | Undo |
| Ctrl+Y | ⇧⌘Z (also ⌘Y) | Redo |
| Ctrl+X, Ctrl+C, Ctrl+V | ⌘X, ⌘C, ⌘V | Cut, Copy, Paste |
| Del | ⌫ | Deletes the chosen block, data item or case |
| Ctrl+Enter | ⌘↩ | Confirms the fields of a test case, also from the expected output |
| F5, Shift+F5 | fn+F5, fn+⇧F5 | Run, Stop |
| F10, F9 | fn+F6, fn+F8 | Step, Pause here |
| F11, Shift+F11 | fn+F7, fn+⇧F7 | Step in, Step out |
| Shift+F9 | fn+⇧F8 | The box with the data of the chosen block, during the run (§5) |
| F1 | fn+F1 | The student guide |
| Ctrl +, Ctrl −, Ctrl 0 | ⌘+, ⌘−, ⌘0 | The whole interface one step larger or smaller, or back to 100% (§14) |
| the Menu key, or Shift+F10 | the right button, or Ctrl+click | the menu of a block, a data item, a case, a column, a procedure or a function |

On Mac keyboards the keys F1…F12 control brightness, volume and the like: to use them as function keys you hold down **fn**. F9, F10 and F11 macOS keeps for itself even with **fn** (they move the windows and show the desktop): this is why Step, Pause here, Step in and Step out have other keys on the Mac. The buttons of the bar do the same things and always work.

**Tab** moves only between the fields, and skips the buttons, until “Keyboard navigation” is turned on in System Settings, “Keyboard”: it is a choice of macOS, which holds for all apps.

### The menu at the top of the screen

The Mac menu bar has three menus in the language of AlgoDesign: **AlgoDesign** (About AlgoDesign, Settings… ⌘, and Quit AlgoDesign ⌘Q), **Edit** (Undo, Redo, Cut, Copy, Paste and Select All, for the text of the fields) and **Window**. The other commands are in the bar inside the window. If there are unsaved changes, quitting with ⌘Q, from the menu or from the Dock, AlgoDesign asks what to do, as when the window is closed; shutting down the Mac sends the same request.

### Opening a project at startup

Once AlgoDesign has been opened the first time, a `.algo` file opens with a double-click in the Finder, with right-click › “Open With” › AlgoDesign, or by dragging it onto the icon of the app: with the app closed AlgoDesign starts with that project, with the app already open it opens it as **Open** does. If the double-click opens another app, for example another copy of AlgoDesign, choose the right one with “Open With”. From the Terminal too, in the folder of the file, you type the path of the program inside the app, followed by the file in quotes if it has spaces; for example, with the app moved to Applications: `/Applications/AlgoDesign.app/Contents/MacOS/algodesign "grade average.algo"`. The first time the Terminal reads a file in the Documents folder, or in Downloads, macOS asks permission (“"Terminal" would like to access files in your Downloads folder”), and you choose “Allow”, or “OK”.

### The first time

For the Mac you download the file ending in `.dmg`. Double-clicking the downloaded file opens a small window at the top left with the steps, and there you double-click AlgoDesign (without dragging it). AlgoDesign is not signed by Apple, and at the first start macOS blocks it: from macOS 15 on, the window is “AlgoDesign” Not Opened, on macOS 13 and 14 that “AlgoDesign” cannot be opened, and you choose **“Done”** (or **“OK”**). On macOS 13 and 14 the window talks about updating the software: nothing needs updating. Then, from the Apple menu (the apple at the top left), in System Settings, type “security” in the Search field and click “Security settings”, the one with “Privacy & Security” underneath, which opens the “Security” section; there click **“Open Anyway”**. If the Mac asks for confirmation, **“Open Anyway”** again; then type the name and password of whoever manages the Mac and, if **“Open”** appears, click it. If “Open Anyway” is no longer there in the Settings, double-click AlgoDesign in the window with the steps again. ⚠️ If a window offers **“Move to Trash”** (it happens with the zip, or with the app dragged out), never choose it, because the app would end up in the Trash; if it has already happened, open the Trash, right-click AlgoDesign, choose “Put Back” and start again. The command-line tool is unblocked the same way, with the **“Allow Anyway”** button. The `ALGODESIGN-FOR-MAC.md` file has the same steps, one by one.

Opened from the downloaded file, AlgoDesign offers at the top of its window to put itself among your apps: with **“Copy to Applications and reopen”** it copies itself into the Applications folder and reopens from there. **Next time** open it from the Applications folder, from the Dock or with Spotlight (⌘ Space, then type AlgoDesign), not from the downloaded file: opened again from that file after a restart, macOS blocks it again and asks for the password. If you do not manage the Mac, it is in the Applications folder of your user, which the Finder does not show among the Applications: open it with Spotlight. An earlier version used from a folder, for example from the zip extracted in Downloads, should be moved to the Trash: with more copies on the Mac, Spotlight may open the old one.

### Printing

**Print…** opens the print window of macOS. To get a PDF click **“PDF”**: the proposed name is that of the project. The sheets are the same as on Windows. In the thumbnails of that window a landscape sheet is shown smaller inside a portrait one: on paper and in the PDF it is landscape. From macOS 15 on, at the first print, macOS asks whether AlgoDesign may find devices on the local networks, because the print window also looks for network printers: allowing it is needed for one of these, for a PDF it is enough not to allow it.

### Where the data stay

The preferences, the examples and the data of the window are in the user's Library, in four places with the name `io.github.gilan65.algodesign`. To remove them, in the Finder choose “Go”, “Go to Folder…”, type `~/Library` and move to the Trash `Application Support/io.github.gilan65.algodesign`, `Caches/io.github.gilan65.algodesign`, `WebKit/io.github.gilan65.algodesign` and `Preferences/io.github.gilan65.algodesign.plist`.

How to download and start the application is in the `README.md` file; on Linux also in the `ALGODESIGN-FOR-LINUX.md` file, on the Mac in the `ALGODESIGN-FOR-MAC.md` file, next to the application (further down in the window with the steps).

## 17. License of this guide

This guide is by Giuseppe Lancellotti and is released under the Creative Commons Attribution 4.0 International license (CC BY 4.0): it can be copied, distributed and modified, also for commercial purposes, crediting the author and the license. The full text of the license is in the `LICENSE-DOCS` file.
