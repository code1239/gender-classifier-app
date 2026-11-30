# Modeller

İki model de tarayıcıda (ONNX Runtime Web, WASM) çalışır. `npm run setup` ile `public/models/` altına indirilir; SHA-256 ile doğrulanır.

## Yüz tespiti — YuNet 2023mar
- Dosya: `face_detection_yunet_2023mar.onnx` (232 KB)
- Kaynak: OpenCV Zoo, commit `f12e12798e8314f7c074a6656816c048dcc95b7a`
- Lisans: **MIT** (Copyright (c) 2020 Shiqi Yu)
- Girdi 640x640 (letterbox). Yüz kutusu + 5 nokta (gözler hizalama için kullanılır).

## Sınıflandırma — FairFace ViT (int8)
- Dosya: `fairface_gender_vit_int8.onnx` (87 MB)
- Kaynak: `onnx-community/fairface_gender_image_detection-ONNX` → `onnx/model_quantized.onnx`, revision `8e2913896361751b45f598ab1bcd914541a51ee2`
- Orijinal: `dima806/fairface_gender_image_detection` (ViT-base, `google/vit-base-patch16-224-in21k` üzerine), **Apache-2.0**
- Yayınlanmış doğruluk (orijinal model kartı): FairFace üzerinde **%93.4**.
- int8 sürümün doğruluğu ayrıca ölçülmedi (V2'de isteğe bağlı).

## Sınırlamalar
- Sonuç yalnızca görünüşe dayalı ikili bir tahmindir; cinsiyet kimliğini belirlemez.
- Çok küçük, profil, kapalı veya bulanık yüzler kaçabilir ya da yanlış sınıflanabilir.
- FairFace dengeli bir veri seti olsa da gruplar arası hata oranları farklı olabilir.
- Güven < 0.7 olan sonuçlar "emin değilim" olarak gösterilir.
