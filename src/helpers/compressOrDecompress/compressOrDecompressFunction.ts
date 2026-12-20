import { CompleteHandler } from 'execute-cmd';
import { MmParser } from '../../../yamma/server/src/mm/MmParser';

export type CompressOrDecompressFunction = (
    mmParser: MmParser,
    label: string,
    handlerForIncompleteProof: CompleteHandler,
) => string | undefined;
