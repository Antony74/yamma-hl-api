import { describe, expect, it } from 'vitest';
import { getChunksForCompressOrDecompressProofs } from '../../../src/helpers/compressOrDecompress/getChunksForCompressOrDecompressProofs';
import { exampleFiles } from '../../examples';
import { compressProof } from '../../../src/helpers/compressOrDecompress/compress/compressProof';
import { defaultConfig, parseMm } from '../../../src';

describe('getChunksForCompressOrDecompressProofs ', () => {
    it(`is happy to compress zero proofs`, () => {
        const mmData = exampleFiles['example.mm'];
        const mmParser = parseMm(mmData);
        const result = getChunksForCompressOrDecompressProofs(
            compressProof,
            mmParser,
            mmData,
            [],
            defaultConfig,
        );
        expect(result.join('')).toEqual(mmData);
    });
});
