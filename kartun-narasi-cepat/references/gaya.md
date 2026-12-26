# Panduan gaya (hasil mengukur reel referensi 60,5 detik, 1080x1920)

## Rumus visual
- **Set 3D, karakter 2D.** Ruangan, meja dan properti punya perspektif sungguhan; karakter adalah gambar datar yang selalu menghadap kamera. Ini ciri paling khas, jangan dibuat 3D semua atau datar semua.
- **Garis tinta** hampir hitam, tebalnya tak rata. Dua pilihan lewat `tampilan.tinta`: `.7-1` kartun tebal (set lama), `.4` semi-realistis (set di nusa.js). Benda kecil dan jauh boleh tanpa garis.
- **Tekstur seperti dilukis**: bata, papan kayu dan ubin dengan variasi warna per potong. Tidak ada tekstur foto.
- **Cahaya bercerita**: siang netral cerah, kerja/bos cokelat hangat, bahaya biru tua dengan satu sumber cahaya hangat, pagi merah muda. Bayangan selalu ada.
- **Fokus dangkal**: latar depan kabur saat wajah bicara; fokus pindah (rack focus) saat benda penting disebut.
- **Tiga lapis cahaya** di tiap adegan: cahaya utama dari satu arah, isi yang lebih dingin dan redup (15-45 persen), cahaya tepi di sisi seberang. Warna cahaya karakter (`S.light`) harus mengikuti set, kalau tidak karakter tampak ditempel.
- **Permukaan membuat nyata**: jalan basah, lantai mengilap, kaca, logam. Malam dan hujan paling untung dari pantulan.
- **Udara terlihat**: kabut sesuai warna langit, berkas cahaya, debu, uap, hujan. Pilih satu atau dua, jangan semua.
- Vignette tipis. Hindari jingga dan kuning yang terlalu jenuh pada kayu.

## Karakter
- Kepala besar (sekitar 1/3 tinggi), badan kapsul, kaki garis tebal, tangan bulat kecil.
- Wajah dibaca dalam 0,3 detik: mata titik (tenang), lengkung (senang), setengah (lelah), lingkaran putih (kaget). Mulut: senyum, kisi gigi (tegang/licik), terbuka, bergelombang (takut), o.
- Tambahan: keringat, kantung mata, pipi merah, alis miring.
- Kepala tak pernah diam: goyang 1-2 persen, berkedip tiap 2-3 detik.
- Tiap tokoh dikenali dari siluet (topi, rambut) dan SATU warna baju.

## Kamera
- **Tidak pernah berhenti.** Setiap shot punya gerak masuk/mundur/menyamping yang pelan dengan ease, ditambah goyangan halus dan miring 2-6 derajat.
- Sudut lebar (fov 46-60), sering rendah dan dekat, dengan benda besar di latar depan.
- Satu gerak kamera per shot, mendarat di benda yang sedang disebut.

## Ritme (cepat, tidak terburu-buru)
| Hal | Angka |
|---|---|
| Shot per menit | 20-28, rata-rata 2-3 dtk |
| Tiga lelucon beruntun | 1,0-1,4 dtk per shot, potongan langsung |
| Shot terpanjang | 4 dtk |
| Transisi umum | dissolve 0,2 dtk |
| Kejutan/komedi | potongan langsung |
| Teks | 1-2 kata, ganti tiap 0,3-0,5 dtk |
| VO | 760-840 karakter Indonesia per menit |
| Jeda dramatis | satu saja, 1-1,5 dtk, tepat sebelum babak akhir |

## Teks
Archivo Black putih, garis luar hitam tebal, sekitar 70 persen dari atas, tengah, muncul membesar 86 ke 100 persen dalam 0,09 dtk. Tulisan penting di dalam adegan jangan jatuh di pita 66-74 persen dari atas.

## Periksa gambar (lihat stillnya, jangan menebak)
- Wajah dan mulut bebas dari tangan, ponsel, tiang, dan teks. Wajah berada di atas garis 62 persen; kalau tertutup teks, turunkan `l.y` kamera supaya wajah naik.
- Bingkai 9:16 sempit: lebar yang terlihat kira-kira `0,48 x jarak` pada fov 46. Empat orang berjajar perlu jarak 5,5 m atau lebih.
- Langit tidak putih polos, malam tidak biru menyala, lampu tidak membakar wajah.
- Tulisan di set terbaca utuh atau jelas sengaja terpotong, dan tidak ada merek asli atau kode QR asli.
- Bandingkan shot bersebelahan: warna, arah cahaya, dan ukuran wajah harus berbeda supaya potongan terasa.

## Struktur cerita 60 detik
1. 0-3 dtk: klaim aneh dengan angka atau janji ("Kerjaan ini gajinya...").
2. 3-7: "tapi..." yang membuat penasaran.
3. 7-14: "Bayangkan, kamu..." penonton jadi tokoh utama, satu aturan dijelaskan.
4. 14-27: enak dulu lalu makin aneh, dengan 3 lelucon cepat.
5. 27-35: petunjuk yang mengubah arti.
6. 35-48: aturan dilanggar, ketegangan, jeda.
7. 48-54: twist yang menjelaskan semuanya.
8. 54-60: lelucon pahit, gambar terakhir menyimpan kejutan dan bisa menyambung ke awal.
Variasi fakta atau "terkini": 1) angka mengejutkan, 2) "termasuk kamu", 3) dua fakta yang diperankan, 4) masalah kecil yang membuat gelap, 5) orang lain menolong, 6) fakta ketiga menjelaskan maknanya, 7) lelucon yang semua orang kenal. Paling banyak lima angka per menit, ditulis dengan huruf, dan sebut "diprediksi" atau "sekitar" bila memang begitu.
Kalimat pendek, orang kedua, bahasa lisan ("nggak", "kayak"). Setiap kalimat harus bisa digambar.

## Batas orisinalitas
Pakai gayanya, bukan karyanya. Jangan menyalin tokoh, cerita, naskah, logo, nama atau suara kreator lain. Tokoh bawaan (Jaka, Pak Darmo, Kamu, Bu Tuti, Ibu, tukang tahu, warga) adalah ciptaan sendiri dan boleh dipakai ulang.
