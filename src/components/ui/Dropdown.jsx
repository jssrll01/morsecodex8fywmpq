import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';
import usePopover from '../../hooks/usePopover.js';

export default function Dropdown({ value, options, onChange, label, placeholder = 'Select', disabled = false, icon: Icon }) {
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(-1);
  const anchor = useRef(null);
  const close = useCallback(() => setOpen(false), []);
  const { pos, menuRef } = usePopover({ open, onClose: close, anchorRef: anchor, height: Math.min(288, options.length * 46 + 12) });
  const idx = options.findIndex((o) => o.value === value);
  const sel = options[idx];

  const openMenu = () => { setHi(idx >= 0 ? idx : 0); setOpen(true); };
  const pick = (o) => { onChange(o.value); setOpen(false); if (anchor.current) anchor.current.focus(); };

  const onKey = (e) => {
    if (disabled) return;
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); openMenu(); return; }
    if (!open) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setHi((h) => Math.min(options.length - 1, h + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => Math.max(0, h - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); if (options[hi]) pick(options[hi]); }
  };

  useEffect(() => {
    if (open && menuRef.current) {
      const el = menuRef.current.querySelector('[data-hi="true"]');
      if (el) el.scrollIntoView({ block: 'nearest' });
    }
  }, [hi, open, menuRef]);

  return (
    <div className="dd">
      {label && <span className="dd-label">{label}</span>}
      <button
        ref={anchor}
        type="button"
        className={'dd-btn' + (open ? ' open' : '')}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label || placeholder}
        disabled={disabled}
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={onKey}
      >
        {Icon && <Icon size={18} aria-hidden="true" />}
        <span className={'dd-value' + (sel ? '' : ' ph')}>{sel ? sel.label : placeholder}</span>
        <ChevronDown size={18} className="dd-chev" aria-hidden="true" />
      </button>
      {open && pos && createPortal(
        <div
          ref={menuRef}
          role="listbox"
          className={'dd-menu' + (pos.up ? ' up' : '')}
          style={{ left: pos.left, width: pos.width, top: pos.top, bottom: pos.bottom, maxHeight: pos.maxHeight }}
        >
          {options.map((o, i) => (
            <button
              key={o.value}
              type="button"
              role="option"
              tabIndex={-1}
              aria-selected={o.value === value}
              data-hi={i === hi ? 'true' : 'false'}
              className={'dd-opt' + (o.value === value ? ' sel' : '') + (i === hi ? ' hi' : '')}
              onMouseEnter={() => setHi(i)}
              onClick={() => pick(o)}
            >
              <span className="dd-opt-tx">{o.label}</span>
              {o.value === value && <Check size={16} aria-hidden="true" />}
            </button>
          ))}
        </div>,
        document.body
      )}
    </div>
  );
}
