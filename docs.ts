import path from 'path';
import fsp from 'fs/promises';

import { executeCmd } from 'execute-cmd';

const order = [
    'createUnifier',
    'Unifier',
    'compress',
    'decompress',
    'truncateAfter',
    'truncateBefore',
    'truncateCount',
    'UnifierConfig',
    'UnifierConfigComplete',
    'defaultConfig',
    'UnifierConfigCommon',
    'CompressConfig',
    'CompressCompleteConfig',
    'UnifierResult',
    'VariableKindConfig',
    'CompressionProgress',
    'ApiProgressCallback',
    'parseMm',
    'ParseMm',
    'parseMmp',
    'ParseMmp',
    'CreateMmParser',
    'CreateUnifier',
    'MmConfig',
    'MmpUnifierConfig',
    'variableKindConfigSchema',
    'unifierConfigCommonSchema',
    'mmConfigSchema',
    'mmpUnifierSchema',
    'compressConfigSchema',
    'unifierConfigSchema',
];

const removeHeader = async (itemPath: string) => {
    const stat = await fsp.lstat(itemPath);

    if (stat.isDirectory()) {
        const items = await fsp.readdir(itemPath);
        const paths = items.map((filename: string) =>
            path.join(itemPath, filename),
        );
        for (const newPath of paths) {
            await removeHeader(newPath);
        }
    } else {
        const fullContent = await fsp.readFile(itemPath, { encoding: 'utf-8' });

        const content = fullContent
            .split('#')
            .map((s: string, index: number) => (index ? s : ''))
            .join('#');

        await fsp.writeFile(itemPath, content);
    }
};

// The anchor by which a documentation file can be linked to in the README
const getAnchor = (relativePath: string) =>
    relativePath.toLowerCase().replace(/[^\w-]/g, '');

/**
 * Concatenates the generated markdown files into a single string, moving their
 * titles down a level and pointing the links between them at anchors
 */
const concatDocs = async (
    dir: string,
    sorter: (a: string, b: string) => number,
): Promise<string> => {
    const filenames = (await fsp.readdir(dir, { recursive: true }))
        .filter(
            (filename) =>
                filename.endsWith('.md') &&
                path.basename(filename) !== 'README.md' &&
                filename.split(path.sep)[0] !== 'helpers',
        )
        .sort(sorter);

    const sections = filenames.map(async (filename) => {
        const content = await fsp.readFile(path.join(dir, filename), {
            encoding: 'utf-8',
        });

        const body = content
            .replace(/^#+/gm, '$&#')
            .replace(/\]\(([^)\s]+)\)/g, (match, link: string) => {
                if (link.startsWith('http')) {
                    return match;
                }

                const [file, hash] = link.split('#');
                if (hash) {
                    return `](#${hash})`;
                }

                const target = path.join(path.dirname(filename), file);
                // Links to anything omitted from the README are left empty
                return filenames.includes(target)
                    ? `](#${getAnchor(target)})`
                    : ']()';
            });

        return `\n<a name="${getAnchor(filename)}"></a>\n\n${body}`;
    });

    return (await Promise.all(sections)).join('\n');
};

const createReadMe = async () => {
    const names = new Set<string>();

    await removeHeader(path.join(__dirname, 'docs'));

    const processItem = (fullPath: string) => {
        const name = path.parse(fullPath).name;
        names.add(name);
        const index = order.findIndex((s) => s === name);
        if (index === -1) {
            throw new Error(
                `Documentation item ${name} does not appear in order array`,
            );
        }
        return index;
    };

    const documentation = await concatDocs(
        path.join(__dirname, 'docs'),
        (a, b) => processItem(a) - processItem(b),
    );

    const arrNames = Array.from(names);
    console.log(JSON.stringify(arrNames, null, 4));

    if (arrNames.length !== order.length) {
        throw new Error(
            `order array contains ${order.length} items doesn't match documentation items ${arrNames.length}`,
        );
    }

    // Append header file manually so its title levels do not decrease
    const header = await fsp.readFile(path.join(__dirname, 'header.md'));

    await fsp.writeFile(
        path.join(__dirname, 'README.md'),
        header + documentation,
    );
};

const main = async () => {
    await executeCmd('npx rimraf docs');

    // Ensure the code is correctly aligned before we create a bunch of
    // documentation linked to specific lines
    await executeCmd('npx prettier --write .');

    await executeCmd('typedoc', { warn: 'console' });
    await createReadMe();

    // The generated documentation should also be prettiered for consistency
    await executeCmd('npx prettier --write .');
};

main();
