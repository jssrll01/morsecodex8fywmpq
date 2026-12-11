import { useMemo, useState } from 'react';
import { BarChart3, BookOpen, CalendarCheck, CheckCheck, Crosshair, Eye, Flame, Gauge, GraduationCap, Headphones, Layers, Languages, ListChecks, Minus, Plus, Radio, Sparkles, Target, Volume2 } from 'lucide-react';
import Page from '../components/layout/Page.jsx';
import Chip from '../components/ui/Chip.jsx';
import Button from '../components/ui/Button.jsx';
import IconButton from '../components/ui/IconButton.jsx';
import Segmented from '../components/ui/Segmented.jsx';
import Dropdown from '../components/ui/Dropdown.jsx';
import Slider from '../components/ui/Slider.jsx';
import Counter from '../components/ui/Counter.jsx';
import { Signal } from '../components/ui/Signal.jsx';
import { ErrorState, SuccessState } from '../components/states/States.jsx';
import Drill from '../components/practice/Drill.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import useLocalStorage from '../hooks/useLocalStorage.js';
import usePlayer from '../hooks/usePlayer.js';
import useStats from '../hooks/useStats.js';
import { encode, formatCode } from '../utils/morse.js';
import { KOCH_ORDER } from '../data/morseData.js';
import { WORDS } from '../data/words.js';
import { BADGES, dailyPhrase, liveStreak } from '../utils/stats.js';
import { clamp, pickRandom, todayKey } from '../utils/format.js';
import { tap } from '../utils/haptics.js';
import { useToast } from '../context/ToastContext.jsx';

const ICONS = { Sparkles, Target, CheckCheck, Crosshair, Flame, Gauge, CalendarCheck, Radio, Languages };
const TABS = [
  { id: 'learn', label: 'Learn', icon: BookOpen },
  { id: 'cards', label: 'Cards', icon: Layers },
  { id: 'quiz', label: 'Quiz', icon: ListChecks },
  { id: 'speed', label: 'Speed', icon: Gauge },
  { id: 'daily', label: 'Daily', icon: CalendarCheck },
  { id: 'stats', label: 'Stats', icon: BarChart3 }
];
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const DIGITS = '0123456789'.split('');
const rnd = (n, set) => Array.from({ length: n }, () => pickRandom(set)).join('');
const build = (kind, count, pool) => Array.from({ length: count }, () => (
  kind === 'words' ? pickRandom(WORDS) : kind === 'letters' ? rnd(4, LETTERS) : kind === 'numbers' ? rnd(4, DIGITS) : rnd(3, pool)
));

function Learn({ learn, setLearn }) {
  const { settings } = useSettings();
  const pl = usePlayer();
  const [sel, setSel] = useState(null);
  const level = clamp(learn.level, 2, KOCH_ORDER.length);
  const newest = KOCH_ORDER[level - 1];
  const newCode = encode(newest).code;
  const say = (ch) => { setSel(ch); tap(8); pl.play(encode(ch).code, settings); };
  return (
    <>
      <div className="card stack">
        <div className="field-top"><label>Newest character</label><span className="mono hint">{level} / {KOCH_ORDER.length}</span></div>
        <div className="learn-new">
          <b className="fc-big">{newest}</b>
          <div>
            <p className="out-code mono">{formatCode(newCode, settings)}</p>
            <Signal key={newest} pattern={newCode} />
          </div>
          <IconButton icon={Volume2} label="Play newest character" onClick={() => say(newest)} />
        </div>
        <Slider label="Characters learned" value={level} min={2} max={KOCH_ORDER.length} onChange={(v) => setLearn({ level: v })} />
        <div className="row-btns">
          <Button variant="secondary" icon={Minus} disabled={level <= 2} onClick={() => setLearn({ level: level - 1 })}>Remove</Button>
          <Button icon={Plus} disabled={level >= KOCH_ORDER.length} onClick={() => setLearn({ level: level + 1 })}>Add next</Button>
        </div>
        <p className="hint">Koch method: learn each sound at full speed, then add one new character at a time.</p>
      </div>
      <div className="cgrid">
        {KOCH_ORDER.map((ch, i) => (
          <button key={ch} type="button" disabled={i >= level} aria-label={'Play ' + ch} className={'cell' + (i === level - 1 ? ' new' : '') + (i >= level ? ' dim' : '') + (sel === ch && pl.status !== 'idle' ? ' on' : '')} onClick={() => say(ch)}>
            <b>{ch}</b><span className="mono">{formatCode(encode(ch).code, settings)}</span>
          </button>
        ))}
      </div>
    </>
  );
}

function Cards({ learn, onRound }) {
  const { settings } = useSettings();
  const toast = useToast();
  const pl = usePlayer();
  const [mode, setMode] = useState('c2m');
  const [all, setAll] = useState(false);
  const pool = useMemo(() => (all ? KOCH_ORDER : KOCH_ORDER.slice(0, learn.level)), [all, learn.level]);
  const [card, setCard] = useState(() => pickRandom(pool));
  const [flip, setFlip] = useState(false);
  const [s, setS] = useState({ ok: 0, n: 0 });
  const code = encode(card).code;
  const sym = formatCode(code, settings);
  const toggle = () => { const nf = !flip; setFlip(nf); if (nf) pl.play(code, settings); };
  const answer = (ok) => {
    const ns = { ok: s.ok + (ok ? 1 : 0), n: s.n + 1 };
    if (ns.n >= 10) { onRound({ correct: ns.ok, total: ns.n }); toast.success('Round complete', ns.ok + ' of 10 known'); setS({ ok: 0, n: 0 }); } else setS(ns);
    setFlip(false);
    let nx = pickRandom(pool);
    for (let k = 0; k < 6 && nx === card && pool.length > 1; k++) nx = pickRandom(pool);
    setCard(nx);
  };
  return (
    <>
      <div className="card stack">
        <Segmented label="Card direction" value={mode} onChange={setMode} options={[{ value: 'c2m', label: 'Character first' }, { value: 'm2c', label: 'Morse first' }]} />
        <Segmented label="Card pool" value={all ? 'all' : 'learned'} onChange={(v) => setAll(v === 'all')} options={[{ value: 'learned', label: 'Learned' }, { value: 'all', label: 'All' }]} />
      </div>
      <div className={'fc' + (flip ? ' flip' : '')}>
        <button type="button" className="fc-btn" aria-label="Flip card" onClick={toggle}>
          <div className="fc-inner">
            <div className="fc-face">{mode === 'c2m' ? <span className="fc-big">{card}</span> : <span className="fc-big code">{sym}</span>}<span className="hint">Tap to reveal</span></div>
            <div className="fc-face back">{mode === 'c2m' ? <span className="fc-big code">{sym}</span> : <span className="fc-big">{card}</span>}<Signal pattern={code} /></div>
          </div>
        </button>
      </div>
      <div className="grid2">
        <Button variant="secondary" disabled={!flip} onClick={() => answer(false)}>Missed</Button>
        <Button disabled={!flip} onClick={() => answer(true)}>Got it</Button>
      </div>
      <p className="hint mono">Round: {s.n} / 10 cards, {s.ok} known</p>
    </>
  );
}

function Results({ r, onAgain, onBack, speed }) {
  const acc = r.total ? Math.round((r.correct / r.total) * 100) : 0;
  return (
    <div className="card stack">
      <div className="stat-grid">
        <div className="stat"><b><Counter value={acc} />%</b><span>Accuracy</span></div>
        <div className="stat"><b><Counter value={r.correct} />/{r.total}</b><span>Correct</span></div>
        {speed && <div className="stat"><b><Counter value={r.wpm} /></b><span>Best WPM</span></div>}
      </div>
      <Button size="lg" onClick={onAgain}>Go again</Button>
      <Button variant="ghost" onClick={onBack}>Back to setup</Button>
    </div>
  );
}

function Quiz({ learn, onRound }) {
  const { settings } = useSettings();
  const [phase, setPhase] = useState('setup');
  const [mode, setMode] = useState('listen');
  const [kind, setKind] = useState('learned');
  const [len, setLen] = useState(10);
  const [items, setItems] = useState([]);
  const [r, setR] = useState(null);
  const start = () => { setItems(build(kind, len, KOCH_ORDER.slice(0, learn.level))); setPhase('run'); };
  if (phase === 'run') return <Drill key={items.join()} items={items} mode={mode} wpm={settings.wpm} onFinish={(x) => { onRound(x); setR(x); setPhase('done'); }} />;
  if (phase === 'done') return <Results r={r} onAgain={start} onBack={() => setPhase('setup')} />;
  return (
    <div className="card stack">
      <Segmented label="Quiz mode" value={mode} onChange={setMode} options={[{ value: 'listen', label: 'Listen', icon: Headphones }, { value: 'read', label: 'Read', icon: Eye }]} />
      <Dropdown label="Content" value={kind} onChange={setKind} options={[{ value: 'learned', label: 'Learned characters' }, { value: 'letters', label: 'Letter groups' }, { value: 'numbers', label: 'Number groups' }, { value: 'words', label: 'Common words' }]} />
      <Segmented label="Length" value={len} onChange={setLen} options={[{ value: 5, label: '5' }, { value: 10, label: '10' }, { value: 20, label: '20' }]} />
      <Button size="lg" onClick={start}>Start quiz</Button>
    </div>
  );
}

function Speed({ onRound }) {
  const [phase, setPhase] = useState('setup');
  const [wpm, setWpm] = useState(12);
  const [items, setItems] = useState([]);
  const [r, setR] = useState(null);
  const start = () => { setItems(Array.from({ length: 10 }, () => rnd(3, LETTERS.concat(DIGITS)))); setPhase('run'); };
  if (phase === 'run') return <Drill key={items.join()} items={items} mode="listen" wpm={wpm} adaptive onFinish={(x) => { onRound(x); setR(x); setPhase('done'); }} />;
  if (phase === 'done') return <Results r={r} speed onAgain={start} onBack={() => setPhase('setup')} />;
  return (
    <div className="card stack">
      <p className="hint">Ten random groups. Speed rises by 1 WPM after each correct answer and drops after each miss.</p>
      <Slider label="Starting speed" value={wpm} min={8} max={30} unit=" WPM" onChange={setWpm} />
      <Button size="lg" icon={Gauge} onClick={start}>Start trainer</Button>
    </div>
  );
}

function Daily({ stats, onDaily }) {
  const { settings } = useSettings();
  const phrase = useMemo(() => dailyPhrase(), []);
  const done = stats.daily.date === todayKey();
  const [mode, setMode] = useState('listen');
  const [phase, setPhase] = useState('idle');
  if (done) return <SuccessState title="Daily challenge complete" message={'You decoded today\'s message. Current streak: ' + liveStreak(stats) + ' day(s). Come back tomorrow.'} />;
  if (phase === 'fail') return <ErrorState title="Not quite" message={'Today\'s message was: ' + phrase} onRetry={() => setPhase('idle')} />;
  if (phase === 'run') return <Drill items={[phrase]} mode={mode} wpm={settings.wpm} onFinish={(x) => { if (x.correct) onDaily(100); else setPhase('fail'); }} />;
  return (
    <div className="card stack">
      <p className="hint">One short message, the same for everyone today. Decode it to extend your streak.</p>
      <Segmented label="Daily mode" value={mode} onChange={setMode} options={[{ value: 'listen', label: 'Listen', icon: Headphones }, { value: 'read', label: 'Read', icon: Eye }]} />
      <Button size="lg" icon={CalendarCheck} onClick={() => setPhase('run')}>Start challenge</Button>
    </div>
  );
}

function StatsTab({ stats }) {
  const { settings } = useSettings();
  const acc = stats.total ? Math.round((stats.correct / stats.total) * 100) : 0;
  const days = useMemo(() => {
    const out = [];
    for (let i = 13; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); out.push({ k, c: stats.days[k] || 0 }); }
    return out;
  }, [stats.days]);
  const max = Math.max(1, ...days.map((d) => d.c));
  const today = stats.days[todayKey()] || 0;
  const goal = Math.min(1, today / Math.max(1, settings.dailyGoal));
  return (
    <>
      <div className="stat-grid">
        <div className="stat"><b><Counter value={stats.rounds} /></b><span>Rounds</span></div>
        <div className="stat"><b><Counter value={acc} />%</b><span>Accuracy</span></div>
        <div className="stat"><b><Counter value={stats.bestWpm} /></b><span>Best WPM</span></div>
        <div className="stat"><b><Counter value={liveStreak(stats)} /></b><span>Day streak</span></div>
        <div className="stat"><b><Counter value={stats.bestStreak} /></b><span>Best streak</span></div>
        <div className="stat"><b><Counter value={stats.correct} /></b><span>Correct</span></div>
      </div>
      <div className="card stack">
        <div className="field-top"><label>Daily goal</label><span className="mono hint">{today} / {settings.dailyGoal}</span></div>
        <div className="usage"><i style={{ transform: 'scaleX(' + goal + ')' }} /></div>
      </div>
      <div className="card stack">
        <div className="field-top"><label>Last 14 days</label></div>
        <div className="bars" role="img" aria-label="Practice activity for the last 14 days">
          {days.map((d) => <span key={d.k} className={d.c ? '' : 'zero'}><i style={{ '--v': Math.max(0.06, d.c / max) }} /></span>)}
        </div>
      </div>
      <div className="badge-grid">
        {BADGES.map((b) => {
          const Ic = ICONS[b.icon] || Sparkles;
          return (
            <div key={b.id} className={'badge' + (stats.unlocked[b.id] ? ' on' : '')}>
              <span className="row-ic"><Ic size={19} aria-hidden="true" /></span>
              <b>{b.label}</b>
              <span className="d">{b.desc}</span>
            </div>
          );
        })}
      </div>
    </>
  );
}

export default function Practice() {
  const { stats, round, daily } = useStats();
  const [learn, setLearn] = useLocalStorage('learn', { level: 2 });
  const [tab, setTab] = useState('learn');
  return (
    <Page title="Practice" subtitle="Train your ear and rhythm" icon={GraduationCap}>
      <div className="chips" aria-label="Practice modes">
        {TABS.map((t) => <Chip key={t.id} icon={t.icon} active={tab === t.id} onClick={() => setTab(t.id)}>{t.label}</Chip>)}
      </div>
      <div key={tab} className="tab-in">
        {tab === 'learn' && <Learn learn={learn} setLearn={setLearn} />}
        {tab === 'cards' && <Cards learn={learn} onRound={round} />}
        {tab === 'quiz' && <Quiz learn={learn} onRound={round} />}
        {tab === 'speed' && <Speed onRound={round} />}
        {tab === 'daily' && <Daily stats={stats} onDaily={daily} />}
        {tab === 'stats' && <StatsTab stats={stats} />}
      </div>
    </Page>
  );
}
