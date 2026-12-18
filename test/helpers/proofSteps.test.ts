import { describe, expect, it } from 'vitest';
import { parseMm } from '../../src/unifier';
import { exampleFiles } from '../examples';
import { buildProofSteps } from '../../src/helpers/proofSteps';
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
        const result = buildProofSteps(tree);

        expect(result).toEqual([
            { label: 'tt', isMarked: false },
            { label: 'tze', isMarked: false },
            { label: 'tpl', isMarked: true },
            { label: 'tt', isMarked: false },
            { label: 'weq', isMarked: true },
            { label: 'tt', isMarked: false },
            { label: 'tt', isMarked: false },
            { label: 'weq', isMarked: true },
            { label: 'tt', isMarked: false },
            { label: 'a2', isMarked: true },
            { backRefTo: { label: 'weq', isMarked: true }, isMarked: false },
            { backRefTo: { label: 'weq', isMarked: true }, isMarked: false },
            { backRefTo: { label: 'weq', isMarked: true }, isMarked: false },
            { label: 'wim', isMarked: false },
            { backRefTo: { label: 'a2', isMarked: true }, isMarked: false },
            { backRefTo: { label: 'tpl', isMarked: true }, isMarked: false },
            { label: 'tt', isMarked: false },
            { label: 'tt', isMarked: false },
            { label: 'a1', isMarked: false },
            { label: 'mp', isMarked: false },
            { label: 'mp', isMarked: false },
        ]);
    });
});
