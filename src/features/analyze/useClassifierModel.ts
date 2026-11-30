import { useEffect, useState } from 'react';
import { getClassifier } from '@/ml';
import type { LoadProgress } from '@/ml/types';

export type ModelState = {
  status: 'loading' | 'ready' | 'error';
  stage: LoadProgress['stage'];
  progress: number; // 0..1
};

// Model yükleme tek seferlik; sayfa yeniden mount olsa da tekrar yüklenmez.
let loadPromise: Promise<void> | null = null;

export function useClassifierModel(): ModelState {
  const [state, setState] = useState<ModelState>({ status: 'loading', stage: 'detector', progress: 0 });

  useEffect(() => {
    let active = true;
    if (!loadPromise) {
      loadPromise = getClassifier().load((p) => {
        if (active) setState((s) => ({ ...s, stage: p.stage, progress: p.progress }));
      });
    }
    loadPromise
      .then(() => active && setState({ status: 'ready', stage: 'ready', progress: 1 }))
      .catch(() => {
        loadPromise = null;
        if (active) setState((s) => ({ ...s, status: 'error' }));
      });
    return () => {
      active = false;
    };
  }, []);

  return state;
}
