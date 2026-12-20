import { decompressProof } from './helpers/compressOrDecompress/decompress/decompressProof';
import { compressOrDecompressProofs } from './helpers/compressOrDecompress/compressOrDecompressProofs';
import { UnifierConfig } from './unifierDefinitions';

export const decompress = (
    mmData: string,
    proofIds: string[],
    all: boolean,
    config?: UnifierConfig,
): string => {
    return compressOrDecompressProofs(
        decompressProof,
        mmData,
        proofIds,
        all,
        config,
    );
};
