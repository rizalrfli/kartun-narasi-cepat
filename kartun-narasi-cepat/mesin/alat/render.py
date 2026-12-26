"""Render MP4 tanpa GPU, dipotong per 100 frame dan bisa dilanjutkan bila terputus (1-2 dtk/frame di 2 core).
python3 alat/render.py video.mp4 [proses=2] [crf=21]     jalankan di latar belakang; pantau dengan: ls bagian | wc -l (18 = selesai)
Hapus folder bagian/ (atau potongan yang berubah saja) setelah mengubah gambar. Potongan ke-n mencakup detik n*100/30 sampai (n+1)*100/30."""
import sys, base64, subprocess, os
D, N = 'bagian', 100
def kerja(k, n, crf, total):
    from playwright.sync_api import sync_playwright
    from peramban import buka
    with sync_playwright() as p:
        pg = buka(p, 1)
        for c in range(k, -(-total // N), n):
            out = f'{D}/{c:03d}.mp4'
            if os.path.exists(out): continue
            tmp = out[:-4] + '.tmp.mp4'
            f = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '30', '-i', '-', '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', crf, '-preset', 'veryfast', '-threads', '1', '-color_range', 'tv', '-video_track_timescale', '15360', tmp], stdin=subprocess.PIPE)
            for i in range(c * N, min(total, (c + 1) * N)): f.stdin.write(base64.b64decode(pg.evaluate("T=>{A.film.frame(A.R,T);return C.toDataURL('image/jpeg',.93)}", i / 30)[23:]))
            f.stdin.close()
            if f.wait() == 0: os.rename(tmp, out); print('potongan', c, flush=True)
def suara():
    from playwright.sync_api import sync_playwright
    from peramban import buka
    with sync_playwright() as p:
        pg = buka(p, .1); w = pg.evaluate("async()=>{const r=A.toWav(await A.renderAudio(A.film,V,{withMusic:true}));let s='';for(let i=0;i<r.length;i+=32768)s+=String.fromCharCode(...r.subarray(i,i+32768));return btoa(s)}"); open('suara.wav', 'wb').write(base64.b64decode(w)); return round(pg.evaluate('A.film.total') * 30)
if sys.argv[1] == '-k': kerja(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], int(sys.argv[5])); sys.exit()
if sys.argv[1] == 'suara': print(suara(), 'frame'); sys.exit()
out, n, crf = sys.argv[1], int((sys.argv + ['2'])[2] if len(sys.argv) > 2 else 2), sys.argv[3] if len(sys.argv) > 3 else '21'
os.makedirs(D, exist_ok=True); total = suara(); ps = [subprocess.Popen([sys.executable, __file__, '-k', str(k), str(n), crf, str(total)]) for k in range(n)]
if any(p.wait() for p in ps): sys.exit('ada proses yang gagal: jalankan lagi perintah yang sama untuk melanjutkan')
L = [f'{D}/{c:03d}.mp4' for c in range(-(-total // N))]; open('gabung.txt', 'w').write(''.join(f"file '{os.path.abspath(x)}'\n" for x in L))
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', 'gabung.txt', '-i', 'suara.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], check=True); print('SELESAI', out)
