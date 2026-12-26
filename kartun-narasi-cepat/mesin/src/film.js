// "Satu Jalan Pulang" : Indonesia di akhir 2026. Setiap shot terikat ke KATA di naskah.
import { clamp, lerp, ss, io, out, back, wob, INK } from './engine.js';
import * as SET from './nusa.js';
import { hp, hpBack, gelas, uang, dompet, ngengat, payung, lentera, koper, kardus, tahuTray, mantel } from './tokoh.js';
const PI = Math.PI, blink = (t, o = 0) => { const k = (t + o) % 2.3; return k < .13 ? Math.sin(k / .13 * PI) : 0; };
const talk = (t, f = 1) => .25 + .75 * Math.abs(Math.sin(t * 11 * f) * Math.sin(t * 4.3 * f + 1));
const both = (...f) => x => f.forEach(g => g && g(x));
// langkah jalan
const jalan = (r, s = 1) => ({ fL: [.16 * s * Math.sin(r), Math.max(0, .1 * Math.cos(r)), .3 * Math.cos(r)], fR: [-.16 * s * Math.sin(r), Math.max(0, -.1 * Math.cos(r)), -.3 * Math.cos(r)], hip: [0, .5 + .02 * Math.abs(Math.sin(r))] });
// pose naik motor (depan menghadap kamera)
const naik = (T, o = {}) => ({ hip: [0, .5], L: [-.31, .845 + .008 * Math.sin(T * 31)], R: [.31, .845 + .008 * Math.sin(T * 29)], bL: 1, bR: -1, fL: [-.17, .13], fR: [.17, .13], helm: 1, ...o });
export const judul = 'Satu Jalan Pulang';
// kapan musik berganti suasana: ceria -> gelap -> hangat -> ceria. [id kalimat, kata?]; boleh dihapus sebagian
export const musik = { gelap: ['i', 'mati'], hangat: ['k'], ceria: ['q'] };
// tinta = tebal garis set, bulir = noise film, halus = bayangan kontak, pendar = bloom
export const tampilan = { tinta: .4, bulir: .075, halus: .85, pendar: .55 };
export const lines = [
  { id: 'a', text: 'Akhir tahun ini, hampir separuh Indonesia diprediksi bepergian.' },
  { id: 'b', text: 'Seratus dua puluh tujuh juta orang, termasuk kamu.' },
  { id: 'c', text: 'Bayangkan, kamu mudik naik motor tanpa uang tunai.' },
  { id: 'd', text: 'Santai, di warung kopi bayarnya tinggal pindai.' },
  { id: 'e', text: 'Satu dari empat orang Indonesia sudah pakai QRIS.' },
  { id: 'f', text: 'Jalannya macet, hujannya deras, tahunya hangat.' },
  { id: 'g', text: 'Kamu berteduh, terus buka ponsel.' },
  { id: 'h', text: 'Delapan dari sepuluh orang di sini sudah online,' },
  { id: 'h2', text: 'makanya grup keluarga nggak pernah tidur.' },
  { id: 'i', text: 'Tiba-tiba sinyal hilang, dan ponselmu... mati.', gap: 1.3 },
  { id: 'j', text: 'Nggak ada peta, nggak ada saldo, nggak ada siapa-siapa.' },
  { id: 'k', text: 'Lalu ada lampu kecil mendekat.' },
  { id: 'l', text: 'Ibu warung datang bawa payung.' },
  { id: 'm', text: 'Ngecas dulu, Nak, kopinya bayar belakangan.' },
  { id: 'n', text: 'Di situ kamu paham.' },
  { id: 'o', text: 'Negara ini punya tujuh belas ribu pulau, tiga zona waktu,' },
  { id: 'p', text: 'tapi yang bikin nyambung bukan cuma sinyal.' },
  { id: 'q', text: 'Paginya, kamu sampai rumah.' },
  { id: 'r', text: 'Ibu memelukmu, lalu bertanya... kapan nikah?' },
];
const K = (p, l, fov = 46, roll = 0) => ({ p, l, fov, roll });
const kerumunan = (S, T, sp = 1) => { const L = [[-1.5, -1.2, 1, 0], [1.35, -2.0, -1, 1], [-.55, -3.6, 1, 2], [.75, -4.4, -1, 3], [-2.1, -4.2, 1, 0], [1.7, -5.4, 1, 1], [-1.0, -6.4, -1, 2], [.2, -7.2, 1, 3], [-1.9, -8.6, -1, 0], [1.3, -8.8, 1, 1], [-.2, -10, -1, 2], [-1.3, -11, 1, 3], [.9, -11.6, 1, 0]]; L.forEach(([x, z, s, h], i) => { const r = T * 6.4 * sp + i * 1.7, X = x + s * (((T * .42 * sp + i * .37) % 2.4) - 1.2) * .55; S.warga[i].at(X, 0, z + ((T * .5 + i * .7) % 2) * .5, i % 5 === 3 ? .86 : 1).pose = { ...jalan(r), L: [-.33 + .06 * Math.sin(r), .55], R: [.33 - .06 * Math.sin(r), .56], look: [s * .7, 0], eyes: i % 4 === 1 ? 'happy' : 'dot', mouth: ['smile', 'open', 'smirk', 'smile'][i % 4], mo: .4, tilt: .04 * Math.sin(r), side: -1, blink: blink(T, i * .4), holdR: h === 1 ? koper(['#3f8f8a', '#b8573c', '#5a6fa8', '#c79a3e'][i % 4]) : h === 2 ? kardus : null, holdL: h === 3 ? koper('#a8453c') : null }; }); };

export const shots = [
  // 1. stasiun penuh
  { at: 'a', set: 'stasiun', sfx: [[.02, 'whoosh'], [.1, 'keramaian', { d: 5.2 }], ['separuh', 'bell']], run(t, d, cue, S, T) {
      kerumunan(S, T, 1.25); S.debuAt(T); S.kereta.position.z = -10 + (1 - out(t / 2.4)) * -7;
      return { keys: [[0, K([.75, 1.15, 5.6], [-.35, 2.35, -4], 54, -.07)], [1, K([-.35, 1.75, 2.4], [-.35, 2.35, -4], 52, .03)]], f: 6.2, a: .35, ex: 1.0, zoomB: .08 * (1 - ss(0, .3, t)), vig: .45 }; } },
  // 2. arus di peta malam
  { at: ['b', 0], line: 'b', set: 'peta', sfx: [[0, 'whoosh'], ['juta', 'pop'], [.2, 'hum', { d: 3 }]], run(t, d, cue, S, T) {
      S.mode(T, 0); S.alir(T * 1.3, .35 + .65 * out(t / (d * .7)), 1); return { keys: [[0, K([-7.6, 2.1, 6.2], [-4.6, .1, 1.4], 48, -.1)], [1, K([-1.5, 5.4, 8.6], [-1.2, 0, .6], 52, .06)]], f: 8, a: .3, ex: 1.25, blm: .8, vig: .55, ao: .5 }; } },
  // 3. kamu
  { at: ['b', 'termasuk'], line: 'b', set: 'stasiun', cut: 1, sfx: [['kamu', 'pop'], [0, 'keramaian', { d: 2.2 }]], run(t, d, cue, S, T) {
      kerumunan(S, T, 1); S.debuAt(T); const j = cue('kamu'); S.warga[0].g.visible = S.warga[1].g.visible = false; S.kamu.at(-.1, 0, -.2).pose = { helm: 1, L: [-.36, .66], R: t > j ? [lerp(.34, .46, out((t - j) / .2)), lerp(.56, 1.16 + .05 * Math.sin(T * 14), out((t - j) / .2))] : [.34, .56], bR: -1, eyes: t > j ? 'happy' : 'dot', mouth: t > j ? 'open' : 'smile', mo: .5, brow: [.5, 0], side: -1, tilt: .06 * Math.sin(T * 3), blink: t < j ? blink(t) : 0, look: [t > j ? 0 : .5, 0], blush: .5, holdL: kardus };
      return { keys: [[0, K([.45, 1.35, 3.5], [-.05, 1.3, -.2], 46, .06)], [1, K([-.2, 1.42, 2.6], [-.1, 1.36, -.2], 46, -.03)]], f: lerp(3.4, 2.4, t / d), a: .95 }; } },
  // 4. naik motor sore hari
  { at: 'c', set: 'jalan', sfx: [[0, 'whoosh'], [.05, 'motor', { d: 3.2 }]], run(t, d, cue, S, T) {
      S.mode('sore', T); S.scroll(T * 9); const b = .012 * Math.sin(T * 23), sw = .16 * Math.sin(T * 1.5); S.mtr.g.position.set(.5 + sw, b, 0); S.mtr.g.rotation.z = -.06 * Math.cos(T * 1.5); S.mtr.lamp(.75); S.kamu.at(.5 + sw, .26 + b, -.1).pose = naik(T, { eyes: 'happy', mouth: 'open', mo: .5 + .2 * Math.sin(T * 6), tilt: .07 * Math.cos(T * 1.5), side: -1, brow: [.6, 0], blush: .4 });
      return { keys: [[0, K([-1.3, .65, 4.6], [.45, 1.25, 0], 52, -.09)], [1, K([1.25, 1.05, 3.1], [.5, 1.25, -.2], 50, .06)]], f: 3.4, a: .5, whip: [0, .004], ex: 1.05, sway: 2, vig: .45 }; } },
  // 5. dompet kosong
  { at: ['c', 'tanpa'], line: 'c', set: 'warung', cut: 1, sfx: [['uang', 'pop'], ['uang', 'flap2']], run(t, d, cue, S, T) {
      S.mode('sore', T); S.bangku.visible = false; S.meja.visible = true; S.tuti.g.visible = false; const u = cue('uang'), k = clamp((t - u) / 1.1); S.kamu.at(.1, 0, 1.35).pose = { L: [-.13, 1.0], R: [.13, 1.0], bL: 1, bR: -1, over: both(x => { x.save(); x.translate(0, .97); x.scale(1.15, 1.15); dompet()(x); x.restore(); }, t > u ? x => { x.save(); ngengat(.05 + .3 * Math.sin(k * 5), 1.05 + k * .75, T)(x); x.restore(); } : null), eyes: t > u ? 'wide' : 'dot', look: t > u ? [.6 * Math.sin(k * 5), lerp(-.7, .9, k)] : [0, -1], mouth: t > u ? 'wavy' : 'smile', brow: [t > u ? 1 : .2, -.5], side: -1, tilt: .05, blink: blink(t, 1.2), sweat: t > u ? .1 + t * .3 : 0 };
      return { keys: [[0, K([-.35, 1.5, 3.55], [.08, 1.22, 1.35], 46, .06)], [1, K([.25, 1.4, 3.0], [.1, 1.28, 1.35], 46, -.05)]], f: 1.9, a: .9 }; } },
  // 6. warung + pindai
  { at: 'd', set: 'warung', sfx: [[0, 'whoosh'], ['kopi', 'clink'], ['pindai', 'bip']], run(t, d, cue, S, T) {
      S.mode('sore', T); S.bangku.visible = false; const w = cue('warung'), p = cue('tinggal'), q = cue('pindai'), k = ss(p - .25, p + .15, t); S.tuti.at(-.22, .1, -.42).pose = { L: [-.34, .84], R: [lerp(.3, .34, ss(w, w + .3, t)), lerp(.9, .92, 1)], eyes: 'happy', mouth: t > q ? 'teeth' : 'open', mo: talk(T), tilt: .06 * Math.sin(T * 3), brow: [.5, .2], side: -1, blush: .5, head: [0, .01 * Math.sin(T * 6)] };
      S.sinar.visible = t > p && t < q + .1; S.sinar.position.y = .24 + .15 * Math.sin((t - p) * 14); S.kamu.at(.98, 0, 1.0).pose = { back: 0, L: [lerp(-.3, -.36, k), lerp(.6, .98, k)], R: [.33, .56], bL: 1, holdL: k > .1 ? (t > q ? hp('#e8fff2', 1) : hpBack) : null, eyes: t > q ? 'happy' : 'dot', look: [-.7, -.4], mouth: t > q ? 'teeth' : 'smile', side: -1, tilt: -.05, blink: blink(t, .5) };
      return { keys: [[0, K([-.75, 1.75, 5.1], [.05, 1.55, 0], 50, -.05)], [.5, K([-.1, 1.55, 3.6], [.25, 1.35, .2], 48, .02)], [1, K([.5, 1.42, 3.5], [.6, 1.24, .5], 48, .05)]], f: lerp(4.6, 2.8, ss(.3, .85, t / d)), a: .55, flash: .22 * Math.exp(-Math.max(0, t - q) * 9) * (t > q) }; } },
  // 7. satu dari empat
  { at: 'e', set: 'warung', cut: 1, sfx: [['satu', 'pop'], ['empat', 'bip'], [.2, 'keramaian', { d: 2.4 }]], run(t, d, cue, S, T) {
      S.mode('sore', T); S.bangku.visible = false; S.tuti.at(.0, .1, -.42).pose = { L: [-.3, .84], R: [.3, .84], eyes: 'dot', mouth: 'smile', side: -1, blink: blink(t, .3), look: [.4 * Math.sin(T * 2), 0] }; const e = cue('empat'), on = t > e; [[0, -.98], [1, -.34], [2, .32], [3, .97]].forEach(([i, x]) => { const a = i === 2, h = a && on ? .07 * Math.abs(Math.sin((t - e) * 9)) * Math.exp(-(t - e) * 1.6) : 0; S.w[i].at(x, h, 1.25 + (i % 2) * .12, .96).pose = { L: [-.24, a ? .56 : .92 + .02 * Math.sin(T * 5 + i)], R: a ? [lerp(.24, .16, ss(e - .3, e, t)), lerp(.7, 1.2, ss(e - .3, e, t))] : [.27, .58], bR: -1, holdL: a ? null : uang, holdR: a ? hp(on ? '#eafff3' : '#bfe4ff', on) : null, eyes: a ? 'happy' : on ? 'wide' : 'dot', look: a ? [0, 0] : [(x < .3 ? 1 : -1) * (on ? 1 : .2), 0], mouth: a ? 'teeth' : on ? 'o' : 'smile', mo: .5, brow: [on ? .8 : .1, 0], side: -1, tilt: .04 * Math.sin(T * 3 + i), blink: on ? 0 : blink(T, i * .6) }; });
      return { keys: [[0, K([-.5, 1.35, 7.5], [0, 1.4, 1], 46, .04)], [1, K([.3, 1.4, 6.3], [.05, 1.35, 1], 46, -.04)]], f: lerp(6.2, 5.0, t / d), a: .5 }; } },
  // 8. macet
  { at: ['f', 0], line: 'f', set: 'jalan', cut: 1, sfx: [['macet', 'klakson'], [.05, 'klakson2']], run(t, d, cue, S, T) {
      S.mode('sore', T); S.macet.visible = true; S.mb.forEach((m, i) => m.lampu(.8, 0)); S.bis.lampu(.8); S.mtr.g.position.set(0, 0, 1.3); S.mtr.g.rotation.y = 0; S.kamu.at(0, .26, 1.2).pose = naik(T, { eyes: 'half', mouth: 'flat', look: [Math.sin(T * 2) * .6, .2], side: -1, tilt: .05, bags: 1 });
      return { keys: [[0, K([.35, 2.5, 6.2], [0, 1.55, -4], 52, .06)], [1, K([-.35, 3.5, 7.4], [0, 1.3, -6], 54, -.02)]], f: 6, a: .35, ex: 1.02 }; } },
  // 9. hujan deras
  { at: ['f', 'hujannya'], line: 'f', set: 'jalan', cut: 1, sfx: [[0, 'thunder2'], [.0, 'hujan', { d: 5.2 }]], run(t, d, cue, S, T) {
      S.mode('hujan', T); S.macet.visible = true; S.mb.forEach(m => m.lampu(1, 0)); S.bis.lampu(1); S.mtr.g.position.set(0, 0, 1.3); S.mtr.lamp(.6); S.kamu.at(0, .26, 1.2).pose = naik(T, { over: null, eyes: 'closed', mouth: 'wavy', brow: [-.2, .6], side: 1, head: [.006 * Math.sin(T * 40), 0], L: [-.31, .845], R: [.31, .845] }); const k = S.kamu.pose; k.over = x => { x.save(); x.translate(0, .02); mantel(x); x.restore(); };
      return { keys: [[0, K([-.6, .62, 4.5], [0, 1.25, 0], 52, -.08)], [1, K([.15, .85, 3.7], [0, 1.3, 0], 50, .04)]], f: 2.9, a: .55, ex: 1.12, shake: .004, vig: .5, blm: .75 }; } },
  // 10. tahu hangat
  { at: ['f', 'tahunya'], line: 'f', set: 'jalan', cut: 1, sfx: [['hangat', 'bell']], run(t, d, cue, S, T) {
      S.mode('hujan', T); S.macet.visible = true; S.mb.forEach(m => m.lampu(1, 0)); S.bis.lampu(1); S.mtr.g.visible = false; const b = Math.abs(Math.sin(T * 7)) * .025; S.tahu.at(.05, b, 1.7).pose = { L: [-.4, .86], R: [.4, .86], bL: 1, bR: -1, over: tahuTray(T), eyes: 'happy', mouth: 'open', mo: talk(T), blush: .7, side: 1, tilt: .07 * Math.sin(T * 5) }; S.uapT(T, 1.1); S.scene.children; S.gl.position.set(.1, 1.0, 2.5); S.gl.intensity = 1.2; S.tahu.light({ dir: [0, -.8], key: [1.05, .86, .62], sh: [.4, .38, .44] });
      return { keys: [[0, K([-.3, 1.05, 4.6], [.05, 1.05, 1.7], 46, .07)], [1, K([.15, 1.22, 3.55], [.05, 1.1, 1.7], 46, -.04)]], f: 2.2, a: .85, ex: 1.1 }; } },
  // 11. berteduh
  { at: 'g', set: 'jalan', sfx: [[0, 'whoosh'], [.0, 'hujan', { d: 3 }], ['ponsel', 'pop']], run(t, d, cue, S, T) {
      S.mode('malam', T); S.halte.visible = true; S.hl.intensity = 3.4; S.mtr.g.position.set(-.35, 0, .55); S.mtr.g.rotation.set(0, .5, .05); S.mtr.lamp(.0); const p = cue('buka'), k = ss(p - .15, p + .2, t); S.hp.position.set(-2.1, 1.25, .5); S.hp.intensity = k * 2.4; S.kamu.at(-2.15, .0, .02).pose = { hip: [0, .52], L: [-.3, .6], R: [lerp(.32, .14, k), lerp(.58, 1.0, k)], bR: -1, holdR: k > .15 ? hpBack : null, eyes: k > .5 ? 'dot' : 'half', look: k > .5 ? [.3, -.9] : [.6, .3], mouth: 'smile', messy: 1, side: 1, tilt: lerp(0, .08, k), blink: k > 0 ? 0 : blink(t, .2) }; S.kamu.light({ dir: [.1, .9], key: [1.0, .84, .66], sh: [.18, .18, .26], rim: [.2, .3, .48] });
      return { keys: [[0, K([.35, 1.05, 4.5], [-1.7, 1.45, 0], 52, .06)], [1, K([-1.35, 1.3, 2.7], [-2.1, 1.32, 0], 48, -.04)]], f: lerp(4.7, 2.7, t / d), a: .55, ex: 1.2, blm: .8, vig: .55 }; } },
  // 12. grup keluarga
  { at: 'h', set: 'ponsel', sfx: [[.1, 'whoosh'], ['delapan', 'ting'], ['sepuluh', 'ting'], ['orang', 'ting'], ['sini', 'ting'], ['online', 'ting']], run(t, d, cue, S, T) {
      const c = ['delapan', 'sepuluh', 'orang', 'sini', 'online'].map(w => cue(w)); let n = 1; c.forEach((a, i) => { n = t > a ? i + 1 + clamp((t - a) / .3) : n; }); S.chat(n, T, { bat: 6 }); S.g.rotation.set(-.08, .22 * Math.cos(t * .8), .02 * Math.sin(T * 2));
      return { keys: [[0, K([-.55, .75, 3.1], [0, .1, 0], 46, .1)], [1, K([.3, .22, 2.6], [0, .12, 0], 46, -.05)]], f: lerp(3.1, 2.6, t / d), a: .8, ex: 1.0, blm: .5 }; } },
  // 13. ibu begadang
  { at: 'h2', set: 'kampung', sfx: [['grup', 'ting'], ['pernah', 'ting'], [.1, 'jangkrik', { d: 2.6 }]], run(t, d, cue, S, T) {
      S.mode('malam', T); S.ibu.at(-2.5, .28, -2.55).pose = { L: [-.12, .84], R: [.12 + .012 * Math.sin(T * 30), .86 + .012 * Math.sin(T * 26)], bL: 1, bR: -1, holdL: x => { x.save(); x.translate(.1, -.03); hpBack(x); x.restore(); }, eyes: 'happy', look: [.1, -1], mouth: t > cue('pernah') ? 'teeth' : 'smile', blush: .6, brow: [.5, 0], tilt: .05 * Math.sin(T * 3), side: 1 }; S.ibu.light({ dir: [0, -.7], key: [.78, .92, 1.12], sh: [.4, .3, .24], rim: [.55, .34, .16] }); S.hp.position.set(-2.4, 1.35, -1.9); S.hp.intensity = 2.2; S.ayam[0].at(-2.0, .28, -2.2, .7).pose = { look: -1, pk: .3 };
      return { keys: [[0, K([-1.7, 1.35, 1.9], [-2.45, 1.6, -2.6], 48, -.05)], [1, K([-2.3, 1.55, .6], [-2.5, 1.5, -2.6], 46, .03)]], f: lerp(4.5, 3.15, t / d), a: .5, ex: 1.2, blm: .8, vig: .55 }; } },
  // 14. sinyal hilang, mati
  { at: 'i', set: 'ponsel', cut: 1, sfx: [['sinyal', 'gagal'], ['mati', 'down']], run(t, d, cue, S, T) {
      const s = cue('sinyal'), m = cue('mati'), k = t < m ? 1 : clamp(1 - (t - m) / .22), q = ss(m + .15, m + .5, t); S.chat(6, T, { bat: t < cue('hilang') ? 2 : 1, sig: t < s ? (Math.sin(t * 30) > 0 ? 2 : 1) : 0, on: k, scroll: 90, ketik: 0 }); S.g.rotation.set(-.04, -.12 + .05 * Math.sin(T), .02 * Math.sin(T * 2)); if (q > 0) { S.sm.opacity = lerp(1, .8, q); S.kamu.at(0, -1.42, .1, 1).tint('#fff').pose = { helm: 0, messy: 1, eyes: 'wide', look: [0, 0], mouth: 'o', mo: .7, brow: [1, -.5], L: [-.3, .5], R: [.3, .5], blink: blink(t - m, 1.5) }; S.kamu.g.visible = true; S.kamu.light({ key: [.2 * q, .25 * q, .34 * q], sh: [.03 * q, .04 * q, .07 * q], rim: [.1 * q, .14 * q, .2 * q] }); }
      return { keys: [[0, K([.35, .3, 2.6], [0, .1, 0], 46, -.06)], [.7, K([-.1, .12, 2.1], [0, .08, 0], 46, .02)], [1, K([0, .02, 2.45], [0, -.02, 0], 46, .05)]], f: 2.1, a: .7, shake: t > s && t < s + .4 ? .006 : 0, vig: lerp(.42, .7, q) }; } },
  // 15. gelap total
  { at: ['i', 'mati'], line: 'i', off: .85, set: 'jalan', cut: 1, sfx: [[0, 'boom'], [.1, 'hujan', { d: 5 }], [.35, 'heart'], [.95, 'heart']], run(t, d, cue, S, T) {
      S.mode('malam', T); S.mtr.g.position.set(.55, 0, -.2); S.mtr.g.rotation.set(0, -.45, .05); S.mtr.lamp(.12); S.hl.intensity = 0; S.kamu.at(-.25, 0, 0).pose = { L: [-.33, .55], R: [.2, .9], holdR: hpBack, eyes: 'wide', look: [Math.sin(T * 2.4) > 0 ? .8 : -.8, .1], mouth: 'wavy', brow: [1, -.8], messy: 1, side: 1, blink: blink(t, 1) };
      return { keys: [[0, K([.7, 1.0, 5.2], [0, 1.35, 0], 50, .05)], [1, K([1.0, 2.0, 9.0], [0, 1.9, -3], 54, -.03)]], f: 6, a: .3, ex: 1.9, sat: .8, blm: .7, vig: .65 }; } },
  // 16a. tanpa peta
  { at: ['j', 0], line: 'j', set: 'jalan', cut: 1, sfx: [['peta', 'gagal']], run(t, d, cue, S, T) { S.mode('malam', T); S.mtr.g.visible = false; const p = cue('peta'); S.kamu.at(0, 0, 0).pose = { L: [-.36, .72], R: [.2, .86], bR: -1, holdR: x => { x.save(); x.rotate(Math.sin(T * 34) * .16 * (t > p)); hp('#0b0d12')(x); x.restore(); }, eyes: 'wide', look: [.2, -.9], mouth: 'teeth', brow: [.6, -.8], messy: 1, side: 1, sweat: .2 + t * .4 }; return { keys: [[0, K([-.3, 1.55, 2.6], [0, 1.28, 0], 46, .07)], [1, K([.1, 1.5, 2.1], [0, 1.28, 0], 46, -.02)]], f: 2.3, a: .8, ex: 2.0, sat: .85, vig: .65 }; } },
  // 16b. tanpa saldo
  { at: ['j', 3], line: 'j', set: 'jalan', cut: 1, sfx: [['saldo', 'pop']], run(t, d, cue, S, T) { S.mode('malam', T); S.mtr.g.visible = false; S.kamu.at(0, 0, 0).pose = { L: [-.13, 1.0], R: [.13, 1.0], over: x => { x.save(); x.translate(0, .97); x.scale(1.2, 1.2 * (1 + .1 * Math.sin(T * 24))); dompet()(x); x.restore(); }, eyes: 'closed', mouth: 'sad', brow: [.6, -1], messy: 1, side: 1, tilt: .1 }; return { keys: [[0, K([.35, 1.7, 2.4], [0, 1.18, 0], 46, -.08)], [1, K([.1, 1.6, 2.0], [0, 1.15, 0], 46, .02)]], f: 2.1, a: .8, ex: 2.0, sat: .85, vig: .65 }; } },
  // 16c. cuma katak
  { at: ['j', 6], line: 'j', set: 'jalan', cut: 1, sfx: [['siapa-siapa', 'katak']], run(t, d, cue, S, T) { S.mode('malam', T); S.mtr.g.visible = false; const c = cue('siapa-siapa'); S.katak.at(.1, .02, 1.7, .95).pose = { puff: t > c ? Math.abs(Math.sin((t - c) * 9)) : .1, lx: -.6 }; S.katak.light({ key: [.45, .55, .62], sh: [.08, .1, .16], rim: [.2, .28, .42] }); S.kamu.at(-.35, 0, -.6).pose = { L: [-.3, .56], R: [.3, .56], eyes: 'half', look: [.6, -1], mouth: 'flat', messy: 1, side: 1, brow: [-.2, 0] }; return { keys: [[0, K([.55, .42, 3.6], [-.02, .98, 0], 50, -.05)], [1, K([.25, .46, 3.3], [-.08, 1.06, 0], 50, .03)]], f: lerp(1.6, 3.6, ss(c + .25, c + .5, t)), a: .85, ex: 2.0, sat: .85, vig: .6 }; } },
  // 17. cahaya kecil
  { at: 'k', set: 'jalan', sfx: [[0, 'whoosh'], ['lampu', 'gong'], ['mendekat', 'steps']], run(t, d, cue, S, T) {
      S.mode('malam', T); S.wr.visible = true; S.mtr.g.visible = false; const l = cue('lampu'), k = ss(l - .1, d, t), z = lerp(-19, -5.5, k), x = lerp(1.4, .55, k) + .05 * Math.sin(T * 6), y = 1.0 + .03 * Math.sin(T * 9); S.glow.visible = t > l - .15; S.glow.position.set(x + .3, y, z + .1); S.glow.scale.setScalar(2.4); S.glow.material.opacity = .95; S.gl.position.set(x + .3, y, z + .4); S.gl.intensity = 11 * ss(l - .1, l + .3, t); S.tuti.at(x, 0, z).pose = { ...jalan(T * 8), L: [-.16, .98], bL: 1, holdL: payung, R: [.32, 1.12], bR: -1, holdR: lentera, eyes: 'dot', mouth: 'smile', side: 1 }; S.tuti.g.visible = t > l - .15; S.tuti.light({ dir: [.6, -.2], key: [.95, .68, .4], sh: [.05, .05, .09], rim: [.4, .26, .12] });
      S.kamu.at(-.62, 0, 1.2).pose = { back: 1, L: [-.3, .56], R: [.3, .56], messy: 1, side: 1, tilt: -.03 }; S.kamu.light({ rim: [.9, .56, .24], rd: [.8, .4], key: [.12, .13, .2], sh: [.03, .03, .06] });
      return { keys: [[0, K([-.35, 1.35, 4.2], [.2, 1.45, -6], 50, .05)], [1, K([.05, 1.45, 3.4], [.35, 1.2, -6], 46, -.03)]], f: lerp(6, 8.6, t / d), a: .55, ex: 1.75, sat: .9, blm: .9, vig: .55 }; } },
  // 18. ibu warung
  { at: 'l', set: 'jalan', cut: 1, sfx: [['warung', 'gong2'], ['payung', 'pop']], run(t, d, cue, S, T) {
      S.mode('malam', T); S.mtr.g.visible = false; S.wr.visible = true; S.gl.position.set(.42, 1.05, .75); S.gl.intensity = 5; S.glow.visible = true; S.glow.position.set(.52, 1.0, .12); S.glow.scale.setScalar(1.5); S.glow.material.opacity = .65; const p = cue('payung'); S.tuti.at(.18, 0, 0).pose = { ...jalan(T * (t < .5 ? 7 : 0) + .4, .5), L: [lerp(-.1, -.22, ss(p - .2, p + .15, t)), 1.02], bL: 1, holdL: payung, R: [.34, 1.12], bR: -1, holdR: lentera, eyes: 'happy', mouth: 'open', mo: talk(T), side: 1, blush: .8, brow: [.7, .1], tilt: .06 * Math.sin(T * 3) }; S.tuti.light({ dir: [.7, -.1], key: [1.12, .84, .54], sh: [.2, .13, .14], rim: [.6, .38, .16], rd: [.8, .3] });
      S.kamu.at(-.62, 0, .25).pose = { L: [-.3, .6], R: [.26, .66], messy: 1, eyes: 'wide', look: [.9, .1], mouth: 'o', mo: .4 + .4 * ss(0, .4, t), brow: [1, -.4], side: 1, tilt: -.04 }; S.kamu.light({ dir: [.8, 0], key: [1.0, .74, .48], sh: [.1, .09, .14], rim: [.6, .38, .16], rd: [.8, .3] });
      return { keys: [[0, K([.55, .85, 3.5], [.0, 1.3, 0], 50, -.06)], [1, K([-.2, 1.25, 3.9], [-.08, 1.35, 0], 50, .04)]], f: 3.6, a: .55, ex: 1.35, blm: .9, vig: .55 }; } },
  // 19. ngecas
  { at: 'm', set: 'warung', sfx: [[0, 'whoosh'], [.0, 'hujan', { d: 8 }], ['ngecas', 'bip'], ['nak', 'pop']], run(t, d, cue, S, T) {
      S.mode('malam', T); S.tetes(T, false); S.cas.visible = true; S.qr.visible = false; S.kopi.visible = false; S.uap(0, 0); S.tuti.at(.42, .1, -.42).pose = { L: [-.36, .88], R: [.36, 1.1 + .05 * Math.sin(T * 7)], bR: -1, eyes: 'happy', mouth: 'open', mo: talk(T), blush: .7, side: 1, tilt: .07 * Math.sin(T * 3), brow: [.7, .1], look: [-.4, -.1] };
      return { keys: [[0, K([-.5, 1.75, 2.0], [-.08, 1.0, .5], 50, -.09)], [1, K([-.05, 1.62, 2.7], [.2, 1.34, 0], 50, .04)]], f: lerp(1.75, 3.0, ss(.25, .7, t / d)), a: .85, ex: 1.05, blm: .8, vig: .5 }; } },
  // 20. kopi
  { at: ['m', 'kopinya'], line: 'm', set: 'warung', cut: 1, sfx: [['kopinya', 'clink']], run(t, d, cue, S, T) {
      S.mode('malam', T); S.qr.visible = false; S.cas.visible = true; S.kopi.position.set(lerp(.42, .12, out(t / .4)), .97, lerp(-.02, .16, out(t / .4))); S.uap(T, 2.6 * ss(.2, .6, t)); S.tuti.at(.42, .1, -.42).pose = { L: [-.36, .88], R: [.3, .88], eyes: 'happy', mouth: 'smile', side: 1, blush: .7 };
      S.kamu.at(-1.0, 0, -.3).pose = { eyes: 'happy', mouth: 'smile', L: [-.3, .9], R: [.3, .94], side: 1, messy: 1, look: [.5, -.6] };
      return { keys: [[0, K([.32, 1.5, 1.55], [.12, 1.12, .5], 44, .09)], [1, K([-.02, 1.3, 1.3], [.12, 1.13, .5], 44, -.04)]], f: lerp(1.15, .86, t / d), a: 1.0, ex: 1.05, blm: .75, vig: .5 }; } },
  // 21. paham
  { at: 'n', set: 'warung', sfx: [['paham', 'gong2']], run(t, d, cue, S, T) {
      S.mode('malam', T); S.tetes(T, false); S.rain.visible = false; S.bangku.visible = false; S.cas.visible = false; const p = cue('paham'); S.kamu.at(.05, 0, 1.3).pose = { L: [-.09, .8], R: [.1, .8], bL: -1, bR: 1, over: x => { x.save(); x.translate(0, .79); x.scale(1.35, 1.35); gelas(x); x.restore(); }, eyes: t > p ? 'happy' : 'dot', look: [.1, t > p ? 0 : -.6], mouth: 'smile', blush: 1, messy: 1, brow: [.6, -.3], side: 1, tilt: .05 * Math.sin(T * 2), blink: blink(t, 1.7) }; S.tuti.at(-.75, .1, -.42).pose = { L: [-.3, .9], R: [.3, .92], eyes: 'happy', mouth: 'smile', side: 1, blush: .6, look: [.7, 0] };
      return { keys: [[0, K([.55, 1.5, 3.8], [.05, 1.24, 1.3], 46, .05)], [1, K([-.05, 1.42, 3.2], [.05, 1.24, 1.3], 46, -.03)]], f: lerp(2.5, 1.95, t / d), a: 1.0, ex: 1.05, blm: .85, vig: .5 }; } },
  // 22. tujuh belas ribu pulau
  { at: 'o', set: 'peta', sfx: [[0, 'whoosh'], ['ribu', 'gong'], ['pulau', 'waves', { d: 3 }]], run(t, d, cue, S, T) {
      const k = ss(0, d, t); S.mode(T, lerp(.15, .75, k)); S.alir(T, 1, .35); return { keys: [[0, K([-11.5, 1.7, 3.6], [-7.6, .1, -.8], 50, -.1)], [1, K([-3.4, 2.5, 7.4], [-1.2, .1, .4], 52, .05)]], f: lerp(4.5, 7, k), a: .45, ex: 1.15, blm: .7, vig: .5, ao: .6 }; } },
  // 23. tiga zona waktu
  { at: ['o', 'tiga'], line: 'o', off: -.3, set: 'peta', cut: 1, sfx: [['tiga', 'pop'], ['zona', 'pop'], ['waktu', 'pop']], run(t, d, cue, S, T) {
      S.mode(T, .85); S.jauh(34, 95); S.alir(T, 1, .3); ['tiga', 'zona', 'waktu'].forEach((w, i) => { const k = clamp((t - cue(w)) / .25), z = S.zona[i]; z.visible = k > 0; z.p.scale.setScalar(Math.max(.01, back(k)) * 2.1); z.p.position.y = 2.9; z.p.rotation.set(-.65, 0, 0); }); return { keys: [[0, K([-1.2, 22.5, 22], [-.5, 0, 2.2], 55, -.1)], [1, K([1.6, 23, 23.4], [1.1, 0, 2.4], 57, -.03)]], f: 32, a: 0, ex: 1.35, blm: .6, vig: .5, ao: .6 }; } },
  // 24. warung ramai
  { at: 'p', set: 'warung', sfx: [[0, 'whoosh'], [.1, 'keramaian', { d: 3 }], ['sinyal', 'pop']], run(t, d, cue, S, T) {
      S.mode('malam', T); S.qr.visible = false; S.cas.visible = true; S.bangku.visible = false; S.tuti.at(.05, .1, -.42).pose = { L: [-.36, .88], R: [.36, 1.0 + .06 * Math.sin(T * 6)], eyes: 'happy', mouth: 'open', mo: talk(T), side: 1, blush: .7, tilt: .06 * Math.sin(T * 3) }; S.kamu.at(-.36, 0, 1.25).pose = { L: [-.3, .6], R: [.2, 1.0], bR: -1, holdR: gelas, eyes: 'happy', mouth: 'teeth', messy: 1, side: 1, blush: .8, tilt: .08 * Math.sin(T * 4), look: [.5, 0], head: [0, .012 * Math.sin(T * 13)] };
      [[0, -1.12, 1.05], [2, .42, 1.3], [1, 1.12, 1.05]].forEach(([i, x, z]) => { S.w[i].at(x, 0, z, .97).pose = { L: [-.28, i === 2 ? .98 : .6], R: [.3, i === 0 ? 1.0 : .62], holdL: i === 2 ? gelas : null, holdR: i === 0 ? gelas : null, bL: 1, bR: -1, eyes: 'happy', mouth: ['open', 'smile', 'teeth'][i], mo: talk(T + i), side: 1, look: [x < 0 ? .7 : -.7, 0], tilt: .07 * Math.sin(T * 3.4 + i * 2), blush: .5, head: [0, .012 * Math.sin(T * 12 + i)] }; });
      return { keys: [[0, K([-.35, 1.35, 4.6], [0, 1.42, .6], 48, -.04)], [1, K([.25, 1.2, 8.6], [0, 1.65, .4], 50, .03)]], f: lerp(3.4, 7.4, t / d), a: .3, ex: 1.12, blm: 1.0, vig: .55 }; } },
  // 25. pagi di kampung
  { at: 'q', set: 'kampung', sfx: [[0, 'whoosh'], [.15, 'kokok'], [.1, 'motor', { d: 1.8 }]], run(t, d, cue, S, T) {
      S.mode('fajar', T); const k = t / d, z = lerp(-11, -1.6, out(k * .9)), b = .015 * Math.sin(T * 25); S.mtr.g.visible = true; S.mtr.g.position.set(.25, b, z); S.mtr.lamp(.6); S.kamu.at(.25, .26 + b, z - .1).pose = naik(T, { eyes: 'happy', mouth: 'open', mo: .7, side: -1, tilt: .05 * Math.sin(T * 3), blush: .6 }); S.ngebul(.25, z, .8, T); S.ayam[0].at(-.75 + t * .16, 0, .7, 1).pose = { look: 1, pk: .5 + .5 * Math.sin(T * 9) }; S.ayam[1].at(1.0 + t * .12, 0, -.6, .85).pose = { look: 1, pk: 0 };
      return { keys: [[0, K([.95, .7, 4.6], [-.1, 2.0, -5], 54, .06)], [1, K([.45, 1.35, 5.3], [-.35, 1.65, -4], 52, -.03)]], f: lerp(12, 6.2, k), a: .3, ex: 1.08, vig: .42, blm: .5 }; } },
  // 26. pelukan
  { at: 'r', set: 'kampung', sfx: [['memelukmu', 'thud2'], ['memelukmu', 'gong2']], run(t, d, cue, S, T) {
      S.mode('fajar', T); const m = cue('memelukmu') - .05, k = out((t - m + .25) / .3), q = cue('bertanya'), sq = t > m ? .03 * Math.sin((t - m) * 20) * Math.exp(-(t - m) * 5) : 0; S.kamu.at(.1, 0, -1.2).pose = { L: [lerp(-.45, -.34, k), lerp(1.0, .86, k)], R: [.36, .7], eyes: t > m ? 'closed' : 'happy', mouth: 'smile', messy: 1, blush: 1, side: -1, tilt: lerp(0, -.12, k), sq: 1 + sq, brow: [.4, -.4] }; S.ibu.at(lerp(-1.1, -.33, k), 0, -1.12).pose = { ...jalan(k < 1 ? T * 12 : .3, k < 1 ? 1 : .3), L: [-.2, .8], R: [lerp(.4, .5, k), lerp(1.0, .9, k)], bR: -1, eyes: t > q ? 'dot' : 'happy', look: [.9, .15], mouth: t > q ? 'smirk' : 'smile', brow: [t > q ? .8 : .4, t > q ? .4 : -.3], blush: .8, side: -1, tilt: lerp(0, .14, k), lean: .06 * k, sq: 1 + sq, blink: blink(t, 1.1) }; S.mtr.g.visible = true; S.mtr.g.position.set(1.15, 0, -2.2); S.mtr.g.rotation.set(0, -.5, .06); S.mtr.lamp(0); S.ayam[0].at(-.9, 0, .1, .9).pose = { look: 1, pk: 0 };
      return { keys: [[0, K([.6, 1.15, 3.0], [-.1, 1.25, -1.2], 48, -.05)], [1, K([-.3, 1.4, 1.5], [-.14, 1.32, -1.2], 48, .04)]], f: lerp(4.2, 2.7, t / d), a: .6, ex: 1.15 }; } },
  // 27. kapan nikah?
  { at: ['r', 'kapan'], line: 'r', off: -.12, set: 'kampung', cut: 1, sfx: [[0, 'boom'], ['nikah', 'ayam2']], run(t, d, cue, S, T) {
      S.mode('fajar', T); const z = back(t / .22); S.kamu.at(.1, 0, -1.2).pose = { L: [-.33, .58], R: [.33, .58], eyes: 'wide', look: [Math.sin(T * 38) * .12, 0], mouth: 'teeth', mo: .4, brow: [1.2, -.6], sweat: .15 + t * .5, messy: 1, side: -1, head: [.004 * Math.sin(T * 60), 0] }; S.w.forEach((w, i) => { const u = cue('nikah') - .15 + i * .07, k = back((t - u) / .2); w.at([-.85, .95, -1.3, 1.45][i], lerp(-1.3, 0, clamp(k, 0, 1.1)), [-2.3, -2.5, -3.4, -3.6][i]).pose = { eyes: 'happy', mouth: i % 2 ? 'teeth' : 'smirk', brow: [.9, .3], side: -1, look: [i % 2 ? -.6 : .6, 0], L: [-.3, .56], R: [.3, .56], tilt: .05 * Math.sin(T * 5 + i) }; w.g.visible = t > u; });
      return { keys: [[0, K([0, 1.4, lerp(2.4, 1.15, clamp(z, 0, 1.1))], [.08, 1.2, -1.2], 48, .0)], [1, K([.12, 1.42, lerp(2.4, 1.0, clamp(z, 0, 1.1))], [.08, 1.18, -1.2], 48, .05)]], f: 2.3, a: .45, zoomB: .22 * (1 - ss(0, .28, t)), ex: 1.15 }; } },
  // 28. putar balik
  { at: ['r', 'nikah'], line: 'r', off: .62, set: 'kampung', cut: 1, sfx: [[0, 'whoosh'], [0, 'ngebut']], run(t, d, cue, S, T) {
      S.mode('fajar', T); const z = -1.2 + t * t * 3 + t * 1.9; S.mtr.g.visible = true; S.mtr.g.position.set(.35, .02 * Math.sin(T * 30), z); S.mtr.g.rotation.x = -.12; S.mtr.lamp(1); S.kamu.at(.35, .3, z - .1).pose = naik(T, { eyes: 'wide', mouth: 'teeth', mo: .8, brow: [1.2, -.6], side: -1, sweat: T * 2 }); S.ngebul(.35, z, 1.6, T * 1.6); S.ibu.at(-.75, 0, -2.4).pose = { L: [-.34, .7], R: [.36, 1.3 + .08 * Math.sin(T * 16)], bR: -1, eyes: 'happy', mouth: 'open', mo: .9, side: -1, blush: .8 }; [[0, -1.25, -3.3], [1, .95, -3.4]].forEach(([i, x, zz]) => { S.w[i].at(x, 0, zz).pose = { eyes: 'happy', mouth: 'open', mo: .8, side: -1, L: [-.36, 1.2 + .06 * Math.sin(T * 15)], R: [.3, .6] }; }); S.ayam[1].at(1.0, .1 * Math.abs(Math.sin(T * 18)), -.6, 1).pose = { look: -1, pk: 0 };
      return { keys: [[0, K([-.1, .75, 3.9], [.0, 1.35, -3], 54, .08)], [1, K([.2, 1.25, 5.6], [-.1, 1.75, -4], 54, -.02)]], f: 5.5, a: .3, shake: .008, ex: 1.15 }; } },
];
export const sets = () => { const m = {}; for (const k of ['stasiun', 'peta', 'jalan', 'warung', 'ponsel', 'kampung']) { let v; Object.defineProperty(m, k, { get: () => v ||= SET[k]() }); } return m; };
