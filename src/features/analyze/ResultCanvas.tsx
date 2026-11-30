import { useTranslation } from 'react-i18next';
import type { FaceResult } from '@/types/analysis';

type Props = {
  imageUrl: string;
  imageWidth: number;
  imageHeight: number;
  faces: FaceResult[];
};

const STYLE: Record<FaceResult['label'], { border: string; tag: string }> = {
  female: { border: 'border-pink-500', tag: 'bg-pink-500' },
  male: { border: 'border-sky-500', tag: 'bg-sky-500' },
  uncertain: { border: 'border-zinc-400', tag: 'bg-zinc-400' },
};

/** Yüz kutularını yüzdelik konumla çizer; her ekran boyutunda doğru oturur. */
export function ResultCanvas({ imageUrl, imageWidth, imageHeight, faces }: Props) {
  const { t } = useTranslation();
  return (
    // self-start: grid hücresi uzasa bile kutu, kutuların yüzdelik konumu için resmin boyutunda kalmalı.
    <div className="relative w-full self-start overflow-hidden rounded-lg border bg-muted">
      <img src={imageUrl} alt={t('analyze.previewAlt')} className="block h-auto w-full" />
      {faces.map((face, i) => (
        <div
          key={i}
          className={`absolute border-2 ${STYLE[face.label].border}`}
          style={{
            left: `${(face.box.x / imageWidth) * 100}%`,
            top: `${(face.box.y / imageHeight) * 100}%`,
            width: `${(face.box.width / imageWidth) * 100}%`,
            height: `${(face.box.height / imageHeight) * 100}%`,
          }}
        >
          <span
            className={`absolute -top-6 left-0 rounded px-1.5 text-xs font-semibold text-white ${STYLE[face.label].tag}`}
          >
            {i + 1}
          </span>
        </div>
      ))}
    </div>
  );
}
