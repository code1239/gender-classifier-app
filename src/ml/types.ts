import type { AnalysisResult } from '../types/analysis';

export type LoadProgress = { stage: 'detector' | 'classifier' | 'ready'; progress: number }; // 0..1

export interface Classifier {
  load(onProgress?: (p: LoadProgress) => void): Promise<void>;
  analyze(image: ImageBitmap): Promise<AnalysisResult>;
  dispose(): void;
}
