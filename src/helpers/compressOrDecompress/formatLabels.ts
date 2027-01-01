export const formatLabels = (
    labels: string[],
    indent: number,
    maxLineLength: number,
): string[] => {
    const lines: string[] = [];

    const indentString = ' '.repeat(indent - 1);
    let line = indentString;

    for (const token of labels) {
        if (line.length + 1 + token.length > maxLineLength) {
            lines.push(line);
            line = indentString;
        }
        line += ' ' + token;
    }

    lines.push(line);

    return lines;
};
