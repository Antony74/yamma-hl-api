import { describe, expect, it } from 'vitest';
import { getChunksForCompressOrDecompressProofs } from '../../../src/helpers/compressOrDecompress/getChunksForCompressOrDecompressProofs';
import { exampleFiles } from '../../examples';
import { compressProof } from '../../../src/helpers/compressOrDecompress/compress/compressProof';
import { defaultConfig, parseMm } from '../../../src';
import { getParserAndTokenReader } from '../../../src/helpers/getParserAndTokenReader';
import { parseForCompressOrDecompressProofs } from '../../../src/helpers/compressOrDecompress/parseForCompressOrDecompressProofs';
import { applyDefaultsToConfig } from '../../../src/helpers/config';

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

    it(`skips compressing incomplete theorems if the handler allows it`, () => {
        const mmData = exampleFiles['example-incomplete.mm'];

        const config = applyDefaultsToConfig({
            compress: { handlerForIncompleteProof: () => {} },
        });

        const { mmParser, tokenReader } = getParserAndTokenReader(
            config,
            mmData,
        );

        const proofsToReplace = parseForCompressOrDecompressProofs(
            mmParser,
            tokenReader,
            ['th1'],
            false,
        );

        const result = getChunksForCompressOrDecompressProofs(
            compressProof,
            mmParser,
            mmData,
            proofsToReplace,
            config,
        );

        expect(result.join('')).toEqual(mmData);
    });
});
