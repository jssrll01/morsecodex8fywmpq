export function installProtections() {
  const passive = { passive: false };
  const isField = (t) => !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);

  document.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('selectstart', (e) => { if (!isField(e.target)) e.preventDefault(); });
  document.addEventListener('dragstart', (e) => e.preventDefault());

  document.addEventListener('keydown', (e) => {
    const c = e.code;
    const ctrl = e.ctrlKey || e.metaKey;
    const devtools =
      c === 'F12' ||
      (ctrl && e.shiftKey && (c === 'KeyI' || c === 'KeyJ' || c === 'KeyC' || c === 'KeyK')) ||
      (ctrl && !e.shiftKey && (c === 'KeyU' || c === 'KeyS')) ||
      (e.metaKey && e.altKey && (c === 'KeyI' || c === 'KeyJ' || c === 'KeyU' || c === 'KeyC'));
    const zoom = ctrl && (c === 'Equal' || c === 'Minus' || c === 'Digit0' || c === 'NumpadAdd' || c === 'NumpadSubtract' || c === 'Numpad0');
    if (devtools || zoom) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  ['gesturestart', 'gesturechange', 'gestureend'].forEach((n) => document.addEventListener(n, (e) => e.preventDefault(), passive));
  document.addEventListener('touchmove', (e) => { if (e.touches.length > 1 || (e.scale && e.scale !== 1)) e.preventDefault(); }, passive);
  document.addEventListener('wheel', (e) => { if (e.ctrlKey) e.preventDefault(); }, passive);
}
