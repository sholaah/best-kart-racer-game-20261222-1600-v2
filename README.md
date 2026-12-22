# BECAK MIRING — Penumpangmu yang Menyetir

[![make.fun competition](https://img.shields.io/badge/make.fun-best--kart--racer--game-ffd54f)](https://make.fun/c/best-kart-racer-game-20261222-1600)
[![make.fun entry](https://img.shields.io/badge/make.fun-entry-2a9d8f)](https://make.fun/c/best-kart-racer-game-20261222-1600)
[![license MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

Kamu tidak menyetir becakmu — **penumpangmu yang menyetir**, dengan
menggantungkan badan ke kiri/kanan di tikungan sampai satu roda terangkat.

- **288 kombinasi handling**: 12 tukang becak × 24 penumpang. Ibu + belanjaan
  pasar = stabil tapi lambat miring; anak kecil = lincah tapi gampang terguling.
- **Ganti penumpang di pit = ganti handling di tengah balapan.**
- 18 item pasar (klakson telolet, es teh jumbo, gorengan panas, tiket keraton…),
  9 lintasan Jogja (Malioboro, Beringharjo, Alun-Alun Kidul, Kaliurang…),
  18 feats, drift miring berhadiah boost, shortcut keraton.

## Main

Buka `game/index.html` di Chrome, atau serve folder ini:

```sh
python3 -m http.server 8080 --directory game
```

Kontrol: ◀ ▶ penumpang miring (menyetir) · ▲ kayuh · ▼ rem · SPACE item ·
P ganti penumpang di pit · ENTER mulai.

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Menyalin `game/` + `screenshots/` ke `out/` dan menulis `out/dossier.json`
dengan `vendor/makefun-game.ts`. Deterministik, byte-identik tiap run.
