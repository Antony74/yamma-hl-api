import { CompleteHandler, defaultExecuteCmdOptions } from 'execute-cmd';
import { MmParser } from '../../yamma/server/src/mm/MmParser';
import { ProvableStatement } from '../../yamma/server/src/mm/ProvableStatement';
import { getProofHeader } from './getProofHeader';
import { buildProofSteps } from './proofSteps';
import { buildProofTree } from './proofTree';
import { upperCaseLettersFromNumber } from './upperCaseLettersFromNumber';

/**
 * A minimal Metamath proof compressor.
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
 */
export const compressProof = (
    mmParser: MmParser,
    label: string,
    handlerForIncompleteProof: CompleteHandler = defaultExecuteCmdOptions.error,
): string => {
    const { header, labels, proofLetters } = compressProofToComponents(
        mmParser,
        label,
        handlerForIncompleteProof,
    );

    return [header, ['  (', labels, ')', proofLetters, '$.'].join(' ')].join(
        '\n',
    );
};

const compressProofToComponents = (
    mmParser: MmParser,
    label: string,
    handlerForIncompleteProof: CompleteHandler = defaultExecuteCmdOptions.error,
): { header: string; labels: string; proofLetters: string } => {
    const theorem = mmParser.labelToStatementMap.get(label);

    if (!(theorem instanceof ProvableStatement)) {
        throw new Error(`${label} is not a $p statement in the database`);
    }

    if (theorem.hasCompressedProof) {
        // Proof is already compressed
        return {
            header: getProofHeader(theorem),
            labels: theorem.CompressedProofLabels.join(' '),
            proofLetters: theorem.compressedProofString,
        };
    }

    if (theorem.frame === undefined) {
        throw new Error(`${label} $p statement theorem.frame undefined`);
    }

    const mandatoryHyps: string[] = [
        ...theorem.frame.fHyps.map((hyp) => hyp.Label),
        ...theorem.frame.eHyps.map((hyp) => hyp.Label),
    ];

    // rebuild the proof tree
    const root = buildProofTree(mmParser, theorem, handlerForIncompleteProof);

    // walk the tree, using back-references for repeated subproofs
    const steps = buildProofSteps(root);

    // number the steps
    let markCount = 0;
    for (const step of steps) {
        if (step.isMarked) {
            step.markNumber = ++markCount;
        }
    }

    // labels inside ( ): every label used, except mandatory hyps, in order of first use
    const labels: string[] = [];
    for (const step of steps) {
        if (
            step.label != undefined &&
            !mandatoryHyps.includes(step.label) &&
            !labels.includes(step.label)
        ) {
            labels.push(step.label);
        }
    }

    // turn each step into letters
    let proofLetters = '';
    for (const step of steps) {
        let num: number;
        if (step.backRefTo != undefined) {
            num =
                mandatoryHyps.length +
                labels.length +
                step.backRefTo.markNumber!;
        } else if (mandatoryHyps.includes(step.label!)) {
            num = mandatoryHyps.indexOf(step.label!) + 1;
        } else {
            num = mandatoryHyps.length + labels.indexOf(step.label!) + 1;
        }
        proofLetters += upperCaseLettersFromNumber(num).join('');
        if (step.isMarked) {
            proofLetters += 'Z';
        }
    }

    return {
        header: getProofHeader(theorem),
        labels: labels.join(' '),
        proofLetters,
    };
};
