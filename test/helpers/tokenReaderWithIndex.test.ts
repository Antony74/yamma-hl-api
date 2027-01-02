import { describe, expect, it, vi } from 'vitest';
import { MmToken } from '../../yamma/server/src/grammar/MmLexer';
import { TokensCreator } from '../../yamma/server/src/mm/TokensCreator';
import { exampleFiles } from '../examples';

import {
    logToken,
    TokenReaderWithIndex,
} from '../../src/helpers/tokenReaderWithIndex';

describe('TokenReaderWithIndex', () => {
    describe('read', () => {
        it(`throws on comment open within comment`, () => {
            const mmData = '$( $(';
            const tr = new TokenReaderWithIndex(mmData);
            tr.Read();
            expect(() => tr.Read()).toThrow('Characters $( found in a comment');
        });

        it(`throws on bad comment close characters within comment`, () => {
            const mmData = '$( z$)';
            const tr = new TokenReaderWithIndex(mmData);
            tr.Read();
            expect(() => tr.Read()).toThrow('Characters $) found in a comment');
        });

        it(`throws closing scope which never opened`, () => {
            const mmData = '$}';
            const tr = new TokenReaderWithIndex(mmData);
            expect(() => tr.Read()).toThrow('$} without corresponding ${');
        });

        it('throws on file inclusion', () => {
            const tr = new TokenReaderWithIndex('$[ other.mm $]');
            expect(() => tr.Read()).toThrow(
                'File inclusion $[ ... $] is not supported',
            );
        });

        it('throws on invalid character', () => {
            const tr = new TokenReaderWithIndex('\u2122');
            expect(() => tr.Read()).toThrow(
                'Invalid character read with code 0x2122',
            );
        });

        it('ignores file inclusion within a comment', () => {
            const tr = new TokenReaderWithIndex('$( $[ other.mm $] $)');
            const values: string[] = [];
            let token: MmToken | undefined;
            while ((token = tr.Read())) {
                values.push(token.value);
            }
            expect(values).toEqual(['$(', '$[', 'other.mm', '$]', '$)']);
        });

        it('returns undefined at the end of the file', () => {
            const tr = new TokenReaderWithIndex('$c \n');
            expect(tr.Read()?.value).toEqual('$c');
            expect(tr.Read()).toEqual(undefined);
            expect(tr.Read()).toEqual(undefined);
        });

        const positionExamples = Object.entries({
            ...exampleFiles,
            'mixed whitespace': ' $c  a\tb $.\r\n\r\n  $v x $.\n',
        }).filter(([name]) => !name.endsWith('.mmp'));

        it.each(positionExamples)(
            'gives the same tokens and positions as TokensCreator for %s',
            (_name, mmData) => {
                const tr = new TokenReaderWithIndex(mmData);
                const tokens: MmToken[] = [];
                let token: MmToken | undefined;
                while ((token = tr.Read())) {
                    tokens.push(token);
                }

                const position = ({ value, line, column }: MmToken) => ({
                    value,
                    line,
                    column,
                });

                expect(tokens.map(position)).toEqual(
                    new TokensCreator()
                        .createTokensFromText(mmData)
                        .map(position),
                );
            },
        );
    });

    describe('lastTokenLength', () => {
        it('is zero if there never was a token', () => {
            const mmData = '';
            const tr = new TokenReaderWithIndex(mmData);
            expect(tr.lastTokenLength).toEqual(0);
        });
    });

    describe('lastTokenIndex', () => {
        it('initially returns zero', () => {
            const mmData = '';
            const tr = new TokenReaderWithIndex(mmData);
            expect(tr.lastTokenIndex).toEqual(0);
        });

        it('ignores carriage returns', () => {
            const mmData = '$( $)';
            const tr = new TokenReaderWithIndex('\r' + mmData);
            tr.Read();
            tr.Read();
            expect(tr.lastTokenIndex).toEqual(4);
        });
    });

    describe('getClosingString', () => {
        it('throws when called inside a comment', () => {
            const mmData = '$(';
            const tr = new TokenReaderWithIndex(mmData);
            tr.Read();
            expect(() => tr.getClosingString()).toThrow(
                'getClosingString called while in comment',
            );
        });

        it('closes a scope', () => {
            const mmData = '${';
            const tr = new TokenReaderWithIndex(mmData);
            tr.Read();
            expect(tr.getClosingString()).toEqual('\n  $}\n');
        });
    });

    describe('lastFollowingDollarsEquals', () => {
        it('returns the index of $= correctly', () => {
            const mmData = 'mp2 $p ch $= ? $.';

            const tr = new TokenReaderWithIndex(mmData);

            expect(tr.lastDollarsEqualsIndex).toEqual(undefined);

            while (tr.Read()) {
                // do nothing
            }

            const indexOfLastDollarsEquals = tr.lastDollarsEqualsIndex;

            expect(indexOfLastDollarsEquals).toEqual(10);

            expect(
                mmData.slice(
                    indexOfLastDollarsEquals,
                    indexOfLastDollarsEquals! + 2,
                ),
            ).toEqual('$=');
        });
    });
});

describe('logToken', () => {
    it(`should log`, () => {
        const consoleMock = vi
            .spyOn(console, 'log')
            .mockImplementation(() => {});
        logToken(new MmToken('$(', 0, 0));
        expect(consoleMock).toHaveBeenCalledTimes(1);
        consoleMock.mockClear();
    });

    it(`should ignore undefined`, () => {
        const consoleMock = vi
            .spyOn(console, 'log')
            .mockImplementation(() => {});

        logToken(undefined);
        expect(consoleMock).toHaveBeenCalledTimes(0);
        consoleMock.mockClear();
    });
});
