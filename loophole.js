#!/usr/bin/env node
import fs from "node:fs";
import process from "node:process";
import { parseCode } from "./parser.js";
import { readByte, askContinue } from "./io.js";

const filePath = process.argv[2];

if (!filePath) {
    console.error("SyntaxError: command must follow this format 'node loophole.js <loophole_code_file>'");
    process.exit(1);
}

let instructions = [];
try {
    const rawSource = fs.readFileSync(filePath, "utf-8");
    instructions = parseCode(rawSource);
} catch (err) {
    console.error(err instanceof SyntaxError ? err.message : `Failed to read file: ${err.message}`);
    process.exit(1);
}

if (instructions.length === 0) {
    process.exit(0);
}

const memory = [];
const pointer = [0, 0];
let pc = 0;

function getOperandValue(operand) {
    switch (operand) {
        case "'_": return memory[pointer[0]] || 0;
        case "'^": return pointer[0];
        case '"_': return memory[pointer[1]] || 0;
        case '"^': return pointer[1];
        default: return 0;
    }
}

function evaluateCondition({ opA, operator, opB }) {
    const valA = getOperandValue(opA);
    const valB = getOperandValue(opB);
    return operator === "=" ? valA === valB : valA !== valB;
}

const hasHalt = instructions.some((inst) => inst.actions.includes("|"));
const hasOutput = instructions.some((inst) => inst.actions.includes("#"));

if (!hasHalt) {
    await askContinue(hasOutput);
}

while (true) {
    const current = instructions[pc];

    if (evaluateCondition(current)) {
        const { pIdx, actions } = current;

        for (const act of actions) {
            switch (act) {
                case ">":
                    pointer[pIdx]++;
                    break;
                case "<":
                    pointer[pIdx] = Math.max(0, pointer[pIdx] - 1);
                    break;
                case "+":
                    memory[pointer[pIdx]] = ((memory[pointer[pIdx]] ?? 0) + 1) & 0xFF;
                    break;
                case "-":
                    memory[pointer[pIdx]] = ((memory[pointer[pIdx]] ?? 0) - 1) & 0xFF;
                    break;
                case "#":
                    process.stdout.write(String.fromCharCode(memory[pointer[pIdx]] || 0));
                    break;
                case "?":
                    memory[pointer[pIdx]] = await readByte();
                    break;
                case "|":
                    console.log();
                    process.exit(0);
            }
        }
    }

    pc = (pc + 1) % instructions.length;
}