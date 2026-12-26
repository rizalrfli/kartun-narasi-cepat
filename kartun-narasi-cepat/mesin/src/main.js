import { Renderer, Film, FPS, LOOK } from './engine.js';
import * as F from './film.js';
import { renderAudio, toWav } from './audio.js';
import { ui, loadVO, exportMP4 } from './ui.js';
async function fonts() { await Promise.all(['400 40px "Archivo Black"', '400 40px "Patrick Hand"'].map(f => document.fonts.load(f, 'Aa0'))); }
export async function boot(canvas, { scale = 1, vo = null, total = 60 } = {}) { await fonts(); Object.assign(LOOK, F.tampilan || {}); const R = new Renderer(canvas, scale), film = new Film({ lines: F.lines, shots: F.shots, sets: F.sets(), musik: F.musik }, vo, total); return { R, film, FPS, renderAudio, toWav, lines: F.lines, judul: F.judul }; }
window.KARTUN = { boot, lines: F.lines, loadVO, exportMP4 };
if (!window.__HEADLESS) ui(boot, F);
