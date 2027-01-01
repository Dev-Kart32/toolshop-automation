import { defineConfig } from 'eslint/config';
import playwright from 'eslint-plugin-playwright';
import prettier from 'eslint-config-prettier';
import tseslint from 'typescript-eslint';

export default defineConfig(
  { ignores: ['playwright-report/', 'test-results/'] },
  {
    files: ['**/*.ts'],
    extends: [tseslint.configs.recommendedTypeChecked], // Catches a missing await
    languageOptions: { parserOptions: { projectService: true } },
  },
  { files: ['tests/**/*.ts'], extends: [playwright.configs['flat/recommended']] }, // Playwright rules, tests only
  prettier, // Must be last: turns off rules that clash with Prettier
);