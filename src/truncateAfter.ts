import {
    MmParserEvents,
    AssertionParsedArgs,
} from '../yamma/server/src/mm/MmParser';

import { getParserAndTokenReader } from './helpers/getParserAndTokenReader';
import { UnifierConfig } from './unifierDefinitions';

/**
 * Returns the source text from the start of the file through the matched proof identifier.
 *
 * @param mmData The source text to inspect.
 * @param proofId The proof label to use as the truncation boundary.
 * @param config Optional configuration for parsing behavior.
 * @returns The source text including the matched proof.
 */
export const truncateAfter = (
    mmData: string,
    proofId: string,
    config?: UnifierConfig,
): string => {
    const { mmParser, tokenReader } = getParserAndTokenReader(config, mmData);

    const start = 0;
    let end = mmData.length;
    let closingString = '';
    let found = false;

    mmParser.on(
        MmParserEvents.newProvableStatement,
        (parsedArgs: AssertionParsedArgs) => {
            if (parsedArgs.labeledStatement.Label === proofId) {
                end =
                    tokenReader.advanceToAndGetLastTokenIndex() +
                    tokenReader.lastTokenLength;
                closingString = tokenReader.getClosingString();
                found = true;
            }
        },
    );

    mmParser.parseFromTokenReader(tokenReader);

    if (!found) {
        throw new Error(`proofId ${proofId} was not found`);
    }

    return [mmData.substring(start, end), closingString].join('');
};
