import { MmToken } from '../../yamma/server/src/grammar/MmLexer';
import { TokenReader } from '../../yamma/server/src/mm/TokenReader';

export type SpecialToken = { token: MmToken; index: number };

export class TokenReaderWithIndex extends TokenReader {
    private _lastToken: MmToken | undefined;
    private _index = 0;
    private _line = 0;
    private _column = 0;
    private _inComment = false;
    private _scopeDepth = 0;
    private _lastDollarsEquals: SpecialToken | undefined;
    private _lastCloseBracket: SpecialToken | undefined;

    constructor(
        public readonly _mmData: string,
        tokens: MmToken[],
    ) {
        super(tokens);
    }

    Read(): MmToken | undefined {
        this._lastToken = super.Read();

        if (this._lastToken) {
            const value = this._lastToken.value;

            if (this._inComment) {
                if (value === '$)') {
                    this._inComment = false;
                } else if (value.includes('$(')) {
                    throw new Error('Characters $( found in a comment');
                } else if (value.includes('$)')) {
                    throw new Error('Characters $) found in a comment');
                }
            } else {
                switch (value) {
                    case '$(':
                        this._inComment = true;
                        break;
                    case '${':
                        ++this._scopeDepth;
                        break;
                    case '$}':
                        --this._scopeDepth;
                        if (this._scopeDepth < 0) {
                            throw new Error('$} without corresponding ${');
                        }
                        break;
                    case '$=':
                        this._lastDollarsEquals = {
                            token: this._lastToken,
                            index: this.advanceToAndGetLastTokenIndex(),
                        };
                        break;
                    case ')':
                        this._lastCloseBracket = {
                            token: this._lastToken,
                            index: this.advanceToAndGetLastTokenIndex(),
                        };
                        break;
                }
            }
        }

        return this._lastToken;
    }

    advanceToAndGetLastTokenIndex(): number {
        const lastTokenLine = this._lastToken?.line ?? 0;
        const lastTokenColumn = this._lastToken?.column ?? 0;

        while (
            this._line < lastTokenLine ||
            (this._line === lastTokenLine && this._column < lastTokenColumn)
        ) {
            switch (this._mmData[this._index]) {
                case '\r':
                    break;

                case '\n':
                    ++this._line;
                    this._column = 0;
                    break;

                default:
                    ++this._column;
            }
            ++this._index;
        }

        return this._index;
    }

    get lastTokenLength(): number {
        return this._lastToken?.value.length ?? 0;
    }

    getClosingString(): string {
        const lines: string[] = [''];

        if (this._inComment) {
            // Would be trivial to close, but this should not be needed to truncate about a particular proof
            throw new Error(`getClosingString called while in comment`);
        }

        for (let index = this._scopeDepth; index > 0; --index) {
            lines.push('  '.repeat(index) + '$}');
        }

        lines.push('');

        return lines.join('\n');
    }

    get lastDollarsEquals() {
        return this._lastDollarsEquals;
    }

    get lastCloseBracket() {
        return this._lastCloseBracket;
    }
}

export const logToken = (token: MmToken | undefined) => {
    if (token) {
        console.log(`${token.value} ${token.line} ${token.column}`);
    }
};
