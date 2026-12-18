import { describe, expect, it } from 'vitest';
import { parseMm } from '../../src/unifier';
import { exampleFiles } from '../examples';
import { buildProofSteps, ProofStep } from '../../src/helpers/proofSteps';
import { buildProofTree } from '../../src/helpers/proofTree';
import { ProvableStatement } from '../../yamma/server/src/mm/ProvableStatement';

describe(`getProofSteps`, () => {
    it(`can get proof steps for demo0.mm th1`, () => {
        const label = 'th1';
        const mmParser = parseMm(exampleFiles['example.mm']);

        const theorem = mmParser.labelToStatementMap.get(label);

        if (!(theorem instanceof ProvableStatement)) {
            throw new Error(`${label} is not a $p statement in the database`);
        }

        const tree = buildProofTree(mmParser, theorem, () => {});
        const steps = buildProofSteps(tree);

        for (const step of steps) {
            if (step.type === 'concrete') {
                expect(!!step.markNumber).toEqual(step.isMarked);
            }
        }

        // isMarked has been checked, now strip it for readability
        (steps as Partial<ProofStep>[]).forEach((step) => {
            if (step.type === 'concrete') {
                delete step.isMarked;
            }
            delete step.type;
        });

        expect(steps).toEqual([
            { label: 'tt' },
            { label: 'tze' },
            { label: 'tpl', markNumber: 1 },
            { label: 'tt' },
            { label: 'weq', markNumber: 2 },
            { label: 'tt' },
            { label: 'tt' },
            { label: 'weq', markNumber: 3 },
            { label: 'tt' },
            { label: 'a2', markNumber: 4 },
            { backRefTo: { label: 'weq', markNumber: 2 } },
            { backRefTo: { label: 'weq', markNumber: 2 } },
            { backRefTo: { label: 'weq', markNumber: 3 } },
            { label: 'wim' },
            { backRefTo: { label: 'a2', markNumber: 4 } },
            { backRefTo: { label: 'tpl', markNumber: 1 } },
            { label: 'tt' },
            { label: 'tt' },
            { label: 'a1' },
            { label: 'mp' },
            { label: 'mp' },
        ]);
    });
});
