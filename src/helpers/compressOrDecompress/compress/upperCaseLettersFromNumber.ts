import { MmpCompressedProofStatementFromPackedProof } from '../../../../yamma/server/src/mmp/proofCompression/MmpCompressedProofStatementFromPackedProof';

/**
 * Expose yamma's protected number-to-letters encoding. It is called on the
 * prototype because the constructor compresses a whole proof, and the encoding
 * doesn't use any instance state.
 */
class LetterEncoder extends MmpCompressedProofStatementFromPackedProof {
    static encode(givenNumber: number): string[] {
        return LetterEncoder.prototype.upperCaseLettersFromNumber(givenNumber);
    }
}

export const upperCaseLettersFromNumber = (givenNumber: number): string[] =>
    LetterEncoder.encode(givenNumber);
