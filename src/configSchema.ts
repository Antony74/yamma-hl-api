import { z } from 'zod';

import {
    CompressConfig,
    MmConfig,
    MmpUnifierConfig,
    UnifierConfig,
    UnifierConfigCommon,
    VariableKindConfig,
} from './unifierDefinitions';

import DiagnosticMessageForSyntaxError, {
    DisjVarAutomaticGeneration,
    LabelsOrderInCompressedProof,
    ProofMode,
} from '../yamma/server/src/mm/ConfigurationManager';
import { MmParser } from './universal';

/**
 * Zod schema that validates a {@link VariableKindConfig}: how a variable kind
 * is represented internally and mapped to editor semantic token types.
 */
export const variableKindConfigSchema = z
    .object({
        kind: z.string(),
        workingVarPrefix: z.string(),
        lspSemantictokenType: z.enum(['variable', 'string', 'keyword']),
    })
    .strict() satisfies z.ZodType<VariableKindConfig>;

/**
 * Zod schema that validates {@link UnifierConfigCommon}: settings shared by
 * the Metamath parser and the proof unifier.
 */
export const unifierConfigCommonSchema = z
    .object({
        proofMode: z.enum(ProofMode),
        variableKindsConfig: z.array(variableKindConfigSchema),
    })
    .strict() satisfies z.ZodType<UnifierConfigCommon>;

/**
 * Zod schema that validates {@link MmConfig}: configuration used when
 * creating a Metamath parser.
 */
export const mmConfigSchema = z
    .object({
        mmFileFullPath: z.string(),
        disjVarAutomaticGeneration: z.enum(DisjVarAutomaticGeneration),
        maxNumberOfProblems: z.number().int().nonnegative(),
        labelsOrderInCompressedProof: z.enum(LabelsOrderInCompressedProof),
        diagnosticMessageForSyntaxError: z.enum(
            DiagnosticMessageForSyntaxError,
        ),
        singleThread: z.boolean(),
        progressCallback: z.function({
            input: z.tuple([z.any()]),
            output: z.void(),
        }),
        createMmParser: z.function({
            input: z.tuple([z.any()]),
            output: z.custom<MmParser>(),
        }),
    })
    .strict() satisfies z.ZodType<MmConfig>;

/**
 * Zod schema that validates {@link CompressConfig}: configuration used when
 * compressing and decompressing proofs.
 */
export const compressConfigSchema = z
    .object({
        maxLineLength: z.number().int().nonnegative(),
        handlerForIncompleteProof: z.union([
            z.enum(['throw', 'console', 'ignore']),
            z.function({
                input: z.tuple([z.any()]),
                output: z.void(),
            }),
        ]),
    })
    .strict() satisfies z.ZodType<CompressConfig>;

/**
 * Zod schema that validates {@link MmpUnifierConfig}: configuration used by
 * the proof unifier.
 */
export const mmpUnifierSchema = z
    .object({
        maxNumberOfHypothesisDispositionsForStepDerivation: z
            .number()
            .int()
            .nonnegative(),
        renumber: z.boolean(),
        removeUnusedStatements: z.boolean(),
        leftMarginForCompressedProof: z.number().int().nonnegative(),
        characterPerLine: z.number().int().positive(),
        getProofStripHeader: z.boolean(),
    })
    .strict() satisfies z.ZodType<MmpUnifierConfig>;

/**
 * Zod schema that validates a user-supplied {@link UnifierConfig}.
 *
 * Every section, and every setting within a section, is optional; unknown
 * keys are rejected.
 */
export const unifierConfigSchema = z
    .object({
        common: unifierConfigCommonSchema.partial().optional(),
        compress: compressConfigSchema.partial().optional(),
        mm: mmConfigSchema.partial().optional(),
        unifier: mmpUnifierSchema.partial().optional(),
    })
    .strict() satisfies z.ZodType<UnifierConfig>;
