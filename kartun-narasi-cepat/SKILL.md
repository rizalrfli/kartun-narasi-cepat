---
name: kartun-narasi-cepat
description: Membuat video kartun narasi vertikal 1 menit bergaya 2.5D (set 3D bergaris tinta, karakter 2D kepala besar, kamera selalu bergerak, teks 1-2 kata) dengan VO Gemini yang sinkron per kata. Pakai saat pengguna minta animasi cerita/fakta/"bayangkan kamu" bergaya reel cepat, episode baru, ganti topik, ganti VO, atau versi yang lebih realistis (cahaya sinematik, hujan, pantulan, noise film).
---

# Kartun narasi cepat

Hasil akhirnya satu folder untuk Windows: `1_BUAT_VO.bat` (membuat VO dengan API key Gemini), `2_ANIMASI.html` (pratinjau dan render MP4 memakai GPU pengguna), ditambah MP4 pratinjau.

## Alur
0. **Perlu.** Node 18+, Python 3 dengan Pillow dan Playwright, Chrome atau Edge, ffmpeg. Semua perintah di bawah dijalankan dari folder kerja. Kalau alatnya tidak ada, pasang dulu (`pip install pillow playwright`).
1. **Topik.** Kalau belum disebut, tanyakan satu kali. Baca `references/gaya.md` sebelum menulis naskah. Topik "terkini", angka, atau fakta: cari dulu sumbernya, pakai angka terbaru, dan catat tautannya untuk pengguna. Hindari tokoh nyata.
2. **Siapkan mesin.** Salin folder `mesin/` ke folder kerja, lalu `npm install`. Baca `references/mesin.md`. `src/film.js` bawaan adalah film utuh "Satu Jalan Pulang": pakai sebagai contoh, lalu ganti isinya.
3. **Naskah.** 16-20 kalimat, 760-840 karakter untuk 60 detik. Ikuti struktur cerita di gaya.md. Tulis di `src/film.js` (`judul`, `lines`, `musik`, `tampilan`).
4. **Shot.** 20-28 shot. Untuk tiap kalimat tentukan: benda apa yang disebut, ekspresi apa, kamera mendarat di mana. Pakai set yang ada bila cocok (daftarnya di mesin.md), buat set baru bila tidak. Ikat gerak penting ke kata dengan `cue('kata')`.
5. **Bangun dan lihat.** `node build.mjs`, lalu `python3 alat/still.py 0.3 a.jpg list s1:.3 s1:.9 s2:.5 ...` untuk SEMUA shot dan lihat gambarnya. Perbaiki: wajah tertutup, tubuh terpotong aneh, tulisan tertimpa teks, warna terlalu jenuh, layar kosong. Setelah itu lihat satu lembar per ~0,9 detik untuk seluruh film, dan minimal tiga frame ukuran penuh (skala 1) untuk menilai bulir, garis, dan bayangan. Pakai daftar "Periksa gambar" di gaya.md.
6. **Render pratinjau** sekali saja, setelah still disetujui sendiri: `python3 alat/render.py pratinjau.mp4` di latar belakang. Di 2 core tanpa GPU perlu 25-40 menit; bagi tahu pengguna. Potongannya tersimpan di `bagian/`, jadi kalau terputus jalankan lagi perintah yang sama. Kalau satu shot diperbaiki, hapus hanya potongan yang memuat shot itu. Periksa durasi 60,0 dtk, 1080x1920, ada audio.
7. **Serahkan** isi `hasil/` ke folder pengguna, plus MP4 pratinjau. Jelaskan bahwa pratinjau belum bersuara narator sampai VO dibuat.

## VO Gemini
- Pengguna memasukkan API key sendiri di `1_BUAT_VO.bat` (atau lewat variabel Windows `GEMINI_API_KEY`). Jangan pernah meminta atau menerima key lewat chat, dan jangan menuliskannya ke file.
- Membuat key: aistudio.google.com/apikey, klik Create API key.
- Model dicoba berurutan: `gemini-3.8-flash-tts`, `gemini-3.8-flash-lite-tts`, `gemini-3.1-flash-tts-preview`. Nama model sering berganti: periksa ai.google.dev/gemini-api/docs/speech-generation bila gagal 404. Format permintaan 3.8 dan 3.1 berbeda (lihat buat_vo.ps1).
- Gaya bicara ada di variabel `$gaya` (bahasa Inggris). Sesuaikan dengan nada cerita; jangan menaruh arahan gaya di dalam naskah.
- Gemini tidak memberi waktu per kata. `sejajarkan()` di audio.js mencarinya dari jeda dan bunyi, jadi naskah perlu tanda baca yang jelas di akhir kalimat. `tempo()` menyesuaikan kecepatan tanpa mengubah nada supaya total 60 detik.
- Menguji tanpa key: `python3 alat/server_tiruan.py suara.wav`, lalu jalankan `buat_vo.ps1` dengan `GEMINI_BASE=http://127.0.0.1:8799` dan key `AIza_uji_1234567890`.
- Naskah berubah berarti VO harus dibuat ulang.

## Aturan mutu
- Kalau pengguna minta realistis, cahaya bagus, atau detail rapi: pakai set di `nusa.js`, `tinta` .4, satu sumber cahaya utama per adegan, dan setidaknya satu permukaan yang memantul. Karakter tetap 2D.
- Bulir (`bulir`) .06-.08. Di atas .1 wajah tampak kotor dan ukuran berkas membengkak.
- Kamera dan karakter selalu bergerak; tidak ada shot diam.
- Bayangan, fokus dangkal, dan blur pada gerakan cepat selalu ada.
- Tempo cepat tetapi setiap kata terdengar. Kalau halaman melaporkan tempo di atas +15%, pendekkan naskah.
- Tokoh, cerita, logo, dan merek harus orisinal (lihat "Batas orisinalitas" di gaya.md).

## Memasang di aplikasi lain
Folder ini memakai format SKILL.md terbuka, jadi bisa dipakai di Antigravity dan Codex/ChatGPT. Caranya di `references/pasang.md`.
