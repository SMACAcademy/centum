import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: ['**/node_modules/**', '**/.next/**', '**/out/**', '**/out-*/**', 'test-results/**', 'playwright-report*/**', '.superpowers/**', '.claude/**', '**/next-env.d.ts'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: { globals: { window: 'readonly', document: 'readonly', navigator: 'readonly', console: 'readonly', process: 'readonly', crypto: 'readonly', globalThis: 'readonly', localStorage: 'readonly', URL: 'readonly', fetch: 'readonly', setTimeout: 'readonly', clearTimeout: 'readonly', indexedDB: 'readonly', Blob: 'readonly', File: 'readonly', FileReader: 'readonly', TextEncoder: 'readonly', matchMedia: 'readonly', SharedArrayBuffer: 'readonly', Atomics: 'readonly', Int32Array: 'readonly' } },
    rules: { '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }] },
  },
  { files: ['scripts/**/*.mjs'], languageOptions: { globals: { Buffer: 'readonly' } } },
  {
    // The service worker template: worker globals, and the build fills in __PRECACHE__.
    files: ['apps/web/src/sw/sw.template.js'],
    languageOptions: { globals: { self: 'readonly', caches: 'readonly', Response: 'readonly', __PRECACHE__: 'readonly' } },
  },
);
