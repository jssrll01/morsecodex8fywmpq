import { useEffect, useRef, useState } from 'react';
import { motionMs } from '../../utils/format.js';

export default function Counter({ value, duration = 700, format, className = '' }) {
  const [shown, setShown] = useState(value);
  const cur = useRef(value);
  const raf = useRef(0);

  useEffect(() => {
    if (document.documentElement.dataset.motion === 'off' || cur.current === value) {
      cur.current = value;
      setShown(value);
      return undefined;
    }
    const from = cur.current;
    const start = performance.now();
    const d = Math.max(60, motionMs(duration));
    const step = (t) => {
      const p = Math.min(1, (t - start) / d);
      const e = 1 - Math.pow(1 - p, 3);
      cur.current = from + (value - from) * e;
      setShown(cur.current);
      if (p < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [value, duration]);

  const f = format || ((n) => Math.round(n).toLocaleString());
  return <span className={'counter mono ' + className}>{f(shown)}</span>;
}
