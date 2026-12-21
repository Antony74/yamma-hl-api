import { describe, expect, it } from 'vitest';

import { exampleFiles } from './examples';
import { decompress } from '../src/decompress';

describe('decompress', () => {
    it(`can decompress a proof`, () => {
        const result = decompress(
            exampleFiles['example-compressed1.mm'],
            ['th1'],
            false,
        );

        expect(result).toEqual(exampleFiles['example.mm']);
    });
});
