import { read, write, emit } from './storage.js';
import { uid } from './format.js';

const MAX = 300;

export function pushHistory({ dir, text, title, code }) {
  const clean = String(text || '').trim();
  if (!clean || !code) return false;
  const list = read('history', []);
  if (list[0] && list[0].text === clean && list[0].dir === dir) return false;
  const next = [{ id: uid(), ts: Date.now(), dir, text: clean, title: title || clean, code, pinned: false }, ...list];
  for (let i = next.length - 1; i >= 0 && next.length > MAX; i--) {
    if (!next[i].pinned) next.splice(i, 1);
  }
  write('history', next);
  emit('history');
  return true;
}
