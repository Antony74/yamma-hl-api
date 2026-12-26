import { AssertionStatement } from '../../../../yamma/server/src/mm/AssertionStatement';
import type { BlockStatement } from '../../../../yamma/server/src/mm/BlockStatement';
import type { Frame } from '../../../../yamma/server/src/mm/Frame';
import { LabeledStatement } from '../../../../yamma/server/src/mm/LabeledStatement';
import { MmParser } from '../../../../yamma/server/src/mm/MmParser';
import { ProvableStatement } from '../../../../yamma/server/src/mm/ProvableStatement';
import {
    ZIStatement,
    ZRStatement,
} from '../../../../yamma/server/src/mm/Statements';
import { ProofCompressor } from '../../../../yamma/server/src/mmp/ProofCompressor';
import { CompressCompleteConfig } from '../../../unifierDefinitions';
import { getProofHeader } from '../../getProofHeader';
import { CompressOrDecompressFunction } from '../compressOrDecompressFunction';
import { formatLabels } from '../formatLabels';

type NormalProofComponents = { header: string; labels: string[] };

/**
 * A minimal Metamath proof decompressor: the converse of compressProof.
 *
 * Input: the label of a $p statement with a compressed proof, e.g.
 *     th1 $p |- t = t $=
 *       ( tze tpl weq a2 wim a1 mp ) ABCZADZAADZAEZJJKFLIAAGHH $.
 * Output: the same statement with a normal (uncompressed) proof, e.g.
 *     th1 $p |- t = t $=
 *       tt tze tpl tt weq tt tt weq tt a2 ... mp mp $.
 *
 * Yamma decodes the letters into a list of statements, in which a 'Z' is a
 * ZIStatement (mark the subproof just completed) and a back-reference is a
 * ZRStatement (repeat a marked subproof). We expand the back-references in
 * full, which is what a normal proof requires.
 */
export const decompressProof = (
    mmParser: MmParser,
    label: string,
    indent: number,
    { maxLineLength }: CompressCompleteConfig,
): string => {
    const components = decompressProofToComponents(mmParser, label);

    return formatNormalProof(components, indent, maxLineLength);
};

decompressProof satisfies CompressOrDecompressFunction;

export const formatNormalProof = (
    { header, labels }: NormalProofComponents,
    indent: number,
    maxLineLength: number,
) => {
    return [
        ' '.repeat(indent) + header,
        ...formatLabels([...labels, '$.'], indent + 2, maxLineLength),
    ].join('\n');
};

export const decompressProofToComponents = (
    mmParser: MmParser,
    label: string,
): NormalProofComponents => {
    const theorem = mmParser.labelToStatementMap.get(label);

    if (!(theorem instanceof ProvableStatement)) {
        throw new Error(`${label} is not a $p statement in the database`);
    }

    if (!theorem.hasCompressedProof) {
        // Proof is already decompressed
        return { header: getProofHeader(theorem), labels: theorem.Proof };
    }

    if (theorem.frame === undefined) {
        throw new Error(`${label} $p statement theorem.frame undefined`);
    }

    // Diagnostic comes from vscode-languageserver, which is yamma's dependency rather than ours
    const diagnostics: ConstructorParameters<typeof ProofCompressor>[0] = [];
    const proofCompressor = new ProofCompressor(diagnostics);
    const statements = proofCompressor.DecompressProof(
        theorem,
        mmParser.labelToStatementMap,
    );

    if (proofCompressor.failed) {
        if (diagnostics.length === 0) {
            checkFloatingHyps(theorem, theorem.frame);
        }

        const messages = diagnostics.map((d) => d.message).join('; ');
        throw new Error(
            `the proof of ${label} cannot be decompressed${messages ? `: ${messages}` : ''}`,
        );
    }

    // replay the proof with a stack, each entry being the labels of a subproof
    const stack: string[][] = [];
    const marked: string[][] = [];

    for (const statement of statements) {
        if (statement instanceof ZIStatement) {
            marked.push(stack[stack.length - 1]);
        } else if (statement instanceof ZRStatement) {
            stack.push(marked[statement.referencedZ]);
        } else if (statement instanceof LabeledStatement) {
            // an assertion consumes one stack entry per mandatory hypothesis; a hypothesis consumes none
            const arity: number =
                statement instanceof AssertionStatement
                    ? statement.frame!.fHyps.length +
                      statement.frame!.eHyps.length
                    : 0;

            const children = stack.splice(stack.length - arity, arity);
            stack.push([...children.flat(), statement.Label]);
        } else {
            throw new Error(`unexpected statement in the proof of ${label}`);
        }
    }

    if (stack.length !== 1) {
        throw new Error(
            'the proof does not leave exactly one entry on the stack',
        );
    }

    return { header: getProofHeader(theorem), labels: stack[0] };
};

/**
 * The letters of a compressed proof number the mandatory hypotheses first ($f then $e),
 * so if a variable is missing its $f hypothesis every later letter means the wrong thing,
 * and yamma can only tell us that decompression failed.  Check up front instead: every
 * symbol in the theorem and its $e hypotheses must be a constant or a variable with a $f.
 */
export const checkFloatingHyps = (theorem: ProvableStatement, frame: Frame) => {
    const variablesWithFHyps = new Set(
        frame.fHyps.map((fHyp) => fHyp.Variable),
    );

    const isConstant = (symbol: string): boolean => {
        for (
            let block: BlockStatement | undefined = theorem.ParentBlock;
            block !== undefined;
            block = block.ParentBlock
        ) {
            if (block.c.has(symbol)) {
                return true;
            }
        }
        return false;
    };

    const problems: string[] = [theorem, ...frame.eHyps].flatMap(
        (statement) => {
            const unknowns = [...new Set(statement.formula)].filter(
                (symbol) =>
                    !isConstant(symbol) && !variablesWithFHyps.has(symbol),
            );
            return unknowns.map(
                (unknown) =>
                    `Unknown label ${unknown} found in ${statement.Label}`,
            );
        },
    );

    if (problems.length) {
        throw new Error(
            [
                `The proof of ${theorem.Label} cannot be decompressed: `,
                ...problems,
            ].join('\n'),
        );
    }
};
