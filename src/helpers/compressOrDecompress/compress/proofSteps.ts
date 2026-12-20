import { ProofNode } from './proofTree';
import { upperCaseLettersFromNumber } from './upperCaseLettersFromNumber';

export type UnmarkedProofStep = {
    type: 'unmarked';
    label: string;
};

export type MarkedProofStep = {
    type: 'marked';
    label: string;
    markNumber: number;
};

export type BackrefProofStep = {
    type: 'backref';
    backRefTo: MarkedProofStep;
};

export type ConcreteProofStep = UnmarkedProofStep | MarkedProofStep;

export type ProofStep = ConcreteProofStep | BackrefProofStep;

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
            earlier.type = 'marked';
            steps.push({
                type: 'backref',
                backRefTo: earlier as MarkedProofStep,
            });
            return;
        }
        for (const child of node.children) {
            buildProofStepsRecursive(child);
        }

        const step: UnmarkedProofStep = {
            type: 'unmarked',
            label: node.label,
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
        if (step.type === 'marked') {
            ++markCount;
            step.markNumber = markCount;
        }
    }

    return steps;
};

export const getProofLabels = (steps: ProofStep[], mandatoryHyps: string[]) => {
    const labels: string[] = [];
    for (const step of steps) {
        if (
            step.type !== 'backref' &&
            !mandatoryHyps.includes(step.label) &&
            !labels.includes(step.label)
        ) {
            labels.push(step.label);
        }
    }

    return labels;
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

    return step.type === 'marked' ? [...letters, 'Z'] : letters;
};
