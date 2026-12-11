import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Copy, Languages, Shuffle, Sparkles, Star } from 'lucide-react';
import Page from '../components/layout/Page.jsx';
import Dropdown from '../components/ui/Dropdown.jsx';
import Slider from '../components/ui/Slider.jsx';
import Button from '../components/ui/Button.jsx';
import IconButton from '../components/ui/IconButton.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import { Signal } from '../components/ui/Signal.jsx';
import FlashOverlay from '../components/ui/FlashOverlay.jsx';
import MorseView from '../components/morse/MorseView.jsx';
import PlayerBar from '../components/morse/PlayerBar.jsx';
import AudioPanel from '../components/morse/AudioPanel.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useLocalStorage from '../hooks/useLocalStorage.js';
import usePlayer from '../hooks/usePlayer.js';
import { encode } from '../utils/morse.js';
import { QCODES, PHRASES } from '../data/morseData.js';
import { WORDS } from '../data/words.js';
import { messageOfTheDay } from '../utils/stats.js';
import { sendToTranslator } from '../utils/draft.js';
import { copyText } from '../utils/clipboard.js';
import { pickRandom, uid } from '../utils/format.js';

const KINDS = [
  { value: 'words', label: 'Common words' },
  { value: 'letters', label: 'Letter groups' },
  { value: 'numbers', label: 'Number groups' },
  { value: 'callsigns', label: 'Call signs' },
  { value: 'qcodes', label: 'Q codes' },
  { value: 'phrases', label: 'Phrase library' }
];
const L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const D = '0123456789';
const grp = (n, set) => Array.from({ length: n }, () => set[Math.floor(Math.random() * set.length)]).join('');

function make(kind, n) {
  return Array.from({ length: n }, () => {
    switch (kind) {
      case 'letters': return grp(5, L);
      case 'numbers': return grp(5, D);
      case 'callsigns': return pickRandom(['K', 'W', 'N', 'AA', 'VE', 'G', 'DL', 'JA', 'F', 'I']) + grp(1, D) + grp(pickRandom([2, 3]), L);
      case 'qcodes': return pickRandom(QCODES).c;
      case 'phrases': return pickRandom(PHRASES).text;
      default: return pickRandom(WORDS);
    }
  }).join(' ').slice(0, 300);
}

export default function Generator() {
  const { settings } = useSettings();
  const toast = useToast();
  const go = useNavigate();
  const pl = usePlayer();
  const [favs, setFavs] = useLocalStorage('favorites', []);
  const [kind, setKind] = useState('words');
  const [count, setCount] = useState(5);
  const motd = useMemo(() => messageOfTheDay(), []);
  const [out, setOut] = useState(motd);
  const [audio, setAudio] = useState(false);
  const enc = useMemo(() => encode(out, { alphabet: settings.alphabet }), [out, settings.alphabet]);
  const isFav = favs.some((f) => f.text === out);

  const generate = () => { pl.stop(); setOut(make(kind, count)); };
  const toggleFav = () => {
    if (isFav) { setFavs((l) => l.filter((f) => f.text !== out)); toast.info('Removed from favorites'); }
    else { setFavs((l) => [{ id: uid(), ts: Date.now(), text: out, pinned: false }, ...l]); toast.success('Saved to favorites'); }
  };

  return (
    <Page title="Generator" subtitle="Random practice material" icon={Shuffle}>
      <div className="card stack">
        <div className="field-top"><label>Message of the day</label><Sparkles size={18} aria-hidden="true" /></div>
        <p className="out-text">{motd}</p>
        <Signal pattern=".-.-." />
        <Button variant="secondary" onClick={() => { pl.stop(); setOut(motd); }}>Use this message</Button>
      </div>

      <div className="card stack">
        <Dropdown label="Generate" value={kind} options={KINDS} onChange={setKind} />
        <Slider label="Amount" value={count} min={1} max={12} onChange={setCount} />
        <Button size="lg" icon={Shuffle} onClick={generate}>Generate</Button>
      </div>

      <div className="card stack">
        <div className="field-top">
          <label>Result</label>
          <div className="field-actions">
            <IconButton icon={Copy} label="Copy text" onClick={async () => { toast[(await copyText(out)) ? 'success' : 'error']('Copy'); }} />
            <IconButton icon={Star} label={isFav ? 'Remove favorite' : 'Add favorite'} active={isFav} onClick={toggleFav} />
            <IconButton icon={Languages} label="Open in translator" onClick={() => sendToTranslator(go, out)} />
          </div>
        </div>
        <Reveal className="out-text" text={out} />
        <MorseView words={enc.words} active={pl.letter} settings={settings} />
        <PlayerBar pl={pl} code={enc.code} disabled={!enc.code} onOpenAudio={() => setAudio(true)} />
      </div>

      <AudioPanel open={audio} onClose={() => setAudio(false)} />
      <FlashOverlay on={settings.flashOn && pl.on} />
    </Page>
  );
}
