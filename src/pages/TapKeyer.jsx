import { useEffect, useMemo, useRef, useState } from 'react';
import { Copy, Delete, Eraser, Radio, Save, Slash } from 'lucide-react';
import Page from '../components/layout/Page.jsx';
import Segmented from '../components/ui/Segmented.jsx';
import Slider from '../components/ui/Slider.jsx';
import Button from '../components/ui/Button.jsx';
import Counter from '../components/ui/Counter.jsx';
import { Signal } from '../components/ui/Signal.jsx';
import FlashOverlay from '../components/ui/FlashOverlay.jsx';
import MorseView from '../components/morse/MorseView.jsx';
import PlayerBar from '../components/morse/PlayerBar.jsx';
import AudioPanel from '../components/morse/AudioPanel.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import usePlayer from '../hooks/usePlayer.js';
import useStats from '../hooks/useStats.js';
import { ToneKey, beep } from '../utils/audio.js';
import { decode, formatCode } from '../utils/morse.js';
import { groupWords } from '../utils/groups.js';
import { pushHistory } from '../utils/history.js';
import { copyText } from '../utils/clipboard.js';
import { tap } from '../utils/haptics.js';

const MODES = [{ value: 'key', label: 'Straight key' }, { value: 'pads', label: 'Dot and dash pads' }];

export default function TapKeyer() {
  const { settings, update } = useSettings();
  const toast = useToast();
  const { bump } = useStats();
  const pl = usePlayer();
  const tone = useRef(null);
  if (!tone.current) tone.current = new ToneKey();
  const [mode, setMode] = useState('key');
  const [tokens, setTokens] = useState([]);
  const [cur, setCur] = useState('');
  const [isDown, setIsDown] = useState(false);
  const [last, setLast] = useState({ ms: 0, sym: '' });
  const [audio, setAudio] = useState(false);
  const refs = useRef({ cur: '', down: false, t0: 0, tl: 0, tw: 0, unit: 80 });
  const r = refs.current;
  r.unit = 1200 / settings.keyerWpm;

  const clearTimers = () => { clearTimeout(r.tl); clearTimeout(r.tw); };
  const commit = () => {
    const p = r.cur;
    if (!p) return;
    r.cur = '';
    setCur('');
    setTokens((t) => [...t, p]);
    bump('tapChars');
  };
  const wordGap = () => setTokens((t) => (t.length && t[t.length - 1] !== '/' ? [...t, '/'] : t));
  const schedule = (extra = 0) => {
    clearTimers();
    r.tl = setTimeout(commit, extra + r.unit * 2.6);
    r.tw = setTimeout(wordGap, extra + r.unit * 6.5);
  };
  const addSym = (s) => { if (r.cur.length >= 9) return; r.cur += s; setCur(r.cur); };

  const press = () => {
    if (r.down) return;
    r.down = true;
    clearTimers();
    r.t0 = performance.now();
    setIsDown(true);
    tap(8);
    if (settings.soundOn) tone.current.down(settings);
  };
  const release = () => {
    if (!r.down) return;
    r.down = false;
    setIsDown(false);
    tone.current.up();
    const ms = performance.now() - r.t0;
    const sym = ms < r.unit * 2 ? '.' : '-';
    setLast({ ms: Math.round(ms), sym });
    addSym(sym);
    schedule();
  };
  const pad = (sym) => {
    clearTimers();
    const ms = sym === '.' ? r.unit : r.unit * 3;
    if (settings.soundOn) beep(settings, ms);
    tap(Math.round(ms));
    setLast({ ms: Math.round(ms), sym });
    addSym(sym);
    schedule(ms);
  };

  const api = useRef({});
  api.current = { press, release, pad, mode };
  useEffect(() => {
    const field = (t) => t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA');
    const dn = (e) => {
      if (e.repeat || field(e.target)) return;
      const a = api.current;
      if (a.mode === 'key' && e.code === 'Space') { e.preventDefault(); a.press(); }
      else if (a.mode === 'pads' && e.code === 'KeyZ') a.pad('.');
      else if (a.mode === 'pads' && e.code === 'KeyX') a.pad('-');
    };
    const up = (e) => { if (e.code === 'Space' && api.current.mode === 'key') { e.preventDefault(); api.current.release(); } };
    window.addEventListener('keydown', dn);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', dn);
      window.removeEventListener('keyup', up);
      clearTimeout(r.tl);
      clearTimeout(r.tw);
      tone.current.up();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const morse = tokens.join(' ');
  const dec = useMemo(() => decode(morse, { alphabet: settings.alphabet, prosigns: settings.prosignsPreferred }), [morse, settings.alphabet, settings.prosignsPreferred]);
  const words = useMemo(() => groupWords(dec.letters, dec.code), [dec]);
  const partial = cur ? decode(cur, { alphabet: settings.alphabet }).text : '';

  const back = () => {
    if (r.cur) { r.cur = r.cur.slice(0, -1); setCur(r.cur); } else setTokens((t) => t.slice(0, -1));
  };
  const clear = () => { clearTimers(); r.cur = ''; setCur(''); setTokens([]); pl.stop(); };
  const space = () => { clearTimers(); commit(); wordGap(); };
  const save = () => {
    if (!dec.code) return;
    pushHistory({ dir: 'morse', text: dec.code, title: dec.text, code: dec.code });
    toast.success('Saved to history');
  };

  return (
    <Page title="Tap Keyer" subtitle="Key Morse by hand and decode it live" icon={Radio}>
      <Segmented label="Keyer mode" value={mode} options={MODES} onChange={setMode} />

      {mode === 'key' ? (
        <button
          type="button"
          className={'key-btn' + (isDown ? ' down' : '')}
          aria-label="Telegraph key. Press and hold, or hold the space bar"
          onPointerDown={(e) => { e.preventDefault(); try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } press(); }}
          onPointerUp={release}
          onPointerCancel={release}
        >
          <Radio size={40} aria-hidden="true" />
          <span>{isDown ? 'Sending' : 'Tap or hold'}</span>
        </button>
      ) : (
        <div className="pads">
          <button type="button" className="key-btn" aria-label="Dot" onPointerDown={(e) => { e.preventDefault(); pad('.'); }}><span className="fc-big">.</span><span>Dot (Z)</span></button>
          <button type="button" className="key-btn" aria-label="Dash" onPointerDown={(e) => { e.preventDefault(); pad('-'); }}><span className="fc-big">-</span><span>Dash (X)</span></button>
        </div>
      )}

      <div className="card stack">
        <div className="field-top">
          <label>Decoded</label>
          <span className="hint mono">Last: <Counter value={last.ms} /> ms{last.sym ? (last.sym === '.' ? ' dot' : ' dash') : ''}</span>
        </div>
        <p className="out-text">{dec.text}<span className="partial">{partial}</span>{!dec.text && !partial && <span className="hint">Start keying</span>}</p>
        <div className="cur-sig">{cur && <Signal key={cur} pattern={cur} />}</div>
        {words.length > 0 && <MorseView words={words} active={pl.letter} settings={settings} />}
        <div className="row-btns">
          <Button variant="secondary" size="sm" icon={Slash} onClick={space}>Word space</Button>
          <Button variant="secondary" size="sm" icon={Delete} disabled={!cur && !tokens.length} onClick={back}>Undo</Button>
          <Button variant="secondary" size="sm" icon={Eraser} disabled={!cur && !tokens.length} onClick={clear}>Clear</Button>
        </div>
        <div className="row-btns">
          <Button variant="secondary" size="sm" icon={Copy} disabled={!dec.text} onClick={async () => { toast[(await copyText(dec.text)) ? 'success' : 'error']('Copy'); }}>Copy text</Button>
          <Button variant="secondary" size="sm" icon={Copy} disabled={!dec.code} onClick={async () => { toast[(await copyText(formatCode(dec.code, settings))) ? 'success' : 'error']('Copy'); }}>Copy Morse</Button>
          <Button variant="secondary" size="sm" icon={Save} disabled={!dec.code} onClick={save}>Save</Button>
        </div>
      </div>

      <div className="card stack">
        <Slider label="Keyer speed" value={settings.keyerWpm} min={5} max={30} unit=" WPM" onChange={(v) => update({ keyerWpm: v })} />
        <p className="hint">Press shorter than {Math.round(r.unit * 2)} ms is a dot, longer is a dash. Pause to end a letter or word. Space bar works as the key.</p>
      </div>

      <div className="card stack">
        <div className="field-top"><label>Play back</label></div>
        <PlayerBar pl={pl} code={dec.code} disabled={!dec.code} onOpenAudio={() => setAudio(true)} />
      </div>

      <AudioPanel open={audio} onClose={() => setAudio(false)} />
      <FlashOverlay on={settings.flashOn && (pl.on || isDown)} />
    </Page>
  );
}
