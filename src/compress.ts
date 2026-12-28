import { compressProof } from './helpers/compressOrDecompress/compress/compressProof';
import { compressOrDecompressProofs } from './helpers/compressOrDecompress/compressOrDecompressProofs';
import { UnifierConfig } from './unifierDefinitions';

/**
 * Rewrites proofs in the Metamath source in compressed format.
 *
 * Proofs which are already compressed keep their existing labels and letters, but are laid out afresh.
 * By default an incomplete proof (one containing '?') throws an error. If `compress.handlerForIncompleteProof`
 * is configured not to throw, incomplete proofs are left unchanged.
 *
 * @param mmData The source text containing the proofs.
 * @param proofIds The labels of the proofs to compress. Throws an error if any of these are not found.
 * @param all Whether to compress every proof in the source text, rather than only those in `proofIds`.
 * @param config Optional configuration for parsing and compression behavior.
 * @returns The complete source text with the selected proofs compressed.
 */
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
