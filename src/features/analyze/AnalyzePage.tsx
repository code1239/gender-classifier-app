import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { getClassifier } from '@/ml';
import type { AnalysisResult } from '@/types/analysis';
import { FaceResultCard } from './FaceResultCard';
import { ResultCanvas } from './ResultCanvas';
import { UploadDropzone } from './UploadDropzone';
import { useClassifierModel } from './useClassifierModel';
import { validateImageFile } from './validateFile';

type Phase = 'idle' | 'analyzing' | 'done' | 'error';

export function AnalyzePage() {
  const { t } = useTranslation();
  const model = useClassifierModel();
  const [phase, setPhase] = useState<Phase>('idle');
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  // Önizleme URL'i değiştiğinde (ve bileşen kapanınca) eskisini serbest bırak.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const reset = () => {
    setPhase('idle');
    setResult(null);
    setError(null);
    setPreviewUrl(null);
  };

  const handleFile = async (file: File) => {
    const problem = validateImageFile(file);
    if (problem) {
      setError(t(`analyze.errors.${problem}`));
      setPhase('error');
      return;
    }

    setPhase('analyzing');
    setError(null);
    setResult(null);
    setPreviewUrl(URL.createObjectURL(file));

    try {
      // EXIF yönünü düzelterek resmi çöz.
      const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
      const analysis = await getClassifier().analyze(bitmap);
      bitmap.close();
      setResult(analysis);
      setPhase('done');
    } catch {
      setError(t('analyze.errors.decode'));
      setPhase('error');
    }
  };

  const modelLabel = t(`analyze.loadStage.${model.stage === 'classifier' ? 'classifier' : 'detector'}`);

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">{t('analyze.title')}</h1>
        <p className="text-sm text-muted-foreground">{t('analyze.intro')}</p>
      </header>

      {model.status === 'loading' && (
        <div className="space-y-2 rounded-lg border p-4">
          <p className="text-sm">{modelLabel}</p>
          <Progress value={Math.round(model.progress * 100)} />
        </div>
      )}
      {model.status === 'error' && <Alert variant="destructive">{t('analyze.errors.model')}</Alert>}

      {(phase === 'idle' || phase === 'error') && (
        <UploadDropzone disabled={model.status !== 'ready'} onFile={handleFile} />
      )}

      {error && <Alert variant="destructive">{error}</Alert>}

      {phase === 'analyzing' && <p className="text-sm text-muted-foreground">{t('analyze.analyzing')}</p>}

      {phase === 'done' && result && previewUrl && (
        <section className="space-y-6">
          {result.faces.length === 0 ? (
            <Alert>{t('analyze.noFace')}</Alert>
          ) : (
            <>
              <p className="text-sm font-medium">{t('analyze.faceCount', { n: result.faces.length })}</p>
              <div className="grid gap-6 md:grid-cols-2">
                <ResultCanvas
                  imageUrl={previewUrl}
                  imageWidth={result.imageWidth}
                  imageHeight={result.imageHeight}
                  faces={result.faces}
                />
                <div className="space-y-3">
                  {result.faces.map((face, i) => (
                    <FaceResultCard key={i} index={i} face={face} />
                  ))}
                </div>
              </div>
            </>
          )}
          <p className="rounded-md bg-muted p-3 text-xs text-muted-foreground">{t('analyze.disclaimer')}</p>
          <Button variant="outline" onClick={reset}>
            {t('analyze.newPhoto')}
          </Button>
        </section>
      )}
    </div>
  );
}
