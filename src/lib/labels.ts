import { CONFIDENCE_THRESHOLD, type FaceLabel } from '../types/analysis';

/** Olasılıklardan etiket üretir. En yüksek olasılık eşiğin altındaysa 'uncertain'. */
export function toFaceLabel(female: number, male: number): FaceLabel {
  const top = Math.max(female, male);
  if (top < CONFIDENCE_THRESHOLD) return 'uncertain';
  return female >= male ? 'female' : 'male';
}

export function isConfident(female: number, male: number): boolean {
  return Math.max(female, male) >= CONFIDENCE_THRESHOLD;
}
