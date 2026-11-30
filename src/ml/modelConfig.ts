// Model ve ön işleme ayarları. Kaynaklar ve lisanslar: MODELS.md
//
// Model dosyalarının yeri:
// - VITE_MODEL_BASE_URL tanımlıysa: o adres + dosya adı
// - Geliştirmede (npm run dev): /models/ (npm run setup ile indirilir)
// - Üretim derlemesinde: sabitlenmiş (pinned) orijinal kaynaklar — GitHub ve Hugging Face CDN'i.
//   Böylece 87 MB'lık model Vercel'e konmaz; iki kaynak da CORS'a izin veriyor.

const REMOTE = {
  detector:
    'https://media.githubusercontent.com/media/opencv/opencv_zoo/f12e12798e8314f7c074a6656816c048dcc95b7a/models/face_detection_yunet/face_detection_yunet_2023mar.onnx',
  classifier:
    'https://huggingface.co/onnx-community/fairface_gender_image_detection-ONNX/resolve/8e2913896361751b45f598ab1bcd914541a51ee2/onnx/model_quantized.onnx',
};

function modelUrl(file: string, remote: string): string {
  const base = import.meta.env.VITE_MODEL_BASE_URL;
  if (base) return `${base.replace(/\/?$/, '/')}${file}`;
  return import.meta.env.DEV ? `/models/${file}` : remote;
}

export const MODEL_CONFIG = {
  version: 'yunet-2023mar+fairface-vit-int8@8e29138',
  detector: {
    // YuNet 2023mar (MIT). Girdi: 1x3x640x640, BGR, 0..255, letterbox.
    url: modelUrl('face_detection_yunet_2023mar.onnx', REMOTE.detector),
    inputSize: 640,
    strides: [8, 16, 32] as const,
    scoreThreshold: 0.6,
    nmsIou: 0.3,
    maxFaces: 20,
  },
  classifier: {
    // dima806/fairface_gender_image_detection (Apache-2.0), ViT-base, int8. id2label {0: Female, 1: Male}
    url: modelUrl('fairface_gender_vit_int8.onnx', REMOTE.classifier),
    inputSize: 224,
    mean: [0.5, 0.5, 0.5] as const,
    std: [0.5, 0.5, 0.5] as const,
    femaleIndex: 0,
  },
  crop: {
    // FairFace (padding 0.25) kırpmalarına göre kalibre edildi.
    scale: 1.15,
    centerOffsetY: 0.08,
  },
} as const;

export const ORT_WASM_URL = `/ort/${__ORT_VERSION__}/ort-wasm-simd-threaded.wasm`;
