import { describe, expect, it, vi } from 'vitest';
import { parseMm } from '../../../../src/unifier';
import { exampleFiles } from '../../../examples';
import { decompressProof } from '../../../../src/helpers/compressOrDecompress/decompress/decompressProof';
import { defaultConfig } from '../../../../src';
import { ProofCompressor } from '../../../../yamma/server/src/mmp/ProofCompressor';
import { BlockStatement } from '../../../../yamma/server/src/mm/BlockStatement';
import { MmToken } from '../../../../yamma/server/src/grammar/MmLexer';
import { MmParser } from '../../../../yamma/server/src/mm/MmParser';
import { ProvableStatement } from '../../../../yamma/server/src/mm/ProvableStatement';
import { LabeledStatement } from '../../../../yamma/server/src/mm/LabeledStatement';
import { Statement } from '../../../../yamma/server/src/mm/Statements';
import { splitToTokensDefault } from '../../../../yamma/server/src/mm/Utils';
import { Frame } from '../../../../yamma/server/src/mm/Frame';

const normalProof = [
    'th1 $p |- t = t $=',
    '  tt tze tpl tt weq tt tt weq tt a2 tt tze tpl tt weq tt tze tpl tt weq tt tt',
    '  weq wim tt a2 tt tze tpl tt tt a1 mp mp $.',
].join('\n');

describe(`decompressProof`, () => {
    it(`can decompress th1`, () => {
        const mmParser = parseMm(exampleFiles['example-compressed.mm']);
        const result = decompressProof(
            mmParser,
            'th1',
            0,
            defaultConfig.compress,
        );
        expect(result).toEqual(normalProof);
    });

    it(`sensibly handles a proof that is already decompressed`, () => {
        const mmParser = parseMm(exampleFiles['example.mm']);
        const result = decompressProof(
            mmParser,
            'th1',
            0,
            defaultConfig.compress,
        );
        expect(result).toEqual(normalProof);
    });

    it(`throws if it can't find the proof`, () => {
        const mmParser = parseMm(exampleFiles['example-compressed.mm']);
        expect(() =>
            decompressProof(mmParser, 'thz', 0, defaultConfig.compress),
        ).toThrow('thz is not a $p statement in the database');
    });

    it(`throws if the theorem's frame is undefined`, () => {
        const mmParser = parseMm(exampleFiles['example-compressed.mm']);
        const theorem = mmParser.labelToStatementMap.get(
            'th1',
        ) as ProvableStatement;
        theorem.frame = undefined;
        expect(() =>
            decompressProof(mmParser, 'th1', 0, defaultConfig.compress),
        ).toThrow('th1 $p statement theorem.frame undefined');
    });

    it(`throws if the compressed proof is corrupt`, () => {
        const index = exampleFiles['example-compressed.mm'].indexOf('th1');

        // cSpell:disable
        const mmParser = parseMm(
            exampleFiles['example-compressed.mm'].slice(0, index) +
                'th1 $p |- t = t $= ( tze ) ABCZYZ $.',
        );
        // cSpell:enable

        expect(() =>
            decompressProof(mmParser, 'th1', 0, defaultConfig.compress),
        ).toThrow('the proof of th1 cannot be decompressed');
    });

    it(`can decompress a theorem with floating hypotheses (mp2)`, () => {
        const mmParser = parseMm(exampleFiles['example-mp2-compressed.mm']);
        const result = decompressProof(
            mmParser,
            'mp2',
            2,
            defaultConfig.compress,
        );
        expect(result).toEqual(
            [
                '  mp2 $p |- ch $=',
                '    wps wch mp2.2 wph wps wch wi mp2.1 mp2.3 ax-mp ax-mp $.',
            ].join('\n'),
        );
    });

    it(`throws if the proof is empty`, () => {
        const index = exampleFiles['example-compressed.mm'].indexOf('th1');

        const mmParser = parseMm(
            exampleFiles['example-compressed.mm'].slice(0, index) +
                'th1 $p |- t = t $= ( ) $.',
        );

        expect(() =>
            decompressProof(mmParser, 'th1', 0, defaultConfig.compress),
        ).toThrow('the proof does not leave exactly one entry on the stack');
    });

    it(`throws is there is an unknown label`, () => {
        const mmParser = parseMm(
            [
                // cSpell:disable
                '$c -> ( ) |- wff $.',
                '$v ph $.',
                '$v ps $.',
                'wph $f wff ph $.',
                'wps $f wff ps $.',
                'wi $a wff ( ph -> ps ) $.',
                '',
                '${',
                '  min $e |- ph $.',
                '  maj $e |- ( ph -> ps ) $.',
                '  ax-mp $a |- ps $.',
                '$}',
                '',
                '${',
                `  mp2.1 $e |- ph $.`,
                `  mp2.2 $e |- ps $.`,
                `  mp2.3 $e |- ( ph -> ( ps -> ch ) ) $.`,
                `  mp2 $p |- ch $=`,
                `    ( wi ax-mp ) BCEABCGDFHH $.`,
                '$}',
                // cSpell:enable
            ].join('\n'),
        );

        expect(() =>
            decompressProof(mmParser, 'mp2', 0, defaultConfig.compress),
        ).toThrow(
            [
                'The proof of mp2 cannot be decompressed:',
                'Unknown label ch found in mp2',
                'Unknown label ch found in mp2.3',
            ].join('\n'),
        );
    });

    it(`throws if DecompressProof reports an error`, () => {
        const mmParser = parseMm(
            [
                // cSpell:disable
                '${',
                `  mp2.1 $e |- ph $.`,
                `  mp2.2 $e |- ps $.`,
                `  mp2.3 $e |- ( ph -> ( ps -> ch ) ) $.`,
                `  mp2 $p |- ch $=`,
                `    ( wi ax-mp ) BCEABCGDFHH $.`,
                '$}',
                // cSpell:enable
            ].join('\n'),
        );

        expect(() =>
            decompressProof(mmParser, 'mp2', 0, defaultConfig.compress),
        ).toThrow(
            `the proof of mp2 cannot be decompressed: Theorem mp2 : 'ax-mp' is not the label of an assertion or optional hypothesis`,
        );
    });

    it(`throws if it encounters a non-statement`, () => {
        vi.spyOn(
            ProofCompressor.prototype,
            'DecompressProof',
        ).mockImplementation(() => {
            return ['not a statement' as unknown as Statement];
        });

        // cSpell:disable
        const content: MmToken[] = splitToTokensDefault(
            '|- ch $= ( wi ax-mp ) BCEABCGDFHH XDFE UIERA',
        );
        // cSpell:enable

        const theorem = new ProvableStatement(
            {} as MmToken,
            content,
            new BlockStatement(),
        );

        theorem.frame = new Frame(theorem);

        expect(() =>
            decompressProof(
                {
                    labelToStatementMap: new Map<string, LabeledStatement>([
                        ['mp2', theorem],
                    ]),
                } as MmParser,
                'mp2',
                0,
                defaultConfig.compress,
            ),
        ).toThrow(`unexpected statement in the proof of mp2`);

        vi.restoreAllMocks();
    });
});
