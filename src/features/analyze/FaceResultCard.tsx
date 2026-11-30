import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { FaceResult } from '@/types/analysis';

type Props = { index: number; face: FaceResult };

const VARIANT: Record<FaceResult['label'], 'default' | 'secondary' | 'outline'> = {
  female: 'default',
  male: 'secondary',
  uncertain: 'outline',
};

export function FaceResultCard({ index, face }: Props) {
  const { t, i18n } = useTranslation();
  const pct = (v: number) => Math.round(v * 100);
  // Dile göre yüzde biçimi: TR "%99", EN "99%".
  const fmt = (v: number) =>
    new Intl.NumberFormat(i18n.resolvedLanguage ?? 'tr', { style: 'percent', maximumFractionDigits: 0 }).format(v);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-base">{t('face.number', { number: index + 1 })}</CardTitle>
        <Badge variant={VARIANT[face.label]}>{t(`face.label.${face.label}`)}</Badge>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-1">
          <div className="flex justify-between text-sm">
            <span>{t('face.female')}</span>
            <span className="tabular-nums">{fmt(face.female)}</span>
          </div>
          <Progress value={pct(face.female)} />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-sm">
            <span>{t('face.male')}</span>
            <span className="tabular-nums">{fmt(face.male)}</span>
          </div>
          <Progress value={pct(face.male)} />
        </div>
        <p className="text-xs text-muted-foreground">
          {t('face.detection')}: {fmt(face.detectionScore)}
        </p>
        {!face.confident && <p className="text-sm text-amber-700">{t('face.uncertainNote')}</p>}
      </CardContent>
    </Card>
  );
}
