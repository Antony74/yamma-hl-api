import { describe, expect, it } from 'vitest';
import { parseMm } from '../../../../src/unifier';
import { exampleFiles } from '../../../examples';
import { buildProofTree } from '../../../../src/helpers/compressOrDecompress/compress/proofTree';
import { ProvableStatement } from '../../../../yamma/server/src/mm/ProvableStatement';
import { MmParser } from '../../../../yamma/server/src/mm/MmParser';
import { defaultConfig } from '../../../../src';
import { BlockStatement } from '../../../../yamma/server/src/mm/BlockStatement';

describe(`proofTree`, () => {
    it(`can compress demo0.mm th1`, () => {
        const label = 'th1';
        const mmParser = parseMm(exampleFiles['example.mm']);
        const theorem = mmParser.labelToStatementMap.get(label);

        if (!(theorem instanceof ProvableStatement)) {
            throw new Error(`${label} is not a $p statement in the database`);
        }

        const result = buildProofTree(mmParser, theorem, () => {});

        expect(result).toEqual({
            label: 'mp',
            children: [
                {
                    label: 'weq',
                    children: [
                        {
                            label: 'tpl',
                            children: [
                                { label: 'tt', children: [], key: 'tt' },
                                { label: 'tze', children: [], key: 'tze' },
                            ],
                            key: 'tt tze tpl',
                        },
                        { label: 'tt', children: [], key: 'tt' },
                    ],
                    key: 'tt tze tpl tt weq',
                },
                {
                    label: 'weq',
                    children: [
                        { label: 'tt', children: [], key: 'tt' },
                        { label: 'tt', children: [], key: 'tt' },
                    ],
                    key: 'tt tt weq',
                },
                {
                    label: 'a2',
                    children: [{ label: 'tt', children: [], key: 'tt' }],
                    key: 'tt a2',
                },
                {
                    label: 'mp',
                    children: [
                        {
                            label: 'weq',
                            children: [
                                {
                                    label: 'tpl',
                                    children: [
                                        {
                                            label: 'tt',
                                            children: [],
                                            key: 'tt',
                                        },
                                        {
                                            label: 'tze',
                                            children: [],
                                            key: 'tze',
                                        },
                                    ],
                                    key: 'tt tze tpl',
                                },
                                { label: 'tt', children: [], key: 'tt' },
                            ],
                            key: 'tt tze tpl tt weq',
                        },
                        {
                            label: 'wim',
                            children: [
                                {
                                    label: 'weq',
                                    children: [
                                        {
                                            label: 'tpl',
                                            children: [
                                                {
                                                    label: 'tt',
                                                    children: [],
                                                    key: 'tt',
                                                },
                                                {
                                                    label: 'tze',
                                                    children: [],
                                                    key: 'tze',
                                                },
                                            ],
                                            key: 'tt tze tpl',
                                        },
                                        {
                                            label: 'tt',
                                            children: [],
                                            key: 'tt',
                                        },
                                    ],
                                    key: 'tt tze tpl tt weq',
                                },
                                {
                                    label: 'weq',
                                    children: [
                                        {
                                            label: 'tt',
                                            children: [],
                                            key: 'tt',
                                        },
                                        {
                                            label: 'tt',
                                            children: [],
                                            key: 'tt',
                                        },
                                    ],
                                    key: 'tt tt weq',
                                },
                            ],
                            key: 'tt tze tpl tt weq tt tt weq wim',
                        },
                        {
                            label: 'a2',
                            children: [
                                { label: 'tt', children: [], key: 'tt' },
                            ],
                            key: 'tt a2',
                        },
                        {
                            label: 'a1',
                            children: [
                                {
                                    label: 'tpl',
                                    children: [
                                        {
                                            label: 'tt',
                                            children: [],
                                            key: 'tt',
                                        },
                                        {
                                            label: 'tze',
                                            children: [],
                                            key: 'tze',
                                        },
                                    ],
                                    key: 'tt tze tpl',
                                },
                                { label: 'tt', children: [], key: 'tt' },
                                { label: 'tt', children: [], key: 'tt' },
                            ],
                            key: 'tt tze tpl tt tt a1',
                        },
                    ],
                    key: 'tt tze tpl tt weq tt tze tpl tt weq tt tt weq wim tt a2 tt tze tpl tt tt a1 mp',
                },
            ],
            key: 'tt tze tpl tt weq tt tt weq tt a2 tt tze tpl tt weq tt tze tpl tt weq tt tt weq wim tt a2 tt tze tpl tt tt a1 mp mp',
        });
    });

    it(`throws if parent block is not defined`, () => {
        expect(() =>
            buildProofTree(
                {} as MmParser,
                { Label: 'th1' } as ProvableStatement,
                () => {},
            ),
        ).toThrow(`th1 $p parent block is not a block`);
    });

    it(`throws if the proof is empty`, () => {
        expect(() =>
            buildProofTree(
                {} as MmParser,
                {
                    ParentBlock: new BlockStatement(),
                    Proof: [] as ProvableStatement['Proof'],
                } as ProvableStatement,
                defaultConfig.compress.handlerForIncompleteProof,
            ),
        ).toThrow('the proof does not leave exactly one entry on the stack');
    });

    it(`throws if label is not defined`, () => {
        expect(() =>
            buildProofTree(
                { labelToStatementMap: new Map() } as MmParser,
                {
                    ParentBlock: new BlockStatement(),
                    Proof: ['uh'] as ProvableStatement['Proof'],
                } as ProvableStatement,
                defaultConfig.compress.handlerForIncompleteProof,
            ),
        ).toThrow('unknown label uh');
    });
});
