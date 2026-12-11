export function groupWords(letters, code) {
  const sizes = String(code || '')
    .split(' / ')
    .map((w) => w.trim())
    .filter(Boolean)
    .map((w) => w.split(' ').filter(Boolean).length);
  const out = [];
  let k = 0;
  sizes.forEach((n) => { out.push(letters.slice(k, k + n)); k += n; });
  return out;
}
