// Disegni a mano generati dal codice: ogni forma è una lista di punti
// che viene tracciata due volte con un leggero tremolio, come una matita.

const TAU = Math.PI * 2;

function stroke(ctx, pts, rng, { closed = false, smooth = true, jitter = 0.035, size = 1 } = {}) {
  for (let pass = 0; pass < 2; pass++) {
    const j = jitter * size * (pass ? 1.4 : 1);
    const p = pts.map(([x, y]) => [x * size + rng.range(-j, j), y * size + rng.range(-j, j)]);
    if (closed) p.push(p[0]);
    ctx.globalAlpha = pass ? 0.45 : 0.95;
    ctx.beginPath();
    ctx.moveTo(p[0][0], p[0][1]);
    if (smooth && p.length > 2) {
      for (let i = 1; i < p.length - 1; i++) {
        const mx = (p[i][0] + p[i + 1][0]) / 2, my = (p[i][1] + p[i + 1][1]) / 2;
        ctx.quadraticCurveTo(p[i][0], p[i][1], mx, my);
      }
      ctx.lineTo(p[p.length - 1][0], p[p.length - 1][1]);
    } else {
      for (let i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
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
    stroke(ctx, starPoints(5, 0.45), rng, { closed: true, smooth: false, size: s });
  },

  sparkle(ctx, rng, s) {
    stroke(ctx, starPoints(4, 0.26), rng, { closed: true, smooth: false, size: s * 0.8 });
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
    stroke(ctx, [[0.05, 0.1], [0.24, 0.45], [0.05, 0.75], [-0.18, 0.5], [0.05, 0.1]], rng, { size: s * 1.2 });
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
    ctx.save();
    ctx.translate(-0.17 * s, 0.66 * s);
    ctx.rotate(-0.35);
    ctx.beginPath();
    ctx.ellipse(0, 0, 0.3 * s, 0.21 * s, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  },

  notes(ctx, rng, s) {
    stroke(ctx, [[-0.45, 0.6], [-0.45, -0.7], [0.65, -0.9], [0.65, 0.4]], rng, { smooth: false, size: s });
    stroke(ctx, [[-0.45, -0.45], [0.65, -0.65]], rng, { size: s });
    for (const [x, y] of [[-0.68, 0.64], [0.42, 0.44]]) {
      ctx.save();
      ctx.translate(x * s, y * s);
      ctx.rotate(-0.35);
      ctx.beginPath();
      ctx.ellipse(0, 0, 0.27 * s, 0.19 * s, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  },

  vinyl(ctx, rng, s) {
    stroke(ctx, circle(0, 0, 1, 26), rng, { closed: true, size: s, jitter: 0.02 });
    stroke(ctx, circle(0, 0, 0.36, 14), rng, { closed: true, size: s, jitter: 0.02 });
    stroke(ctx, circle(0, 0, 0.72, 8, -2.2, -1.2), rng, { size: s, jitter: 0.01 });
    stroke(ctx, circle(0, 0, 0.56, 8, 0.9, 1.9), rng, { size: s, jitter: 0.01 });
    ctx.beginPath();
    ctx.arc(0, 0, 0.07 * s, 0, TAU);
    ctx.fill();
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
export function scatterDoodles(ctx, rng, { w, h, items, count, ink, accent, avoid = [], size = [38, 70], margin = 70, lineWidth = 4.5 }) {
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
