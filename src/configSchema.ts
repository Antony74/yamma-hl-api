import { z } from 'zod';

import {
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

export const variableKindConfigSchema = z
    .object({
        kind: z.string(),
        workingVarPrefix: z.string(),
        lspSemantictokenType: z.enum(['variable', 'string', 'keyword']),
    })
    .strict() satisfies z.ZodType<VariableKindConfig>;

export const unifierConfigCommonSchema = z
    .object({
        proofMode: z.enum(ProofMode),
        variableKindsConfig: z.array(variableKindConfigSchema),
    })
    .strict() satisfies z.ZodType<UnifierConfigCommon>;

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

export const unifierSchema = z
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

export const unifierConfigSchema = z
    .object({
        common: unifierConfigCommonSchema.partial().optional(),
        mm: mmConfigSchema.partial().optional(),
        unifier: unifierSchema.partial().optional(),
    })
    .strict() satisfies z.ZodType<UnifierConfig>;
