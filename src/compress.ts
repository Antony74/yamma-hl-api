import { compressProof } from './helpers/compressOrDecompress/compress/compressProof';
import { compressOrDecompressProofs } from './helpers/compressOrDecompress/compressOrDecompressProofs';
import { UnifierConfig } from './unifierDefinitions';

export const compress = (
    mmData: string,
    proofIds: string[],
    all: boolean,
    config?: UnifierConfig,
): string => {
    return compressOrDecompressProofs(
        compressProof,
        mmData,
        proofIds,
        all,
        config,
    );
};
