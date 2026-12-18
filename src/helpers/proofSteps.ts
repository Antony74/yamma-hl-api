import { ProofNode } from './proofTree';
import { upperCaseLettersFromNumber } from './upperCaseLettersFromNumber';

export type ConcreteProofStep = {
    type: 'concrete';
    label: string;
    isMarked: boolean;
    markNumber: number;
};

export type ProofStep =
    | {
          type: 'backref';
          backRefTo: ConcreteProofStep;
      }
    | ConcreteProofStep;

export const buildProofSteps = (tree: ProofNode) => {
    const steps: ProofStep[] = [];
    const seen: Map<string, ConcreteProofStep> = new Map<
        string,
        ConcreteProofStep
    >();

    const buildProofStepsRecursive = (node: ProofNode) => {
        const earlier = seen.get(node.key);
        if (earlier !== undefined) {
            // this subproof has already been written out: refer back to it
            earlier.isMarked = true;
            steps.push({ type: 'backref', backRefTo: earlier });
            return;
        }
        for (const child of node.children) {
            buildProofStepsRecursive(child);
        }

        const step: ConcreteProofStep = {
            type: 'concrete',
            label: node.label,
            isMarked: false,
            markNumber: NaN,
        };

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
        if (step.type === 'concrete' && step.isMarked) {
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
    if (step.type === 'backref') {
        return mandatoryHyps.length + labels.length + step.backRefTo.markNumber;
    } else if (mandatoryHyps.includes(step.label)) {
        return mandatoryHyps.indexOf(step.label) + 1;
    } else {
        return mandatoryHyps.length + labels.indexOf(step.label) + 1;
    }
};

export const getProofLetters = (
    step: ProofStep,
    proofNumber: number,
): string[] => {
    const letters = upperCaseLettersFromNumber(proofNumber);

    return step.type === 'concrete' && step.isMarked
        ? [...letters, 'Z']
        : letters;
};
