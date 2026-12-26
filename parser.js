const validChars = /[^'"_^=!*><#?|:~;+-]/g;
const validOperands = new Set(["'_", "'^", '"_', '"^']);
const validOperators = new Set(["=", "!"]);
const validTargets = new Set(["'", '"', "*"]);

export function parseCode(rawSource) {
    const rawStatements = rawSource.split(";");
    let currentLineNum = 1;
    const instructions = [];

    for (let i = 0; i < rawStatements.length; i++) {
        const rawChunk = rawStatements[i];
        const cleanLine = rawChunk.replace(validChars, "");
        const lineNum = currentLineNum;

        currentLineNum += (rawChunk.match(/\n/g) || []).length;

        if (!cleanLine) continue;

        const displaySnippet = `${rawChunk.trim()};`;

        if (i === rawStatements.length - 1) {
            throw new SyntaxError(`Missing semicolon ';' at the end of statement at line ${lineNum}: "${rawChunk.trim()}"`);
        }

        const colonIdx = cleanLine.indexOf(":");
        const tildeIdx = cleanLine.indexOf("~");

        if (colonIdx === -1 || tildeIdx === -1 || tildeIdx < colonIdx) {
            throw new SyntaxError(`Invalid instruction format at line ${lineNum}: "${displaySnippet}"`);
        }

        const colonCount = (cleanLine.match(/:/g) || []).length;
        const tildeCount = (cleanLine.match(/~/g) || []).length;

        if (colonCount > 1 || tildeCount > 1) {
            throw new SyntaxError(`Missing semicolon ';' between statements at line ${lineNum}: "${displaySnippet}"`);
        }

        const condition = cleanLine.slice(0, colonIdx);
        const target = cleanLine.slice(colonIdx + 1, tildeIdx);
        const actions = cleanLine.slice(tildeIdx + 1);

        if (!condition) {
            throw new SyntaxError(`Missing condition at line ${lineNum}: "${displaySnippet}"`);
        }

        const opA = condition.slice(0, 2);
        const operator = condition[2];
        const opB = condition.slice(3, 5);

        if (condition.length !== 5 || !validOperands.has(opA) || !validOperators.has(operator) || !validOperands.has(opB)) {
            throw new SyntaxError(`Invalid condition at line ${lineNum}: "${displaySnippet}"`);
        }

        if (!target) {
            throw new SyntaxError(`Missing target pointer at line ${lineNum}: "${displaySnippet}"`);
        }

        if (!validTargets.has(target)) {
            throw new SyntaxError(`Invalid target pointer "${target}" at line ${lineNum}: "${displaySnippet}"`);
        }

        if (!actions) {
            throw new SyntaxError(`Missing actions at line ${lineNum}: "${displaySnippet}"`);
        }

        if (/[^><#?|+-]/.test(actions)) {
            throw new SyntaxError(`Invalid action "${actions.replace(/[><#?|+-]/g, "")}" at line ${lineNum}: "${displaySnippet}"`);
        }

        if (target === "*" && /[^|]/.test(actions)) {
            throw new SyntaxError(`Wildcard target '*' at line ${lineNum} cannot execute pointer-dependent actions: "${actions.replace(/[|]/g, "")}"`);
        }

        instructions.push({
            opA,
            operator,
            opB,
            pIdx: target === "'" ? 0 : target === '"' ? 1 : null,
            actions
        });
    }

    return instructions;
}