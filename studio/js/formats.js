// I formati dei contenuti. Ogni formato dichiara misura, campi che usa e come si disegna.
// Per aggiungerne uno basta aggiungere una voce a `formats`: l'interfaccia lo mostra da sola.

import { theme } from './theme.js';
import { font, fitText, hsl, rgba, drawGrain, makeRng } from './util.js';
import { scatterDoodles, underline, doodles } from './doodles.js';
import { drawCover, filmLook, cyanotype } from './image.js';

const F = theme.fonts;

// ---------- pezzi condivisi ----------

// Tavolozza del contenuto: quella scelta, oppure una accordata al colore del cappellino.
function paletteFor(S, env) {
  const chosen = theme.palettes.find((p) => p.id === S.palette);
  if (chosen) return chosen;
  const tone = env.tone;
  if (tone && tone[1] > 0.2 && tone[2] > 0.12 && tone[2] < 0.9) {
    const h = tone[0];
    return {
      bg: hsl(h, 0.6, 0.88),
      ink: hsl(h, 0.55, 0.34),
      accent: hsl((h + 170) % 360 > 200 || (h + 170) % 360 < 20 ? 42 : (h + 170) % 360, 0.75, 0.55),
      cap: hsl(h, 0.5, 0.45),
    };
  }
  return theme.palettes[env.seed % theme.palettes.length];
}

function doodleItems(S, env) {
  const set = theme.doodleSets[S.doodles] ?? Object.values(theme.doodleSets)[env.seed % Object.keys(theme.doodleSets).length];
  return set.items;
}

function signature(ctx, x, y, size, color, align = 'center') {
  ctx.save();
  ctx.font = font(F.hand, size, { weight: 700 });
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = color;
  ctx.fillText(theme.brand.name, x, y);
  const w = ctx.measureText(theme.brand.name).width;
  const sx = align === 'center' ? x + w / 2 + size * 0.45 : align === 'left' ? x + w + size * 0.45 : x + size * 0.45;
  ctx.translate(align === 'right' ? x - w - size * 0.45 : sx, y - size * 0.3);
  ctx.strokeStyle = color;
  ctx.lineWidth = size * 0.06;
  ctx.lineJoin = 'round';
  doodles.sparkle(ctx, makeRng(3), size * 0.3);
  ctx.restore();
}

function handText(ctx, rng, text, { x, y, maxWidth, maxLines = 3, maxSize = 84, color, align = 'left', rotate = -0.05, line = true }) {
  if (!text.trim()) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotate);
  const fit = fitText(ctx, text, { family: F.hand, weight: 700, maxSize, minSize: 40, maxWidth, maxLines });
  ctx.fillStyle = ctx.strokeStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  fit.lines.forEach((l, i) => ctx.fillText(l, 0, fit.size * (0.9 + i * 0.95)));
  if (line) {
    const last = ctx.measureText(fit.lines[fit.lines.length - 1]).width;
    const ux = align === 'left' ? 0 : align === 'center' ? -last / 2 : -last;
    ctx.lineWidth = 4;
    underline(ctx, rng, ux + last * 0.2, fit.size * (fit.lines.length * 0.95 + 0.22), last * 0.75);
  }
  ctx.restore();
}

// Cappellino d'esempio, mostrato finché non viene caricata una foto.
function exampleCap(ctx, cx, cy, scale, color, label) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  const shadow = ctx.createRadialGradient(0, 250, 10, 0, 250, 330);
  shadow.addColorStop(0, 'rgba(0,0,0,0.22)');
  shadow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.scale(1, 0.16);
  ctx.translate(0, 250 / 0.16 - 250);
  ctx.fillStyle = shadow;
  ctx.fillRect(-340, -90, 680, 680);
  ctx.restore();

  ctx.fillStyle = color;
  ctx.beginPath(); // visiera
  ctx.moveTo(-262, 60);
  ctx.bezierCurveTo(-330, 120, -300, 215, -150, 262);
  ctx.bezierCurveTo(-60, 290, 60, 290, 150, 262);
  ctx.bezierCurveTo(300, 215, 330, 120, 262, 60);
  ctx.quadraticCurveTo(0, 120, -262, 60);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 9]);
  ctx.beginPath(); // impuntura
  ctx.moveTo(-268, 130);
  ctx.bezierCurveTo(-230, 215, -90, 258, 0, 258);
  ctx.bezierCurveTo(90, 258, 230, 215, 268, 130);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = color;
  ctx.beginPath(); // calotta
  ctx.moveTo(-272, 78);
  ctx.bezierCurveTo(-300, -110, -170, -250, 0, -250);
  ctx.bezierCurveTo(170, -250, 300, -110, 272, 78);
  ctx.quadraticCurveTo(0, 138, -272, 78);
  ctx.fill();

  ctx.strokeStyle = 'rgba(0,0,0,0.16)';
  ctx.lineWidth = 3;
  for (const dx of [-150, 150]) {
    ctx.beginPath();
    ctx.moveTo(0, -250);
    ctx.quadraticCurveTo(dx * 0.9, -150, dx, 108);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, -250, 22, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  if (label.trim()) {
    const fit = fitText(ctx, label, { family: F.serif, weight: 700, italic: true, maxSize: 78, minSize: 30, maxWidth: 250, maxLines: 2 });
    ctx.fillStyle = '#e9c861';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const y0 = -40 - ((fit.lines.length - 1) * fit.size) / 2;
    fit.lines.forEach((l, i) => ctx.fillText(l, 0, y0 + i * fit.size));
  }
  ctx.restore();
}

// Foto incorniciata come una stampa istantanea, quando non si riesce a scontornare.
function snapshot(ctx, photo, cx, cy, w, h, rotate) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotate);
  ctx.shadowColor = 'rgba(0,0,0,0.22)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = '#fbfaf5';
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.shadowColor = 'transparent';
  const pad = w * 0.06;
  drawCover(ctx, photo, -w / 2 + pad, -h / 2 + pad, w - pad * 2, h - pad * 3.4, 0.5);
  ctx.restore();
}

// Il cappellino: scontornato, in cornice, oppure quello d'esempio.
function product(ctx, S, env, { cx, cy, boxW, boxH, capColor }) {
  if (env.cutout) {
    const img = env.cutout;
    const k = Math.min(boxW / img.width, boxH / img.height);
    const w = img.width * k, h = img.height * k;
    ctx.save();
    ctx.translate(cx, cy + h / 2 - 8);
    ctx.scale(1, 0.13);
    const g = ctx.createRadialGradient(0, 0, 10, 0, 0, w * 0.5);
    g.addColorStop(0, 'rgba(0,0,0,0.3)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-w, -w, w * 2, w * 2);
    ctx.restore();
    ctx.drawImage(img, cx - w / 2, cy - h / 2, w, h);
    return { rx: w / 2, ry: h / 2 };
  }
  if (env.photo) {
    const w = Math.min(boxW, boxH * 0.84);
    snapshot(ctx, env.photo, cx, cy, w, w * 1.18, env.rng.range(-0.05, 0.05));
    return { rx: w / 2, ry: w * 0.59 };
  }
  exampleCap(ctx, cx, cy - boxH * 0.02, Math.min(boxW / 700, boxH / 560), capColor, S.nome);
  return { rx: boxW * 0.48, ry: boxH * 0.46 };
}

// Fondo a cianotipia: carta, stesura blu a pennello con bordi irregolari, macchie.
function cyanoGround(ctx, rng, w, h, inset = 46) {
  const c = theme.cyano;
  ctx.fillStyle = c.paper;
  ctx.fillRect(0, 0, w, h);
  const edge = [];
  const side = (x0, y0, x1, y1, nx, ny) => {
    const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 34);
    for (let i = 0; i < n; i++) {
      const t = i / n, j = rng.range(-16, 16) + (rng.chance(0.12) ? rng.range(-26, 6) : 0);
      edge.push([x0 + (x1 - x0) * t + nx * j, y0 + (y1 - y0) * t + ny * j]);
    }
  };
  side(inset, inset, w - inset, inset, 0, 1);
  side(w - inset, inset, w - inset, h - inset, -1, 0);
  side(w - inset, h - inset, inset, h - inset, 0, -1);
  side(inset, h - inset, inset, inset, 1, 0);
  ctx.save();
  ctx.beginPath();
  edge.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fillStyle = c.deep;
  ctx.fill();
  ctx.clip();
  for (let i = 0; i < 26; i++) {
    const x = rng.range(0, w), y = rng.range(0, h), r = rng.range(w * 0.12, w * 0.45);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba(rng.chance(0.6) ? c.mid : '#0c1d33', rng.range(0.1, 0.3)));
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.strokeStyle = rgba(c.light, 0.07);
  ctx.lineWidth = 26;
  for (let i = 0; i < 9; i++) { // passate di pennello
    const y = rng.range(0, h);
    ctx.beginPath();
    ctx.moveTo(-20, y);
    ctx.bezierCurveTo(w * 0.3, y + rng.range(-30, 30), w * 0.7, y + rng.range(-30, 30), w + 20, y + rng.range(-20, 20));
    ctx.stroke();
  }
  ctx.restore();
  drawGrain(ctx, w, h, 0.07, rng);
}

function stars(ctx, rng, w, h, count, color, avoid) {
  scatterDoodles(ctx, rng, { w, h, items: ['sparkle', 'star', 'sparkle', 'burst'], count, ink: color, avoid, size: [22, 46], margin: 110, lineWidth: 3.5 });
}

function detailsLine(S) {
  return S.dettagli.join('  ✶  ');
}

// ---------- formati ----------

export const formats = [
  {
    id: 'prodotto',
    name: 'Cappellino su pastello',
    hint: 'Post 4:5. Il cappellino al centro, fondo pastello accordato al suo colore e disegni a mano.',
    w: 1080, h: 1350,
    uses: ['foto', 'scontorno', 'nome', 'frase', 'palette', 'doodles', 'firma'],
    photoLabel: 'Foto del cappellino',
    render(ctx, S, env) {
      const { rng } = env, pal = paletteFor(S, env);
      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, 1080, 1350);
      drawGrain(ctx, 1080, 1350, 0.035, rng);
      const hasPhrase = !!S.frase.trim();
      const right = rng.chance(0.5);
      const zone = product(ctx, S, env, { cx: 540, cy: hasPhrase ? 800 : 690, boxW: 760, boxH: 640, capColor: pal.cap });
      const avoid = [{ cx: 540, cy: hasPhrase ? 800 : 690, rx: zone.rx + 30, ry: zone.ry + 40 }];
      if (hasPhrase) avoid.push({ cx: right ? 760 : 320, cy: 280, rx: 300, ry: 190 });
      if (S.firma) avoid.push({ cx: 540, cy: 1270, rx: 200, ry: 50 });
      scatterDoodles(ctx, rng, { w: 1080, h: 1350, items: doodleItems(S, env), count: 13, ink: pal.ink, accent: pal.accent, avoid });
      if (hasPhrase) {
        handText(ctx, rng, S.frase, { x: right ? 590 : 110, y: 130, maxWidth: 400, color: pal.ink, rotate: right ? -0.06 : 0.04 });
      }
      if (S.firma) signature(ctx, 540, 1290, 46, pal.ink);
    },
  },

  {
    id: 'ritratto',
    name: 'Ritratto analogico',
    hint: 'Post 4:5. La foto prende grana, toni caldi e datario, come uno scatto su pellicola.',
    w: 1080, h: 1350,
    uses: ['foto', 'frase', 'data', 'firma'],
    photoLabel: 'Foto indossato',
    render(ctx, S, env) {
      const { rng } = env, W = 1080, H = 1350;
      if (env.photo) {
        drawCover(ctx, env.photo, 0, 0, W, H, 0.35);
      } else {
        const g = ctx.createLinearGradient(0, 0, W, H);
        g.addColorStop(0, '#3b2a22');
        g.addColorStop(1, '#141018');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
        exampleCap(ctx, 540, 600, 0.95, theme.palettes[env.seed % theme.palettes.length].cap, S.nome);
      }
      filmLook(ctx, 1);
      const side = rng.chance(0.5) ? 0 : W; // infiltrazione di luce
      const leak = ctx.createRadialGradient(side, rng.range(200, 1100), 0, side, 700, rng.range(380, 620));
      leak.addColorStop(0, 'rgba(255,120,40,0.42)');
      leak.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = leak;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
      const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.85);
      v.addColorStop(0, 'rgba(0,0,0,0)');
      v.addColorStop(1, 'rgba(0,0,0,0.5)');
      ctx.fillStyle = v;
      ctx.fillRect(0, 0, W, H);
      drawGrain(ctx, W, H, 0.11, rng);

      if (S.data.trim()) {
        ctx.font = font(F.stamp, 58);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#ff8a2a';
        ctx.shadowColor = 'rgba(255,90,0,0.9)';
        ctx.shadowBlur = 14;
        ctx.fillText(S.data, W - 70, H - 70);
        ctx.shadowBlur = 0;
      }
      ctx.shadowColor = 'rgba(0,0,0,0.55)';
      ctx.shadowBlur = 12;
      if (S.frase.trim()) handText(ctx, rng, S.frase, { x: 70, y: H - 330, maxWidth: 620, maxLines: 2, maxSize: 76, color: '#fff8ea', rotate: -0.03, line: false });
      if (S.firma) signature(ctx, 70, H - 70, 50, '#fff8ea', 'left');
      ctx.shadowBlur = 0;
    },
  },

  {
    id: 'drop',
    name: 'Nuovo drop',
    hint: 'Storia 9:16. Annuncio su fondo a cianotipia con stelle, nome del cappellino e data.',
    w: 1080, h: 1920,
    uses: ['foto', 'scontorno', 'nome', 'frase', 'data', 'dettagli', 'firma'],
    photoLabel: 'Foto del cappellino',
    render(ctx, S, env) {
      const { rng } = env, W = 1080, H = 1920, c = theme.cyano;
      cyanoGround(ctx, rng, W, H);
      const zone = { cx: 540, cy: 1090, rx: 400, ry: 350 };
      stars(ctx, rng, W, H, 26, c.paper, [zone, { cx: 540, cy: 420, rx: 520, ry: 250 }, { cx: 540, cy: 1640, rx: 480, ry: 190 }]);

      handText(ctx, rng, S.frase.trim() || 'nuovo drop', { x: 540, y: 190, maxWidth: 760, maxLines: 1, maxSize: 96, color: c.paper, align: 'center', rotate: -0.05 });
      const title = fitText(ctx, S.nome.trim() || theme.brand.name, { family: F.serif, weight: 700, italic: true, maxSize: 170, minSize: 70, maxWidth: 880, maxLines: 2 });
      ctx.fillStyle = c.paper;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      title.lines.forEach((l, i) => ctx.fillText(l, 540, 480 + i * title.size * 1.02 + (title.lines.length === 1 ? 60 : 0)));

      product(ctx, { ...S, nome: '' }, env, { cx: zone.cx, cy: zone.cy, boxW: 760, boxH: 620, capColor: c.light });

      ctx.fillStyle = c.paper;
      ctx.textAlign = 'center';
      if (S.dettagli.length) {
        const d = fitText(ctx, detailsLine(S), { family: F.hand, weight: 700, maxSize: 58, minSize: 34, maxWidth: 880, maxLines: 2 });
        d.lines.forEach((l, i) => ctx.fillText(l, 540, 1560 + i * d.size));
      }
      if (S.data.trim()) {
        ctx.font = font(F.serif, 64, { weight: 700, italic: true });
        ctx.fillText(S.data, 540, 1700);
      }
      if (S.firma) {
        ctx.font = font(F.hand, 46, { weight: 700 });
        ctx.fillText(theme.brand.handle, 540, 1800);
      }
    },
  },

  {
    id: 'frase',
    name: 'Frase a lettere colorate',
    hint: 'Post 1:1. Una frase scritta come i ricami multicolore, per i post di mindset.',
    w: 1080, h: 1080,
    uses: ['frase', 'palette', 'doodles', 'firma'],
    render(ctx, S, env) {
      const { rng } = env, pal = paletteFor(S, env);
      ctx.fillStyle = pal.ink;
      ctx.fillRect(0, 0, 1080, 1080);
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(0, 0, 1080, 1080);
      drawGrain(ctx, 1080, 1080, 0.06, rng);

      const text = S.frase.trim() || theme.brand.tagline;
      const fit = fitText(ctx, text, { family: F.letters, weight: 600, maxSize: 220, minSize: 70, maxWidth: 840, maxLines: 4 });
      const lh = fit.size * 1.08, top = 540 - (fit.lines.length * lh) / 2 - 20;
      scatterDoodles(ctx, rng, {
        w: 1080, h: 1080, items: doodleItems(S, env), count: 12, ink: pal.bg, accent: pal.accent, size: [30, 56], lineWidth: 4,
        avoid: [{ cx: 540, cy: 520, rx: 470, ry: (fit.lines.length * lh) / 2 + 70 }, { cx: 540, cy: 1000, rx: 220, ry: 50 }],
      });
      ctx.textBaseline = 'alphabetic';
      ctx.textAlign = 'left';
      let last = -1;
      fit.lines.forEach((line, li) => {
        ctx.font = font(F.letters, fit.size, { weight: 600 });
        let x = 540 - ctx.measureText(line).width / 2;
        for (const ch of line) {
          const adv = ctx.measureText(ch).width;
          if (ch !== ' ') {
            let k;
            do k = rng.int(0, theme.letterColors.length - 1); while (k === last);
            last = k;
            ctx.save();
            ctx.translate(x + adv / 2, top + (li + 0.82) * lh + rng.range(-7, 7));
            ctx.rotate(rng.range(-0.09, 0.09));
            ctx.fillStyle = theme.letterColors[k];
            ctx.textAlign = 'center';
            ctx.shadowColor = 'rgba(0,0,0,0.3)';
            ctx.shadowOffsetY = 4;
            ctx.shadowBlur = 2;
            ctx.fillText(ch, 0, 0);
            ctx.restore();
          }
          x += adv;
        }
      });
      if (S.firma) signature(ctx, 540, 1020, 46, pal.bg);
    },
  },

  {
    id: 'cianotipia',
    name: 'Stampa a cianotipia',
    hint: 'Post 4:5. Qualsiasi foto diventa una stampa blu su carta, con didascalia a mano.',
    w: 1080, h: 1350,
    uses: ['foto', 'frase', 'firma'],
    photoLabel: 'Foto da stampare',
    render(ctx, S, env) {
      const { rng } = env, W = 1080, H = 1350, c = theme.cyano;
      cyanoGround(ctx, rng, W, H, 70);
      const box = { x: 130, y: 140, w: 820, h: 900 };
      if (env.photo) {
        const p = document.createElement('canvas');
        p.width = Math.round(box.w * env.scale);
        p.height = Math.round(box.h * env.scale);
        drawCover(p.getContext('2d'), env.photo, 0, 0, p.width, p.height, 0.4);
        cyanotype(p, c.deep, c.paper);
        ctx.save();
        ctx.globalAlpha = 0.94;
        ctx.drawImage(p, box.x, box.y, box.w, box.h);
        ctx.restore();
        drawGrain(ctx, W, H, 0.05, rng);
      } else {
        stars(ctx, rng, W, H, 34, c.paper, [{ cx: 540, cy: 1180, rx: 420, ry: 90 }]);
      }
      ctx.shadowColor = 'rgba(0,0,0,0.4)';
      ctx.shadowBlur = 8;
      handText(ctx, rng, S.frase.trim() || 'cianotipia', { x: 540, y: 1075, maxWidth: 780, maxLines: 1, maxSize: 78, color: c.paper, align: 'center', rotate: -0.02, line: false });
      if (S.firma) signature(ctx, 540, 1250, 44, c.paper);
      ctx.shadowBlur = 0;
    },
  },
];

// Disegna un formato su un canvas, alla scala richiesta (1 = misura piena per Instagram).
export function renderFormat(canvas, format, S, shared, seed, scale = 1) {
  canvas.width = Math.round(format.w * scale);
  canvas.height = Math.round(format.h * scale);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  format.render(ctx, S, { ...shared, seed, scale, rng: makeRng(seed * 7919 + 13) });
  return canvas;
}
