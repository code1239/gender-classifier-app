export type Box = { x: number; y: number; width: number; height: number }; // orijinal resim pikselleri
export type FaceLabel = 'female' | 'male' | 'uncertain';
export type FaceResult = {
  box: Box;
  detectionScore: number; // 0..1
  female: number; // 0..1, female + male = 1
  male: number;
  label: FaceLabel; // max(female, male) < CONFIDENCE_THRESHOLD ise 'uncertain'
  confident: boolean;
};
export type InferenceBackend = 'webgpu' | 'wasm' | 'mock';
export type AnalysisResult = {
  faces: FaceResult[];
  imageWidth: number;
  imageHeight: number;
  durationMs: number;
  backend: InferenceBackend;
  modelVersion: string;
};
export const CONFIDENCE_THRESHOLD = 0.7;
