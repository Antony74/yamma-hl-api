import { describe, expect, it, vi } from 'vitest';
import { parseMm } from '../../../../src/unifier';
import { exampleFiles } from '../../../examples';
import { defaultConfig } from '../../../../src';

import {
    compressProof,
    formatCompressedProof,
} from '../../../../src/helpers/compressOrDecompress/compress/compressProof';
import { ProvableStatement } from '../../../../yamma/server/src/mm/ProvableStatement';

// cSpell:disable
const compressedProof = [
    'th1 $p |- t = t $=',
    '  ( tze tpl weq a2 wim a1 mp ) ABCZADZAADZAEZJJKFLIAAGHH $.',
].join('\n');
// cSpell:enable

describe(`compressProof`, () => {
    it(`can compress demo0.mm th1`, () => {
        const mmParser = parseMm(exampleFiles['example.mm']);
        const result = compressProof(
            mmParser,
            'th1',
            0,
            defaultConfig.compress,
        );
        expect(result).toEqual(compressedProof);
    });

    it(`sensibly handles a proof that is already compressed`, () => {
        const mmParser = parseMm(exampleFiles['example-compressed.mm']);
        const result = compressProof(
            mmParser,
            'th1',
            0,
            defaultConfig.compress,
        );
        expect(result).toEqual(compressedProof);
    });

    it(`calls the handler and returns undefined if the proof is incomplete`, () => {
        const handler = vi.fn();

        const mmParser = parseMm(exampleFiles['example-incomplete.mm']);

        const result = compressProof(mmParser, 'th1', 0, {
            ...defaultConfig.compress,
            handlerForIncompleteProof: handler,
        });
        expect(result).toEqual(undefined);
        expect(handler).toHaveBeenCalledWith(
            `th1 is incomplete (contains '?')`,
        );
    });

    it(`throws if it can't find the proof`, () => {
        const mmParser = parseMm(exampleFiles['example.mm']);
        expect(() =>
            compressProof(mmParser, 'thz', 0, defaultConfig.compress),
        ).toThrow('thz is not a $p statement in the database');
    });

    it(`throws if the theorem's frame is undefined`, () => {
        const label = 'th1';
        const mmParser = parseMm(exampleFiles['example.mm']);

        const theorem = mmParser.labelToStatementMap.get(
            label,
        ) as ProvableStatement;

        theorem.frame = undefined;

        expect(() =>
            compressProof(mmParser, label, 0, defaultConfig.compress),
        ).toThrow('th1 $p statement theorem.frame undefined');
    });

    it(`can compress a theorem with floating hypotheses (mp2)`, () => {
        const mmParser = parseMm(exampleFiles['example-mp2-normal.mm']);
        const result = compressProof(
            mmParser,
            'mp2',
            0,
            defaultConfig.compress,
        );
        expect(result).toEqual(
            [
                // cSpell:disable
                'mp2 $p |- ch $=',
                `  ( wi ax-mp ) BCEABCGDFHH $.`,
                // cSpell:enable
            ].join('\n'),
        );
    });
});

describe(`formatCompressedProof`, () => {
    it(`splits long proofs over multiple lines`, () => {
        // cSpell:disable
        const header = [
            `suprzub $p |- ( ( A C_ ZZ /\\ E. x e. ZZ A. y e. A y <_ x /\\ B e. A ) ->`,
            `                    B <_ sup ( A , RR , < ) ) $=`,
        ].join('\n');

        const labels = [
            `vz cz wss cv cle wbr wral wrex wcel w3a cr clt csup sseldd syl3anc wn`,
            `simp1 zssre sstrdi simp3 c0 wne ne0d simp2 suprzcl2 wor ltso wi wa zsupss`,
            `a1i ssrexv sylc supub mpd nltled`,
        ];

        const proofLetters = [
            `CFGZBHZAHZIJBCKAFLZDCMZNZDCOPQZVFCODVF`,
            `CFOVAVDVEUAZUBUCZVAVDVEUDZRVFCOVGVIVFVACUEUFZVDVGCMVHVFCDVJUGZVAVDVEUHZAB`,
            `CUISRVFVEVGDPJTVJVFABEOCDPOPUJVFUKUOVFCOGVCVBPJTBCKVBVCPJVBEHPJECLULBOKUM`,
            `ZACLZVNAOLVIVFVAVKVDVOVHVLVMABECOUNSVNACOUPUQURUSUT`,
        ];
        // cSpell:enable

        const result = formatCompressedProof(
            {
                header,
                labels: labels.join(' ').split(' '),
                proofLetters: proofLetters.join(''),
            },
            4,
            defaultConfig.compress.maxLineLength,
        );

        const indentSubsequent = (lines: string[]) => {
            return lines.map((line, index) => {
                return index ? '      ' + line : line;
            });
        };

        expect(result).toEqual(
            [
                '    ',
                header,
                '\n      ( ',
                indentSubsequent(labels).join('\n'),
                ' ) ',
                indentSubsequent(proofLetters).join('\n'),
                ' $.',
            ].join(''),
        );
    });
});
