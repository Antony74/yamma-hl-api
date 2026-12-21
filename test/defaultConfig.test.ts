import { describe, expect, it } from 'vitest';
import { defaultConfig } from '../src';

describe('handlerForIncompleteProof', () => {
    it(`throws`, () => {
        expect(() =>
            defaultConfig.compress.handlerForIncompleteProof('uh-oh'),
        ).toThrow('uh-oh');
    });
});
