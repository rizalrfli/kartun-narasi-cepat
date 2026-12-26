// node build.mjs  ->  hasil/ : 2_ANIMASI.html, 1_BUAT_VO.bat, buat_vo.ps1, naskah.txt, BACA_DULU.txt
import { build } from 'esbuild'; import fs from 'fs';
const r = await build({ entryPoints: ['src/main.js'], bundle: true, format: 'iife', minify: true, write: false, target: 'chrome110' });
const f = (p, n) => `@font-face{font-family:"${n}";font-weight:400;src:url(data:font/woff2;base64,${fs.readFileSync(p).toString('base64')}) format("woff2")}`;
const css = f('node_modules/@fontsource/archivo-black/files/archivo-black-latin-400-normal.woff2', 'Archivo Black') + f('node_modules/@fontsource/patrick-hand/files/patrick-hand-latin-400-normal.woff2', 'Patrick Hand');
const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script'); fs.mkdirSync('hasil/vo', { recursive: true });
fs.writeFileSync('hasil/2_ANIMASI.html', fs.readFileSync('src/shell.html', 'utf8').replace('/*FONT*/', () => css).replace('/*JS*/', () => js));
const L = [...fs.readFileSync('src/film.js', 'utf8').matchAll(/id: '[^']+', text: (['"`])(.*?)\1/g)].map(m => m[2]); if (!L.length) throw new Error('naskah tidak terbaca dari src/film.js');
fs.writeFileSync('hasil/naskah.txt', L.join('\r\n') + '\r\n'); for (const n of ['1_BUAT_VO.bat', 'buat_vo.ps1', 'BACA_DULU.txt']) fs.copyFileSync('kit/' + n, 'hasil/' + n);
const t = L.join(' '); console.log(`ok ${(js.length / 1e6).toFixed(2)} MB | ${L.length} kalimat, ${t.split(' ').length} kata, ${t.length} karakter (sasaran 760-840)`);
