// Karakter 2D: kepala besar, badan kapsul, tangan-kaki garis tebal. Satuan = meter, y ke atas.
import { Bill, INK, THREE, clamp, lerp, shadeHex } from './engine.js';
const LW = .017;
const P = (x, f, s, lw = LW) => { if (f) { x.fillStyle = f; x.fill(); } if (s !== 0) { x.strokeStyle = s || INK; x.lineWidth = lw; x.stroke(); } };
const ell = (x, a, b, rx, ry = rx, r = 0) => { x.beginPath(); x.ellipse(a, b, rx, ry, r, 0, 7); };
function limb(x, a, b, len, bend, w, col = INK) { // lengan/kaki 2 ruas dgn siku otomatis
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1e-4, h = Math.sqrt(Math.max(0, len * len - d * d)) / 2 * bend, mx = (a[0] + b[0]) / 2 - dy / d * h, my = (a[1] + b[1]) / 2 + dx / d * h;
  const path = () => { x.beginPath(); x.moveTo(...a); x.quadraticCurveTo(mx + (mx - (a[0] + b[0]) / 2) * .6, my + (my - (a[1] + b[1]) / 2) * .6, ...b); };
  path(); x.strokeStyle = INK; x.lineWidth = w; x.stroke(); if (col !== INK) { path(); x.strokeStyle = col; x.lineWidth = w - LW * 1.7; x.stroke(); }
}
export const DEF = { hip: [0, .5], lean: 0, sq: 1, head: [0, 0], tilt: 0, look: [0, 0], eyes: 'dot', blink: 0, brow: [0, 0], mouth: 'smile', mo: 1, L: [-.34, .55], R: [.34, .55], bL: 1, bR: -1, fL: [-.1, 0], fR: [.1, 0], kL: .4, kR: -.4, shades: 0, sweat: 0, bags: 0, blush: 0, messy: 0, back: 0, side: 1, holdL: null, holdR: null, over: null, armsBack: 0 };

function eye(x, kind, px, py, s, P0, side) {
  const [lx, ly] = P0.look, bl = 1 - P0.blink; x.lineWidth = .021; x.strokeStyle = INK;
  if (kind === 'wide') { ell(x, px, py, .072 * s, .078 * s * Math.max(.1, bl)); P(x, '#fff', INK, .02); if (bl > .3) { ell(x, px + lx * .028, py + ly * .028, .021 * s); P(x, INK, 0); } }
  else if (kind === 'dot') { ell(x, px, py, .026 * s, .04 * s * Math.max(.12, bl)); P(x, INK, 0); if (bl > .5) { ell(x, px + .008, py + .014, .008); P(x, '#fff', 0); } }
  else if (kind === 'happy') { x.beginPath(); x.moveTo(px - .052, py - .018); x.quadraticCurveTo(px, py + .062, px + .052, py - .018); x.lineWidth = .024; x.stroke(); }
  else if (kind === 'closed') { x.beginPath(); x.moveTo(px - .05, py + .008); x.quadraticCurveTo(px, py - .034, px + .05, py + .008); x.stroke(); }
  else if (kind === 'half') { ell(x, px, py, .062 * s, .062 * s); P(x, '#fff', INK, .02); ell(x, px + lx * .024, py - .014 + ly * .015, .022 * s); P(x, INK, 0); x.save(); ell(x, px, py, .064 * s); x.clip(); x.fillStyle = P0._skin; x.fillRect(px - .1, py + .006, .2, .1); x.restore(); x.beginPath(); x.moveTo(px - .066, py + .008); x.lineTo(px + .066, py + .008); x.lineWidth = .024; x.stroke(); }
  if (P0.bags) { x.beginPath(); x.moveTo(px - .05, py - .085); x.quadraticCurveTo(px, py - .115, px + .05, py - .085); x.lineWidth = .013; x.globalAlpha = .55; x.stroke(); x.globalAlpha = 1; }
}
function mouth(x, m, px, py, o) {
  x.strokeStyle = INK; x.lineWidth = .021; const arc = (w, h) => { x.beginPath(); x.moveTo(px - w, py); x.quadraticCurveTo(px, py + h, px + w, py); x.stroke(); };
  if (m === 'smile') arc(.065, -.06); else if (m === 'sad') arc(.055, .055); else if (m === 'flat') arc(.05, 0);
  else if (m === 'smirk') { x.beginPath(); x.moveTo(px - .05, py - .006); x.quadraticCurveTo(px + .02, py - .05, px + .07, py + .026); x.stroke(); }
  else if (m === 'wavy') { x.beginPath(); x.moveTo(px - .075, py); for (let i = 1; i <= 6; i++) x.quadraticCurveTo(px - .075 + (i - .5) * .025, py + (i % 2 ? .026 : -.026), px - .075 + i * .025, py); x.stroke(); }
  else if (m === 'o') { ell(x, px, py - .012, .03 + .014 * o, .02 + .042 * o); P(x, '#5a1420', INK, .02); }
  else if (m === 'teeth') { const w = .088, h = .034 + .024 * o; x.beginPath(); x.roundRect(px - w, py - h, w * 2, h * 2, .028); P(x, '#fffdf2', INK, .02); x.lineWidth = .009; x.beginPath(); for (let i = -2; i <= 2; i++) { x.moveTo(px + i * w * .36, py - h); x.lineTo(px + i * w * .36, py + h); } x.moveTo(px - w, py); x.lineTo(px + w, py); x.stroke(); }
  else if (m === 'open') { const w = .085, h = .035 + .085 * o; const path = () => { x.beginPath(); x.moveTo(px - w, py + .02); x.lineTo(px + w, py + .02); x.quadraticCurveTo(px + w, py - h, px, py - h); x.quadraticCurveTo(px - w, py - h, px - w, py + .02); x.closePath(); }; path(); x.fillStyle = '#5a1420'; x.fill(); x.save(); path(); x.clip(); x.fillStyle = '#fffdf2'; x.fillRect(px - w, py - .004, w * 2, .03); ell(x, px, py - h, .055, .035); P(x, '#ef6a6a', 0); x.restore(); path(); P(x, 0, INK, .02); }
}
function headPath(x) { x.beginPath(); x.moveTo(0, .325); x.bezierCurveTo(.21, .33, .335, .2, .325, .02); x.bezierCurveTo(.315, -.17, .18, -.3, 0, -.3); x.bezierCurveTo(-.18, -.3, -.315, -.17, -.325, .02); x.bezierCurveTo(-.335, .2, -.21, .33, 0, .325); x.closePath(); }

export function human(d) {
  return (x, p0) => {
    const p = { ...DEF, ...p0, _skin: d.skin }, [hx, hy] = p.hip, sd = p.side;
    const bodyH = .56 * p.sq, bw = d.w || .215; const co = Math.cos(p.lean), si = Math.sin(p.lean), at = (a, b) => [hx + a * co + b * si, hy + b * co - a * si];
    // kaki
    for (const [f, k, s] of [[p.fL, p.kL, -1], [p.fR, p.kR, 1]]) {
      const h = at(s * .085, -.02); limb(x, h, [f[0], f[1] + .05], .56, k, .052); const a = f[2] || 0; x.save(); x.translate(f[0], f[1] + .035); x.rotate(a); x.beginPath(); x.ellipse(.03 * (p.toe ?? s), 0, .085, .046, 0, 0, 7); P(x, d.boot, INK, .022); x.restore();
    }
    const arm = (s) => { const h = s < 0 ? p.L : p.R, sh = at(s * bw * .8, bodyH - .1); limb(x, sh, h, .56, s < 0 ? p.bL : p.bR, d.sleeve ? .088 : .05, d.sleeve || INK); ell(x, h[0], h[1], .046); P(x, d.hand || INK, INK, .02); const hold = s < 0 ? p.holdL : p.holdR; if (hold) { x.save(); x.translate(h[0], h[1]); hold(x); x.restore(); } };
    if (p.armsBack) { arm(-1); arm(1); }
    // badan
    x.save(); x.translate(hx, hy); x.rotate(-p.lean); const body = () => { x.beginPath(); x.moveTo(-bw * .86, bodyH * .7); x.bezierCurveTo(-bw * .8, bodyH * 1.12, bw * .8, bodyH * 1.12, bw * .86, bodyH * .7); x.bezierCurveTo(bw * 1.12, .1, bw * 1.05, -.1, 0, -.1); x.bezierCurveTo(-bw * 1.05, -.1, -bw * 1.12, .1, -bw * .86, bodyH * .7); x.closePath(); };
    body(); let g = x.createLinearGradient(-bw * sd, 0, bw * sd, 0); g.addColorStop(0, d.bodyD); g.addColorStop(.42, d.body); g.addColorStop(.8, d.body); g.addColorStop(1, d.bodyL); x.fillStyle = g; x.fill(); x.save(); body(); x.clip(); d.outfit && d.outfit(x, bodyH, bw, p); x.restore(); body(); P(x, 0, INK); x.restore();
    // kepala
    const [nx, ny] = at(0, bodyH + .215); x.save(); x.translate(nx + p.head[0], ny + p.head[1]); x.rotate(-p.tilt - p.lean * .5); x.scale(d.hs || 1, d.hs || 1);
    if (d.behind) d.behind(x, p);
    headPath(x); g = x.createRadialGradient(sd * .1, .1, .05, sd * -.02, 0, .4); g.addColorStop(0, d.skinL); g.addColorStop(.62, d.skin); g.addColorStop(1, d.skinD); P(x, g, INK, .019);
    if (!p.back) {
      const fx = p.look[0] * .075, fy = p.look[1] * .05 - .02, ed = .105 * (1 - Math.abs(p.look[0]) * .12);
      if (p.blush) for (const s of [-1, 1]) { ell(x, fx + s * .19, fy - .07, .05, .03); x.globalAlpha = .4 * p.blush; P(x, '#ff6b5e', 0); x.globalAlpha = 1; }
      const E1 = Array.isArray(p.eyes) ? p.eyes : [p.eyes, p.eyes];
      if (!p.shades) { eye(x, E1[0], fx - ed, fy + .02, 1, p, -1); eye(x, E1[1], fx + ed, fy + .02, 1, p, 1); }
      if (!p.shades || p.brow[0] > .3) for (const s of [-1, 1]) { const by = fy + .125 + p.brow[0] * .05, a = p.brow[1] * .05 * s; x.beginPath(); x.moveTo(fx + s * ed - .055, by - a * s * -1 * 1); x.quadraticCurveTo(fx + s * ed, by + .022, fx + s * ed + .055, by + a * s * -1 * 1); x.lineWidth = d.browW || .024; x.strokeStyle = d.browC || INK; x.stroke(); }
      const my = fy - .125; if (d.beard) d.beard(x, fx, fy, p); mouth(x, p.mouth, fx, my, p.mo);
      if (d.stache) d.stache(x, fx, fy, p);
      if (p.shades) { for (const s of [-1, 1]) { x.beginPath(); x.roundRect(fx + s * .11 - .085, fy - .04, .17, .115, [.055, .055, .02, .02]); P(x, '#1b1a2b', INK, .02); x.beginPath(); x.moveTo(fx + s * .11 - .05, fy + .05); x.lineTo(fx + s * .11 - .015, fy - .01); x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = .014; x.stroke(); } x.beginPath(); x.moveTo(fx - .03, fy + .04); x.lineTo(fx + .03, fy + .04); x.strokeStyle = INK; x.lineWidth = .026; x.stroke(); }
    }
    d.hair && d.hair(x, p);
    if (p.sweat) { const k = p.sweat % 1; x.save(); x.translate(-.27, .13 - k * .12); x.beginPath(); x.moveTo(0, .06); x.bezierCurveTo(.045, 0, .04, -.045, 0, -.045); x.bezierCurveTo(-.04, -.045, -.045, 0, 0, .06); P(x, '#8fd4ff', INK, .015); x.restore(); }
    x.restore();
    if (!p.armsBack) { arm(-1); arm(1); }
    if (p.over) p.over(x);
  };
}
const beanie = (c, cD) => (x, p) => {
  // rambut acak di bawah kupluk
  x.beginPath(); x.moveTo(-.335, .07); for (let i = 0; i <= 7; i++) { const a = -.325 + i * .093; x.lineTo(a, i % 2 ? .115 : .05 - (p.messy ? .035 : 0)); } x.lineTo(.335, .08); x.lineTo(.3, .22); x.lineTo(-.3, .22); x.closePath(); P(x, '#4a2c22', INK, .018);
  x.beginPath(); x.moveTo(-.325, .13); x.bezierCurveTo(-.33, .36, -.16, .44, .02, .435); x.bezierCurveTo(.2, .43, .33, .34, .325, .13); x.closePath(); const g = x.createLinearGradient(-.3, 0, .3, 0); g.addColorStop(0, p.side > 0 ? cD : c); g.addColorStop(.5, c); g.addColorStop(1, p.side > 0 ? c : cD); P(x, g, INK, .026);
  x.lineWidth = .011; x.strokeStyle = cD; for (let i = -2; i <= 2; i++) { x.beginPath(); x.moveTo(i * .11, .2); x.quadraticCurveTo(i * .1, .34, i * .045, .42); x.stroke(); }
  x.beginPath(); x.roundRect(-.352, .09, .704, .1, .045); P(x, c, INK, .026); x.lineWidth = .011; x.strokeStyle = cD; for (let i = -6; i <= 6; i++) { x.beginPath(); x.moveTo(i * .05, .11); x.lineTo(i * .05, .17); x.stroke(); }
  x.beginPath(); x.arc(.02, .465, .055, 0, 7); P(x, '#fff3dd', INK, .022);
};
// "Jaka" si penjaga baru : kupluk oranye, jas hujan kuning
export const JAKA = {
  skin: '#fbe3c6', skinL: '#fff3e0', skinD: '#dfae92', body: '#ffc62e', bodyD: '#d98a12', bodyL: '#ffe07a', boot: '#27506b', sleeve: '#ffc62e', hand: '#fbe3c6', hair: beanie('#f2662b', '#b23d14'),
  outfit(x, h, w) { x.lineWidth = .016; x.strokeStyle = '#a8650a'; x.beginPath(); x.moveTo(0, h); x.lineTo(0, -.1); x.stroke(); x.fillStyle = '#e8eef2'; x.fillRect(-w * 1.2, .1, w * 2.4, .06); x.strokeStyle = INK; x.lineWidth = .012; x.strokeRect(-w * 1.3, .1, w * 2.6, .06); for (const y of [.24, .36]) { x.beginPath(); x.arc(.035, y, .014, 0, 7); x.fillStyle = INK; x.fill(); } x.beginPath(); x.moveTo(-.11, h * .98); x.lineTo(0, h * .72); x.lineTo(.11, h * .98); x.fillStyle = '#2f7fa3'; x.fill(); x.stroke(); }
};
// "Pak Darmo" si bos pelabuhan : topi kapten, kumis putih, jas biru tua
export const BOS = {
  skin: '#f3c9a0', skinL: '#ffe2c2', skinD: '#c98a62', body: '#1f3057', bodyD: '#121b38', bodyL: '#4a6299', boot: '#171322', sleeve: '#1f3057', hand: '#f3c9a0', w: .25, hs: 1.04, browC: '#e9e6ee', browW: .034,
  outfit(x, h, w) { x.beginPath(); x.moveTo(-.12, h * 1.02); x.lineTo(0, h * .5); x.lineTo(.12, h * 1.02); x.closePath(); x.fillStyle = '#f6f2ea'; x.fill(); x.strokeStyle = INK; x.lineWidth = .014; x.stroke(); x.beginPath(); x.moveTo(-.03, h * .93); x.lineTo(.03, h * .93); x.lineTo(.04, h * .66); x.lineTo(0, h * .56); x.lineTo(-.04, h * .66); x.closePath(); P(x, '#1f8f83', INK, .012); for (const s of [-1, 1]) for (const y of [.08, .2]) { ell(x, s * .075, y, .021); P(x, '#ffce4a', INK, .01); } },
  hair(x, p) {
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * .33, .1); x.quadraticCurveTo(s * .37, -.02, s * .3, -.08); x.lineTo(s * .27, .1); x.closePath(); P(x, '#eceaf2', INK, .018); }
    x.beginPath(); x.moveTo(-.32, .16); x.bezierCurveTo(-.46, .42, -.2, .47, 0, .47); x.bezierCurveTo(.2, .47, .46, .42, .32, .16); x.closePath(); const g = x.createLinearGradient(-.35, 0, .35, 0); g.addColorStop(0, '#cfd3e4'); g.addColorStop(.5, '#fff'); g.addColorStop(1, '#eef0fa'); P(x, g, INK, .026);
    x.beginPath(); x.roundRect(-.335, .125, .67, .095, .03); P(x, '#1c2a4e', INK, .024); const f = p.look[0] * .05;
    x.beginPath(); x.moveTo(-.3 + f, .13); x.quadraticCurveTo(f, .02, .3 + f, .13); x.quadraticCurveTo(f, .15, -.3 + f, .13); P(x, '#10182f', INK, .024);
    x.save(); x.translate(f, .3); x.beginPath(); x.arc(0, 0, .055, 0, 7); P(x, '#ffce4a', INK, .016); x.lineWidth = .013; x.strokeStyle = INK; x.beginPath(); x.moveTo(0, .035); x.lineTo(0, -.035); x.moveTo(-.02, .018); x.lineTo(.02, .018); x.moveTo(-.03, -.012); x.quadraticCurveTo(0, -.05, .03, -.012); x.stroke(); x.restore();
  },
  stache(x, fx, fy, p) { const y = fy - .075; x.beginPath(); x.moveTo(fx, y + .025); x.bezierCurveTo(fx + .07, y + .05, fx + .14, y + .01, fx + .175, y + .04); x.bezierCurveTo(fx + .16, y - .05, fx + .06, y - .045, fx, y - .012); x.bezierCurveTo(fx - .06, y - .045, fx - .16, y - .05, fx - .175, y + .04); x.bezierCurveTo(fx - .14, y + .01, fx - .07, y + .05, fx, y + .025); P(x, '#f4f2f8', INK, .018); }
};
const PX = () => [[new THREE.SphereGeometry(.31, 14, 10), 1.33], [new THREE.CapsuleGeometry(.2, .3, 4, 10), .75], [new THREE.CylinderGeometry(.09, .09, .5, 8), .25]];
export const mkHuman = d => new Bill([-1.15, 1.15, -.35, 2.15], human(d), { proxy: PX(), blob: .75 });

/* ---------- burung camar ---------- */
export function gull(x, p) {
  const q = { flap: 0, fly: 0, look: 1, leg: 0, eye: 'dot', beak: 0, lean: 0, neck: 0, ...p }; x.save(); x.scale(q.look, 1); x.translate(0, q.fly ? 0 : .17); x.rotate(q.lean);
  if (!q.fly) for (const s of [-1, 1]) { const k = Math.sin(q.leg + (s > 0 ? Math.PI : 0)) * .05; x.beginPath(); x.moveTo(s * .035, .02); x.lineTo(s * .035 + k, -.16); x.lineTo(s * .035 + k + .045, -.165); x.strokeStyle = INK; x.lineWidth = .034; x.stroke(); x.strokeStyle = '#f59a23'; x.lineWidth = .017; x.stroke(); }
  if (q.fly) { x.save(); x.translate(-.02, .1); x.rotate(q.flap * .9); x.beginPath(); x.moveTo(-.08, 0); x.bezierCurveTo(-.12, .2, -.2, .32, -.3, .4); x.bezierCurveTo(-.08, .36, .08, .22, .1, 0); x.closePath(); P(x, '#8fa3b8', INK, .02); x.restore(); }
  x.beginPath(); x.moveTo(-.3, .02); x.bezierCurveTo(-.16, -.09, .1, -.07, .16, .06); x.bezierCurveTo(.2, .14, .17, .2, .16, .28 + q.neck); x.bezierCurveTo(.15, .4 + q.neck, -.04, .4 + q.neck, -.04, .26 + q.neck); x.bezierCurveTo(-.04, .18, -.14, .14, -.3, .06); x.closePath(); const g = x.createLinearGradient(0, -.08, 0, .35); g.addColorStop(0, '#c9d3e2'); g.addColorStop(.5, '#fff'); P(x, g, INK, .023);
  if (!q.fly) { x.beginPath(); x.moveTo(.06, .1); x.bezierCurveTo(-.05, .2, -.2, .12, -.38, .03); x.bezierCurveTo(-.22, -.04, .02, -.04, .06, .1); P(x, '#8fa3b8', INK, .02); x.beginPath(); x.moveTo(-.38, .03); x.lineTo(-.27, .065); x.lineTo(-.26, .005); x.closePath(); P(x, INK, 0); }
  else { x.save(); x.translate(0, .1); x.rotate(-q.flap * .9); x.beginPath(); x.moveTo(-.1, 0); x.bezierCurveTo(-.1, .2, 0, .36, .1, .46); x.bezierCurveTo(.12, .28, .14, .16, .08, 0); x.closePath(); P(x, '#a9bccf', INK, .02); x.restore(); }
  const ny = .29 + q.neck; x.beginPath(); x.moveTo(.13, ny + .02); x.quadraticCurveTo(.23, ny + .02, .29, ny - .03); x.quadraticCurveTo(.22, ny - .02 , .13, ny - .02); x.closePath(); P(x, '#ffa51f', INK, .017); if (q.beak) { x.beginPath(); x.moveTo(.13, ny - .025); x.lineTo(.25, ny - .04 - q.beak * .06); x.lineTo(.12, ny - .05); x.closePath(); P(x, '#e8821a', INK, .015); }
  if (q.eye === 'dot') { ell(x, .075, ny + .03, .017); P(x, INK, 0); } else { ell(x, .07, ny + .03, .042); P(x, '#fff', INK, .013); ell(x, .07 + (q.lx || 0) * .02, ny + .03, .014); P(x, INK, 0); if (q.eye === 'judge') { x.beginPath(); x.moveTo(.02, ny + .045); x.lineTo(.12, ny + .04); x.strokeStyle = INK; x.lineWidth = .02; x.stroke(); } }
  x.restore();
}
export const mkGull = () => new Bill([-.6, .6, -.45, .8], gull, { blob: .42 });
export function crab(x, p) {
  const q = { w: 0, claw: 0, ...p }; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const k = Math.sin(q.w + i * 2 + s) * .03; x.beginPath(); x.moveTo(s * .12, .1); x.quadraticCurveTo(s * (.22 + i * .02), .16 - i * .03, s * (.2 + i * .045) + k, 0); x.strokeStyle = INK; x.lineWidth = .036; x.stroke(); x.strokeStyle = '#ef4f3a'; x.lineWidth = .016; x.stroke(); }
  for (const s of [-1, 1]) { x.save(); x.translate(s * .24, .2 + Math.sin(q.w * .5 + s) * .02 + q.claw * .08); x.beginPath(); x.moveTo(0, 0); x.lineTo(-s * .09, -.06); x.strokeStyle = INK; x.lineWidth = .036; x.stroke(); x.scale(s, 1); x.beginPath(); x.moveTo(-.03, -.03); x.bezierCurveTo(-.06, .08, .0, .12, .02, .12); x.lineTo(.025, .05); x.lineTo(.07, .1); x.bezierCurveTo(.1, .03, .05, -.04, -.03, -.03); P(x, '#ff6a4d', INK, .018); x.restore(); }
  for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * .05, .18); x.lineTo(s * .06, .27); x.strokeStyle = INK; x.lineWidth = .026; x.stroke(); ell(x, s * .06, .29, .034); P(x, '#fff', INK, .014); ell(x, s * .06 + .01, .29, .012); P(x, INK, 0); }
  x.beginPath(); x.ellipse(0, .12, .17, .1, 0, 0, 7); const g = x.createLinearGradient(0, 0, 0, .24); g.addColorStop(0, '#c33020'); g.addColorStop(.6, '#ff6a4d'); P(x, g, INK, .024); x.beginPath(); x.moveTo(-.04, .1); x.quadraticCurveTo(0, .07, .04, .1); x.strokeStyle = INK; x.lineWidth = .014; x.stroke();
}
export const mkCrab = () => new Bill([-.45, .45, -.05, .45], crab, { blob: .5 });
