import { BlockStatement } from '../../yamma/server/src/mm/BlockStatement';
import { MmParser } from '../../yamma/server/src/mm/MmParser';
import { ProvableStatement } from '../../yamma/server/src/mm/ProvableStatement';
import { MmpCompressedProofStatementFromPackedProof } from '../../yamma/server/src/mmp/proofCompression/MmpCompressedProofStatementFromPackedProof';
import { emitSteps, ProofStep } from './proofSteps';
import { ProofTree, buildProofTree } from './proofTree';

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

/**
 * A minimal, self-contained Metamath proof compressor.
 *
 * Input: the text of a $p statement with a normal (uncompressed) proof, e.g.
 *     th1 $p |- t = t $= tt tze tpl tt weq ... mp mp $.
 * Output: the same statement with a compressed proof, e.g.
 *     th1 $p |- t = t $=
 *       ( tze tpl weq a2 wim a1 mp ) ABCZADZAADZAEZJJKFLIAAGHH $.
 *
 * The theorem must already be in the database read by mmParser: we need it to
 * know its mandatory hypotheses, which depend on where it sits in the database.
 *
 * The steps:
 *   1. split the text into the statement header and the proof labels
 *   2. rebuild the proof tree from the RPN list of labels
 *   3. walk the tree again, replacing each repeated subproof with a back-reference
 *      to its first occurrence, and marking (Z) the steps that get referenced
 *   4. number every step: mandatory hyps, then the labels in ( ), then the marked steps
 *   5. write each number in the A-T / U-Y letter code
 */
export const compressProof = (mmParser: MmParser, label: string): string => {
    // 1. split the text
    const theorem = mmParser.labelToStatementMap.get(label);

    if (!(theorem instanceof ProvableStatement)) {
        throw new Error(`${label} is not a $p statement in the database`);
    }

    if (theorem.frame === undefined) {
        throw new Error(`${label} $p statement theorem.frame undefined`);
    }

    if (!(theorem.ParentBlock instanceof BlockStatement)) {
        throw new Error(`${label} $p parent block is not a block`);
    }

    const mandatoryHyps: string[] = [
        ...theorem.frame.fHyps.map((hyp) => hyp.Label),
        ...theorem.frame.eHyps.map((hyp) => hyp.Label),
    ];

    const tokens = theorem.Content.map((token) => token.value);
    const equalsIndex: number = tokens.indexOf('$=');
    const header: string = tokens.slice(0, equalsIndex + 1).join(' ');

    // 2. rebuild the proof tree
    const root: ProofTree = buildProofTree(
        theorem.Proof,
        mmParser,
        theorem.ParentBlock,
    );

    // 3. walk the tree, using back-references for repeated subproofs
    const steps: ProofStep[] = [];
    emitSteps(root, steps, new Map<string, ProofStep>());

    // 4. number the steps
    let markCount = 0;
    for (const step of steps) {
        if (step.isMarked) {
            step.markNumber = ++markCount;
        }
    }

    // labels inside ( ): every label used, except mandatory hyps, in order of first use
    const parenthesizedLabels: string[] = [];
    for (const step of steps) {
        if (
            step.label != undefined &&
            !mandatoryHyps.includes(step.label) &&
            !parenthesizedLabels.includes(step.label)
        ) {
            parenthesizedLabels.push(step.label);
        }
    }

    // 5. turn each step into letters
    let letters = '';
    for (const step of steps) {
        let num: number;
        if (step.backRefTo != undefined) {
            num =
                mandatoryHyps.length +
                parenthesizedLabels.length +
                step.backRefTo.markNumber!;
        } else if (mandatoryHyps.includes(step.label!)) {
            num = mandatoryHyps.indexOf(step.label!) + 1;
        } else {
            num =
                mandatoryHyps.length +
                parenthesizedLabels.indexOf(step.label!) +
                1;
        }
        letters += upperCaseLettersFromNumber(num).join('');
        if (step.isMarked) {
            letters += 'Z';
        }
    }

    return [
        [label, '$p', header].join(' '),
        ['  (', ...parenthesizedLabels, ')', letters, '$.'].join(' '),
    ].join('\n');
};
