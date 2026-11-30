# Appearance Estimator

**Privacy-first, in-browser face analysis.** Upload a photo and every face in it is detected, aligned and classified with an appearance-based female / male estimate — entirely on your device. The photo is never uploaded anywhere.

**Live demo → [gender-classifier-app.vercel.app](https://gender-classifier-app.vercel.app)**

![Result view with four detected faces](docs/screenshots/result-en.png)

<p align="center">
  <img src="docs/screenshots/mobile-en.png" alt="Mobile result view" width="300" />
</p>

> **Note.** The output is an *appearance-based estimate* produced by a machine-learning model. It does not determine anyone's gender identity and can be wrong. Low-confidence results are explicitly marked as "Not sure".

## Highlights

- **100% client-side inference** — two ONNX models run in a Web Worker via ONNX Runtime Web (WebAssembly, multi-threaded). No backend, no image upload.
- **Multi-face support** — every face gets a numbered bounding box and its own result card.
- **Face alignment** — eye landmarks are used to rotate and crop each face the way the classifier was trained.
- **Calibrated confidence** — probabilities for both classes, plus a "Not sure" label below 70 % confidence.
- **Responsive, bilingual UI** — Turkish and English, works on mobile.
- **Fast repeat visits** — models are cached in the browser's Cache Storage after the first load.

## How it works

```
Photo ──► validate (type/size) ──► decode (EXIF-aware ImageBitmap)
                                        │  transferred to a Web Worker
                                        ▼
        ┌──────────────── Web Worker (ONNX Runtime Web, WASM) ────────────────┐
        │ 1. Letterbox to 640×640 ─► YuNet face detector ─► boxes + 5 landmarks │
        │ 2. Decode anchors, score threshold, NMS                                │
        │ 3. For each face: align by the eyes, crop, resize to 224×224           │
        │ 4. ViT classifier ─► softmax ─► female / male probability              │
        └─────────────────────────────────────────────────────────────────────────┘
                                        ▼
                 Boxes drawn over the photo + one result card per face
```

| Step | Code |
| --- | --- |
| Upload & validation | [`src/features/analyze`](src/features/analyze) |
| Face detection (letterbox, anchor decoding, NMS) | [`src/ml/detector.ts`](src/ml/detector.ts) |
| Eye alignment, crop, normalization | [`src/ml/crop.ts`](src/ml/crop.ts) |
| Worker & inference | [`src/ml/worker.ts`](src/ml/worker.ts) |
| Model download + Cache Storage | [`src/ml/modelCache.ts`](src/ml/modelCache.ts) |

## Models

| Task | Model | Size | License |
| --- | --- | --- | --- |
| Face detection | [YuNet 2023mar](https://github.com/opencv/opencv_zoo/tree/main/models/face_detection_yunet) (OpenCV Zoo) | 232 KB | MIT |
| Gender estimate | [`dima806/fairface_gender_image_detection`](https://huggingface.co/dima806/fairface_gender_image_detection) — ViT-base, int8 ONNX by [onnx-community](https://huggingface.co/onnx-community/fairface_gender_image_detection-ONNX) | 87 MB | Apache-2.0 |

The classifier was trained on [FairFace](https://github.com/joojs/fairface), a dataset balanced across race, gender and age groups, and reports **93.4 % accuracy** on it. Model sources are pinned to exact commits and verified with SHA-256. See [MODELS.md](MODELS.md) for details and limitations.

## Tech stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · shadcn/ui · ONNX Runtime Web · Comlink · react-i18next · Vitest

## Getting started

Requires Node.js 22+.

```bash
npm install
npm run setup   # downloads the models into public/models (~87 MB, once)
npm run dev     # http://localhost:5173
```

To work on the UI without the models, set `VITE_USE_MOCK_MODEL=true` in a `.env` file.

| Script | Description |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Type-check and production build |
| `npm run preview` | Serve the production build locally |
| `npm test` | Unit tests (Vitest) |
| `npm run lint` | Lint (oxlint) |
| `npm run typecheck` | TypeScript check |

### Deployment

The app is a static site. Production builds load the models directly from their pinned sources (GitHub and Hugging Face CDNs), so nothing large has to be hosted. The host must send `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` to enable multi-threaded WebAssembly — see [`vercel.json`](vercel.json).

## Project structure

```
src/
  features/analyze/   Upload, result overlay, per-face cards
  ml/                 Detector, alignment, worker, model cache, config
  lib/                Pure helpers (label thresholds, utils)
  types/              Shared result types
  i18n/               Turkish and English translations
scripts/              Model download & runtime asset copy
docs/screenshots/     README images
```

## Limitations

- Binary, appearance-based estimate only; it is not a statement about identity.
- Very small, heavily occluded, blurred or profile faces may be missed or misclassified.
- Error rates can differ between demographic groups even with a balanced training set.
- First visit downloads ~100 MB (models + runtime); later visits use the browser cache.

## Credits

- Sample photo in the screenshots: NASA, *SpaceX Crew-11 crew portrait* (jsc2024e074731), public domain, via Wikimedia Commons.
- Face detector: YuNet by Shiqi Yu et al., OpenCV Zoo (MIT).
- Classifier: `dima806/fairface_gender_image_detection` (Apache-2.0); ONNX conversion by onnx-community.

---

Built by [code1239](https://github.com/code1239).
