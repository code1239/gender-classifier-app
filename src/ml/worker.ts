/// <reference lib="webworker" />
// Web Worker: YuNet yüz tespiti + ViT sınıflandırma (ONNX Runtime Web, WASM).
// Tüm ağır iş burada yapılır; arayüz donmaz. Resim bu worker'dan dışarı çıkmaz.
import * as Comlink from 'comlink';
import * as ort from 'onnxruntime-web/wasm';
import { isConfident, toFaceLabel } from '@/lib/labels';
import type { AnalysisResult, Box, FaceResult } from '@/types/analysis';
import { cropAndNormalize, softmax } from './crop';
import { clampBox, decodeDetections, letterbox, type DetectorOutputs } from './detector';
import { fetchModel } from './modelCache';
import { MODEL_CONFIG, ORT_WASM_URL } from './modelConfig';
import type { LoadProgress } from './types';

ort.env.wasm.wasmPaths = { wasm: ORT_WASM_URL };
// Çoklu thread sadece cross-origin isolated sayfada (COOP/COEP) mümkün.
ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;

let detector: ort.InferenceSession | null = null;
let classifier: ort.InferenceSession | null = null;

async function load(onProgress?: (p: LoadProgress) => void): Promise<void> {
  if (!detector || !classifier) {
    const options: ort.InferenceSession.SessionOptions = { executionProviders: ['wasm'], graphOptimizationLevel: 'all' };
    const detBytes = await fetchModel(MODEL_CONFIG.detector.url, (f) => onProgress?.({ stage: 'detector', progress: f }));
    detector = await ort.InferenceSession.create(detBytes, options);
    const clsBytes = await fetchModel(MODEL_CONFIG.classifier.url, (f) => onProgress?.({ stage: 'classifier', progress: f }));
    classifier = await ort.InferenceSession.create(clsBytes, options);
  }
  onProgress?.({ stage: 'ready', progress: 1 });
}

async function analyze(image: ImageBitmap): Promise<AnalysisResult> {
  if (!detector || !classifier) throw new Error('model_not_loaded');
  const started = performance.now();
  try {
    const size = MODEL_CONFIG.detector.inputSize;
    const { tensor, scale } = letterbox(image);
    const detOut = await detector.run({ [detector.inputNames[0]]: new ort.Tensor('float32', tensor, [1, 3, size, size]) });
    const raw: DetectorOutputs = {};
    for (const name of detector.outputNames) raw[name] = detOut[name].data as Float32Array;

    const { inputSize, femaleIndex } = MODEL_CONFIG.classifier;
    const faces: FaceResult[] = [];
    // Yüzler soldan sağa numaralansın diye x'e göre sıralanır.
    const detections = decodeDetections(raw, scale).sort((a, b) => a.box.x - b.box.x);
    for (const d of detections) {
      const input = cropAndNormalize(image, d);
      const out = await classifier.run({
        [classifier.inputNames[0]]: new ort.Tensor('float32', input, [1, 3, inputSize, inputSize]),
      });
      const probs = softmax(out[classifier.outputNames[0]].data as Float32Array);
      const female = round3(probs[femaleIndex]);
      const male = round3(1 - female);
      faces.push({
        box: roundBox(clampBox(d.box, image.width, image.height)),
        detectionScore: round3(d.score),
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
      backend: 'wasm',
      modelVersion: MODEL_CONFIG.version,
    };
  } finally {
    image.close();
  }
}

const round3 = (v: number) => Math.round(v * 1000) / 1000;
const roundBox = (b: Box): Box => ({
  x: Math.round(b.x),
  y: Math.round(b.y),
  width: Math.round(b.width),
  height: Math.round(b.height),
});

const api = { load, analyze };
export type WorkerApi = typeof api;
Comlink.expose(api);
