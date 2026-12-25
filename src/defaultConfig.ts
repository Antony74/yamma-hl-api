import DiagnosticMessageForSyntaxError, {
    DisjVarAutomaticGeneration,
    ProofMode,
    LabelsOrderInCompressedProof,
} from '../yamma/server/src/mm/ConfigurationManager';

import { UnifierConfigComplete } from './unifierDefinitions';
import { MmParser } from '../yamma/server/src/mm/MmParser';

/**
 * Default configuration used by the public API when no custom settings are provided.
 */
export const defaultConfig: UnifierConfigComplete = {
    common: {
        proofMode: ProofMode.compressed,
        variableKindsConfig: [
            {
                kind: 'wff',
                workingVarPrefix: 'W',
                lspSemantictokenType: 'variable',
            },
            {
                kind: 'setvar',
                workingVarPrefix: 'S',
                lspSemantictokenType: 'string',
            },
            {
                kind: 'class',
                workingVarPrefix: 'C',
                lspSemantictokenType: 'keyword',
            },
        ],
    },
    compress: {
        maxLineLength: 79,
        handlerForIncompleteProof: (msg) => {
            throw new Error(msg);
        },
    },
    mm: {
        maxNumberOfProblems: 100,
        mmFileFullPath: '',
        disjVarAutomaticGeneration: DisjVarAutomaticGeneration.GenerateNone,
        labelsOrderInCompressedProof:
            LabelsOrderInCompressedProof.mostReferencedFirstAndNiceFormatting,
        diagnosticMessageForSyntaxError: DiagnosticMessageForSyntaxError.short,
        progressCallback: () => {},
        singleThread: false,
        createMmParser: (...params) => new MmParser(...params),
    },
    unifier: {
        maxNumberOfHypothesisDispositionsForStepDerivation: 100000,
        renumber: true,
        removeUnusedStatements: true,
        getProofStripHeader: true,
    },
};
