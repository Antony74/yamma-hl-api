import { describe, expect, it, test } from 'vitest';
import { parseMm } from '../../src/unifier';
import { exampleFiles } from '../examples';
import { compressProof } from '../../src/helpers/compressProof';

describe(`compressProof`, () => {
    it(`can compress demo0.mm th1`, () => {
        const mmParser = parseMm(exampleFiles['example.mm']);
        const result = compressProof(mmParser, 'th1');
        expect(result).toEqual(
            [
                'th1 $p |- t = t $=',
                '  ( tze tpl weq a2 wim a1 mp ) ABCZADZAADZAEZJJKFLIAAGHH $.',
            ].join('\n'),
        );
    });
});
