// Disegni a mano generati dal codice: ogni forma è una lista di punti
// tracciata con un segno da matita grassa, irregolare e mai uguale a se stesso.

const TAU = Math.PI * 2;

// Smussa gli angoli di una spezzata; q piccolo li arrotonda appena.
function soften(p, q) {
  const out = [p[0]];
  for (let i = 0; i < p.length - 1; i++) {
    const [ax, ay] = p[i], [bx, by] = p[i + 1];
    out.push([ax + (bx - ax) * q, ay + (by - ay) * q], [ax + (bx - ax) * (1 - q), ay + (by - ay) * (1 - q)]);
  }
  out.push(p[p.length - 1]);
  return out;
}

// Traccia una linea come farebbe una mano con una matita grassa:
// i punti non cadono mai dove dovrebbero, la linea ondeggia, la pressione cambia,
// la grana lascia piccoli vuoti e le forme chiuse si richiudono scavalcando l'inizio.
function stroke(ctx, pts, rng, { closed = false, smooth = true, jitter = 0.035, size = 1 } = {}) {
  const lw = ctx.lineWidth;
  const j = jitter * size * 1.1;
  let p = pts.map(([x, y]) => [x * size + rng.range(-j, j), y * size + rng.range(-j, j)]);
  if (closed) {
    const k = rng.int(0, p.length - 1);
    p = p.slice(k).concat(p.slice(0, k));
    const [ax, ay] = p[0], [bx, by] = p[1], t = rng.range(0.2, 0.55);
    p.push([ax + rng.range(-1, 1) * lw * 0.9, ay + rng.range(-1, 1) * lw * 0.9]);
    p.push([ax + (bx - ax) * t + rng.range(-1, 1) * lw, ay + (by - ay) * t + rng.range(-1, 1) * lw]);
  }
  p = smooth && p.length > 2 ? soften(soften(p, 0.25), 0.25) : soften(p, 0.1);

  const step = 1.3;
  const w1 = rng.range(60, 110), w2 = rng.range(16, 30), w3 = rng.range(40, 90);
  const f1 = rng.range(0, 6.3), f2 = rng.range(0, 6.3), f3 = rng.range(0, 6.3);
  let total = 0;
  for (let i = 1; i < p.length; i++) total += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);

  ctx.save();
  ctx.fillStyle = ctx.strokeStyle;
  let s = 0;
  for (let i = 1; i < p.length; i++) {
    const [ax, ay] = p[i - 1], [bx, by] = p[i];
    const len = Math.hypot(bx - ax, by - ay);
    if (len < 0.01) continue;
    const nx = -(by - ay) / len, ny = (bx - ax) / len;
    for (let d = 0; d < len; d += step) {
      const at = s + d;
      if (rng() < 0.05) continue; // grana
      const off = lw * (0.3 * Math.sin((at / w1) * 6.3 + f1) + 0.1 * Math.sin((at / w2) * 6.3 + f2));
      const taper = Math.min(1, 0.5 + at / 14, 0.35 + (total - at) / 16);
      const r = (lw / 2) * (0.78 + 0.26 * Math.sin((at / w3) * 6.3 + f3)) * taper * rng.range(0.82, 1.12);
      ctx.globalAlpha = rng.range(0.3, 0.8);
      ctx.beginPath();
      ctx.arc(ax + (bx - ax) * (d / len) + nx * off + rng.range(-0.4, 0.4), ay + (by - ay) * (d / len) + ny * off + rng.range(-0.4, 0.4), Math.max(0.4, r), 0, TAU);
      ctx.fill();
    }
    s += len;
  }
  ctx.restore();
}

// Campitura a zig-zag, come quando si riempie una forma col pastello.
function scribble(ctx, rng, cx, cy, rx, ry, rot = -0.5) {
  const n = Math.max(5, Math.round(rx / (ctx.lineWidth * 0.75)));
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const x = -rx + (2 * rx * i) / n;
    const y = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2)) * rng.range(0.7, 1.08) * (i % 2 ? 1 : -1);
    pts.push([x, y]);
  }
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot + rng.range(-0.2, 0.2));
  ctx.lineWidth *= 0.8;
  stroke(ctx, pts, rng, { smooth: false, jitter: 0.02, size: 1 });
  ctx.restore();
}

const circle = (cx, cy, r, n = 18, from = 0, to = TAU) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / n;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });

function starPoints(spikes, inner) {
  const pts = [];
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 ? inner : 1;
    const a = (i / (spikes * 2)) * TAU - Math.PI / 2;
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  return pts;
}

export const doodles = {
  star(ctx, rng, s) {
    stroke(ctx, starPoints(5, rng.range(0.4, 0.52)), rng, { closed: true, smooth: false, size: s, jitter: 0.06 });
    if (rng.chance(0.3)) scribble(ctx, rng, 0, 0.04 * s, 0.34 * s, 0.3 * s);
  },

  sparkle(ctx, rng, s) {
    stroke(ctx, starPoints(4, rng.range(0.22, 0.32)), rng, { closed: true, smooth: false, size: s * 0.8, jitter: 0.05 });
  },

  burst(ctx, rng, s) {
    const n = rng.int(3, 4), a0 = rng.range(0, TAU);
    for (let i = 0; i < n; i++) {
      const a = a0 + (i - (n - 1) / 2) * 0.45;
      stroke(ctx, [[Math.cos(a) * 0.35, Math.sin(a) * 0.35], [Math.cos(a) * 0.9, Math.sin(a) * 0.9]], rng, { size: s * 0.7 });
    }
  },

  cloud(ctx, rng, s) {
    const bumps = [[-0.62, 0.12, 0.34], [-0.15, -0.2, 0.46], [0.42, -0.02, 0.4], [0.8, 0.2, 0.22]];
    const pts = [];
    for (const [cx, cy, r] of bumps) {
      for (const p of circle(cx, cy, r, 12, Math.PI * 0.95, Math.PI * 2.05)) {
        const inside = bumps.some(([ox, oy, or]) => (ox !== cx || oy !== cy) && Math.hypot(p[0] - ox, p[1] - oy) < or * 0.98);
        if (!inside) pts.push(p);
      }
    }
    pts.push([1.0, 0.42], [0.2, 0.46], [-0.9, 0.44]);
    stroke(ctx, pts, rng, { closed: true, size: s * 1.25, jitter: 0.02 });
  },

  flame(ctx, rng, s) {
    const pts = [[0.05, -1], [0.3, -0.5], [0.6, -0.05], [0.58, 0.45], [0.3, 0.88], [0, 1], [-0.35, 0.86], [-0.6, 0.4], [-0.52, -0.05], [-0.34, -0.3], [-0.2, 0.05], [-0.1, -0.45]];
    stroke(ctx, pts, rng, { closed: true, size: s * 1.2 });
    scribble(ctx, rng, 0.02 * s, 0.5 * s, 0.36 * s, 0.34 * s, -1.1);
  },

  squiggle(ctx, rng, s) {
    const pts = [];
    for (let i = 0; i <= 14; i++) pts.push([-1 + (2 * i) / 14, Math.sin((i / 14) * TAU * 1.75) * 0.22]);
    stroke(ctx, pts, rng, { size: s, jitter: 0.02 });
  },

  spiral(ctx, rng, s) {
    const pts = [];
    for (let i = 0; i <= 30; i++) {
      const a = (i / 30) * TAU * 2.2, r = 0.12 + (i / 30) * 0.8;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    stroke(ctx, pts, rng, { size: s * 0.8, jitter: 0.02 });
  },

  heart(ctx, rng, s) {
    const pts = [];
    for (let i = 0; i < 24; i++) {
      const t = (i / 24) * TAU;
      pts.push([(16 * Math.sin(t) ** 3) / 17, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17]);
    }
    stroke(ctx, pts, rng, { closed: true, size: s * 0.85, jitter: 0.03 });
    if (rng.chance(0.45)) scribble(ctx, rng, 0, -0.08 * s, 0.5 * s, 0.42 * s);
  },

  flower(ctx, rng, s) {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU;
      stroke(ctx, circle(Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0.36, 10), rng, { size: s * 0.8, jitter: 0.03 });
    }
    stroke(ctx, circle(0, 0, 0.2, 8), rng, { size: s * 0.8, jitter: 0.03 });
  },

  bolt(ctx, rng, s) {
    stroke(ctx, [[0.25, -1], [-0.5, 0.1], [0, 0.1], [-0.3, 1], [0.55, -0.2], [0.05, -0.2]], rng, { closed: true, smooth: false, size: s });
  },

  comet(ctx, rng, s) {
    ctx.save();
    ctx.translate(-s * 0.4, s * 0.3);
    stroke(ctx, starPoints(4, 0.3), rng, { closed: true, smooth: false, size: s * 0.6 });
    ctx.restore();
    for (const dy of [-0.25, 0, 0.25]) {
      stroke(ctx, [[0.05, 0.05 + dy], [0.95 - Math.abs(dy), -0.6 + dy]], rng, { size: s });
    }
  },

  note(ctx, rng, s) {
    stroke(ctx, [[0.1, 0.62], [0.1, -0.9], [0.4, -0.7], [0.62, -0.35]], rng, { size: s });
    stroke(ctx, circle(-0.17, 0.66, 0.26, 10), rng, { closed: true, size: s, jitter: 0.03 });
    scribble(ctx, rng, -0.17 * s, 0.66 * s, 0.25 * s, 0.2 * s);
  },

  notes(ctx, rng, s) {
    stroke(ctx, [[-0.45, 0.6], [-0.45, -0.7], [0.65, -0.9], [0.65, 0.4]], rng, { smooth: false, size: s });
    stroke(ctx, [[-0.45, -0.45], [0.65, -0.65]], rng, { size: s });
    for (const [x, y] of [[-0.68, 0.64], [0.42, 0.44]]) {
      stroke(ctx, circle(x, y, 0.23, 10), rng, { closed: true, size: s, jitter: 0.03 });
      scribble(ctx, rng, x * s, y * s, 0.22 * s, 0.18 * s);
    }
  },

  vinyl(ctx, rng, s) {
    stroke(ctx, circle(0, 0, 1, 26), rng, { closed: true, size: s, jitter: 0.02 });
    stroke(ctx, circle(0, 0, 0.36, 14), rng, { closed: true, size: s, jitter: 0.02 });
    stroke(ctx, circle(0, 0, 0.72, 8, -2.2, -1.2), rng, { size: s, jitter: 0.01 });
    stroke(ctx, circle(0, 0, 0.56, 8, 0.9, 1.9), rng, { size: s, jitter: 0.01 });
    scribble(ctx, rng, 0, 0, 0.3 * s, 0.26 * s);
  },

  cassette(ctx, rng, s) {
    stroke(ctx, [[-1, -0.62], [1, -0.62], [1, 0.62], [-1, 0.62]], rng, { closed: true, smooth: false, size: s, jitter: 0.02 });
    stroke(ctx, [[-0.7, -0.38], [0.7, -0.38], [0.7, 0.12], [-0.7, 0.12]], rng, { closed: true, smooth: false, size: s, jitter: 0.02 });
    stroke(ctx, circle(-0.36, -0.13, 0.15, 10), rng, { closed: true, size: s, jitter: 0.012 });
    stroke(ctx, circle(0.36, -0.13, 0.15, 10), rng, { closed: true, size: s, jitter: 0.012 });
    stroke(ctx, [[-0.5, 0.62], [-0.38, 0.32], [0.38, 0.32], [0.5, 0.62]], rng, { smooth: false, size: s, jitter: 0.02 });
  },
};

// Sparge i disegni nel riquadro tenendoli lontani dalle zone occupate
// (cappellino, scritte) e l'uno dall'altro.
export function scatterDoodles(ctx, rng, { w, h, items, count, ink, accent, avoid = [], size = [46, 82], margin = 80, lineWidth = 4.5 }) {
  const placed = [];
  const blocked = (x, y, r) =>
    avoid.some((a) => ((x - a.cx) / (a.rx + r)) ** 2 + ((y - a.cy) / (a.ry + r)) ** 2 < 1) ||
    placed.some((p) => Math.hypot(x - p.x, y - p.y) < (p.r + r) * 1.35);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let tries = 0; placed.length < count && tries < count * 60; tries++) {
    const r = rng.range(size[0], size[1]);
    const x = rng.range(margin, w - margin), y = rng.range(margin, h - margin);
    if (blocked(x, y, r)) continue;
    placed.push({ x, y, r });
    const color = accent && rng.chance(0.22) ? accent : ink;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rng.range(-0.45, 0.45));
    ctx.transform(rng.range(0.88, 1.12), rng.range(-0.1, 0.1), rng.range(-0.14, 0.14), rng.range(0.88, 1.12), 0, 0); // mai simmetrici
    ctx.strokeStyle = ctx.fillStyle = color;
    ctx.lineWidth = lineWidth * rng.range(0.85, 1.15);
    doodles[items[placed.length % items.length]](ctx, rng, r);
    ctx.restore();
  }
  ctx.restore();
}

// Sottolineatura a mano sotto una scritta.
export function underline(ctx, rng, x, y, width) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = 'round';
  const pts = [];
  for (let i = 0; i <= 8; i++) pts.push([(i / 8) * width, Math.sin(i * 1.3) * 5 - i * 1.2]);
  stroke(ctx, pts, rng, { size: 1, jitter: 2 });
  ctx.restore();
}
