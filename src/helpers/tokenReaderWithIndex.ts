import { MmToken } from '../../yamma/server/src/grammar/MmLexer';
import { TokenReader } from '../../yamma/server/src/mm/TokenReader';

// Determine if a character is white space in Metamath.
const isMmWs = (ch: string): boolean => {
    // This doesn't include \v ("vertical tab"), as the spec omits it.
    return (
        ch === ' ' || ch === '\n' || ch === '\t' || ch === '\f' || ch === '\r'
    );
};

export class TokenReaderWithIndex extends TokenReader {
    private _lastToken: MmToken | undefined;
    private _index = 0;
    private _line = 0;
    private _column = 0;
    private _inComment = false;
    private _scopeDepth = 0;
    private _lastDollarsEqualsIndex: number | undefined;
    private _lastTokenIndex = 0;

    constructor(public readonly _mmData: string) {
        super([]);
    }

    private nextToken(): MmToken | undefined {
        let ch: string;
        let token = '';

        // Skip whitespace
        while (!!(ch = this._mmData.charAt(this._index)) && isMmWs(ch)) {
            if (ch === '\n') {
                ++this._line;
                this._column = 0;
            } else {
                ++this._column;
            }
            ++this._index;
        }

        this._lastTokenIndex = this._index;
        const tokenColumn = this._column;

        // Get token
        while (!!(ch = this._mmData.charAt(this._index)) && !isMmWs(ch)) {
            if (ch < '!' || ch > '~') {
                throw new Error(
                    'Invalid character read with code 0x' +
                        ch.charCodeAt(0).toString(16),
                );
            }

            token += ch;
            ++this._column;
            ++this._index;
        }

        if (token === '') {
            // End of file
            return undefined;
        }

        return token ? new MmToken(token, this._line, tokenColumn) : undefined;
    }

    Read(): MmToken | undefined {
        this._lastToken = this.nextToken();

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
                    case '$[':
                        throw new Error(
                            'File inclusion $[ ... $] is not supported',
                        );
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
                        this._lastDollarsEqualsIndex = this._lastTokenIndex;
                        break;
                }
            }
        }

        return this._lastToken;
    }

    get lastTokenIndex(): number {
        return this._lastTokenIndex;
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

    get lastDollarsEqualsIndex() {
        return this._lastDollarsEqualsIndex;
    }
}

export const logToken = (token: MmToken | undefined) => {
    if (token) {
        console.log(`${token.value} ${token.line} ${token.column}`);
    }
};
