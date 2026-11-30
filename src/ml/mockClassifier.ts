import { isConfident, toFaceLabel } from '../lib/labels';
import type { AnalysisResult, FaceResult } from '../types/analysis';
import type { Classifier, LoadProgress } from './types';

const MODEL_VERSION = 'mock-0.0.0';

/** Deterministik sözde-rastgele sayı üretici (aynı resim boyutu = aynı sonuç). */
function makeRng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const round3 = (v: number) => Math.round(v * 1000) / 1000;

export class MockClassifier implements Classifier {
  async load(onProgress?: (p: LoadProgress) => void): Promise<void> {
    for (let i = 1; i <= 5; i++) {
      await wait(300);
      onProgress?.({ stage: i < 3 ? 'detector' : 'classifier', progress: i / 5 });
    }
    onProgress?.({ stage: 'ready', progress: 1 });
  }

  async analyze(image: ImageBitmap): Promise<AnalysisResult> {
    const started = performance.now();
    await wait(300);
    const rng = makeRng(image.width * 31 + image.height);
    const faceCount = Math.floor(rng() * 4); // 0..3
    const faces: FaceResult[] = [];
    for (let i = 0; i < faceCount; i++) {
      const width = Math.round(image.width * (0.15 + rng() * 0.15));
      const height = Math.round(width * 1.25);
      const x = Math.round(rng() * Math.max(0, image.width - width));
      const y = Math.round(rng() * Math.max(0, image.height - height));
      const female = round3(0.05 + rng() * 0.9);
      const male = round3(1 - female);
      faces.push({
        box: { x, y, width, height },
        detectionScore: round3(0.8 + rng() * 0.19),
        female,
        male,
        label: toFaceLabel(female, male),
        confident: isConfident(female, male),
      });
    }
    return {
      faces,
      imageWidth: image.width,
      imageHeight: image.height,
      durationMs: Math.round(performance.now() - started),
      backend: 'mock',
      modelVersion: MODEL_VERSION,
    };
  }

  dispose(): void {
    /* mock: kaynak yok */
  }
}
