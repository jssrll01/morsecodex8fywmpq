import { downloadFile } from './files.js';

function wrap(ctx, text, max) {
  const lines = [];
  let line = '';
  String(text).split(' ').forEach((w) => {
    const t = line ? line + ' ' + w : w;
    if (ctx.measureText(t).width > max && line) { lines.push(line); line = w; } else line = t;
  });
  if (line) lines.push(line);
  return lines;
}

export async function exportImage({ text, code }) {
  try { await document.fonts.ready; } catch (e) { /* ignore */ }
  const cs = getComputedStyle(document.documentElement);
  const a1 = cs.getPropertyValue('--accent-1').trim() || '#ffc247';
  const a2 = cs.getPropertyValue('--accent-2').trim() || '#f0600f';
  const W = 1080;
  const pad = 72;
  const mono = '"JetBrains Mono Variable","JetBrains Mono",monospace';
  const sans = '"Space Grotesk Variable","Space Grotesk",sans-serif';
  const probe = document.createElement('canvas').getContext('2d');
  probe.font = '700 52px ' + sans;
  const tl = wrap(probe, text, W - pad * 2).slice(0, 12);
  probe.font = '500 40px ' + mono;
  const cl = wrap(probe, code, W - pad * 2).slice(0, 18);
  const H = pad + 90 + tl.length * 68 + 40 + cl.length * 58 + 90;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0f0e0c';
  ctx.fillRect(0, 0, W, H);
  const g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, a1);
  g.addColorStop(1, a2);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 14);
  ctx.textBaseline = 'top';
  ctx.font = '700 34px ' + sans;
  ctx.fillStyle = a1;
  ctx.fillText('Morse Codex', pad, pad);
  let y = pad + 90;
  ctx.font = '700 52px ' + sans;
  ctx.fillStyle = '#f4efe6';
  tl.forEach((l) => { ctx.fillText(l, pad, y); y += 68; });
  y += 40;
  ctx.font = '500 40px ' + mono;
  ctx.fillStyle = a1;
  cl.forEach((l) => { ctx.fillText(l, pad, y); y += 58; });
  const blob = await new Promise((res) => c.toBlob(res, 'image/png'));
  if (!blob) return false;
  downloadFile('morse-codex.png', blob);
  return true;
}
