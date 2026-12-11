export async function copyText(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); return true; }
  } catch (e) { /* fall back */ }
  try {
    const t = document.createElement('textarea');
    t.value = text;
    t.style.position = 'fixed';
    t.style.opacity = '0';
    document.body.appendChild(t);
    t.select();
    const ok = document.execCommand('copy');
    t.remove();
    return ok;
  } catch (e) { return false; }
}

export async function pasteText() {
  try {
    if (navigator.clipboard && navigator.clipboard.readText) return await navigator.clipboard.readText();
  } catch (e) { /* denied */ }
  return null;
}

export async function shareText(text, title = 'Morse Codex') {
  if (navigator.share) {
    try { await navigator.share({ title, text }); return 'shared'; } catch (e) { return 'cancelled'; }
  }
  return (await copyText(text)) ? 'copied' : 'failed';
}
