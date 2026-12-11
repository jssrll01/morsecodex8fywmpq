import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Antenna, Hash, LayoutGrid, Languages, MessageSquare, Play, Search, Square, Star, Timer } from 'lucide-react';
import Page from '../components/layout/Page.jsx';
import Chip from '../components/ui/Chip.jsx';
import Dropdown from '../components/ui/Dropdown.jsx';
import Segmented from '../components/ui/Segmented.jsx';
import Slider from '../components/ui/Slider.jsx';
import Toggle from '../components/ui/Toggle.jsx';
import Counter from '../components/ui/Counter.jsx';
import { SearchInput, TextInput } from '../components/ui/Field.jsx';
import { EmptyState } from '../components/states/States.jsx';
import EntryCard from '../components/morse/EntryCard.jsx';
import FlashOverlay from '../components/ui/FlashOverlay.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useLocalStorage from '../hooks/useLocalStorage.js';
import usePlayer from '../hooks/usePlayer.js';
import { ABBREVIATIONS, CYRILLIC, DIGITS, EXTENDED, GREEK, LATIN, PHRASES, PROSIGNS, PUNCT, QCODES } from '../data/morseData.js';
import { ALPHABETS, buildEvents, encode, formatCode, normalizeMorse, timing } from '../utils/morse.js';
import { sendToTranslator } from '../utils/draft.js';
import { uid } from '../utils/format.js';

const TABS = [
  { id: 'chart', label: 'Chart', icon: LayoutGrid },
  { id: 'prosigns', label: 'Prosigns', icon: Antenna },
  { id: 'phrases', label: 'Phrases', icon: MessageSquare },
  { id: 'codes', label: 'Codes', icon: Hash },
  { id: 'timing', label: 'Timing', icon: Timer }
];
const SETS = {
  intl: [['Letters', LATIN], ['Numbers', DIGITS], ['Punctuation', PUNCT], ['Extended', EXTENDED]],
  cyrillic: [['Cyrillic', CYRILLIC], ['Numbers', DIGITS], ['Punctuation', PUNCT]],
  greek: [['Greek', GREEK], ['Numbers', DIGITS], ['Punctuation', PUNCT]]
};

function ChartTab({ pl }) {
  const { settings } = useSettings();
  const [alpha, setAlpha] = useState(settings.alphabet);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(null);
  const s = q.trim().toLowerCase();
  const nq = normalizeMorse(q.trim());
  const morseQ = /^[.-]+$/.test(nq);
  const sections = SETS[alpha].map(([name, obj]) => [name, Object.entries(obj).filter(([ch, c]) => !s || ch.toLowerCase().includes(s) || (morseQ && c.startsWith(nq)))]).filter(([, e]) => e.length);
  return (
    <>
      <div className="card stack">
        <Dropdown label="Alphabet" value={alpha} options={ALPHABETS} onChange={setAlpha} />
        <SearchInput value={q} onChange={setQ} placeholder="Search a character or pattern" />
      </div>
      {!sections.length && <EmptyState icon={Search} title="No match" message="Try a letter, a number, or a pattern like .-" />}
      {sections.map(([name, entries]) => (
        <section key={name}>
          <h2 className="cat-title">{name}</h2>
          <div className="cgrid">
            {entries.map(([ch, c]) => (
              <button key={name + ch} type="button" aria-label={'Play ' + ch} className={'cell' + (sel === name + ch && pl.status !== 'idle' ? ' on' : '')} onClick={() => { setSel(name + ch); pl.play(c, settings); }}>
                <b>{ch}</b><span className="mono">{formatCode(c, settings)}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

function Timing() {
  const { settings } = useSettings();
  const [wpm, setWpm] = useState(settings.wpm);
  const [fOn, setFOn] = useState(false);
  const [fw, setFw] = useState(10);
  const [msg, setMsg] = useState('CQ CQ DE');
  const tm = timing(wpm, fOn ? Math.min(fw, wpm - 1) : 0);
  const secs = buildEvents(encode(msg).code, tm).total / 1000;
  const ms = (n) => Math.round(n) + ' ms';
  return (
    <>
      <div className="card stack">
        <Slider label="Speed" value={wpm} min={5} max={60} unit=" WPM" onChange={setWpm} />
        <div className="row" style={{ padding: 0 }}>
          <div className="row-main"><div className="row-tx"><div className="row-lb">Farnsworth spacing</div><div className="row-hint">Longer gaps, same character speed</div></div></div>
          <Toggle label="Farnsworth spacing" checked={fOn} onChange={setFOn} />
        </div>
        {fOn && <Slider label="Effective speed" value={Math.min(fw, Math.max(3, wpm - 1))} min={2} max={Math.max(3, wpm - 1)} unit=" WPM" onChange={setFw} />}
      </div>
      <div className="stat-grid">
        <div className="stat"><b><Counter value={tm.dot} format={ms} /></b><span>Dot</span></div>
        <div className="stat"><b><Counter value={tm.dash} format={ms} /></b><span>Dash</span></div>
        <div className="stat"><b><Counter value={tm.letter} format={ms} /></b><span>Letter gap</span></div>
        <div className="stat"><b><Counter value={tm.word} format={ms} /></b><span>Word gap</span></div>
        <div className="stat"><b><Counter value={wpm * 5} /></b><span>Chars / min</span></div>
        <div className="stat"><b><Counter value={60 / wpm} format={(n) => n.toFixed(2) + 's'} /></b><span>PARIS word</span></div>
      </div>
      <div className="card stack">
        <TextInput label="Message length estimate" value={msg} onChange={(v) => setMsg(v.toUpperCase())} placeholder="Type a message" />
        <p className="out-text"><Counter value={secs} format={(n) => n.toFixed(1)} /> seconds</p>
      </div>
    </>
  );
}

export default function Chart() {
  const { settings } = useSettings();
  const toast = useToast();
  const go = useNavigate();
  const pl = usePlayer();
  const [favs, setFavs] = useLocalStorage('favorites', []);
  const [tab, setTab] = useState('chart');
  const [cat, setCat] = useState('All');
  const [kind, setKind] = useState('q');
  const [q, setQ] = useState('');
  const [playing, setPlaying] = useState(null);

  const isPlaying = (id) => playing === id && pl.status !== 'idle';
  const play = (id, text) => {
    if (isPlaying(id)) { pl.stop(); setPlaying(null); return; }
    setPlaying(id);
    pl.play(encode(text, { alphabet: settings.alphabet }).code, settings);
  };
  const fav = (text) => {
    if (favs.some((f) => f.text === text)) { toast.info('Already in favorites'); return; }
    setFavs((l) => [{ id: uid(), ts: Date.now(), text, pinned: false }, ...l]);
    toast.success('Saved to favorites');
  };
  const sym = (t) => formatCode(encode(t, { alphabet: settings.alphabet }).code, settings);
  const cats = useMemo(() => ['All'].concat(Array.from(new Set(PHRASES.map((p) => p.cat)))), []);
  const s = q.trim().toLowerCase();
  const phrases = PHRASES.filter((p) => (cat === 'All' || p.cat === cat) && (!s || p.text.toLowerCase().includes(s)));
  const codes = (kind === 'q' ? QCODES.map((x) => ({ id: x.c, t: x.c, m: x.m })) : ABBREVIATIONS.map((x) => ({ id: x.a, t: x.a, m: x.m }))).filter((x) => !s || x.t.toLowerCase().includes(s) || x.m.toLowerCase().includes(s));

  return (
    <Page title="Chart and Tools" subtitle="Reference, phrases and timing" icon={LayoutGrid}>
      <div className="chips" aria-label="Tools">
        {TABS.map((t) => <Chip key={t.id} icon={t.icon} active={tab === t.id} onClick={() => { setTab(t.id); setQ(''); pl.stop(); }}>{t.label}</Chip>)}
      </div>
      <div key={tab} className="tab-in">
        {tab === 'chart' && <ChartTab pl={pl} />}
        {tab === 'prosigns' && PROSIGNS.map((p) => (
          <EntryCard
            key={p.name}
            title={p.name}
            meta={p.meaning}
            code={formatCode(p.code, settings)}
            playing={isPlaying('ps' + p.name)}
            actions={[
              { icon: isPlaying('ps' + p.name) ? Square : Play, label: 'Play', onClick: () => { if (isPlaying('ps' + p.name)) { pl.stop(); setPlaying(null); } else { setPlaying('ps' + p.name); pl.play(p.code, settings); } } },
              { icon: Languages, label: 'Open in translator', onClick: () => sendToTranslator(go, '<' + p.name + '>') }
            ]}
          />
        ))}
        {tab === 'phrases' && (
          <>
            <SearchInput value={q} onChange={setQ} placeholder="Search phrases" />
            <div className="chips">{cats.map((c) => <Chip key={c} active={cat === c} onClick={() => setCat(c)}>{c}</Chip>)}</div>
            {!phrases.length && <EmptyState icon={Search} title="No phrases found" message="Try another word or category." />}
            {phrases.map((p) => (
              <EntryCard
                key={p.id}
                title={p.text}
                meta={p.cat}
                code={sym(p.text)}
                playing={isPlaying(p.id)}
                actions={[
                  { icon: isPlaying(p.id) ? Square : Play, label: 'Play', onClick: () => play(p.id, p.text) },
                  { icon: Star, label: 'Save to favorites', onClick: () => fav(p.text) },
                  { icon: Languages, label: 'Open in translator', onClick: () => sendToTranslator(go, p.text) }
                ]}
              />
            ))}
          </>
        )}
        {tab === 'codes' && (
          <>
            <Segmented label="Code list" value={kind} onChange={setKind} options={[{ value: 'q', label: 'Q codes' }, { value: 'a', label: 'Abbreviations' }]} />
            <SearchInput value={q} onChange={setQ} placeholder="Search codes" />
            {!codes.length && <EmptyState icon={Search} title="Nothing found" message="Try another search." />}
            {codes.map((x) => (
              <EntryCard
                key={kind + x.id}
                title={x.t}
                meta={x.m}
                code={sym(x.t)}
                playing={isPlaying(kind + x.id)}
                actions={[
                  { icon: isPlaying(kind + x.id) ? Square : Play, label: 'Play', onClick: () => play(kind + x.id, x.t) },
                  { icon: Languages, label: 'Open in translator', onClick: () => sendToTranslator(go, x.t) }
                ]}
              />
            ))}
          </>
        )}
        {tab === 'timing' && <Timing />}
      </div>
      <FlashOverlay on={settings.flashOn && pl.on} />
    </Page>
  );
}
