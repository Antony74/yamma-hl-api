import eslint from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig(
    globalIgnores(['coverage', 'dist', 'docs', 'yamma']),
    eslint.configs.recommended,
    tseslint.configs.recommended,
    {
        files: ['**/*.js'],
        languageOptions: { globals: globals.node },
        rules: { '@typescript-eslint/no-require-imports': 'off' },
    },
);
