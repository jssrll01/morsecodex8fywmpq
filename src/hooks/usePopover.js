import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

export default function usePopover({ open, onClose, anchorRef, height = 280, width }) {
  const menuRef = useRef(null);
  const [pos, setPos] = useState(null);

  const place = useCallback(() => {
    const a = anchorRef.current;
    if (!a) return;
    const r = a.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const w = Math.min(width || r.width, vw - 16);
    const left = Math.max(8, Math.min(r.left, vw - w - 8));
    const below = vh - r.bottom - 12;
    const above = r.top - 12;
    const up = below < height && above > below;
    setPos({
      left,
      width: w,
      top: up ? 'auto' : r.bottom + 6,
      bottom: up ? vh - r.top + 6 : 'auto',
      maxHeight: Math.max(160, Math.min(height, up ? above : below)),
      up
    });
  }, [anchorRef, height, width]);

  useLayoutEffect(() => {
    if (open) place();
    else setPos(null);
  }, [open, place]);

  useEffect(() => {
    if (!open) return undefined;
    const inside = (t) => (anchorRef.current && anchorRef.current.contains(t)) || (menuRef.current && menuRef.current.contains(t));
    const down = (e) => { if (!inside(e.target)) onClose(); };
    const key = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } };
    const scroll = (e) => { if (!(menuRef.current && menuRef.current.contains(e.target))) onClose(); };
    document.addEventListener('pointerdown', down);
    document.addEventListener('keydown', key);
    window.addEventListener('resize', onClose);
    window.addEventListener('scroll', scroll, true);
    return () => {
      document.removeEventListener('pointerdown', down);
      document.removeEventListener('keydown', key);
      window.removeEventListener('resize', onClose);
      window.removeEventListener('scroll', scroll, true);
    };
  }, [open, onClose, anchorRef]);

  return { pos, menuRef };
}
