# loophole

**loophole** is a dual-pointer esoteric programming language created by [MrLoop25](https://github.com) in 2026, inspired by brainfuck. Code runs sequentially from top to bottom and wraps around to the first line after reaching the bottom, executing every statement conditionally.

## Table of Contents
- [Installation & Usage](#installation--usage)
- [Architecture](#architecture)
- [Syntax](#syntax)
- [Infinite Loop Reminder](#infinite-loop-reminder)
- [Examples](#examples)
- [License](#license)

## Installation & Usage
Requires [Node.js](https://nodejs.org) (v18 or higher). Save your code to a `.lph` file (e.g., `program.lph`) and run:

```bash
node loophole.js program.lph
```

## Architecture
- **Memory Tape:** An infinite array of 8-bit unsigned cells (`0–255`) supporting overflow and underflow wrapping.
- **Dual Pointers:** Two independent pointers—`'` (Pointer 1) and `"` (Pointer 2)—sharing the same memory tape, both starting at index `0`. Moving left (`<`) at index `0` leaves the pointer at `0`.
- **Circular Execution:** Execution wraps back to the top after the last line, looping infinitely unless stopped by `|`.

## Syntax

Each command ends with `;` and follows this layout:

```text
<Condition> : <TargetPointer> ~ <Actions> ;
```

**Comments & Formatting:** Only 17 characters (`' " _ ^ = ! * > < # ? | : ~ ; + -`) are read by the parser. Any other character (spaces, tabs, newlines, letters) is stripped out automatically, letting you indent freely or write inline comments without those 17 symbols.

### Operands, Operators & Targets
- **Operands:** `'_` (cell value at `'`), `'^` (index of `'`), `"_` (cell value at `"`), `"^` (index of `"`).
- **Operators:** `=` (equal) and `!` (not equal).
- **Targets:** `'` (Pointer 1), `"` (Pointer 2), or `*` (wildcard for pointer-free actions such as `|`).

### Actions
- `>` — Shift pointer right (+1)
- `<` — Shift pointer left (-1, stops at 0)
- `+` — Add 1 to cell (wraps after 255)
- `-` — Subtract 1 from cell (wraps below 0)
- `#` — Output cell byte as ASCII text
- `?` — Read 1 byte from stdin into cell
- `|` — Stop execution and exit immediately

## Infinite Loop Reminder
If your file lacks `|`, the runtime prompts you before looping forever:

```text
Warning: Your code lacks a halt (|) and will run indefinitely.
Continue? [Y/n]
```

Type `Y` to proceed (an extra note appears if `#` is also absent), or anything else to quit. Use `CTRL + C` anytime to stop a running loop.

## Examples

### Cat Program
```text
'_ = '_ : '~ ? #;
```

### Print "HI"
```text
"^ = '_ : "~ >>>>> >>>;
"_ ! "^ : "~ +;
'_ ! "^ : '~ +++++ ++++;
"_ = "^ : '~ # + # |;
```

### Truth-Machine
```text
'_ = "^ : '~ ?;
"^ = '^ : "~ >>>>> >>>>> >>>>> >>>>> >>>>> >>>>> >>>>> >>>>> >>>>> >>>;
'_ = "^ : '~ # |;
'_ ! "^ : '~ #;
```

## License
Released under the [MIT License](LICENSE).
