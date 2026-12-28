import { describe, expect, it } from 'vitest';
import { unifierConfigSchema } from '../src/configSchema';
import { defaultConfig } from '../src/browser';
import { z } from 'zod';

const expectZodError = (
    error: Parameters<typeof z.prettifyError>[0] | undefined,
) => {
    expect(error).toBeDefined();
    return expect(z.prettifyError(error!));
};

describe(`configSchemas`, () => {
    it(`validates an empty object`, () => {
        expect(unifierConfigSchema.safeParse({}).success).toEqual(true);
    });

    it(`validates the default config`, () => {
        expect(unifierConfigSchema.safeParse(defaultConfig).success).toEqual(
            true,
        );
    });

    it(`detects mmFileFullPath not a string`, () => {
        const result = unifierConfigSchema.safeParse({
            mm: { mmFileFullPath: 1 },
        });

        expectZodError(result.error).toContain(
            'Invalid input: expected string, received number',
        );
    });

    it.each(['throw', 'console', 'ignore', () => {}])(
        `validates handlerForIncompleteProof %s`,
        (handlerForIncompleteProof) => {
            const result = unifierConfigSchema.safeParse({
                compress: { handlerForIncompleteProof },
            });

            expect(result.success).toEqual(true);
        },
    );

    it(`detects handlerForIncompleteProof not a recognized handler`, () => {
        const result = unifierConfigSchema.safeParse({
            compress: { handlerForIncompleteProof: 'explode' },
        });

        expectZodError(result.error).toContain(
            'compress.handlerForIncompleteProof',
        );
    });

    it(`detects a key it does not recognize`, () => {
        const result = unifierConfigSchema.safeParse({ hello: 'world' });

        expectZodError(result.error).toContain(`Unrecognized key: "hello"`);
    });
});
