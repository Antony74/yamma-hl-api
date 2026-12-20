import { CompleteHandler } from 'execute-cmd';
import { MmParser } from '../../../../yamma/server/src/mm/MmParser';
import { ProvableStatement } from '../../../../yamma/server/src/mm/ProvableStatement';
import { getProofHeader } from '../../getProofHeader';
import { buildProofTree } from './proofTree';

import {
    buildProofSteps,
    getProofLabels,
    getProofLetters,
    getProofNumber,
} from './proofSteps';
import { CompressOrDecompressFunction } from '../compressOrDecompressFunction';

type CompressedProofComponents = {
    header: string;
    labels: string;
    proofLetters: string;
};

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
export const compressProof: CompressOrDecompressFunction = (
    mmParser: MmParser,
    label: string,
    handlerForIncompleteProof: CompleteHandler,
): string | undefined => {
    const components = compressProofToComponents(
        mmParser,
        label,
        handlerForIncompleteProof,
    );

    if (components === undefined) {
        return undefined;
    }

    const { header, labels, proofLetters } = components;

    return [header, ['  (', labels, ')', proofLetters, '$.'].join(' ')].join(
        '\n',
    );
};

export const compressProofToComponents = (
    mmParser: MmParser,
    label: string,
    handlerForIncompleteProof: CompleteHandler,
): CompressedProofComponents | undefined => {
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

    if (root === undefined) {
        return undefined;
    }

    // walk the tree, using back-references for repeated subproofs
    const steps = buildProofSteps(root);

    // labels inside ( ): every label used, except mandatory hyps, in order of first use
    const labels = getProofLabels(steps, mandatoryHyps);

    // turn each step into letters
    const proofLetters = steps
        .flatMap((step) => {
            const num = getProofNumber(step, mandatoryHyps, labels);
            return getProofLetters(step, num);
        })
        .join('');

    return {
        header: getProofHeader(theorem),
        labels: labels.join(' '),
        proofLetters,
    };
};
