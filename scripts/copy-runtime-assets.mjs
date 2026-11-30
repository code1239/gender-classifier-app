// ONNX Runtime Web'in WASM dosyasını public/ort/<sürüm>/ altına kopyalar (predev/prebuild).
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ortDir = join(root, 'node_modules', 'onnxruntime-web');
const { version } = JSON.parse(readFileSync(join(ortDir, 'package.json'), 'utf8'));
const outRoot = join(root, 'public', 'ort');

try {
  for (const entry of readdirSync(outRoot)) if (entry !== version) rmSync(join(outRoot, entry), { recursive: true });
} catch {
  /* klasör henüz yok */
}

const outDir = join(outRoot, version);
mkdirSync(outDir, { recursive: true });
copyFileSync(join(ortDir, 'dist', 'ort-wasm-simd-threaded.wasm'), join(outDir, 'ort-wasm-simd-threaded.wasm'));
console.log(`[copy-runtime-assets] onnxruntime-web ${version} -> public/ort/${version}/`);
