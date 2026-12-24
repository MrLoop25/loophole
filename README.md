# loophole

**Loophole** is a minimalist, dual-pointer esoteric programming language (*esolang*) inspired by brainfuck, where **the entire program is an implicit infinite loop**. 

Every statement executes conditionally, and once the program counter reaches the final instruction, it seamlessly wraps back to the beginning—unless explicitly stopped by a halt instruction.

---

## Table of Contents
- [Features](#-features)
- [Installation & Usage](#-installation--usage)
- [Language Architecture](#-language-architecture)
- [Syntax & Instructions](#-syntax--instructions)
- [The Infinite Loop Trap (Easter Egg)](#-the-infinite-loop-trap-easter-egg)
- [Code Examples](#-code-examples)

---

## ✨ Features
- **Implicit Circular Execution:** No `while` or `for` keywords needed—your entire codebase loops endlessly by default.
- **Dual-Pointer Memory Model:** Navigate and manipulate an 8-bit (`0–255`) wrapping memory tape using two independent pointers (`'` and `"`).
- **Conditional Execution:** Every single line acts as an `if` guard comparing memory values or pointer positions.
- **Comment-Friendly:** Any character outside the valid instruction set is automatically ignored, allowing inline comments anywhere without special comment delimiters.

---

## 🚀 Installation & Usage

### Prerequisites
- [Node.js](https://nodejs.org) (v18 or higher recommended)

### Running a loophole Program
1. Save your loophole source code to a file (e.g., `program.lph`).
2. Run the interpreter via terminal:

```bash
node loophole.js program.lph
```

---

## 🧠 Language Architecture

1. **Memory Tape:** An unbounded array of 8-bit cells initialized to `0`. Values wrap around modulo 256 (`255 + 1 = 0`, `0 - 1 = 255`).
2. **Two Pointers:** 
   - Pointer `'` (Primary Pointer), starts at index `0`.
   - Pointer `"` (Secondary Pointer), starts at index `0`.
3. **Program Counter (`pc`):** Starts at line `0`, advances by `1` after each instruction, and wraps around to `0` (`pc = (pc + 1) % code.length`).

---

## 📖 Syntax & Instructions

Every instruction in loophole must follow this exact structure, terminated by a semicolon (`;`):

```text
<Condition> : <TargetPointer> ~ <Actions> ;
```

*(Whitespaces, newlines, and unrecognized characters are stripped automatically by the interpreter.)*

### 1. Condition Operands (2 characters)
Used on both sides of the comparison operator:

| Symbol | Meaning |
| :--- | :--- |
| `'_` | **Value** stored at Pointer `'` (`memory[pointer[']]`) |
| `'^` | **Position** (index) of Pointer `'` (`pointer[']`) |
| `"_` | **Value** stored at Pointer `"` (`memory[pointer["]]`) |
| `"^` | **Position** (index) of Pointer `"` (`pointer["]`) |

### 2. Comparison Operators (1 character)

| Operator | Meaning |
| :--- | :--- |
| `=` | Equal to (`===`) |
| `!` | Not equal to (`!==`) |

### 3. Target Pointer (1 character)
Specifies which pointer the actions will apply to:
- `'` — Apply actions to Pointer `'`
- `"` — Apply actions to Pointer `"`
- `*` — Wildcard target for pointer-independent actions (such as `|`)

### 4. Action Characters
Executed sequentially from left to right **only if** the condition evaluates to `true`:

| Action | Description |
| :--- | :--- |
| `>` | Move the target pointer right (`pointer + 1`) |
| `<` | Move the target pointer left (`pointer - 1`) |
| `+` | Increment the cell value at the target pointer by `1` (wraps at 255) |
| `-` | Decrement the cell value at the target pointer by `1` (wraps at 0) |
| `#` | Print the cell value at the target pointer as an **ASCII character** |
| `?` | Read **1 byte** from standard input (`stdin`) into the cell at the target pointer |
| `\|` | **Halt** execution immediately and exit the program |

---

## ⚠️ The Infinite Loop Trap (Easter Egg)

Because loophole loops forever by design, forgetting to include a halt (`|`) instruction anywhere in your file will trigger a safety prompt before execution:

```text
Warning: Your code lacks a halt (|) and will run indefinitely.
Continue? [Y/n]
```

- Answering **`Y`** unleashes the infinite loop (complete with a custom message if you also forgot to include `#` for output).
- Answering anything else safely aborts the interpreter.
- Press `Ctrl + C` at any time to force-quit an endless program.

---

## 💻 Code Examples

### 1. Cat Program (Echo Input Forever)
Reads characters from user input one by one and echoes them back to the terminal indefinitely:
```text
'_ = '_ : '~ ? #;
```

### 2. Print `"HI"` and Exit
Sets cell `0` to ASCII `72` (`H`) using pointer `"` as a counter, prints it, increments to `73` (`I`), prints it, and halts:
```text
"^ = '_ : "~ > > > > > > > >;
"_ ! "^ : "~ + + + + + + + + +;
'_ ! "_ : '~ + + + + + + + +;
'_ = "_ : '~ # + # |;
```
*(Note: Because line 1 checks `"^ = '_`, once `'_` becomes non-zero on the first pass, line 1 will never trigger again on subsequent loop cycles!)*

### 3. Truth-Machine
Reads a single digit (`'0'` = ASCII 48, `'1'` = ASCII 49). If `'0'`, prints `0` and halts. If `'1'`, prints `1` forever:
```text
'_ = '_ : '~ ?;
"^ = '_ : "~ > > > > > > > > > > > > > > > > > > > > > > > > > > > > > > > > > > > > > > > > > > > > > > > >;
'_ = "^ : '~ # |;
'_ ! "^ : '~ #;
```
*(Hint: Since `'1'` requires an infinite loop, the interpreter's missing-halt warning won't trigger because `|` exists on line 3—making it a genuine Truth-machine!)*

## 📄 License
This project is licensed under the [MIT License](LICENSE).