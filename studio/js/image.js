// Lavorazione delle foto direttamente nel browser: nessuna immagine lascia il dispositivo.

import { rgbToHsl, hexToRgb } from './util.js';

const MAX_SIDE = 1400;

export async function loadPhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode();
    const k = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k);
    c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function hasTransparency(data) {
  for (let i = 3; i < data.length; i += 4 * 97) if (data[i] < 250) return true;
  return false;
}

function trim(canvas, data) {
  const { width: w, height: h } = canvas;
  let x0 = w, y0 = h, x1 = -1, y1 = -1, opaque = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 40) {
        opaque++;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < 0) return null;
  const out = document.createElement('canvas');
  out.width = x1 - x0 + 1;
  out.height = y1 - y0 + 1;
  out.getContext('2d').drawImage(canvas, -x0, -y0);
  return { canvas: out, coverage: opaque / (w * h) };
}

// Scontorna un soggetto fotografato su un fondo uniforme: parte dai bordi
// e cancella tutto ciò che somiglia al colore del fondo.
// Restituisce null se il fondo non è abbastanza uniforme per riuscirci.
export function cutOut(photo, tolerance = 40) {
  const { width: w, height: h } = photo;
  const work = document.createElement('canvas');
  work.width = w;
  work.height = h;
  const ctx = work.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(photo, 0, 0);
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;

  if (hasTransparency(d)) return trim(work, d)?.canvas ?? null; // PNG già scontornato

  let br = 0, bg = 0, bb = 0, n = 0;
  const sample = (x, y) => {
    const i = (y * w + x) * 4;
    br += d[i]; bg += d[i + 1]; bb += d[i + 2]; n++;
  };
  for (let x = 0; x < w; x += 3) { sample(x, 0); sample(x, h - 1); }
  for (let y = 0; y < h; y += 3) { sample(0, y); sample(w - 1, y); }
  br /= n; bg /= n; bb /= n;

  // Se i bordi non hanno un colore solo (una strada, una stanza), scontornare darebbe un pasticcio.
  let spread = 0;
  const vary = (x, y) => {
    const i = (y * w + x) * 4;
    spread += Math.sqrt((d[i] - br) ** 2 + (d[i + 1] - bg) ** 2 + (d[i + 2] - bb) ** 2);
  };
  for (let x = 0; x < w; x += 3) { vary(x, 0); vary(x, h - 1); }
  for (let y = 0; y < h; y += 3) { vary(0, y); vary(w - 1, y); }
  if (spread / n > 30) return null;

  const soft = 22, limit = tolerance + soft;
  const dist = (i) => Math.sqrt((d[i] - br) ** 2 + (d[i + 1] - bg) ** 2 + (d[i + 2] - bb) ** 2);
  const seen = new Uint8Array(w * h);
  const stack = new Int32Array(w * h);
  let top = 0;
  const push = (p) => {
    if (seen[p]) return;
    seen[p] = 1;
    const dd = dist(p * 4);
    if (dd >= limit) return;
    d[p * 4 + 3] = dd <= tolerance ? 0 : Math.round(((dd - tolerance) / soft) * 255);
    stack[top++] = p;
  };
  for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
  while (top) {
    const p = stack[--top], x = p % w;
    if (x > 0) push(p - 1);
    if (x < w - 1) push(p + 1);
    if (p >= w) push(p - w);
    if (p < w * (h - 1)) push(p + w);
  }
  ctx.putImageData(img, 0, 0);
  const result = trim(work, d);
  if (!result || result.coverage < 0.04 || result.coverage > 0.9) return null;
  return result.canvas;
}

// Colore prevalente del soggetto, per accordare il fondo al cappellino.
export function dominantHsl(canvas) {
  const s = 48;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(canvas, 0, 0, s, s);
  const d = ctx.getImageData(0, 0, s, s).data;
  let r = 0, g = 0, b = 0, wsum = 0;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 128) continue;
    const [, sat] = rgbToHsl(d[i], d[i + 1], d[i + 2]);
    const wgt = 0.05 + sat;
    r += d[i] * wgt; g += d[i + 1] * wgt; b += d[i + 2] * wgt; wsum += wgt;
  }
  if (!wsum) return null;
  return rgbToHsl(r / wsum, g / wsum, b / wsum);
}

// Disegna la foto riempiendo tutto il riquadro, ritagliando l'eccesso.
export function drawCover(ctx, img, x, y, w, h, focusY = 0.4) {
  const k = Math.max(w / img.width, h / img.height);
  const sw = w / k, sh = h / k;
  ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) * focusY, sw, sh, x, y, w, h);
}

// Resa da pellicola: neri morbidi, toni caldi, contrasto leggero.
export function filmLook(ctx, warmth = 1) {
  const { width, height } = ctx.canvas;
  const img = ctx.getImageData(0, 0, width, height);
  const d = img.data;
  const curve = new Uint8ClampedArray(256);
  for (let i = 0; i < 256; i++) {
    const t = i / 255;
    curve[i] = Math.round((0.06 + 0.92 * (t * t * (3 - 2 * t) * 0.55 + t * 0.45)) * 255);
  }
  for (let i = 0; i < d.length; i += 4) {
    d[i] = curve[d[i]] + 7 * warmth;
    d[i + 1] = curve[d[i + 1]] + 2 * warmth;
    d[i + 2] = curve[d[i + 2]] - 9 * warmth;
  }
  ctx.putImageData(img, 0, 0);
}

// Trasforma la foto in una stampa a cianotipia: le ombre diventano blu di Prussia, le luci carta.
export function cyanotype(canvas, deepHex, paperHex) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = img.data;
  const a = hexToRgb(deepHex), b = hexToRgb(paperHex);
  for (let i = 0; i < d.length; i += 4) {
    let t = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
    t = Math.min(1, Math.max(0, (t - 0.08) * 1.25));
    t = t * t * (3 - 2 * t);
    d[i] = a[0] + (b[0] - a[0]) * t;
    d[i + 1] = a[1] + (b[1] - a[1]) * t;
    d[i + 2] = a[2] + (b[2] - a[2]) * t;
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}
