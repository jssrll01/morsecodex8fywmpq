export const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = (n) => String(n).padStart(2, '0');
export const toKey = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
export const todayKey = () => toKey(new Date());
export function fromKey(k) { const [y, m, d] = String(k).split('-').map(Number); return new Date(y, m - 1, d); }
export const dayDiff = (a, b) => Math.round((fromKey(a) - fromKey(b)) / 86400000);

export function formatBytes(n) {
  if (n < 1024) return n + ' B';
  if (n < 1048576) return (n / 1024).toFixed(1) + ' KB';
  return (n / 1048576).toFixed(2) + ' MB';
}

export function formatDateTime(ts) {
  return new Date(ts).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export function formatDuration(ms) {
  const s = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(s / 60);
  return m ? m + 'm ' + (s % 60) + 's' : s + 's';
}

export function motionMs(ms) {
  const s = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--motion-scale'));
  return ms * (Number.isNaN(s) ? 1 : s) + 10;
}

export const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];
