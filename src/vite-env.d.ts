/// <reference types="vite/client" />

declare const __ORT_VERSION__: string;

interface ImportMetaEnv {
  readonly VITE_USE_MOCK_MODEL?: string;
  readonly VITE_MODEL_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
