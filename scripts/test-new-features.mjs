import { build } from 'esbuild';
import { mkdir, rm } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const tempDir = '.tmp-feature-tests';
const testEntries = ['new-features-and-fixes.test'];

await rm(tempDir, { recursive: true, force: true });
await mkdir(tempDir, { recursive: true });

try {
  await build({
    entryPoints: testEntries.map((name) => `tests/${name}.ts`),
    outdir: tempDir,
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node20',
    logLevel: 'silent'
  });
  for (const name of testEntries) {
    await import(`${pathToFileURL(resolve(`${tempDir}/${name}.js`)).href}?t=${Date.now()}`);
  }
} finally {
  await rm(tempDir, { recursive: true, force: true });
}
