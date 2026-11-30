// YuNet yüz tespiti: letterbox ön işleme, çıktı çözme ve NMS.
import type { Box } from '@/types/analysis';
import { MODEL_CONFIG } from './modelConfig';

export type Point = { x: number; y: number };
export type Detection = { box: Box; score: number; landmarks: Point[] };
export type DetectorOutputs = Record<string, Float32Array>;

const { inputSize: SIZE, strides: STRIDES, scoreThreshold, nmsIou, maxFaces } = MODEL_CONFIG.detector;

/** Resmi oranı koruyarak 640x640'a sığdırır (sağ/alt siyah dolgu). BGR, 0..255, NCHW float32 döner. */
export function letterbox(image: ImageBitmap): { tensor: Float32Array; scale: number } {
  const scale = SIZE / Math.max(image.width, image.height);
  const w = Math.max(1, Math.round(image.width * scale));
  const h = Math.max(1, Math.round(image.height * scale));
  const canvas = new OffscreenCanvas(SIZE, SIZE);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('2d context unavailable');
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, SIZE, SIZE);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, SIZE, SIZE);

  const plane = SIZE * SIZE;
  const tensor = new Float32Array(3 * plane);
  for (let i = 0; i < plane; i++) {
    tensor[i] = data[i * 4 + 2]; // B
    tensor[plane + i] = data[i * 4 + 1]; // G
    tensor[2 * plane + i] = data[i * 4]; // R
  }
  return { tensor, scale };
}

function iou(a: Box, b: Box): number {
  const x1 = Math.max(a.x, b.x);
  const y1 = Math.max(a.y, b.y);
  const x2 = Math.min(a.x + a.width, b.x + b.width);
  const y2 = Math.min(a.y + a.height, b.y + b.height);
  const inter = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
  const union = a.width * a.height + b.width * b.height - inter;
  return union > 0 ? inter / union : 0;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Ham YuNet çıktılarını orijinal resim koordinatlarında yüzlere çevirir (NMS dahil). */
export function decodeDetections(out: DetectorOutputs, scale: number): Detection[] {
  const dets: Detection[] = [];
  for (const s of STRIDES) {
    const cols = SIZE / s;
    const cls = out[`cls_${s}`];
    const obj = out[`obj_${s}`];
    const bbox = out[`bbox_${s}`];
    const kps = out[`kps_${s}`];
    for (let idx = 0; idx < cls.length; idx++) {
      const score = Math.sqrt(clamp01(cls[idx]) * clamp01(obj[idx]));
      if (score < scoreThreshold) continue;
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      const cx = (c + bbox[idx * 4]) * s;
      const cy = (r + bbox[idx * 4 + 1]) * s;
      const w = Math.exp(bbox[idx * 4 + 2]) * s;
      const h = Math.exp(bbox[idx * 4 + 3]) * s;
      const landmarks: Point[] = [];
      for (let k = 0; k < 5; k++) {
        landmarks.push({
          x: ((kps[idx * 10 + 2 * k] + c) * s) / scale,
          y: ((kps[idx * 10 + 2 * k + 1] + r) * s) / scale,
        });
      }
      dets.push({
        box: { x: (cx - w / 2) / scale, y: (cy - h / 2) / scale, width: w / scale, height: h / scale },
        score,
        landmarks,
      });
    }
  }

  dets.sort((a, b) => b.score - a.score);
  const keep: Detection[] = [];
  for (const d of dets) {
    if (keep.every((k) => iou(d.box, k.box) <= nmsIou)) keep.push(d);
    if (keep.length >= maxFaces) break;
  }
  return keep;
}

/** Kutuyu resim sınırlarına kırpar. */
export function clampBox(box: Box, width: number, height: number): Box {
  const x = Math.max(0, box.x);
  const y = Math.max(0, box.y);
  return {
    x,
    y,
    width: Math.max(0, Math.min(width, box.x + box.width) - x),
    height: Math.max(0, Math.min(height, box.y + box.height) - y),
  };
}
