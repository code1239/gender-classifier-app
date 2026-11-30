import { describe, expect, it } from 'vitest';
import { isConfident, toFaceLabel } from './labels';

describe('toFaceLabel', () => {
  it('returns female when female probability is clearly higher', () => {
    expect(toFaceLabel(0.9, 0.1)).toBe('female');
  });

  it('returns male when male probability is clearly higher', () => {
    expect(toFaceLabel(0.2, 0.8)).toBe('male');
  });

  it('returns uncertain when the top probability is below the threshold', () => {
    expect(toFaceLabel(0.6, 0.4)).toBe('uncertain');
    expect(toFaceLabel(0.5, 0.5)).toBe('uncertain');
  });

  it('accepts exactly the threshold as confident', () => {
    expect(toFaceLabel(0.7, 0.3)).toBe('female');
    expect(isConfident(0.7, 0.3)).toBe(true);
  });

  it('marks values just below the threshold as not confident', () => {
    expect(isConfident(0.69, 0.31)).toBe(false);
  });
});
