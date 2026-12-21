import { MmParser } from '../../../yamma/server/src/mm/MmParser';
import { CompressCompleteConfig } from '../../unifierDefinitions';

export type CompressOrDecompressFunction = (
    mmParser: MmParser,
    label: string,
    indent: number,
    compressConfig: CompressCompleteConfig,
) => string | undefined;
