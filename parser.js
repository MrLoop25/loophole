const VALID_CHARS_REGEX = /[^'"_^=!*><#?|:~;+-]/g;
const VALID_OPERANDS = new Set(["'_", "'^", '"_', '"^']);
const VALID_OPERATORS = new Set(["=", "!"]);
const VALID_TARGETS = new Set(["'", '"', "*"]);

export function parseCode(rawSource) {
    const lines = rawSource
        .replace(VALID_CHARS_REGEX, "")
        .split(";")
        .filter(Boolean);

    return lines.map((line, index) => {
        const colonIdx = line.indexOf(":");
        const tildeIdx = line.indexOf("~");

        if (colonIdx === -1 || tildeIdx === -1 || tildeIdx < colonIdx) {
            throw new SyntaxError(`Invalid instruction format at line ${index + 1}: "${line};"`);
        }

        const condition = line.slice(0, colonIdx);
        const target = line.slice(colonIdx + 1, tildeIdx);
        const actions = line.slice(tildeIdx + 1);

        const opA = condition.slice(0, 2);
        const operator = condition[2];
        const opB = condition.slice(3, 5);

        if (condition.length !== 5 || !VALID_OPERANDS.has(opA) || !VALID_OPERATORS.has(operator) || !VALID_OPERANDS.has(opB)) {
            throw new SyntaxError(`Invalid condition at line ${index + 1}: "${condition}"`);
        }

        if (!VALID_TARGETS.has(target)) {
            throw new SyntaxError(`Invalid target pointer at line ${index + 1}: "${target}"`);
        }

        if (target === "*" && /[^|]/.test(actions)) {
            throw new SyntaxError(`Wildcard target '*' at line ${index + 1} cannot execute pointer-dependent actions: "${actions}"`);
        }

        return {
            opA,
            operator,
            opB,
            pIdx: target === "'" ? 0 : target === '"' ? 1 : null,
            actions
        };
    });
}