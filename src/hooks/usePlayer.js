import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MorsePlayer } from '../utils/audio.js';
import { buildEvents, timing } from '../utils/morse.js';

const IDLE = { status: 'idle', letter: -1, on: false, progress: 0, sym: null };

export default function usePlayer() {
  const ref = useRef(null);
  if (!ref.current) ref.current = new MorsePlayer();
  const keyRef = useRef('');
  const [s, setS] = useState(IDLE);

  const cbs = useMemo(() => ({
    onState: (status) => setS((v) => ({ ...v, status })),
    onTick: (e) => setS((v) => ({ ...v, letter: e ? e.letter : -1, on: !!(e && e.on), sym: e && e.on ? e.sym : null })),
    onProgress: (p) => setS((v) => (Math.abs(v.progress - p) < 0.004 ? v : { ...v, progress: p })),
    onEnd: () => setS(IDLE)
  }), []);

  useEffect(() => () => ref.current.stop(true), []);

  const play = useCallback((code, st, over = {}) => {
    const tm = timing(over.wpm == null ? st.wpm : over.wpm, st.farnsworthOn ? st.farnsworth : 0);
    const { events, total } = buildEvents(code, tm);
    ref.current.load(events, total, {
      sound: st.soundOn,
      frequency: st.frequency,
      volume: st.volume,
      waveform: st.waveform,
      vibrate: st.hapticsOn,
      loop: st.loop,
      ...(over.opts || {})
    }, cbs);
    keyRef.current = code;
    ref.current.play();
  }, [cbs]);

  const toggle = useCallback((code, st, over) => {
    const p = ref.current;
    if (p.status === 'playing') p.pause();
    else if (p.status === 'paused' && keyRef.current === code) p.play();
    else play(code, st, over);
  }, [play]);

  const stop = useCallback(() => { ref.current.stop(); }, []);
  const setOpts = useCallback((o) => { ref.current.opts = { ...ref.current.opts, ...o }; }, []);

  return { ...s, play, toggle, stop, setOpts, player: ref.current };
}
