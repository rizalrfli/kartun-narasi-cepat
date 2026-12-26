"""Ambil beberapa frame jadi satu lembar kontak.
python3 alat/still.py 0.3 lembar.jpg list s1:.5 s2:.9 12.4   (s3:.7 = shot ke-3 pada 70%, angka = detik, list = cetak jadwal shot)"""
import sys, base64, io, os
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
from peramban import buka
sc, out, ts = float(sys.argv[1]), sys.argv[2], sys.argv[3:]
with sync_playwright() as p:
    pg = buka(p, sc)
    if ts and ts[0] == 'list':
        for i, s in enumerate(pg.evaluate("A.film.shots.map(s=>[s.set,s.s,s.d])")): print(i + 1, s[0], round(s[1], 2), round(s[2], 2))
        ts = ts[1:]
    ims = []
    for t in ts:
        T = pg.evaluate("a=>{const s=A.film.shots[a[0]-1];return s.s+s.d*a[1]}", [int(t[1:].split(':')[0]), float(t.split(':')[1])]) if t[0] == 's' else float(t)
        im = Image.open(io.BytesIO(base64.b64decode(pg.evaluate("T=>{A.film.frame(A.R,T);return C.toDataURL('image/jpeg',.92)}", T)[23:])))
        ImageDraw.Draw(im).text((6, 6), f'{t} {T:.2f}s', fill='yellow', stroke_width=2, stroke_fill='black'); ims.append(im)
    if ims:
        w, h = ims[0].size; c = min(len(ims), 6); S = Image.new('RGB', (c * w, -(-len(ims) // c) * h))
        for i, im in enumerate(ims): S.paste(im, (i % c * w, i // c * h))
        S.save(out)
