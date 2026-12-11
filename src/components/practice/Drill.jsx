import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Volume2, X } from 'lucide-react';
import usePlayer from '../../hooks/usePlayer.js';
import { useSettings } from '../../context/SettingsContext.jsx';
import { encode, formatCode } from '../../utils/morse.js';
import { tap } from '../../utils/haptics.js';
import Button from '../ui/Button.jsx';
import Counter from '../ui/Counter.jsx';
import { Signal } from '../ui/Signal.jsx';
import { TextInput } from '../ui/Field.jsx';

export default function Drill({ items, mode, wpm: wpm0, adaptive = false, onFinish }) {
  const { settings } = useSettings();
  const pl = usePlayer();
  const inp = useRef(null);
  const [i, setI] = useState(0);
  const [ans, setAns] = useState('');
  const [res, setRes] = useState(null);
  const [wpm, setWpm] = useState(wpm0);
  const [sc, setSc] = useState({ c: 0, n: 0, best: 0 });
  const item = items[i];
  const code = useMemo(() => encode(item, { alphabet: settings.alphabet }).code, [item, settings.alphabet]);

  useEffect(() => {
    if (inp.current) inp.current.focus();
    if (mode !== 'listen') return undefined;
    const t = setTimeout(() => pl.play(code, settings, { wpm }), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i]);

  const check = () => {
    if (res || !ans.trim()) return;
    pl.stop();
    const ok = ans.trim().toUpperCase().replace(/\s+/g, ' ') === item;
    setRes(ok ? 'ok' : 'bad');
    setSc((s) => ({ c: s.c + (ok ? 1 : 0), n: s.n + 1, best: ok ? Math.max(s.best, wpm) : s.best }));
    if (adaptive) setWpm((w) => Math.max(5, Math.min(40, w + (ok ? 1 : -1))));
    tap(ok ? 12 : 30);
  };

  const next = () => {
    if (i + 1 >= items.length) { onFinish({ correct: sc.c, total: sc.n, wpm: sc.best, finalWpm: wpm }); return; }
    setI(i + 1);
    setAns('');
    setRes(null);
  };

  const onKey = (e) => { if (e.key === 'Enter') { e.preventDefault(); if (res) next(); else check(); } };

  return (
    <div className="stack">
      <div className="drill-top">
        <span className="mono">{i + 1} / {items.length}</span>
        {adaptive && <span className="mono"><Counter value={wpm} /> WPM</span>}
        <span>Correct <Counter value={sc.c} /></span>
      </div>
      <div className="drill-bar"><i style={{ transform: 'scaleX(' + (i + (res ? 1 : 0)) / items.length + ')' }} /></div>
      <div className="card drill-card">
        {mode === 'listen' ? (
          <>
            <Signal key={i + pl.status} pattern={pl.status === 'playing' ? '.-.-.' : '...'} live={pl.status === 'playing'} />
            <Button variant="secondary" icon={Volume2} onClick={() => pl.play(code, settings, { wpm })}>Play again</Button>
          </>
        ) : (
          <p className="drill-code mono">{formatCode(code, settings)}</p>
        )}
        {res && (
          <div className={'drill-res ' + res}>
            {res === 'ok' ? <Check size={26} aria-hidden="true" /> : <X size={26} aria-hidden="true" />}
            <span>{item}</span>
            <small className="mono">{formatCode(code, settings)}</small>
          </div>
        )}
      </div>
      <TextInput ref={inp} label="Your answer" value={ans} onChange={setAns} onKeyDown={onKey} readOnly={!!res} placeholder={mode === 'listen' ? 'Type what you heard' : 'Type the decoded text'} autoComplete="off" />
      {res ? (
        <Button size="lg" iconRight={ArrowRight} onClick={next}>{i + 1 >= items.length ? 'Finish' : 'Next'}</Button>
      ) : (
        <Button size="lg" icon={Check} disabled={!ans.trim()} onClick={check}>Check</Button>
      )}
    </div>
  );
}
