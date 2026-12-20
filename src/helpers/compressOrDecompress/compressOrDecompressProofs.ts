import { UnifierConfig } from '../../unifierDefinitions';
import { getParserAndTokenReader } from '../getParserAndTokenReader';
import { applyDefaultsToConfig } from '../config';
import { getChunksForCompressOrDecompressProofs } from './getChunksForCompressOrDecompressProofs';
import { parseForCompressOrDecompressProofs } from './parseForCompressOrDecompressProofs';
import { CompressOrDecompressFunction } from './compressOrDecompressFunction';

export const compressOrDecompressProofs = (
    fn: CompressOrDecompressFunction,
    mmData: string,
    proofIds: string[],
    all: boolean,
    config?: UnifierConfig,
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

    const chunks = getChunksForCompressOrDecompressProofs(
        fn,
        mmParser,
        mmData,
        proofsToReplace,
        completeConfig,
    );

    return chunks.join('');
};
