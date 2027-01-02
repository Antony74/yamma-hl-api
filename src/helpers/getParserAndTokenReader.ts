import { MmParser } from '../../yamma/server/src/mm/MmParser';
import { UnifierConfig } from '../unifierDefinitions';
import { applyDefaultsToConfig, mapConfigToGlobalState } from './config';
import { TokenReaderWithIndex } from './tokenReaderWithIndex';

export const getParserAndTokenReader = (
    config: UnifierConfig | undefined,
    mmData: string,
): { tokenReader: TokenReaderWithIndex; mmParser: MmParser } => {
    const completeConfig = applyDefaultsToConfig(config);

    const tokenReader = new TokenReaderWithIndex(mmData);

    const { createMmParser } = completeConfig.mm;
    const mmParser = createMmParser(mapConfigToGlobalState(completeConfig));

    return { tokenReader, mmParser };
};
