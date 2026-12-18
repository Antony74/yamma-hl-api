import { ProofNode } from './proofTree';
import { upperCaseLettersFromNumber } from './upperCaseLettersFromNumber';

export type ProofStep = {
    /** the label, for an ordinary step */
    label?: string;
    /** the earlier step this one repeats, for a back-reference step */
    backRefTo?: ProofStep;
    /** true if some later step refers back to this one (it gets a Z) */
    isMarked: boolean;
    markNumber?: number;
};

export const buildProofSteps = (tree: ProofNode) => {
    const steps: ProofStep[] = [];
    const seen: Map<string, ProofStep> = new Map<string, ProofStep>();

    const buildProofStepsRecursive = (node: ProofNode) => {
        const earlier: ProofStep | undefined = seen.get(node.key);
        if (earlier != undefined) {
            // this subproof has already been written out: refer back to it
            earlier.isMarked = true;
            steps.push({ backRefTo: earlier, isMarked: false });
            return;
        }
        for (const child of node.children) {
            buildProofStepsRecursive(child);
        }
        const step: ProofStep = { label: node.label, isMarked: false };
        steps.push(step);
        // a single label (leaf) is never worth a back-reference: we just repeat the label
        if (node.children.length > 0) {
            seen.set(node.key, step);
        }
    };

    buildProofStepsRecursive(tree);

    // number the steps
    let markCount = 0;
    for (const step of steps) {
        if (step.isMarked) {
            ++markCount;
            step.markNumber = markCount;
        }
    }

    return steps;
};

export const getProofNumber = (
    step: ProofStep,
    mandatoryHyps: string[],
    labels: string[],
): number => {
    if (step.backRefTo != undefined) {
        return (
            mandatoryHyps.length + labels.length + step.backRefTo.markNumber!
        );
    } else if (mandatoryHyps.includes(step.label!)) {
        return mandatoryHyps.indexOf(step.label!) + 1;
    } else {
        return mandatoryHyps.length + labels.indexOf(step.label!) + 1;
    }
};

export const getProofLetters = (
    step: ProofStep,
    proofNumber: number,
): string[] => {
    const letters = upperCaseLettersFromNumber(proofNumber);

    return step.isMarked ? [...letters, 'Z'] : letters;
};
