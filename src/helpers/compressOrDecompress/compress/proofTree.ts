import { CompleteHandler } from 'execute-cmd';
import { AssertionStatement } from '../../../../yamma/server/src/mm/AssertionStatement';
import { BlockStatement } from '../../../../yamma/server/src/mm/BlockStatement';
import { MmParser } from '../../../../yamma/server/src/mm/MmParser';
import { ProvableStatement } from '../../../../yamma/server/src/mm/ProvableStatement';
import { Verifier } from '../../../../yamma/server/src/mm/Verifier';

export type ProofNode = {
    label: string;
    children: ProofNode[];
    /** the reverse Polish notation text of this whole subproof: two subtrees are the same subproof iff their keys are equal */
    key: string;
};

/** a normal proof is the reverse Polish notation (postfix) form of a tree: replay it with a stack */
export const buildProofTree = (
    mmParser: MmParser,
    theorem: ProvableStatement,
    handlerForIncompleteProof: CompleteHandler,
): ProofNode | undefined => {
    const block = theorem.ParentBlock;
    const proofLabels = theorem.Proof;

    if (!(block instanceof BlockStatement)) {
        throw new Error(`${theorem.Label} $p parent block is not a block`);
    }

    const stack: ProofNode[] = [];
    for (const label of proofLabels) {
        const statement = Verifier.getProofStatement(
            label,
            mmParser.labelToStatementMap,
            block,
        );
        if (statement === undefined) {
            if (label === '?') {
                handlerForIncompleteProof(
                    `${theorem.Label} is incomplete (contains '?')`,
                );

                return undefined;
            } else {
                throw new Error(`unknown label ${label}`);
            }
        }
        // an assertion consumes one stack entry per mandatory hypothesis; a hypothesis consumes none
        const arity: number =
            statement instanceof AssertionStatement
                ? statement.frame!.fHyps.length + statement.frame!.eHyps.length
                : 0;

        const children: ProofNode[] = stack.splice(stack.length - arity, arity);

        const key: string = [...children.map((child) => child.key), label].join(
            ' ',
        );

        stack.push({ label, children, key });
    }
    if (stack.length !== 1) {
        throw new Error(
            'the proof does not leave exactly one entry on the stack',
        );
    }
    return stack[0];
};
