import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const shared = {
  entryPoints: [resolve(packageRoot, 'src/index.ts')],
  bundle: true,
  platform: 'neutral',
  target: 'es2022',
  legalComments: 'none',
};

await build({
  ...shared,
  format: 'esm',
  outfile: resolve(packageRoot, 'dist/index.js'),
});

await build({
  ...shared,
  format: 'cjs',
  outfile: resolve(packageRoot, 'dist/index.cjs'),
});

const vendorDir = resolve(packageRoot, '../../apps/playground/vendor');
mkdirSync(vendorDir, { recursive: true });
copyFileSync(resolve(packageRoot, 'dist/index.js'), resolve(vendorDir, 'bangla-digits.js'));
