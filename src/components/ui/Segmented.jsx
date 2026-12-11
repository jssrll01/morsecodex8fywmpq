import { memo } from 'react';

function Segmented({ value, options, onChange, label }) {
  const i = Math.max(0, options.findIndex((o) => o.value === value));
  return (
    <div className="seg" role="radiogroup" aria-label={label} style={{ '--n': options.length, '--i': i }}>
      <span className="seg-ind" aria-hidden="true" />
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          className={'seg-opt' + (o.value === value ? ' on' : '')}
          onClick={() => onChange(o.value)}
        >
          {o.icon && <o.icon size={16} aria-hidden="true" />}
          <span>{o.label}</span>
        </button>
      ))}
    </div>
  );
}

export default memo(Segmented);
