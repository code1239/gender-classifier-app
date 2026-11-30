import * as Comlink from 'comlink';
import type { AnalysisResult } from '../types/analysis';
import type { Classifier, LoadProgress } from './types';
import type { WorkerApi } from './worker';

/** Classifier sözleşmesini Web Worker üzerinden uygular. */
export class WorkerClassifier implements Classifier {
  private worker: Worker | null = null;
  private api: Comlink.Remote<WorkerApi> | null = null;

  private ensureWorker(): Comlink.Remote<WorkerApi> {
    if (!this.api) {
      this.worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module', name: 'classifier' });
      this.api = Comlink.wrap<WorkerApi>(this.worker);
    }
    return this.api;
  }

  async load(onProgress?: (p: LoadProgress) => void): Promise<void> {
    await this.ensureWorker().load(onProgress ? Comlink.proxy(onProgress) : undefined);
  }

  async analyze(image: ImageBitmap): Promise<AnalysisResult> {
    // ImageBitmap worker'a kopyalanmadan devredilir; worker işi bitince kapatır.
    return this.ensureWorker().analyze(Comlink.transfer(image, [image]));
  }

  dispose(): void {
    this.api?.[Comlink.releaseProxy]();
    this.worker?.terminate();
    this.worker = null;
    this.api = null;
  }
}
