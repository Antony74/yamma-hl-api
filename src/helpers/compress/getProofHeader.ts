import { ProvableStatement } from '../../../yamma/server/src/mm/ProvableStatement';

export const getProofHeader = (theorem: ProvableStatement) => {
    const tokens = theorem.Content.map((token) => token.value);
    const equalsIndex: number = tokens.indexOf('$=');
    const header: string = tokens.slice(0, equalsIndex + 1).join(' ');

    return [theorem.Label, '$p', header].join(' ');
};
