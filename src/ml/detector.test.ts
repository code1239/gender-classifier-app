import { describe, expect, it } from 'vitest';
import { cropGeometry, eyeAngle, softmax } from './crop';
import { clampBox, decodeDetections, type DetectorOutputs } from './detector';

const SIZE = 640;

function emptyOutputs(): DetectorOutputs {
  const out: DetectorOutputs = {};
  for (const s of [8, 16, 32]) {
    const n = (SIZE / s) ** 2;
    out[`cls_${s}`] = new Float32Array(n);
    out[`obj_${s}`] = new Float32Array(n);
    out[`bbox_${s}`] = new Float32Array(n * 4);
    out[`kps_${s}`] = new Float32Array(n * 10);
  }
  return out;
}

function setAnchor(out: DetectorOutputs, stride: number, r: number, c: number, score: number, bbox: number[]) {
  const idx = r * (SIZE / stride) + c;
  out[`cls_${stride}`][idx] = score;
  out[`obj_${stride}`][idx] = score;
  out[`bbox_${stride}`].set(bbox, idx * 4);
  out[`kps_${stride}`].set([0.2, 0.3, 0.8, 0.3, 0.5, 0.5, 0.3, 0.7, 0.7, 0.7], idx * 10);
}

describe('decodeDetections', () => {
  it('decodes a single anchor into original-image coordinates', () => {
    const out = emptyOutputs();
    setAnchor(out, 32, 2, 3, 0.95, [0.5, 0.5, Math.log(2), Math.log(3)]);
    const dets = decodeDetections(out, 0.5);
    expect(dets).toHaveLength(1);
    // cx = 3.5*32 = 112, cy = 80, w = 64, h = 96, sonra /0.5
    expect(dets[0].box.x).toBeCloseTo(160);
    expect(dets[0].box.y).toBeCloseTo(64);
    expect(dets[0].box.width).toBeCloseTo(128);
    expect(dets[0].box.height).toBeCloseTo(192);
    expect(dets[0].score).toBeCloseTo(0.95);
    expect(dets[0].landmarks[0].x).toBeCloseTo(((3 + 0.2) * 32) / 0.5);
  });

  it('drops anchors below the score threshold', () => {
    const out = emptyOutputs();
    setAnchor(out, 16, 5, 5, 0.3, [0.5, 0.5, 1, 1]);
    expect(decodeDetections(out, 1)).toHaveLength(0);
  });

  it('suppresses overlapping detections and keeps the higher score', () => {
    const out = emptyOutputs();
    setAnchor(out, 32, 4, 4, 0.9, [0.5, 0.5, Math.log(3), Math.log(3)]);
    setAnchor(out, 32, 4, 5, 0.97, [0, 0.5, Math.log(3), Math.log(3)]);
    setAnchor(out, 32, 15, 15, 0.8, [0.5, 0.5, Math.log(2), Math.log(2)]);
    const dets = decodeDetections(out, 1);
    expect(dets).toHaveLength(2);
    expect(dets[0].score).toBeCloseTo(0.97);
  });
});

describe('crop geometry', () => {
  const face = {
    box: { x: 100, y: 100, width: 100, height: 120 },
    score: 0.9,
    landmarks: [
      { x: 120, y: 140 },
      { x: 180, y: 140 },
      { x: 150, y: 170 },
      { x: 130, y: 190 },
      { x: 170, y: 190 },
    ],
  };

  it('has zero angle for level eyes, even if eye order is swapped', () => {
    expect(eyeAngle(face)).toBeCloseTo(0);
    const swapped = { ...face, landmarks: [face.landmarks[1], face.landmarks[0], ...face.landmarks.slice(2)] };
    expect(eyeAngle(swapped)).toBeCloseTo(0);
  });

  it('centers slightly below the box center and scales the side', () => {
    const g = cropGeometry(face);
    expect(g.cx).toBeCloseTo(150);
    expect(g.cy).toBeCloseTo(160 + 0.08 * 120);
    expect(g.side).toBeCloseTo(120 * 1.15);
  });
});

describe('helpers', () => {
  it('softmax sums to 1 and is stable for large logits', () => {
    const p = softmax([1000, 1001]);
    expect(p[0] + p[1]).toBeCloseTo(1);
    expect(p[1]).toBeGreaterThan(p[0]);
  });

  it('clampBox keeps the box inside the image', () => {
    expect(clampBox({ x: -10, y: -5, width: 50, height: 50 }, 30, 30)).toEqual({ x: 0, y: 0, width: 30, height: 30 });
  });
});
