import { decompressProof } from './helpers/compressOrDecompress/decompress/decompressProof';
import { compressOrDecompressProofs } from './helpers/compressOrDecompress/compressOrDecompressProofs';
import { UnifierConfig } from './unifierDefinitions';

/**
 * Rewrites compressed proofs in the Metamath source in normal (uncompressed) format.
 *
 * Proofs which are already in normal format keep their existing labels, but are laid out afresh.
 * Throws an error if a proof cannot be decompressed.
 *
 * @param mmData The source text containing the proofs.
 * @param proofIds The labels of the proofs to decompress. Throws an error if any of these are not found.
 * @param all Whether to decompress every proof in the source text, rather than only those in `proofIds`.
 * @param config Optional configuration for parsing behavior and line length.
 * @returns The complete source text with the selected proofs in normal format.
 */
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
