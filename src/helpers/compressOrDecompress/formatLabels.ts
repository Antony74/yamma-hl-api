export const formatLabels = (
    labels: string[],
    indent: number,
    maxLineLength: number,
): string[] => {
    const lines: string[] = [];
    let line: string[] = [];

    const indentString = ' '.repeat(indent + 1);

    const addLine = () => {
        lines.push([indentString, ...line].join(' '));
    };

    for (const token of labels) {
        if (line.length + 1 + token.length > maxLineLength) {
            addLine();
            line = [];
        }
        line.push(token);
    }

    addLine();

    return lines;
};
