# Cara kerja mesin

Satuan meter, y ke atas, kamera melihat ke -z. Karakter 1,7 m. Semua keadaan harus murni fungsi waktu `t` (jangan Math.random di `run`; pakai `rnd` ber-seed saat membangun set).

## src/film.js : naskah + shot
```js
export const lines = [{ id: 'a', text: 'Kerjaan ini gajinya...' }, { id: 'l', text: '... padam.', gap: 1.5 }]; // gap = jeda dramatis sesudahnya
export const shots = [{
  at: 'a',                 // mulai di kata pertama kalimat a; ['a','juta'] = di kata itu; ['f',3] = kata ke-4
  line: 'a',               // kalimat untuk cue() bila at berupa larik
  off: .5,                 // geser mulai (bawaan -0.1 dtk)
  set: 'office', cut: 1,   // cut = potong langsung, tanpa cut = dissolve
  sfx: [[.05,'whoosh'], ['juta','pop']],   // detik lokal atau kata
  run(t, d, cue, S, T) {   // t lokal, d durasi, cue('kata') = detik lokal kata itu, S = set, T = waktu global
    S.boss.pose = { eyes: 'happy', mouth: 'teeth' };
    return { keys: [[0,{p:[x,y,z],l:[x,y,z],fov:50,roll:-.05}],[1,{...}]], f: 2.1, a: .7, shake: 0, flash: 0 };
  } }];
```
`export const musik = { gelap: ['i', 'mati'], hangat: ['k'], ceria: ['q'] }` menentukan kapan musik berganti suasana ([id kalimat, kata]); kunci yang tak perlu boleh dihapus. `export const tampilan = { tinta, bulir, halus, pendar }` mengatur garis, noise, bayangan kontak, dan bloom untuk seluruh film.

Keluaran `run`: `keys` jalur kamera (k 0..1), `f` jarak fokus, `a` kekuatan blur (0 mati, 0.3 halus, 1 kuat), `ex` pencahayaan, `sat`, `vig`, `tint`, `flash`, `shake`, `whip:[x,y]` blur gerak, `zoomB` blur zoom, `sway`; per shot juga bisa `gr` (bulir), `ao` (bayangan kontak), `blm` (bloom). Shot malam perlu `ex` 1.6-2, `sat` .8-.9.

Karena shot terikat ke KATA, video otomatis menyesuaikan tempo VO apa pun. Ejaan di `cue()` harus sama dengan naskah dan kata pertama yang cocok yang dipakai.

## Karakter (src/chars.js)
`mkHuman(DEF)` lalu `S.jaka.at(x, y, z).pose = {...}`. Pose: `hip, lean, tilt, head, look:[x,y], eyes: dot|wide|happy|closed|half` (atau larik 2 mata), `blink, brow:[naik,miring], mouth: smile|smirk|sad|flat|wavy|o|teeth|open, mo:0..1, L/R` (posisi tangan), `bL/bR` (arah siku ±1), `fL/fR:[x,y,rotasi]`, `kL/kR`, `holdL/holdR:(ctx)=>gambar`, `shades, sweat, bags, blush, messy, side:±1` (arah cahaya).
Tokoh baru: salin `JAKA`, ganti `body, skin, hair(ctx), outfit(ctx)`. Hewan: fungsi gambar biasa + `new Bill([x0,x1,y0,y1], gambar)`.
Karakter duduk di belakang meja: `y:.1, hip:[0,.42]`, z di belakang meja.

Tokoh baru yang lengkap ada di `src/tokoh.js` (`KAMU, TUTI, IBU, TAHU, WARGA`): rambut, kerudung, helm, caping, peci, topi, jaket, batik, dan barang tangan (`hp, dompet, gelas, payung, lentera, koper, kardus, tahuTray, mantel`). Pose tambahan: `helm:1`, `back:1` (tampak belakang), `sq` (gepeng saat dipeluk).

### Cahaya pada karakter
Karakter 2D diberi cahaya lewat `S.light({...})` untuk semua, atau `S.kamu.light({...})` untuk satu tokoh:
`dir` arah cahaya [x,y], `key` warna sisi terang, `sh` warna sisi gelap, `rim` warna cahaya tepi, `rd` arahnya. Angka RGB 0..1,2. Contoh sore: `key [1.15,.98,.78], sh [.42,.32,.36], rim [.95,.55,.22]`. Malam: `key [.2,.27,.42], sh [.05,.07,.13]`. Wajah kena lentera: `key [1.12,.84,.54], sh [.2,.13,.14]`.
Pengaturan ini menetap, jadi `S.mode()` harus dipanggil lebih dulu di setiap shot untuk mengembalikannya.

## Set realistis (src/nusa.js)
| Set | Isi | Mode |
|---|---|---|
| stasiun | peron, atap kaca, kereta, papan jadwal, 13 warga | - (`debuAt(T)`) |
| peta | kepulauan Indonesia, lampu kota, arus perjalanan, label zona waktu | `mode(T, 0 malam..1 siang)`, `alir(T, k, tampak)`, `jauh(a, b)` jarak kabut |
| jalan | jalan raya, macet, bus, halte, motor, warung jauh | `sore`, `hujan`, `malam`; `scroll(jarak)` |
| warung | warung kopi, etalase, kode pindai hiasan, isi daya | `sore`, `hujan`, `malam` |
| ponsel | ponsel besar, grup obrolan, sinyal, layar mati | `chat(jumlah, T, {bat, sig, on, scroll})` |
| kampung | rumah, sawah, kelapa, gunung, ayam | `fajar`, `malam` |

Bahan siap pakai di berkas itu: `basah()` pantulan jalan basah, `kilap()` cat/kaca/logam, `langit()` awan, `hujan()`, `uap()`, `halo()`, `ray()` berkas cahaya, `gunung()`, `kelapa()`, `pisang()`, `rumput()`, `mobil()`, `bus()`, `motor()`.
Peta negara lain: ubah nama dan rentang koordinat di `alat/peta.mjs`, `npm i --no-save world-atlas topojson-client`, lalu `node alat/peta.mjs`.

## Set kartun tebal (src/sets.js)
`mk()` membuat adegan; `box, cyl, ball, plane, tube, group` dengan opsi `{pos, rot, ink, to}`; `lights()`; `label()` untuk papan bertulisan; `T.bricks/planks/tiles`. Tiap set wajib punya `reset()` yang mengembalikan SEMUA keadaan, karena dua shot bisa memakai set sama saat dissolve. Daftarkan set di bagian bawah film.js.
Contoh film dengan set ini: `contoh/film_mercusuar.js` (salin ke `src/film.js` untuk mencoba). Set siap pakai: office, wall (deretan foto), outside (laut, mercusuar, perahu, makhluk, hujan; mode day/dusk/storm/night/dawn), lamproom, balcony, room (day/night/dawn/dark), bookTop, stairs.

## Suara (src/audio.js)
whoosh thud cash pop stamp waves horn hum gull squeak crab steps flap dust page boom heart thunder storm down up run creak clank rumble snore ring keramaian bell klakson klakson2 motor ting bip gagal jangkrik hujan thunder2 katak gong gong2 clink flap2 thud2 kokok ayam2 ngebut. Yang berdurasi menerima `{ d: detik }`: waves hum storm rumble run keramaian motor jangkrik hujan.
Musik bernada pelog: ceria (logam pukul dan kendang), gelap (dengung), hangat (pelan). Pratinjau tanpa VO otomatis dikeraskan ke sekitar -15 LUFS.

## Jebakan yang sudah terjadi
- Benda besar atau tiang menutupi kamera: bangun hanya bagian yang terlihat.
- Tangan menutup mulut: ubah `bL/bR`.
- `PowerShell 5.1` gagal pada JSON di atas 2 MB, jadi audio dipotong manual. Berkas .ps1 harus ASCII murni.
- Halaman dibuka lewat file://, jadi jangan pakai modul ES atau fetch; VO masuk lewat `vo/vo.js`.
- `basah()` merender adegan dua kali. Pakai paling banyak dua per set dan sembunyikan bila tak terlihat.
- Bola langit: matahari pada tekstur berada di u .25. Supaya terlihat kamera (menghadap -z), putar kubah `PI` ditambah atau dikurangi sedikit.
- `S.mode()` malam menyalakan tetes atap warung di z 2.36; untuk kamera dekat panggil `S.tetes(T, false)` sesudahnya.
- Set `peta` dari jauh tertutup kabut kalau `S.jauh()` tidak dilonggarkan.
- Kepala terbuka (`x.ellipse` kedua dalam satu path) butuh `moveTo` lebih dulu, kalau tidak ada garis melintang di wajah.
- `still.py` mencetak `GALAT` bila ada kesalahan JavaScript. Pesan proxy accounts.google.com bisa diabaikan.
- Jangan mengubah gambar selama render berjalan: potongan yang dilanjutkan akan memakai versi baru.
