import fs from 'node:fs';
import zlib from 'node:zlib';

if (!fs.existsSync('public/icons')) {
  console.error('public/icons not found. Run this from the project root (~/codex).');
  process.exit(1);
}

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

const box = (x, y, cx, cy, hw, hh, r) => {
  const qx = Math.abs(x - cx) - (hw - r), qy = Math.abs(y - cy) - (hh - r);
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
};

const DOT = 100, DASH = 260, H = 100, GAP = 54;
const layout = [
  { y: 338, items: '.-.', a: 0.7 },
  { y: 512, items: '-.-', a: 1 },
  { y: 686, items: '.-.', a: 0.7 },
];
const pills = [];
for (const row of layout) {
  const ws = [...row.items].map(c => (c === '.' ? DOT : DASH));
  let x = 512 - (ws.reduce((s, w) => s + w, 0) + GAP * (ws.length - 1)) / 2;
  for (const w of ws) { pills.push({ cx: x + w / 2, cy: row.y, hw: w / 2, hh: H / 2, a: row.a }); x += w + GAP; }
}

const stops = [[0, [255, 186, 66]], [0.5, [255, 84, 118]], [1, [112, 52, 235]]];
const grad = t => {
  for (let i = 1; i < stops.length; i++) {
    if (t <= stops[i][0]) {
      const [t0, c0] = stops[i - 1], [t1, c1] = stops[i], u = (t - t0) / (t1 - t0);
      return c0.map((v, k) => mix(v, c1[k], u));
    }
  }
  return stops[2][1];
};

function render(S, full) {
  const k = 1024 / S, px = Buffer.alloc(S * S * 4);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const x = (i + 0.5) * k, y = (j + 0.5) * k;
    let c = grad(clamp((x + y) / 2048));
    const g = clamp(1 - Math.hypot(x - 240, y - 170) / 760);
    c = c.map(v => mix(v, 255, 0.3 * g * g));
    const s = smooth(520, 1100, y);
    c = c.map(v => v * (1 - 0.16 * s));
    let sh = 0;
    for (const p of pills) sh = Math.max(sh, 0.34 * p.a * (1 - smooth(-30, 54, box(x, y - 24, p.cx, p.cy, p.hw, p.hh, p.hh))));
    c = [mix(c[0], 54, sh), mix(c[1], 8, sh), mix(c[2], 92, sh)];
    for (const p of pills) {
      const cov = clamp(0.5 - box(x, y, p.cx, p.cy, p.hw, p.hh, p.hh) / k) * p.a;
      if (cov <= 0) continue;
      const t = clamp((y - (p.cy - p.hh)) / (2 * p.hh));
      const f = [255, mix(255, 228, t), mix(255, 208, t)];
      c = c.map((v, n) => mix(v, f[n], cov));
    }
    const alpha = full ? 1 : clamp(0.5 - box(x, y, 512, 512, 512, 512, 232) / k);
    const o = (j * S + i) * 4;
    px[o] = Math.round(c[0]); px[o + 1] = Math.round(c[1]); px[o + 2] = Math.round(c[2]); px[o + 3] = Math.round(alpha * 255);
  }
  return px;
}

const crcT = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = b => { let c = 0xffffffff; for (const v of b) c = crcT[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (t, d) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(d.length);
  const td = Buffer.concat([Buffer.from(t), d]);
  const cr = Buffer.alloc(4); cr.writeUInt32BE(crc(td));
  return Buffer.concat([len, td, cr]);
};
const png = (S, px) => {
  const row = S * 4 + 1, raw = Buffer.alloc(row * S);
  for (let y = 0; y < S; y++) px.copy(raw, y * row + 1, y * S * 4, (y + 1) * S * 4);
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(S, 0); ihdr.writeUInt32BE(S, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
};

const targets = [72, 96, 128, 144, 152, 192, 384, 512].map(s => [`public/icons/icon-${s}.png`, s, false]);
targets.push(['public/icons/maskable-192.png', 192, true], ['public/icons/maskable-512.png', 512, true],
  ['public/apple-touch-icon.png', 180, true], ['public/favicon.png', 64, false]);
for (const [f, s, full] of targets) { fs.writeFileSync(f, png(s, render(s, full))); console.log('wrote', f); }
