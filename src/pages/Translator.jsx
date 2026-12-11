import { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, ClipboardPaste, Copy, Delete, Download, Eraser, Image as ImageIcon, Languages, Share2, Slash, Space, Star, TriangleAlert } from 'lucide-react';
import Page from '../components/layout/Page.jsx';
import Segmented from '../components/ui/Segmented.jsx';
import { TextArea } from '../components/ui/Field.jsx';
import Chip from '../components/ui/Chip.jsx';
import Button from '../components/ui/Button.jsx';
import IconButton from '../components/ui/IconButton.jsx';
import Slider from '../components/ui/Slider.jsx';
import Counter from '../components/ui/Counter.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import FlashOverlay from '../components/ui/FlashOverlay.jsx';
import MorseView from '../components/morse/MorseView.jsx';
import PlayerBar from '../components/morse/PlayerBar.jsx';
import AudioPanel from '../components/morse/AudioPanel.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useLocalStorage from '../hooks/useLocalStorage.js';
import useDebounce from '../hooks/useDebounce.js';
import usePlayer from '../hooks/usePlayer.js';
import useStats from '../hooks/useStats.js';
import { buildEvents, codeStats, decode, encode, formatCode, timing } from '../utils/morse.js';
import { PROSIGNS } from '../data/morseData.js';
import { groupWords } from '../utils/groups.js';
import { read, write } from '../utils/storage.js';
import { pushHistory } from '../utils/history.js';
import { copyText, pasteText, shareText } from '../utils/clipboard.js';
import { downloadFile } from '../utils/files.js';
import { exportImage } from '../utils/exportImage.js';
import { uid } from '../utils/format.js';

const MAX = 600;
const DIRS = [{ value: 'text', label: 'Text to Morse' }, { value: 'morse', label: 'Morse to text' }];

export default function Translator() {
  const { settings, update } = useSettings();
  const toast = useToast();
  const pl = usePlayer();
  const { bump } = useStats();
  const [favs, setFavs] = useLocalStorage('favorites', []);
  const [init] = useState(() => read('draft', { dir: 'text', text: '' }));
  const [dir, setDir] = useState(init.dir === 'morse' ? 'morse' : 'text');
  const [text, setText] = useState(String(init.text || ''));
  const [committed, setCommitted] = useState(String(init.text || ''));
  const [animating, setAnimating] = useState(false);
  const [audio, setAudio] = useState(false);

  const live = settings.liveTranslate;
  const src = live ? text : committed;

  const enc = useMemo(
    () => (dir === 'text' ? encode(src, { alphabet: settings.alphabet, invalid: settings.invalidMode }) : null),
    [dir, src, settings.alphabet, settings.invalidMode]
  );
  const dec = useMemo(
    () => (dir === 'morse' ? decode(src, { alphabet: settings.alphabet, prosigns: settings.prosignsPreferred }) : null),
    [dir, src, settings.alphabet, settings.prosignsPreferred]
  );
  const words = useMemo(() => (enc ? enc.words : groupWords(dec.letters, dec.code)), [enc, dec]);
  const code = enc ? enc.code : dec.code;
  const invalid = enc ? enc.invalid : dec.invalid;
  const plain = enc ? src.trim() : dec.text;
  const symbols = useMemo(() => formatCode(code, settings), [code, settings]);

  const info = useMemo(() => {
    const st = codeStats(code);
    const tm = timing(settings.wpm, settings.farnsworthOn ? settings.farnsworth : 0);
    const t = src.trim();
    return {
      chars: Array.from(t).length,
      words: t ? t.split(/\s+/).length : 0,
      dots: st.dots,
      dashes: st.dashes,
      secs: code ? buildEvents(code, tm).total / 1000 : 0
    };
  }, [src, code, settings.wpm, settings.farnsworthOn, settings.farnsworth]);

  const dText = useDebounce(text, 500);
  useEffect(() => { write('draft', { dir, text: dText }); }, [dText, dir]);

  const dSrc = useDebounce(src, 1600);
  useEffect(() => {
    if (!settings.autoSaveHistory || dSrc !== src || !code || !src.trim()) return;
    if (dSrc === String(init.text || '')) return;
    if (pushHistory({ dir, text: src.trim(), title: plain, code })) bump('translations');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dSrc]);

  useEffect(() => { if (pl.status !== 'idle') pl.stop(); }, [src, dir]); // eslint-disable-line react-hooks/exhaustive-deps

  const ins = (s) => setText((t) => (t + s).slice(0, MAX));
  const addProsign = (n) => setText((t) => ((t && !/\s$/.test(t) ? t + ' ' : t) + '<' + n + '> ').slice(0, MAX));
  const doPaste = async () => {
    const t = await pasteText();
    if (t == null) toast.error('Paste blocked', 'Allow clipboard access or paste into the box.');
    else setText(t.slice(0, MAX));
  };
  const clear = () => { setText(''); setCommitted(''); setAnimating(false); };
  const run = () => { setCommitted(text); setAnimating(true); };
  const swap = () => {
    const next = (dir === 'text' ? enc.code : dec.text).slice(0, MAX);
    setDir(dir === 'text' ? 'morse' : 'text');
    setText(next);
    setCommitted(next);
  };

  const copyBody = dir === 'text' ? symbols : plain;
  const doCopy = async () => { toast[(await copyText(copyBody)) ? 'success' : 'error'](await Promise.resolve('') || ((await 0) || 'Copy'), undefined); };
  const isFav = favs.some((f) => f.text === plain);
  const toggleFav = () => {
    if (!plain) return;
    if (isFav) { setFavs((l) => l.filter((f) => f.text !== plain)); toast.info('Removed from favorites'); }
    else { setFavs((l) => [{ id: uid(), ts: Date.now(), text: plain, pinned: false }, ...l]); toast.success('Saved to favorites'); }
  };
  const share = async () => {
    const r = await shareText(plain + '\n' + symbols);
    if (r === 'copied') toast.success('Copied to clipboard');
  };
  const download = () => { downloadFile('morse-codex.txt', plain + '\n' + symbols + '\n'); toast.success('Text file saved'); };
  const image = async () => { toast[(await exportImage({ text: plain, code: symbols })) ? 'success' : 'error']('Image export'); };

  return (
    <Page title="Translator" subtitle="Text and Morse, translated live" icon={Languages} right={<IconButton icon={ArrowLeftRight} label="Swap direction" onClick={swap} disabled={!code} />}>
      <Segmented label="Direction" value={dir} options={DIRS} onChange={setDir} />

      <div className="card stack">
        <TextArea
          label={dir === 'text' ? 'Text' : 'Morse'}
          value={text}
          onChange={(v) => setText(v.slice(0, MAX))}
          max={MAX}
          rows={5}
          mono={dir === 'morse'}
          placeholder={dir === 'text' ? 'Type a message, for example SOS' : '... --- ...  use / between words'}
          actions={<><IconButton icon={ClipboardPaste} label="Paste" onClick={doPaste} /><IconButton icon={Eraser} label="Clear" onClick={clear} disabled={!text} /></>}
        />
        {dir === 'text' ? (
          <div className="chips" aria-label="Insert prosign">
            {PROSIGNS.map((p) => <Chip key={p.name} onClick={() => addProsign(p.name)}>{p.name}</Chip>)}
          </div>
        ) : (
          <div className="sym-btns">
            <Button variant="secondary" aria-label="Dot" onClick={() => ins('.')}>.</Button>
            <Button variant="secondary" aria-label="Dash" onClick={() => ins('-')}>-</Button>
            <Button variant="secondary" aria-label="Letter space" icon={Space} onClick={() => ins(' ')} />
            <Button variant="secondary" aria-label="Word separator" icon={Slash} onClick={() => ins(' / ')} />
            <Button variant="secondary" aria-label="Backspace" icon={Delete} onClick={() => setText((t) => t.slice(0, -1))} />
          </div>
        )}
        {!live && <Button icon={Languages} disabled={!text.trim()} onClick={run}>Translate</Button>}
      </div>

      <div className="card stack">
        <div className="field-top">
          <label>Output</label>
          <div className="field-actions">
            <IconButton icon={Copy} label="Copy output" disabled={!code} onClick={async () => { const ok = await copyText(copyBody); if (ok) toast.success('Copied'); else toast.error('Copy failed'); }} />
            <IconButton icon={Share2} label="Share" disabled={!code} onClick={share} />
            <IconButton icon={Star} label={isFav ? 'Remove favorite' : 'Add favorite'} active={isFav} disabled={!code} onClick={toggleFav} />
            <IconButton icon={Download} label="Download as text" disabled={!code} onClick={download} />
            <IconButton icon={ImageIcon} label="Export as image" disabled={!code} onClick={image} />
          </div>
        </div>
        {!src.trim() ? (
          <p className="hint">{live ? 'Start typing and the translation appears here.' : 'Type a message, then press Translate.'}</p>
        ) : animating && !live ? (
          <Reveal className="out-text" text={dir === 'text' ? symbols : plain || '...'} onDone={() => setAnimating(false)} />
        ) : (
          <>
            {dir === 'morse' && <p className="out-text">{plain || '...'}</p>}
            <MorseView words={words} active={pl.letter} settings={settings} />
          </>
        )}
        {invalid.length > 0 && (
          <div className="warn" role="alert">
            <TriangleAlert size={18} aria-hidden="true" />
            <span>{invalid.length} unsupported {dir === 'text' ? 'character' : 'code'}{invalid.length > 1 ? 's' : ''}: {invalid.slice(0, 8).join(' ')}</span>
          </div>
        )}
      </div>

      <div className="stat-grid">
        <div className="stat"><b><Counter value={info.chars} /></b><span>Characters</span></div>
        <div className="stat"><b><Counter value={info.words} /></b><span>Words</span></div>
        <div className="stat"><b><Counter value={info.dots} /></b><span>Dots</span></div>
        <div className="stat"><b><Counter value={info.dashes} /></b><span>Dashes</span></div>
        <div className="stat"><b><Counter value={info.secs} format={(n) => n.toFixed(1)} />s</b><span>Duration</span></div>
      </div>

      <div className="card stack">
        <Slider label="Speed" value={settings.wpm} min={5} max={40} unit=" WPM" onChange={(v) => update({ wpm: v })} />
        <PlayerBar pl={pl} code={code} disabled={!code} onOpenAudio={() => setAudio(true)} />
      </div>

      <AudioPanel open={audio} onClose={() => setAudio(false)} />
      <FlashOverlay on={settings.flashOn && pl.on} />
    </Page>
  );
}
