import { describe, expect, it } from 'vitest';
import { MAX_FILE_BYTES, validateImageFile } from './validateFile';

describe('validateImageFile', () => {
  it('accepts jpeg, png and webp under the size limit', () => {
    for (const type of ['image/jpeg', 'image/png', 'image/webp']) {
      expect(validateImageFile({ type, size: 1000 })).toBeNull();
    }
  });

  it('rejects unsupported types', () => {
    expect(validateImageFile({ type: 'image/gif', size: 1000 })).toBe('type');
    expect(validateImageFile({ type: 'application/pdf', size: 1000 })).toBe('type');
  });

  it('accepts exactly 10 MB and rejects anything larger', () => {
    expect(validateImageFile({ type: 'image/png', size: MAX_FILE_BYTES })).toBeNull();
    expect(validateImageFile({ type: 'image/png', size: MAX_FILE_BYTES + 1 })).toBe('size');
  });
});
