import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'public', 'icons');
fs.mkdirSync(outDir, { recursive: true });

const C1 = [255, 194, 71];
const C2 = [240, 96, 15];
const INK = [27, 17, 9];
// Mark: row 1 = dot + dash, row 2 = dash + dot (telegraph tape)
const SHAPES = [
  [0.20, 0.33, 0.32, 0.45],
  [0.44, 0.33, 0.80, 0.45],
  [0.20, 0.55, 0.56, 0.67],
  [0.68, 0.55, 0.80, 0.67]
];

const crcTable = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const t = Buffer.from(type);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([t, data])));
  return Buffer.concat([len, t, data, crc]);
}

function encodePng(w, h, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const stride = w * 4;
  const raw = Buffer.alloc((stride + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (stride + 1)] = 0;
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

function inRR(x, y, x0, y0, x1, y1, r) {
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  const cx = Math.min(Math.max(x, x0 + r), x1 - r);
  const cy = Math.min(Math.max(y, y0 + r), y1 - r);
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy <= r * r;
}

function render(size, { maskable = false, scale = 1, radius = 0.22 } = {}) {
  const buf = Buffer.alloc(size * size * 4);
  const SS = 3;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const u = (x + (sx + 0.5) / SS) / size;
          const v = (y + (sy + 0.5) / SS) / size;
          let col = null;
          if (maskable || inRR(u, v, 0, 0, 1, 1, radius)) {
            const t = (u + v) / 2;
            col = [C1[0] + (C2[0] - C1[0]) * t, C1[1] + (C2[1] - C1[1]) * t, C1[2] + (C2[2] - C1[2]) * t];
            const mu = (u - 0.5) / scale + 0.5;
            const mv = (v - 0.5) / scale + 0.5;
            for (const s of SHAPES) {
              if (inRR(mu, mv, s[0], s[1], s[2], s[3], (s[3] - s[1]) / 2)) { col = INK; break; }
            }
          }
          if (col) { r += col[0]; g += col[1]; b += col[2]; a += 1; }
        }
      }
      const i = (y * size + x) * 4;
      if (a > 0) {
        buf[i] = Math.round(r / a);
        buf[i + 1] = Math.round(g / a);
        buf[i + 2] = Math.round(b / a);
        buf[i + 3] = Math.round((a / (SS * SS)) * 255);
      }
    }
  }
  return encodePng(size, size, buf);
}

for (const s of [72, 96, 128, 144, 152, 192, 384, 512]) {
  fs.writeFileSync(path.join(outDir, 'icon-' + s + '.png'), render(s));
  console.log('icon-' + s + '.png');
}
for (const s of [192, 512]) {
  fs.writeFileSync(path.join(outDir, 'maskable-' + s + '.png'), render(s, { maskable: true, scale: 0.8 }));
  console.log('maskable-' + s + '.png');
}
fs.writeFileSync(path.join(root, 'public', 'apple-touch-icon.png'), render(180, { maskable: true, scale: 0.86 }));
fs.writeFileSync(path.join(root, 'public', 'favicon.png'), render(48));
console.log('apple-touch-icon.png, favicon.png');
