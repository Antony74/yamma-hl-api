import { describe, expect, it } from 'vitest';

import { exampleFiles } from './examples';
import { compress } from '../src/compress';

describe('compress', () => {
    it(`can compress a proof`, () => {
        const result = compress(
            exampleFiles['example.mm'],
            ['th1'],
            false,
        );

        expect(result).toEqual(exampleFiles['example-compressed1.mm']);
    });

    it(`can compress more than one proof`, () => {
        const result = compress(
            exampleFiles['example.mm'],
            [],
            true,
        );

        expect(result).toEqual(exampleFiles['example-compressed.mm']);
    });

    it(`throws if it can't find proof`, () => {
        expect(() =>
            compress(
                exampleFiles['example.mm'],
                ['th1', 'th2', 'th3', 'th4'],
                false,
            ),
        ).toThrow(['th3 not found', 'th4 not found'].join('\n'));
    });
});
