// Ensures a headless Chromium binary (plus its shared libraries) is available
// for Remotion rendering. The sandbox has no system Chrome, no apt access, and
// cannot reach the Google storage bucket Remotion downloads from, so we use the
// binary shipped inside the @sparticuz/chromium npm package instead.
//
// After running this script, render with:
//   LD_LIBRARY_PATH=/tmp/al2023libs/lib:$LD_LIBRARY_PATH npx remotion render ...
import {existsSync, mkdirSync, writeFileSync} from 'fs';
import {execFileSync} from 'child_process';
import {createRequire} from 'module';
import zlib from 'zlib';

const require = createRequire(import.meta.url);
const chromium = require('@sparticuz/chromium');

const BIN = '/tmp/chromium';
const LIB_DIR = '/tmp/al2023libs/lib';

// 1. Extract the Chromium binary (no-op if already extracted).
const binPath = await chromium.default.executablePath();
if (binPath !== BIN) {
  console.error(`expected chromium at ${BIN} but got ${binPath}`);
  process.exit(1);
}

// 2. Extract the shared libraries Chromium links against (libnss3, libnspr4, ...).
if (!existsSync(`${LIB_DIR}/libnss3.so`)) {
  const pkgDir = require.resolve('@sparticuz/chromium/package.json').replace(
    /package\.json$/,
    ''
  );
  const compressed = `${pkgDir}bin/al2023.tar.br`;
  const tarPath = '/tmp/al2023.tar';
  writeFileSync(tarPath, zlib.brotliDecompressSync(require('fs').readFileSync(compressed)));
  mkdirSync('/tmp/al2023libs', {recursive: true});
  execFileSync('tar', ['-xf', tarPath, '-C', '/tmp/al2023libs']);
  console.log(`extracted shared libraries to ${LIB_DIR}`);
} else {
  console.log(`shared libraries already present in ${LIB_DIR}`);
}

console.log(`chromium ready at ${binPath}`);
