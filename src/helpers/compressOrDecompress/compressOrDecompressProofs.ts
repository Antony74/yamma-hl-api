import { UnifierConfig } from '../../unifierDefinitions';
import { getParserAndTokenReader } from '../getParserAndTokenReader';
import { applyDefaultsToConfig } from '../config';
import { createUnifier } from '../../unifier';
import { getChunksForCompressOrDecompressProofs } from './getChunksForCompressOrDecompressProofs';
import { parseForCompressOrDecompressProofs } from './parseForCompressOrDecompressProofs';
import { CompressOrDecompressFunction } from './compressOrDecompressFunction';

export const compressOrDecompressProofs = (
    fn: CompressOrDecompressFunction,
    mmData: string,
    proofIds: string[],
    all: boolean,
    config?: UnifierConfig,
    actionCallback?: (label: string) => void,
): string => {
    const completeConfig = applyDefaultsToConfig(config);

    const { mmParser, tokenReader } = getParserAndTokenReader(
        completeConfig,
        mmData,
    );

    const proofsToReplace = parseForCompressOrDecompressProofs(
        mmParser,
        tokenReader,
        proofIds,
        all,
    );

    const unifier = createUnifier(mmParser, completeConfig);

    const chunks = getChunksForCompressOrDecompressProofs(
        fn,
        mmData,
        proofsToReplace,
        unifier,
        actionCallback,
    );

    return chunks.join('');
};
