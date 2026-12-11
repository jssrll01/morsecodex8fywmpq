import { forwardRef, useId } from 'react';
import { Search, X } from 'lucide-react';

export const TextArea = forwardRef(function TextArea(
  { label, value, onChange, placeholder, rows = 4, max, mono = false, readOnly = false, actions, error, id, className = '', ...rest }, ref
) {
  const auto = useId();
  const fid = id || auto;
  return (
    <div className={'field' + (error ? ' has-error' : '')}>
      {(label || actions) && (
        <div className="field-top">
          {label && <label htmlFor={fid}>{label}</label>}
          <div className="field-actions">{actions}</div>
        </div>
      )}
      <textarea
        ref={ref}
        id={fid}
        rows={rows}
        value={value}
        readOnly={readOnly}
        maxLength={max}
        placeholder={placeholder}
        spellCheck="false"
        autoCapitalize="off"
        autoCorrect="off"
        className={'input' + (mono ? ' mono' : '') + (className ? ' ' + className : '')}
        onChange={(e) => onChange && onChange(e.target.value)}
        {...rest}
      />
      {(error || max) && (
        <div className="field-foot">
          <span className="field-err">{error}</span>
          {max && <span className="mono">{value.length}/{max}</span>}
        </div>
      )}
    </div>
  );
});

export const TextInput = forwardRef(function TextInput({ label, value, onChange, placeholder, id, className = '', ...rest }, ref) {
  const auto = useId();
  const fid = id || auto;
  return (
    <div className="field">
      {label && <div className="field-top"><label htmlFor={fid}>{label}</label></div>}
      <input
        ref={ref}
        id={fid}
        value={value}
        placeholder={placeholder}
        spellCheck="false"
        autoCapitalize="off"
        autoCorrect="off"
        className={'input input-line' + (className ? ' ' + className : '')}
        onChange={(e) => onChange && onChange(e.target.value)}
        {...rest}
      />
    </div>
  );
});

export function SearchInput({ value, onChange, placeholder = 'Search' }) {
  return (
    <div className="search">
      <Search size={18} aria-hidden="true" />
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        aria-label={placeholder}
        spellCheck="false"
        autoCapitalize="off"
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button type="button" className="icon-btn" aria-label="Clear search" onClick={() => onChange('')}><X size={16} /></button>
      )}
    </div>
  );
}

export function SettingRow({ icon: Icon, label, hint, children, stack = false }) {
  return (
    <div className={'row' + (stack ? ' stack' : '')}>
      <div className="row-main">
        {Icon && <span className="row-ic"><Icon size={19} aria-hidden="true" /></span>}
        <div className="row-tx">
          <div className="row-lb">{label}</div>
          {hint && <div className="row-hint">{hint}</div>}
        </div>
      </div>
      {children && <div className="row-ctl">{children}</div>}
    </div>
  );
}

export function Section({ title, children, flush = false }) {
  return (
    <section className="section">
      {title && <h2 className="section-title">{title}</h2>}
      <div className={'card list' + (flush ? ' flush' : '')}>{children}</div>
    </section>
  );
}
