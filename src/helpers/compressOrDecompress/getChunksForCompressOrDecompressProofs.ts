import { MmParser } from '../../../yamma/server/src/mm/MmParser';
import { UnifierConfigComplete } from '../../unifierDefinitions';
import { compressProof } from './compress/compressProof';
import { decompressProof } from './decompress/decompressProof';
import { ProofToReplace } from './parseForCompressOrDecompressProofs';

export const getChunksForCompressOrDecompressProofs = (
    command: 'compress' | 'decompress',
    mmParser: MmParser,
    mmData: string,
    proofsToReplace: ProofToReplace[],
    config: UnifierConfigComplete,
): string[] => {
    const chunks: string[] = [];

    chunks.push(
        mmData.substring(
            0,
            proofsToReplace.length ? proofsToReplace[0].start : mmData.length,
        ),
    );

    for (let index = 0; index < proofsToReplace.length; ++index) {
        const { label, start, end, dollarsEquals } = proofsToReplace[index];

        const nextStart =
            index + 1 < proofsToReplace.length
                ? proofsToReplace[index + 1].start
                : mmData.length;

        const indent = start - mmData.lastIndexOf('\n', start) - 1;

        let result: string | undefined;

        chunks.push(
            mmData.substring(
                start,
                dollarsEquals.index + dollarsEquals.token.value.length,
            ),
        );

        chunks.push('\n');

        if (command === 'compress') {
            result = compressProof(mmParser, label, indent, config.compress);
        } else {
            result = decompressProof(mmParser, label, indent, config.compress);
        }

        if (result) {
            config.mm.progressCallback({ kind: 'compression', label });
            chunks.push(result);
        } else {
            chunks.push(
                mmData.substring(
                    dollarsEquals.index + dollarsEquals.token.value.length + 1,
                    end,
                ),
            );
        }

        chunks.push(mmData.substring(end, nextStart));
    }

    return chunks;
};
