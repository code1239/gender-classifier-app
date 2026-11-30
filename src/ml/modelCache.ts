// Model dosyalarını indirme ilerlemesiyle getirir ve Cache Storage'da saklar.

const CACHE_NAME = 'gca-models-v1';

export async function fetchModel(rawUrl: string, onProgress?: (fraction: number) => void): Promise<Uint8Array> {
  const url = new URL(rawUrl, self.location.href).href;
  const cache = await openCache();
  const cached = await cache?.match(url);
  if (cached) {
    onProgress?.(1);
    return new Uint8Array(await cached.arrayBuffer());
  }

  const response = await fetch(url);
  if (!response.ok || !response.body) throw new Error(`model_fetch_failed:${response.status}`);

  const total = Number(response.headers.get('content-length')) || 0;
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    received += value.byteLength;
    if (total) onProgress?.(Math.min(received / total, 0.99));
  }

  const bytes = new Uint8Array(received);
  let offset = 0;
  for (const c of chunks) {
    bytes.set(c, offset);
    offset += c.byteLength;
  }
  onProgress?.(1);

  // Kota dolu olabilir: önbelleğe yazılamazsa sessizce devam et.
  await cache?.put(url, new Response(bytes)).catch(() => undefined);
  return bytes;
}

async function openCache(): Promise<Cache | null> {
  try {
    return 'caches' in self ? await caches.open(CACHE_NAME) : null;
  } catch {
    return null;
  }
}
