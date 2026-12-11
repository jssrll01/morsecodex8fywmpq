import { useEffect, useState } from 'react';

export default function Reveal({ text, speed = 26, cursor = true, className = '', onDone }) {
  const [n, setN] = useState(0);

  useEffect(() => {
    if (document.documentElement.dataset.motion === 'off') { setN(text.length); if (onDone) onDone(); return undefined; }
    setN(0);
    let i = 0;
    const chunk = Math.max(1, Math.ceil(text.length / 90));
    const id = setInterval(() => {
      i += chunk;
      setN(Math.min(i, text.length));
      if (i >= text.length) { clearInterval(id); if (onDone) onDone(); }
    }, speed);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, speed]);

  return (
    <span className={'reveal mono ' + className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{text.slice(0, n)}</span>
      {cursor && n < text.length && <i className="reveal-caret" aria-hidden="true" />}
    </span>
  );
}
