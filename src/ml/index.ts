import { MockClassifier } from './mockClassifier';
import type { Classifier } from './types';
import { WorkerClassifier } from './workerClassifier';

let instance: Classifier | null = null;

/** VITE_USE_MOCK_MODEL=true ise sahte model (UI geliştirme), aksi halde gerçek worker. */
export function getClassifier(): Classifier {
  if (!instance) {
    instance = import.meta.env.VITE_USE_MOCK_MODEL === 'true' ? new MockClassifier() : new WorkerClassifier();
  }
  return instance;
}
