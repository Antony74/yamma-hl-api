import { UnifierConfig } from '../../unifierDefinitions';
import { getParserAndTokenReader } from '../getParserAndTokenReader';
import { applyDefaultsToConfig } from '../config';
import { getChunksForCompressOrDecompressProofs } from './getChunksForCompressOrDecompressProofs';
import { parseForCompressOrDecompressProofs } from './parseForCompressOrDecompressProofs';

export const compressOrDecompressProofs = (
    command: 'compress' | 'decompress',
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
        command,
        mmParser,
        mmData,
        proofsToReplace,
        completeConfig,
    );

    return chunks.join('');
};
