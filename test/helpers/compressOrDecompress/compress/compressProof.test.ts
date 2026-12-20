import { describe, expect, it, vi } from 'vitest';
import { parseMm } from '../../../../src/unifier';
import { exampleFiles } from '../../../examples';
import { compressProof } from '../../../../src/helpers/compressOrDecompress/compress/compressProof';
import { ProvableStatement } from '../../../../src';

const compressedProof = [
    'th1 $p |- t = t $=',
    '  ( tze tpl weq a2 wim a1 mp ) ABCZADZAADZAEZJJKFLIAAGHH $.',
].join('\n');

const maxLineLength = 76;

describe(`compressProof`, () => {
    it(`can compress demo0.mm th1`, () => {
        const mmParser = parseMm(exampleFiles['example.mm']);
        const result = compressProof(
            mmParser,
            'th1',
            0,
            maxLineLength,
            () => {},
        );
        expect(result).toEqual(compressedProof);
    });

    it(`sensibly handles a proof that is already compressed`, () => {
        const mmParser = parseMm(exampleFiles['example-compressed.mm']);
        const result = compressProof(
            mmParser,
            'th1',
            0,
            maxLineLength,
            () => {},
        );
        expect(result).toEqual(compressedProof);
    });

    it(`calls the handler and returns undefined if the proof is incomplete`, () => {
        const handler = vi.fn();

        const index = exampleFiles['example.mm'].indexOf('th1');

        const mmParser = parseMm(
            exampleFiles['example.mm'].slice(0, index) +
                'th1 $p |- t = t $= ? $.',
        );

        const result = compressProof(
            mmParser,
            'th1',
            0,
            maxLineLength,
            handler,
        );
        expect(result).toEqual(undefined);
        expect(handler).toHaveBeenCalledWith(
            `th1 is incomplete (contains '?')`,
        );
    });

    it(`throws if it can't find the proof`, () => {
        const mmParser = parseMm(exampleFiles['example.mm']);
        expect(() =>
            compressProof(mmParser, 'thz', 0, maxLineLength, () => {}),
        ).toThrow('thz is not a $p statement in the database');
    });

    it(`throws if the theorem's frame is undefined`, () => {
        const label = 'th1';
        const mmParser = parseMm(exampleFiles['example.mm']);

        const theorem = mmParser.labelToStatementMap.get(
            label,
        ) as ProvableStatement;

        theorem.frame = undefined;

        expect(() =>
            compressProof(mmParser, label, 0, maxLineLength, () => {}),
        ).toThrow('th1 $p statement theorem.frame undefined');
    });
});
