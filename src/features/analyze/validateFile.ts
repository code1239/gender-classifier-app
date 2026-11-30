export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

export type FileValidationError = 'type' | 'size';

/** Dosya tipi ve boyutunu doğrular. Geçerliyse null döner. */
export function validateImageFile(file: { type: string; size: number }): FileValidationError | null {
  if (!(ACCEPTED_TYPES as readonly string[]).includes(file.type)) return 'type';
  if (file.size > MAX_FILE_BYTES) return 'size';
  return null;
}
