// Model dosyalarını sabit (pinned) kaynaklardan public/models/ altına indirir ve SHA-256 ile doğrular.
// Kullanım: npm run setup
// Dosya zaten varsa ve hash'i doğruysa tekrar indirilmez.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'public', 'models');

const MODELS = [
  {
    // YuNet 2023mar — MIT lisansı, OpenCV Zoo (commit f12e127)
    file: 'face_detection_yunet_2023mar.onnx',
    url: 'https://media.githubusercontent.com/media/opencv/opencv_zoo/f12e12798e8314f7c074a6656816c048dcc95b7a/models/face_detection_yunet/face_detection_yunet_2023mar.onnx',
    sha256: '8f2383e4dd3cfbb4553ea8718107fc0423210dc964f9f4280604804ed2552fa4',
  },
  {
    // dima806/fairface_gender_image_detection (Apache-2.0) — onnx-community int8 dönüşümü
    file: 'fairface_gender_vit_int8.onnx',
    url: 'https://huggingface.co/onnx-community/fairface_gender_image_detection-ONNX/resolve/8e2913896361751b45f598ab1bcd914541a51ee2/onnx/model_quantized.onnx',
    sha256: '66c7093cce058fa8722bb452255f63a31c1d507a69b0fc98cb8254a826cf4cf4',
  },
];

const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

mkdirSync(outDir, { recursive: true });
for (const m of MODELS) {
  const target = join(outDir, m.file);
  if (existsSync(target) && sha256(readFileSync(target)) === m.sha256) {
    console.log(`✓ ${m.file} (zaten var)`);
    continue;
  }
  process.stdout.write(`↓ ${m.file} indiriliyor… `);
  const res = await fetch(m.url);
  if (!res.ok) throw new Error(`${m.file}: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const hash = sha256(buf);
  if (hash !== m.sha256) throw new Error(`${m.file}: SHA-256 uyuşmuyor (${hash})`);
  writeFileSync(`${target}.tmp`, buf);
  renameSync(`${target}.tmp`, target);
  console.log(`${(buf.length / 1e6).toFixed(1)} MB ✓`);
}
console.log('Modeller hazır: public/models/');
