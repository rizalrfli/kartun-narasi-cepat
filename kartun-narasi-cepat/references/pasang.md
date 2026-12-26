# Memasang skill ini di aplikasi lain

Berkas `.skill` adalah zip biasa. Ganti akhirannya menjadi `.zip`, ekstrak, dan pastikan `SKILL.md` langsung berada di dalam folder `kartun-narasi-cepat`.

| Aplikasi | Folder untuk semua proyek (Windows) | Folder untuk satu proyek |
|---|---|---|
| Antigravity | `%USERPROFILE%\.gemini\config\skills\kartun-narasi-cepat` | `<proyek>\.agents\skills\kartun-narasi-cepat` |
| Codex (CLI, IDE, aplikasi desktop ChatGPT) | `%USERPROFILE%\.agents\skills\kartun-narasi-cepat` | `<proyek>\.agents\skills\kartun-narasi-cepat` |
| ChatGPT web | Skills > Add > Upload from your computer (paket Business, Enterprise, Healthcare, Edu) | - |

Antigravity IDE versi lama membaca `%USERPROFILE%\.gemini\antigravity\skills`. Mulai percakapan baru setelah menyalin. Panggil dengan `/kartun-narasi-cepat` di Antigravity atau `$kartun-narasi-cepat` di Codex.

Yang harus ada di komputer: Node.js 18+, Python 3, Chrome atau Edge, ffmpeg, lalu `pip install pillow playwright`. Lokasi folder di atas diperiksa Desember 2026 dan bisa berubah.
