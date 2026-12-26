// CONTOH KEDUA (set lama di sets.js). Untuk mencobanya, salin ke src/film.js.
// Naskah + daftar shot "Penjaga Mercusuar". Setiap shot terikat ke KATA di naskah, jadi otomatis ikut tempo VO.
import { clamp, lerp, ss, io, out, back, wob, INK } from './engine.js';
import * as SET from './sets.js';
import { seaH } from './sets.js';
const PI = Math.PI, blink = (t, o = 0) => { const k = (t + o) % 2.3; return k < .13 ? Math.sin(k / .13 * PI) : 0; };
const talk = (t, f = 1) => .25 + .75 * Math.abs(Math.sin(t * 11 * f) * Math.sin(t * 4.3 * f + 1));
export const judul = 'Penjaga Mercusuar';
export const musik = { gelap: ['i'], ceria: ['q'] };
export const tampilan = { tinta: .7, bulir: .05, halus: .6, pendar: .12 };
export const lines = [
  { id: 'a', text: 'Kerjaan ini gajinya lima puluh juta sebulan,' },
  { id: 'b', text: 'tapi nggak ada yang betah lebih dari seminggu.' },
  { id: 'c', text: 'Bayangkan, kamu dikirim jaga mercusuar di tengah laut.' },
  { id: 'd', text: 'Tugasmu cuma satu: lampunya nggak boleh padam.' },
  { id: 'e', text: 'Hari pertama, rasanya kayak liburan.' },
  { id: 'f', text: 'Nggak ada bos, nggak ada macet, nggak ada rapat.' },
  { id: 'g', text: 'Hari ketiga, kamu mulai curhat sama burung camar.' },
  { id: 'h', text: 'Hari kelima, burungnya mulai menghindar.' },
  { id: 'i', text: 'Terus kamu nemu buku catatan penjaga lama.' },
  { id: 'j', text: 'Isinya cuma satu kalimat, ditulis ratusan kali:' },
  { id: 'k', text: 'jangan biarkan dia bangun.' },
  { id: 'l', text: 'Malamnya badai datang, dan lampunya... padam.', gap: 1.5 },
  { id: 'm', text: 'Kamu lari naik tangga, tarik tuasnya sekuat tenaga,' },
  { id: 'n', text: 'dan begitu cahayanya nyala, kamu akhirnya paham.' },
  { id: 'o', text: 'Lampu itu bukan buat memandu kapal.' },
  { id: 'p', text: 'Lampu itu buat menjaga dia tetap tidur.' },
  { id: 'q', text: 'Paginya, bosmu menelepon.' },
  { id: 'r', text: 'Selamat! Kontrakmu diperpanjang... seumur hidup.' },
];
const vane = (x, a) => { x.save(); x.rotate(a); x.restore(); };
const drink = x => { x.lineJoin = 'round'; x.beginPath(); x.moveTo(-.06, .12); x.lineTo(-.045, -.08); x.lineTo(.045, -.08); x.lineTo(.06, .12); x.closePath(); x.fillStyle = '#ff9a2e'; x.fill(); x.lineWidth = .018; x.strokeStyle = INK; x.stroke(); x.beginPath(); x.moveTo(.01, .1); x.lineTo(.06, .25); x.lineWidth = .026; x.stroke(); x.strokeStyle = '#ff5a5a'; x.lineWidth = .012; x.stroke(); x.beginPath(); x.arc(-.06, .13, .045, 0, 7); x.fillStyle = '#ffe14a'; x.fill(); x.strokeStyle = INK; x.lineWidth = .014; x.stroke(); };
const bag = x => { x.beginPath(); x.roundRect(-.16, -.36, .32, .26, .04); x.fillStyle = '#7a4a2a'; x.fill(); x.strokeStyle = INK; x.lineWidth = .022; x.stroke(); x.beginPath(); x.arc(0, -.1, .06, 0, PI); x.stroke(); x.fillStyle = '#d9a441'; x.fillRect(-.16, -.27, .32, .035); };
const bookP = x => { x.save(); x.rotate(-.1); x.beginPath(); x.roundRect(-.06, -.12, .3, .36, .02); x.fillStyle = '#6b2a1c'; x.fill(); x.strokeStyle = INK; x.lineWidth = .02; x.stroke(); x.fillStyle = '#d9a441'; x.fillRect(-.01, .06, .2, .07); x.restore(); };

export const shots = [
  // 1. uang jatuh ke meja, fokus pindah ke bos
  { at: 'a', set: 'office', sfx: [[.05, 'whoosh'], [.28, 'thud'], [.62, 'cash'], ['juta', 'pop']], run(t, d, cue, S) {
      S.cash.forEach((c, i) => { const t0 = .1 + i * .07, k = clamp((t - t0) / .2); c.visible = t > t0; c.position.y = lerp(c.userData.y + 1.6, c.userData.y, k * k) + (t > t0 + .2 ? Math.max(0, .05 * Math.sin((t - t0 - .2) * 22) * Math.exp(-(t - t0 - .2) * 12)) : 0); });
      const j = cue('lima'); S.boss.pose = { hip: [0, .42], L: [-.36, lerp(.62, .84, ss(j, j + .25, t))], R: [lerp(.34, .52, back((t - j) / .3)), lerp(.62, 1.02, back((t - j) / .3))], eyes: t > j ? 'happy' : 'dot', mouth: t > j ? 'teeth' : 'open', mo: t > j ? .8 : talk(t), brow: [.6 + .3 * Math.sin(t * 5), .3], head: [0, .012 * Math.sin(t * 7)], tilt: lerp(0, .1, ss(j, j + .3, t)), blink: t < j ? blink(t, 1) : 0 };
      const f = lerp(1.35, 2.35, ss(j - .25, j + .2, t)); return { keys: [[0, { p: [.45, 1.75, 2.35], l: [.05, 1.0, .4], fov: 50, roll: -.07, f, a: 1.0 }], [1, { p: [-.15, 1.82, 1.85], l: [.02, 1.27, -.3], fov: 52, roll: .03, f, a: .8 }]], ex: 1.05, zoomB: .1 * (1 - ss(0, .3, t)) }; } },
  // 2. deretan mantan penjaga
  { at: 'b', set: 'wall', sfx: [['nggak', 'stamp'], ['yang', 'stamp'], ['betah', 'stamp'], ['dari', 'stamp']], run(t, d, cue, S) {
      const c = ['nggak', 'yang', 'betah', 'dari'].map(w => cue(w)); let sh = 0; S.fr.forEach((f, i) => { const k = (t - c[i]) / .13; f.X.visible = k > 0; f.X.scale.setScalar(lerp(2.3, 1, out(k))); if (k > .7) { const q = t - c[i] - .09; f.g.rotation.z = f.r + Math.sin(q * 26) * .09 * Math.exp(-q * 6); sh = Math.max(sh, .02 * Math.exp(-q * 14)); } });
      return { keys: [[0, { p: [-1.5, 1.45, 2.9], l: [-1.2, 1.68, 0], fov: 50, roll: .05 }], [c[3] / d, { p: [1.0, 1.5, 2.7], l: [1.4, 1.6, 0], fov: 50, roll: -.03 }], [1, { p: [1.45, 1.5, 1.9], l: [1.6, 1.52, 0], fov: 50, roll: -.05 }]], shake: sh, a: 0 }; } },
  // 3. perahu menuju mercusuar
  { at: 'c', set: 'outside', sfx: [[0, 'whoosh'], [.2, 'waves', { d: 3 }], ['mercusuar', 'horn']], run(t, d, cue, S, T) {
      S.mode('day', T, .28); const m = cue('mercusuar'), z = lerp(17, 12.5, t / d), y = seaH(1.2, z, T, .28); S.boat.visible = true; S.boat.position.set(1.2, y + .02, z); S.boat.rotation.set(.04 * Math.sin(T * 2), .55, .05 * Math.sin(T * 1.7)); S.jaka.at(1.2, y + .22, z, 1).pose = { hip: [0, .5], L: [-.38, .52], R: t < m ? [.34, .62] : [lerp(.34, .3, out((t - m) / .2)), lerp(.62, 1.36, out((t - m) / .2))], bR: -1, holdL: bag, eyes: t < m ? 'dot' : 'wide', mouth: t < m ? 'smile' : 'o', mo: .6, look: [-.4, t < m ? 0 : .9], brow: [t < m ? .2 : 1, 0], tilt: .05 * Math.sin(T * 2), side: 1, blink: blink(t) };
      return { keys: [[0, { p: [2.9, 1.7, 21.2], l: [1.1, 1.4, 16], fov: 50, roll: .05 }], [.42, { p: [2.7, 1.5, 18.8], l: [.8, 2.3, 10], fov: 54, roll: .02 }], [1, { p: [3.4, 1.9, 19.2], l: [.35, 6.1, 0], fov: 60, roll: -.03 }]], a: .25, f: lerp(5, 14, ss(m - .3, m + .3, t)) }; } },
  // 4. ruang lampu + tuas
  { at: 'd', set: 'lamproom', sfx: [[0, 'whoosh'], ['satu', 'pop'], ['lampunya', 'hum', { d: 2 }]], run(t, d, cue, S, T) {
      S.mode('day', T, .8 + .2 * Math.sin(T * 5) * .3); const j = cue('lampunya'); S.jaka.at(-.75, 0, .7).pose = { L: [-.3, .56], R: t > j ? [.42, 1.0] : [.32, .56], eyes: t > j ? 'wide' : 'dot', look: [.8, t > j ? .1 : .6], mouth: t > j ? 'flat' : 'smile', mo: .4, brow: [t > j ? 1 : .3, 0], side: 1, tilt: -.06, blink: blink(t, .6) };
      return { keys: [[0, { p: [-.8, .8, 4.0], l: [0, 1.75, -.4], fov: 56, roll: -.06 }], [.5, { p: [0, 1.45, 3.9], l: [.1, 1.3, 0], fov: 54, roll: 0 }], [1, { p: [.8, 1.1, 2.6], l: [.92, .47, .7], fov: 50, roll: .05 }]], a: .7, f: lerp(3.6, 1.5, ss(.5, .85, t / d)) + .3 }; } },
  // 5. liburan di balkon
  { at: 'e', set: 'balcony', sfx: [[0, 'whoosh'], [.1, 'waves', { d: 3 }], ['liburan', 'gull']], run(t, d, cue, S, T) {
      S.mode('day', T); S.jaka.at(.25, 0, .3).pose = { hip: [0, .47], lean: -.0, fL: [-.2 + .03 * Math.sin(T * 6), .06, .9], fR: [.2 + .03 * Math.sin(T * 6 + 1), .1, -.6], kL: .5, kR: -.5, L: [-.42, .62], bL: 1, R: [.44, .98], holdR: drink, shades: 1, mouth: t > cue('liburan') ? 'open' : 'smile', mo: .5, head: [0, -.03 + .012 * Math.sin(T * 6)], tilt: .1 * Math.sin(T * 3), side: 1 };
      S.gull.at(-1.05, 1.0, -1.32, .9).pose = { look: 1, eye: 'dot', neck: .03 * Math.sin(T * 6) };
      return { keys: [[0, { p: [.3, 1.0, 2.5], l: [.3, 1.05, 0], fov: 46, roll: .07 }], [1, { p: [-.4, 1.5, 4.1], l: [.35, 1.2, -.2], fov: 52, roll: -.03 }]], a: .5, f: 2.8 }; } },
  // 6a. kursi bos kosong
  { at: ['f', 0], line: 'f', set: 'office', cut: 1, sfx: [['bos', 'squeak']], run(t, d, cue, S, T) { S.chair.rotation.y = .75 * Math.cos(t * 4.6) * Math.exp(-t * .9); S.paper.visible = true; S.boss.g.visible = false; return { keys: [[0, { p: [-.5, 1.5, 2.3], l: [0, 1.15, -.5], fov: 46, roll: -.05 }], [1, { p: [.1, 1.42, 1.7], l: [0, 1.15, -.5], fov: 46, roll: .03 }]], a: .8, f: 2.4 }; } },
  // 6b. lampu merah di karang, kepiting menyeberang
  { at: ['f', 3], line: 'f', set: 'outside', cut: 1, sfx: [['macet', 'pop'], [.1, 'crab']], run(t, d, cue, S, T) {
      S.mode('day', T, .18); S.sea.u.rk.value = 0; S.traffic.visible = true; S.tl.forEach((m, i) => { m.material.color.set(m.userData.c).multiplyScalar(i === 2 ? 1 : .28); }); S.tlh.position.set(-.25, 2.04, .15); S.tlh.visible = true; S.crab.at(16 + lerp(-.75, .75, t / d), .62, 10.55, 1.5).pose = { w: T * 24, claw: .5 + .5 * Math.sin(T * 9) }; S.tower.visible = S.pad.visible = true;
      return { keys: [[0, { p: [16.6, 1.5, 14.4], l: [15.9, 1.55, 10], fov: 44, roll: .05 }], [1, { p: [16.0, 1.35, 13.4], l: [15.95, 1.5, 10], fov: 44, roll: -.02 }]], a: .5, f: 3.6 }; } },
  // 6c. rapat isi satu orang
  { at: ['f', 6], line: 'f', set: 'room', cut: 1, sfx: [['rapat', 'pop']], run(t, d, cue, S, T) {
      S.mode('day'); S.calP.material.map = S.calT[1]; S.laptop.visible = true; S.laptop.rotation.y = PI; S.laptop.position.set(.0, .84, .1); S.jaka.at(.35, .1, -.42).pose = { hip: [0, .42], L: [-.3, .84], R: [.2, .98 + .03 * Math.sin(T * 5)], holdR: S.mug, eyes: 'happy', mouth: 'smile', blush: 1, tilt: .06 * Math.sin(T * 4) }; S.laptop.rotation.y = .32; S.laptop.position.set(-.5, .84, .12);
      return { keys: [[0, { p: [.15, 1.55, 2.5], l: [.12, 1.12, 0], fov: 46, roll: .05 }], [1, { p: [0, 1.45, 2.05], l: [.08, 1.14, 0], fov: 46, roll: -.03 }]], a: .5, f: 2.1 }; } },
  // 7. curhat ke camar
  { at: 'g', set: 'balcony', sfx: [[0, 'whoosh'], ['curhat', 'pop'], ['camar', 'gull']], run(t, d, cue, S, T) {
      S.mode('dusk', T); S.chair.visible = S.crate.visible = S.table.visible = S.umb.visible = false; const c = cue('curhat'), g = t > c ? 1 : 0;
      S.jaka.at(-.55, 0, -.78).pose = { L: g ? [-.42, .95 + .12 * Math.sin(T * 7)] : [-.32, .56], R: g ? [.42 + .05 * Math.sin(T * 6), 1.0 + .14 * Math.sin(T * 8 + 1)] : [.36, .9], eyes: 'dot', look: [.75, 0], mouth: 'open', mo: talk(T), brow: [.6 + .4 * Math.sin(T * 4), -.8], messy: 1, side: 1, tilt: .07 * Math.sin(T * 3.4), lean: .06, blink: blink(t, .4) };
      S.gull.at(.42, 1.0, -1.3, 1.25).pose = { look: -1, eye: 'judge', lx: 1, neck: .015 * Math.sin(T * 3) };
      return { keys: [[0, { p: [.9, 1.4, 2.4], l: [-.12, 1.2, -1], fov: 47, roll: -.05 }], [1, { p: [-.45, 1.42, 1.65], l: [-.1, 1.24, -1.1], fov: 50, roll: .04 }]], a: .45, f: 2.4, ex: 1.05 }; } },
  // 8. camar menjauh
  { at: 'h', set: 'balcony', sfx: [[0, 'whoosh'], ['burungnya', 'steps'], ['menghindar', 'flap']], run(t, d, cue, S, T) {
      S.mode('day', T); S.umb.visible = S.chair.visible = S.crate.visible = S.table.visible = false; const b = cue('burungnya'), m = cue('menghindar'), k = ss(b, m, t), f = clamp((t - m - .05) / .7);
      S.jaka.at(-.62, 0, -.8).pose = { L: [-.3, .56], R: [lerp(.42, .58, k), lerp(.9, 1.12, k)], eyes: f > 0 ? 'wide' : 'half', bags: 1, look: [.85, f * .8], mouth: f > 0 ? 'sad' : 'open', mo: talk(T), brow: [.5, -1], messy: 1, side: 1, lean: lerp(.05, .2, k), blink: blink(t, .2), sweat: .2 + t * .3 };
      const x = lerp(.12, .72, k), st = f > 0; S.gull.at(x + f * f * 1.7, 1.0 + (st ? .15 : 0) + f * 1.5, -1.3 + f * .7, 1.25).pose = st ? { fly: 1, flap: Math.sin(T * 30), look: 1, eye: 'wide', lx: -1, beak: 1, lean: .25 } : { look: k > .05 ? 1 : -1, eye: 'judge', lx: -1, leg: k * 26, neck: .02 + .02 * Math.abs(Math.sin(k * 13)) };
      return { keys: [[0, { p: [.45, 1.5, 1.0], l: [-.12, 1.26, -1.2], fov: 50, roll: .05 }], [1, { p: [.3, 1.35, 2.4], l: [.12, 1.42, -1], fov: 52, roll: -.05 }]], a: .5, f: lerp(1.9, 2.9, t / d) }; } },
  // 9. menemukan buku
  { at: 'i', set: 'room', sfx: [[0, 'whoosh'], ['buku', 'thud'], ['buku', 'dust']], run(t, d, cue, S, T) {
      S.mode('night'); S.calP.material.map = S.calT[5]; const b = cue('buku'), k = clamp((t - b + .18) / .18), hit = t > b; S.book.visible = hit; S.puff((t - b) / 1.1);
      S.jaka.at(.35, .1, -.42).pose = { hip: [0, .42], L: hit ? [-.3, .84] : [-.12, lerp(1.25, .95, k)], R: hit ? [.28, .84] : [.16, lerp(1.25, .95, k)], holdL: hit ? null : bookP, eyes: hit ? 'wide' : 'half', bags: 1, look: [-.1, -1], mouth: hit ? 'o' : 'flat', mo: .5, brow: [hit ? 1 : .2, -.3], messy: 1, side: 1, tilt: .05, blink: hit ? 0 : blink(t), lean: 0, head: [0, hit ? .02 * Math.exp(-(t - b) * 6) : 0] };
      return { keys: [[0, { p: [-.75, 1.75, 2.3], l: [.2, 1.25, -.4], fov: 48, roll: -.05 }], [.45, { p: [-.1, 1.5, 1.75], l: [.3, 1.1, -.1], fov: 48, roll: 0 }], [1, { p: [.12, 1.42, 1.05], l: [.31, 1.02, .05], fov: 50, roll: .05 }]], a: 1.1, f: lerp(2.6, 1.0, ss(.3, .9, t / d)), shake: hit ? .02 * Math.exp(-(t - b) * 12) : 0, ex: 1.05 }; } },
  // 10. halaman dibolak-balik
  { at: 'j', set: 'bookTop', sfx: [[.25, 'page'], ['satu', 'page'], ['ditulis', 'page'], ['ratusan', 'page'], ['kali', 'page']], run(t, d, cue, S) {
      const f = [.3, cue('satu'), cue('ditulis'), cue('ratusan'), cue('kali')]; f.forEach((a, i) => S.flip(i, (t - a) / .34));
      return { keys: [[0, { p: [.25, 2.75, 1.5], l: [.1, 0, .05], fov: 46, roll: -.1 }], [1, { p: [.3, 1.75, .75], l: [.3, 0, .02], fov: 46, roll: .06 }]], a: .35, f: lerp(3, 1.8, t / d) }; } },
  // 11. "jangan biarkan dia bangun"
  { at: 'k', set: 'bookTop', cut: 1, sfx: [[0, 'boom'], ['bangun', 'heart']], run(t, d, cue, S) { for (let i = 0; i < 5; i++) S.flip(i, 1); return { keys: [[0, { p: [.56, 2.6, .75], l: [.5, 0, .25], fov: 48, roll: -.07 }], [1, { p: [.5, 2.2, .58], l: [.5, 0, .27], fov: 48, roll: .05 }]], a: .3, f: lerp(2.6, 2.2, t / d), tint: [1.05, .86, .8], vig: .75, zoomB: .12 * (1 - ss(0, .2, t)) }; } },
  // 12. badai, lampu padam
  { at: 'l', set: 'outside', sfx: [[0, 'thunder'], [.1, 'storm', { d: 4.5 }], ['padam', 'down']], run(t, d, cue, S, T) {
      S.mode('storm', T, .85); S.rainAt(T, 0, 2); const p = cue('padam'), fl = t < p ? 1 : (t < p + .32 ? (Math.sin((t - p) * 70) > 0 ? .8 : .1) * (1 - (t - p) / .32) : 0); S.lamp(fl, .5 + t * .9); const b = cue('badai'), z = Math.max(Math.exp(-Math.max(0, t - .05) * 7) * (t > .05), Math.exp(-Math.max(0, t - b - .15) * 7) * (t > b + .15)); S.bolt.visible = t > b + .15 && t < b + .33; S.L.k.intensity += z * 4;
      return { keys: [[0, { p: [5.2, 2.0, 18], l: [0, 6.6, 0], fov: 56, roll: -.08 }], [.62, { p: [2.2, 3.4, 15.5], l: [0, 7.6, 0], fov: 52, roll: .03 }], [1, { p: [1.2, 5.2, 10.5], l: [0, 9.3, 0], fov: 50, roll: .06 }]], flash: z * .28, ex: 1.12, sat: 1.15, a: 0, vig: .55, sway: 2 }; } },
  // 13. gelap: hanya mata
  { at: ['l', 'padam'], line: 'l', off: .5, set: 'room', cut: 1, sfx: [[.05, 'heart'], [.45, 'heart']], run(t, d, cue, S, T) { S.mode('dark'); S.jaka.at(.35, .1, -.42).pose = { hip: [0, .42], L: [-.2, .86], R: [.2, .86], eyes: 'wide', look: [Math.sin(T * 5) > 0 ? .7 : -.7, .1], mouth: 'wavy', brow: [1, -.8], sweat: .2 + t * .5, messy: 1, head: [.006 * Math.sin(T * 60), 0], side: -1, bags: 1 }; return { keys: [[0, { p: [.15, 1.4, 1.35], l: [.35, 1.35, -.4], fov: 46, roll: .06 }], [1, { p: [.3, 1.42, .72], l: [.35, 1.42, -.4], fov: 46, roll: -.02 }]], a: .9, f: 1.3, ex: .95, vig: .8 }; } },
  // 14. lari naik tangga
  { at: 'm', set: 'stairs', sfx: [[0, 'whoosh'], [.1, 'run', { d: 1.5 }]], run(t, d, cue, S, T) {
      const u = 14 + t * 6.2, [x, y, z, a] = S.at(u), r = T * 15, st = Math.abs(Math.sin(r)) * .06; S.jaka.at(x, y + st, z).pose = { lean: .26, hip: [0, .52], fL: [.24 * Math.sin(r), Math.max(0, .2 * Math.cos(r)), .3 * Math.cos(r)], fR: [-.24 * Math.sin(r), Math.max(0, -.2 * Math.cos(r)), -.3 * Math.cos(r)], kL: -1, kR: -1, toe: 1, L: [.1 - .36 * Math.sin(r), .86 + .1 * Math.cos(r)], R: [.12 + .36 * Math.sin(r), .86 - .1 * Math.cos(r)], bL: 1, bR: 1, eyes: 'wide', look: [.8, .5], mouth: 'teeth', mo: .6, brow: [1, -.8], sweat: T * 2, messy: 1, side: 1 }; S.jaka.tint('#e6d4d0'); S.pl.position.set(x * .6, y + 1.8, z * .6);
      const q = (n, r, h) => [Math.cos(a + n) * r, y + h, Math.sin(a + n) * r]; return { keys: [[0, { p: q(1.5, 1.75, 2.5), l: [x, y + .95, z], fov: 58, roll: .12 }], [1, { p: q(1.15, 1.6, 1.9), l: [x, y + 1.0, z], fov: 58, roll: -.1 }]], a: 0, whip: [.007, .003], ex: 1.1, sway: 3 }; } },
  // 15. tarik tuas
  { at: ['m', 'tarik'], line: 'm', set: 'lamproom', sfx: [['tuasnya', 'creak'], ['tenaga', 'clank']], run(t, d, cue, S, T) {
      S.mode('storm', T, 0); const a = cue('tuasnya'), b = cue('tenaga') + .12, k = ss(a, b, t) * .55 + .45 * out((t - b) / .12); S.lever.rotation.z = lerp(-.75, .8, k); const hx = -Math.sin(S.lever.rotation.z) * .58, hy = 1.0 + Math.cos(S.lever.rotation.z) * .58, s = 1 - out((t - b) / .1), jx = .95 + .06;
      const q = t < b ? Math.sin(T * 55) * .012 * ss(a, b, t) : 0; S.jaka.at(.12, 0, .95).pose = { lean: lerp(.28, -.3, k), hip: [lerp(.02, -.1, k), .47], fL: [-.22, 0], fR: [.16, 0], L: [.83 + hx + q, hy], R: [.83 + hx + q, hy - .06], bL: 1, bR: -1, eyes: k < .55 ? 'closed' : 'wide', mouth: 'teeth', mo: 1, brow: [-.2, 1], sweat: T * 1.6, messy: 1, side: 1, head: [q, 0], blush: 1, look: [.5, 0], armsBack: 0 };
      return { keys: [[0, { p: [-.2, 1.55, 4.2], l: [.42, 1.12, .6], fov: 48, roll: -.08 }], [1, { p: [.2, 1.25, 3.7], l: [.2, 1.12, .7], fov: 48, roll: .06 }]], a: .4, f: 2.9, ex: 1.35, shake: t > b ? .03 * Math.exp(-(t - b) * 10) : .003 }; } },
  // 16. cahaya menyala, wajah sadar
  { at: 'n', set: 'lamproom', cut: 1, sfx: [['cahayanya', 'up'], ['paham', 'boom']], run(t, d, cue, S, T) {
      const c = cue('cahayanya'), on = ss(c, c + .18, t), p = cue('akhirnya'); S.mode('storm', T, on); S.lever.rotation.z = .8; S.panel.visible = false; S.jaka.at(.1, 0, 1.15).tint(on > .4 ? '#fff0c8' : '#7f95d8').pose = { L: t < p ? [-.3, 1.2] : [-.24, .95], R: t < p ? [.3, 1.25] : [.24, .95], bL: -1, bR: 1, eyes: t < c ? 'half' : t < p ? 'closed' : 'wide', mouth: t < p ? 'teeth' : 'o', mo: t < p ? .5 : ss(p, p + .5, t), look: [0, 0], brow: [t < p ? -.2 : 1.2, t < p ? .6 : -.6], messy: 1, bags: 1, side: -1, sweat: t > p ? .1 + t * .3 : 0 };
      return { keys: [[0, { p: [.5, 1.5, 3.7], l: [.05, 1.45, .4], fov: 50, roll: .06 }], [.5, { p: [.2, 1.45, 3.1], l: [.08, 1.4, .8], fov: 48, roll: .02 }], [1, { p: [.12, 1.42, 2.4], l: [.1, 1.4, 1.1], fov: 46, roll: -.05 }]], a: .7, f: lerp(2.6, 1.25, ss(.45, 1, t / d)), flash: .75 * Math.exp(-Math.max(0, t - c) * 8) * (t > c), ex: 1.08 }; } },
  // 17. sinar menyapu laut
  { at: 'o', set: 'outside', sfx: [[0, 'whoosh'], [.1, 'storm', { d: 3 }], ['kapal', 'horn']], run(t, d, cue, S, T) { S.mode('night', T, .5); const a = lerp(2.3, -1.5, t / d); S.lamp(1, a); S.boat.visible = true; S.boat.position.set(9 - t * .8, seaH(9, -7, T, .5) + .1, -7); S.boat.rotation.set(.06 * Math.sin(T * 2), PI, .1 * Math.sin(T * 1.6)); return { keys: [[0, { p: [-11, 14.5, 17], l: [0, 6.5, 0], fov: 54, roll: .06 }], [1, { p: [-4.5, 11.5, 19.5], l: [0, 7.2, -4], fov: 54, roll: -.05 }]], ex: 1.1, sway: 1.5, vig: .55 }; } },
  // 18. makhluk raksasa
  { at: 'p', set: 'outside', sfx: [[0, 'rumble', { d: 4 }], ['dia', 'boom'], ['tidur', 'snore']], run(t, d, cue, S, T) {
      S.mode('night', T, .5); S.monster.visible = true; const m = cue('menjaga'), k = ss(m, cue('tidur') + .25, t), r = lerp(-3.2, 0, out(t / 1.0)); S.monster.position.y = r + .9 + .25 * Math.sin(T * 1.2) - k * .5; S.monster.rotation.z = .015 * Math.sin(T); S.tent.forEach((o, i) => { o.rotation.z = .1 * Math.sin(T * 1.6 + i * 1.7); o.rotation.x = .08 * Math.sin(T * 1.2 + i); });
      S.eyeOpen(lerp(.92, .0, k) + (k < .9 ? .04 * Math.sin(T * 9) : 0), .15 * Math.sin(T * 2), -.35); S.lamp(1, lerp(1.5, PI, ss(0, m + .1, t))); S.ml.intensity = lerp(1.0, 3.0, ss(m - .3, m, t)) * PI;
      return { keys: [[0, { p: [3.2, 1.6, 17], l: [0, 6.5, -2], fov: 58, roll: -.05 }], [1, { p: [-1.6, 2.4, 22.5], l: [0, 6.8, -8], fov: 58, roll: .04 }]], ex: 1.22, sat: 1.15, vig: .5, shake: .02 * Math.exp(-t * 2) }; } },
  // 19. telepon pagi
  { at: 'q', set: 'room', sfx: [[.05, 'ring'], ['bosmu', 'ring'], ['menelepon', 'pop']], run(t, d, cue, S, T) {
      S.mode('dawn'); S.calP.material.map = S.calT[5]; S.phoneG.visible = true; const m = cue('menelepon') + .05, up = t > m, r = up ? 0 : Math.sin(T * 60) * .06; S.phoneG.rotation.z = r; S.hand.position.y = .2 + (up ? 0 : .04 * Math.abs(Math.sin(T * 30))); S.hand.visible = !up;
      S.jaka.at(.35, .1, -.42).pose = { hip: [0, .42], lean: up ? 0 : -.05, L: up ? [-.31, 1.2] : [lerp(-.3, -.72, ss(m - .3, m, t)), lerp(.86, 1.0, ss(m - .3, m, t))], bL: up ? 1 : 1, holdL: up ? (x => { x.save(); x.translate(0, -.02); x.rotate(-.1); x.beginPath(); x.roundRect(-.05, -.02, .1, .3, .04); x.fillStyle = '#e24b3e'; x.fill(); x.strokeStyle = INK; x.lineWidth = .02; x.stroke(); for (const y of [0, .27]) { x.beginPath(); x.roundRect(-.03, y - .05, .12, .1, .03); x.fill(); x.stroke(); } x.restore(); }) : null, R: [.28, .84], eyes: ['half', up ? 'wide' : 'half'], bags: 1, look: up ? [-.2, .1] : [-.8, -.6], mouth: 'wavy', brow: [.4, -.7], messy: 1, side: -1, tilt: up ? -.08 : .06, blink: blink(t, 1.1) };
      return { keys: [[0, { p: [-.62, 1.25, 1.35], l: [-.05, 1.0, .1], fov: 48, roll: .08 }], [1, { p: [.1, 1.42, 1.5], l: [.25, 1.24, -.3], fov: 48, roll: -.03 }]], a: 1.0, f: lerp(1.25, 1.85, ss(.35, .75, t / d)) }; } },
  // 20. bos di telepon
  { at: 'r', set: 'office', cut: 1, sfx: [[0, 'pop']], run(t, d, cue, S, T) { S.paper.visible = true; S.boss.pose = { hip: [0, .42], L: [-.36, .8], R: [.4, 1.14], bR: -1, holdR: S.phone, eyes: 'happy', mouth: 'open', mo: talk(T), brow: [.8, .4], tilt: .09 * Math.sin(T * 5), head: [0, .012 * Math.sin(T * 9)], blush: .8 }; return { keys: [[0, { p: [.55, 1.35, 1.95], l: [.05, 1.32, -.4], fov: 46, roll: .06 }], [1, { p: [.1, 1.45, 1.45], l: [.02, 1.36, -.4], fov: 46, roll: -.04 }]], a: 1.0, f: 2.0 }; } },
  // 21. stempel
  { at: ['r', 'seumur'], line: 'r', off: -.35, set: 'office', cut: 1, sfx: [['seumur', 'stamp'], ['seumur', 'boom']], run(t, d, cue, S) { const c = cue('seumur') + .02, dn = clamp((t - c + .14) / .14), up = io((t - c - .22) / .3); S.paper.visible = true; S.stamp.visible = true; S.stamp.position.y = t < c ? lerp(1.9, .935, dn * dn) : lerp(.935, 2.2, up); S.stamped.visible = t > c + .02; S.boss.pose = { hip: [0, .42], L: [-.3, .8], R: [.2, 1.0], eyes: 'happy', mouth: 'teeth', brow: [.6, .4] }; return { keys: [[0, { p: [.25, 2.0, 1.7], l: [0, .92, .62], fov: 46, roll: -.1 }], [1, { p: [.0, 1.72, 1.12], l: [0, .92, .7], fov: 46, roll: .03 }]], a: .7, f: 1.15, shake: t > c ? .03 * Math.exp(-(t - c) * 11) : 0 }; } },
  // 22. penutup: mercusuar kecil, dia masih di sana
  { at: ['r', 'hidup'], line: 'r', off: .42, set: 'outside', sfx: [[.1, 'waves', { d: 2 }], [.35, 'gull']], run(t, d, cue, S, T) { S.mode('dawn', T, .3); S.monster.visible = true; S.monster.position.set(0, -2.9, -17); S.eyeOpen(.62 * ss(.45, .62, t), .0, -.1); S.lamp(.75, PI * .92 + .1 * Math.sin(T)); S.tent.forEach(o => { o.rotation.z = 0; }); S.ml.intensity = 2; S.boat.visible = true; S.boat.position.set(7 + t * 1.2, seaH(7, 9, T, .3), 9); S.boat.rotation.y = -.2; return { keys: [[0, { p: [2.5, 6.5, 24], l: [0, 5.4, -4], fov: 56, roll: .04 }], [1, { p: [1.5, 7.6, 29], l: [0, 5.2, -6], fov: 56, roll: 0 }]], a: 0, vig: .5 }; } },
];
export const sets = () => { const m = {}; for (const [k, f] of Object.entries({ office: SET.office, wall: SET.wall, outside: SET.outside, lamproom: SET.lamproom, balcony: SET.balcony, room: SET.room, bookTop: SET.bookTop, stairs: SET.stairs })) { let v; Object.defineProperty(m, k, { get: () => v ||= f() }); } return m; };
