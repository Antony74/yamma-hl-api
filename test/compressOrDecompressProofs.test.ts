import { describe, expect, it } from 'vitest';

import { compressOrDecompressProofs } from '../src/helpers/compressOrDecompress/compressOrDecompressProofs';
import { exampleFiles } from './examples';
import { compressProof } from '../src/helpers/compressOrDecompress/compress/compressProof';
import { decompressProof } from '../src/helpers/compressOrDecompress/decompress/decompressProof';

describe.skip('compressOrDecompressProofs', () => {
    it(`can compress a proof`, () => {
        const result = compressOrDecompressProofs(
            compressProof,
            exampleFiles['example.mm'],
            ['th1'],
            false,
        );

        expect(result).toEqual(exampleFiles['example-compressed1.mm']);
    });

    it(`can decompress a proof`, () => {
        const result = compressOrDecompressProofs(
            decompressProof,
            exampleFiles['example-compressed1.mm'],
            ['th1'],
            false,
        );

        expect(result).toEqual(exampleFiles['example.mm']);
    });

    it(`throws if it can't find proof`, () => {
        expect(() =>
            compressOrDecompressProofs(
                compressProof,
                exampleFiles['example.mm'],
                ['th1', 'th2', 'th3', 'th4'],
                false,
            ),
        ).toThrow(['th3 not found', 'th4 not found'].join('\n'));
    });
});
