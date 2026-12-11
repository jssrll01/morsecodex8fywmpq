import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import IconButton from './IconButton.jsx';
import { motionMs } from '../../utils/format.js';

let locks = 0;
const FOCUSABLE = 'button:not([disabled]),[href],input:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

export default function Modal({ open, onClose, title, children, footer, variant = 'dialog', size = 'md', dismissible = true }) {
  const [mounted, setMounted] = useState(open);
  const [leaving, setLeaving] = useState(false);
  const panel = useRef(null);

  useEffect(() => {
    if (open) { setMounted(true); setLeaving(false); return undefined; }
    setLeaving(true);
    const t = setTimeout(() => { setMounted(false); setLeaving(false); }, motionMs(240));
    return () => clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!mounted) return undefined;
    locks += 1;
    document.body.classList.add('scroll-lock');
    const prev = document.activeElement;
    const t = setTimeout(() => { if (panel.current) panel.current.focus(); }, 30);
    return () => {
      clearTimeout(t);
      locks -= 1;
      if (locks <= 0) { locks = 0; document.body.classList.remove('scroll-lock'); }
      if (prev && prev.focus) prev.focus();
    };
  }, [mounted]);

  if (!mounted) return null;

  const onKeyDown = (e) => {
    if (e.key === 'Escape' && dismissible) { e.stopPropagation(); onClose(); return; }
    if (e.key === 'Tab' && panel.current) {
      const els = Array.from(panel.current.querySelectorAll(FOCUSABLE));
      if (!els.length) return;
      const a = els[0];
      const b = els[els.length - 1];
      if (e.shiftKey && (document.activeElement === a || document.activeElement === panel.current)) { e.preventDefault(); b.focus(); }
      else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); }
    }
  };

  return createPortal(
    <div className={'modal-root ' + variant + (leaving ? ' leaving' : '')} onKeyDown={onKeyDown}>
      <div className="modal-backdrop" onClick={dismissible ? onClose : undefined} />
      <div ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className={'modal-panel size-' + size}>
        {variant === 'sheet' && <span className="sheet-grip" aria-hidden="true" />}
        {(title || dismissible) && (
          <div className="modal-head">
            <h2>{title}</h2>
            {dismissible && <IconButton icon={X} label="Close" onClick={onClose} />}
          </div>
        )}
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}
