// Göz hizalı yüz kırpma + normalize.
import type { Detection } from './detector';
import { MODEL_CONFIG } from './modelConfig';

/** Gözleri yataya getiren açı (radyan), (-π/2, π/2] aralığında. */
export function eyeAngle(d: Detection): number {
  const [a, b] = d.landmarks;
  let angle = Math.atan2(b.y - a.y, b.x - a.x);
  while (angle > Math.PI / 2) angle -= Math.PI;
  while (angle <= -Math.PI / 2) angle += Math.PI;
  return angle;
}

/** Kırpma geometrisi (orijinal resim pikselleri): merkez, kenar, açı. */
export function cropGeometry(d: Detection): { cx: number; cy: number; side: number; angle: number } {
  const { scale, centerOffsetY } = MODEL_CONFIG.crop;
  const box = Math.max(d.box.width, d.box.height);
  const angle = eyeAngle(d);
  const off = centerOffsetY * box;
  return {
    // merkez, hizalanmış yüzün "aşağı" yönünde kaydırılır
    cx: d.box.x + d.box.width / 2 - Math.sin(angle) * off,
    cy: d.box.y + d.box.height / 2 + Math.cos(angle) * off,
    side: box * scale,
    angle,
  };
}

/** Yüzü hizalayıp inputSize x inputSize'a örnekler; normalize edilmiş NCHW (RGB) tensor döner. */
export function cropAndNormalize(image: ImageBitmap, d: Detection): Float32Array {
  const { inputSize: size, mean, std } = MODEL_CONFIG.classifier;
  const { cx, cy, side, angle } = cropGeometry(d);

  const canvas = new OffscreenCanvas(size, size);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('2d context unavailable');
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, size, size);
  ctx.imageSmoothingQuality = 'high';
  ctx.translate(size / 2, size / 2);
  ctx.scale(size / side, size / side);
  ctx.rotate(-angle);
  ctx.drawImage(image, -cx, -cy);
  const { data } = ctx.getImageData(0, 0, size, size);

  const plane = size * size;
  const tensor = new Float32Array(3 * plane);
  for (let i = 0; i < plane; i++) {
    for (let ch = 0; ch < 3; ch++) {
      tensor[ch * plane + i] = (data[i * 4 + ch] / 255 - mean[ch]) / std[ch];
    }
  }
  return tensor;
}

export function softmax(logits: ArrayLike<number>): number[] {
  const values = Array.from(logits);
  const max = Math.max(...values);
  const exps = values.map((v) => Math.exp(v - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((v) => v / sum);
}
