import { useCallback, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import usePopover from '../../hooks/usePopover.js';
import { fromKey, toKey, todayKey } from '../../utils/format.js';

const WEEK = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

export default function DatePicker({ value, onChange, placeholder = 'Pick a date', min, max, clearable = true, label }) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(() => { const d = value ? fromKey(value) : new Date(); return { y: d.getFullYear(), m: d.getMonth() }; });
  const anchor = useRef(null);
  const close = useCallback(() => setOpen(false), []);
  const { pos, menuRef } = usePopover({ open, onClose: close, anchorRef: anchor, height: 380, width: 304 });

  const openMenu = () => {
    const d = value ? fromKey(value) : new Date();
    setView({ y: d.getFullYear(), m: d.getMonth() });
    setOpen(true);
  };
  const shift = (n) => setView((v) => { const d = new Date(v.y, v.m + n, 1); return { y: d.getFullYear(), m: d.getMonth() }; });
  const choose = (k) => { onChange(k); setOpen(false); };

  const first = new Date(view.y, view.m, 1);
  const lead = (first.getDay() + 6) % 7;
  const dim = new Date(view.y, view.m + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < lead; i++) cells.push(null);
  for (let d = 1; d <= dim; d++) cells.push(d);
  const today = todayKey();
  const text = value ? fromKey(value).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '';

  return (
    <div className="dd">
      {label && <span className="dd-label">{label}</span>}
      <div className="dp-wrap">
        <button
          ref={anchor}
          type="button"
          className={'dd-btn' + (open ? ' open' : '')}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={label || placeholder}
          onClick={() => (open ? close() : openMenu())}
        >
          <Calendar size={18} aria-hidden="true" />
          <span className={'dd-value' + (value ? '' : ' ph')}>{value ? text : placeholder}</span>
        </button>
        {clearable && value && (
          <button type="button" className="dp-clear" aria-label="Clear date" onClick={() => onChange('')}>
            <X size={16} aria-hidden="true" />
          </button>
        )}
      </div>
      {open && pos && createPortal(
        <div
          ref={menuRef}
          role="dialog"
          aria-label="Choose date"
          className={'dd-menu dp-menu' + (pos.up ? ' up' : '')}
          style={{ left: pos.left, width: pos.width, top: pos.top, bottom: pos.bottom, maxHeight: 'none' }}
        >
          <div className="dp-head">
            <button type="button" className="icon-btn" aria-label="Previous month" onClick={() => shift(-1)}><ChevronLeft size={18} /></button>
            <b>{first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</b>
            <button type="button" className="icon-btn" aria-label="Next month" onClick={() => shift(1)}><ChevronRight size={18} /></button>
          </div>
          <div className="dp-grid dp-week">{WEEK.map((w) => <span key={w}>{w}</span>)}</div>
          <div className="dp-grid">
            {cells.map((d, i) => {
              if (!d) return <span key={'e' + i} />;
              const k = toKey(new Date(view.y, view.m, d));
              const off = (min && k < min) || (max && k > max);
              return (
                <button
                  key={k}
                  type="button"
                  disabled={off}
                  className={'dp-day' + (k === value ? ' sel' : '') + (k === today ? ' today' : '')}
                  aria-label={fromKey(k).toLocaleDateString(undefined, { dateStyle: 'full' })}
                  aria-pressed={k === value}
                  onClick={() => choose(k)}
                >
                  {d}
                </button>
              );
            })}
          </div>
          <div className="dp-foot">
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => choose(today)}>Today</button>
            {clearable && <button type="button" className="btn btn-ghost btn-sm" onClick={() => choose('')}>Clear</button>}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
