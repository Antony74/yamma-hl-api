import { ProofTree } from './proofTree';

export type ProofStep = {
    /** the label, for an ordinary step */
    label?: string;
    /** the earlier step this one repeats, for a back-reference step */
    backRefTo?: ProofStep;
    /** true if some later step refers back to this one (it gets a Z) */
    isMarked: boolean;
    markNumber?: number;
};

export const emitSteps = (tree: ProofTree) => {
    const steps: ProofStep[] = [];
    const seen: Map<string, ProofStep> = new Map<string, ProofStep>();

    const emitStepsRecursive = (
        tree: ProofTree,
    ) => {
        const earlier: ProofStep | undefined = seen.get(tree.key);
        if (earlier != undefined) {
            // this subproof has already been written out: refer back to it
            earlier.isMarked = true;
            steps.push({ backRefTo: earlier, isMarked: false });
            return;
        }
        for (const child of tree.children) {
            emitStepsRecursive(child);
        }
        const step: ProofStep = { label: tree.label, isMarked: false };
        steps.push(step);
        // a single label (leaf) is never worth a back-reference: we just repeat the label
        if (tree.children.length > 0) {
            seen.set(tree.key, step);
        }
    };

    emitStepsRecursive(tree);
    return steps;
};
