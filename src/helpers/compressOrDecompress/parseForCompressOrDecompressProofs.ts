import {
    MmParser,
    MmParserEvents,
    AssertionParsedArgs,
} from '../../../yamma/server/src/mm/MmParser';

import { SpecialToken, TokenReaderWithIndex } from '../tokenReaderWithIndex';

export type ProofToReplace = {
    label: string;
    start: number;
    end: number;
    dollarsEquals: SpecialToken;
    closeBracket: SpecialToken | undefined;
};

export const parseForCompressOrDecompressProofs = (
    mmParser: MmParser,
    tokenReader: TokenReaderWithIndex,
    proofIds: string[],
    all: boolean,
): ProofToReplace[] => {
    const proofsToReplace: ProofToReplace[] = [];

    const proofsFound = Object.fromEntries(
        proofIds.map((label) => {
            return [label, false];
        }),
    );

    let lastLabelStart: number;

    mmParser.on(MmParserEvents.newLabel, () => {
        lastLabelStart = tokenReader.advanceToAndGetLastTokenIndex();
    });

    mmParser.on(
        MmParserEvents.newProvableStatement,
        (assertionArgs: AssertionParsedArgs) => {
            const label = assertionArgs.labeledStatement.Label;
            if (all || proofsFound[label] !== undefined) {
                const start = lastLabelStart;
                const end =
                    tokenReader.advanceToAndGetLastTokenIndex() +
                    tokenReader.lastTokenLength;

                const dollarsEquals = tokenReader.lastDollarsEquals;
                const closeBracket = tokenReader.lastCloseBracket;

                if (!dollarsEquals) {
                    throw new Error(
                        `token $= not found in ${label}`,
                    );
                }

                proofsToReplace.push({
                    label,
                    start,
                    end,
                    dollarsEquals,
                    closeBracket,
                });

                proofsFound[label] = true;
            }
        },
    );

    mmParser.parseFromTokenReader(tokenReader);

    const notFound = Object.entries(proofsFound)
        .filter(([_label, found]) => found === false)
        .map(([label]) => `${label} not found`);

    if (notFound.length) {
        throw new Error(notFound.join('\n'));
    }

    return proofsToReplace;
};
