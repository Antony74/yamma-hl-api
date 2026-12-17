import { describe, expect, it } from 'vitest';
import { parseMm } from '../../src/unifier';
import { exampleFiles } from '../examples';
import { compressProof } from '../../src/helpers/compressProof';

const compressedProof = [
    'th1 $p |- t = t $=',
    '  ( tze tpl weq a2 wim a1 mp ) ABCZADZAADZAEZJJKFLIAAGHH $.',
].join('\n');

describe(`compressProof`, () => {
    it(`can compress demo0.mm th1`, () => {
        const mmParser = parseMm(exampleFiles['example.mm']);
        const result = compressProof(mmParser, 'th1');
        expect(result).toEqual(compressedProof);
    });

    it(`sensibly handles a proof that is already compressed`, () => {
        const mmParser = parseMm(exampleFiles['example-compressed.mm']);
        const result = compressProof(mmParser, 'th1');
        expect(result).toEqual(compressedProof);
    });
});
