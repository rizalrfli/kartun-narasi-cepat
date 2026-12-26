# kartun-narasi-cepat

Skill (format SKILL.md) untuk membuat video kartun narasi vertikal 60 detik: set 3D, karakter 2D, kamera yang selalu bergerak, teks per kata, dan voice-over Gemini yang sinkron otomatis.

## Hasil
- `1_BUAT_VO.bat`: membuat voice-over dengan API key Gemini milik pengguna (Windows)
- `2_ANIMASI.html`: pratinjau dan render MP4 1080x1920 di browser

## Memasang
Lihat [references/pasang.md](references/pasang.md) untuk Antigravity, Codex, dan ChatGPT. Untuk Claude, unggah folder ini sebagai zip di pengaturan Skills.

## Mencoba tanpa agen
```
cd mesin
npm install
node build.mjs
```
Buka `hasil/2_ANIMASI.html` di Chrome atau Edge. Dua contoh film: `src/film.js` dan `contoh/film_mercusuar.js`.

## Kredit
three.js (MIT), mp4-muxer (MIT), esbuild (MIT), font Archivo Black dan Patrick Hand (SIL OFL), garis pantai Natural Earth (domain publik) lewat world-atlas.
