import process from "node:process";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const inputQueue = [];

export function readByte() {
    if (inputQueue.length > 0) {
        return Promise.resolve(inputQueue.shift());
    }
    return new Promise((resolve) => {
        process.stdin.resume();
        process.stdin.once("data", (chunk) => {
            process.stdin.pause();
            for (const byte of chunk) {
                if (byte === 13) continue; // Abaikan '\r' agar Enter = 10
                inputQueue.push(byte);
            }
            resolve(inputQueue.length > 0 ? inputQueue.shift() : 0);
        });
        process.stdin.once("end", () => resolve(0));
    });
}

async function readLine() {
    let line = "";
    while (true) {
        const byte = await readByte();
        if (byte === 0 || byte === 10) break;
        line += String.fromCharCode(byte);
    }
    return line;
}

export async function askContinue(hasOutput) {
    process.stdout.write("Warning: Your code lacks a halt (|) and will run indefinitely.\nContinue? [Y/n]\n");
    const answer = await readLine();

    if (answer.trim().toUpperCase() === "Y") {
        console.log("Yay, now your code runs endlessly :)");
        await sleep(2500);
        if (!hasOutput) {
            console.log("Oh, it looks like you don't have an stdout function, so there's no spam ¯\\_(ツ)_/¯");
        }
        return;
    }
    process.exit(0);
}
