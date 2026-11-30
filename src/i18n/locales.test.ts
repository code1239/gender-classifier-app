import { describe, expect, it } from 'vitest';
import en from './locales/en.json';
import tr from './locales/tr.json';

function flatten(obj: Record<string, unknown>, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof value === 'object' && value !== null ? flatten(value as Record<string, unknown>, path) : [path];
  });
}

describe('locale files', () => {
  it('have identical key sets in tr and en', () => {
    expect(flatten(en).sort()).toEqual(flatten(tr).sort());
  });
});
