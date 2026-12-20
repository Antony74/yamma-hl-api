import { UnifierConfig } from './unifierDefinitions';
import { getParserAndTokenReader } from './helpers/getParserAndTokenReader';
import { applyDefaultsToConfig } from './helpers/config';
import { ProofMode } from '../yamma/server/src/mm/ConfigurationManager';
import { createUnifier } from './unifier';
import { getChunksForCompressOrDecompressProofs } from './helpers/compressOrDecompress/getChunksForCompressOrDecompressProofs';
import { parseForCompressOrDecompressProofs } from './helpers/compressOrDecompress/parseForCompressOrDecompressProofs';

export const compressOrDecompressProofs = (
    command: 'compress' | 'decompress',
    mmData: string,
    proofIds: string[],
    all: boolean,
    config?: UnifierConfig,
    actionCallback?: (label: string) => void,
): string => {
    const completeConfig = applyDefaultsToConfig(config);

    completeConfig.common.proofMode =
        command === 'compress' ? ProofMode.compressed : ProofMode.normal;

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
        command,
        mmData,
        proofsToReplace,
        unifier,
        actionCallback,
    );

    return chunks.join('');
};
