import { memo } from 'react';

function Slider({ value, min = 0, max = 100, step = 1, onChange, label, format, unit = '', disabled = false }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className={'slider' + (disabled ? ' is-disabled' : '')}>
      <div className="slider-top">
        <span>{label}</span>
        <b className="mono">{format ? format(value) : value}{unit}</b>
      </div>
      <input
        type="range"
        className="slider-input"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ '--pct': pct + '%' }}
      />
    </div>
  );
}

export default memo(Slider);
