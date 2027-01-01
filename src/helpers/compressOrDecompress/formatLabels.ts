export const formatLabels = (
    labels: string[],
    startColumn: number,
    indent: number,
    maxLineLength: number,
): string[] => {
    const lines: string[] = [];

    const indentString = ' '.repeat(indent - 1);
    let line = startColumn ? '' : indentString;

    for (const token of labels) {
        if (line.length + 1 + token.length + startColumn > maxLineLength) {
            lines.push(line);
            line = indentString;
            startColumn = 0;
        }
        line += line.length ? ' ' + token : token;
    }

    lines.push(line);

    return lines;
};
