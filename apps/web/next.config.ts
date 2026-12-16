import path from 'node:path';
import type { NextConfig } from 'next';
import { resolveBasePath } from './src/config/basePath';

// '' locally and in tests; '/centum' for the GitHub Pages build (pnpm build:pages). Throws on a bad value.
const basePath = resolveBasePath(process.env.NEXT_PUBLIC_BASE_PATH);

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Every page is prerendered to plain files in out/; GitHub Pages serves them with no Node process.
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  ...(basePath ? { basePath } : {}),
  // Workspace packages ship TypeScript source; Next compiles them.
  transpilePackages: ['@centum/units', '@centum/facts', '@centum/progress-store', '@centum/content-schema', '@centum/generators', '@centum/learning', '@centum/play', '@centum/exam', '@centum/content', '@centum/lab', '@centum/lab-render', '@centum/physics-models'],
  // The test build (pnpm build:pages:test) exports to out-test, so it can never be mistaken for the production out/.
  ...(process.env.CENTUM_OUT_DIR ? { distDir: process.env.CENTUM_OUT_DIR } : {}),
  turbopack: { root: path.resolve(process.cwd(), '../..') },
  // Always inlined (as '' when unset) so test-only code is dropped from production builds.
  env: { NEXT_PUBLIC_BASE_PATH: basePath, NEXT_PUBLIC_TEST_MODE: process.env.NEXT_PUBLIC_TEST_MODE ?? '' },
};

export default nextConfig;
