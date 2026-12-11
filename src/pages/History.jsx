import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Copy, FileJson, FileText, History as HistoryIcon, Languages, Pin, Play, Search, Square, Star, Trash2 } from 'lucide-react';
import Page from '../components/layout/Page.jsx';
import Chip from '../components/ui/Chip.jsx';
import Button from '../components/ui/Button.jsx';
import Counter from '../components/ui/Counter.jsx';
import Dropdown from '../components/ui/Dropdown.jsx';
import DatePicker from '../components/ui/DatePicker.jsx';
import { SearchInput } from '../components/ui/Field.jsx';
import { EmptyState } from '../components/states/States.jsx';
import EntryCard from '../components/morse/EntryCard.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useConfirm } from '../context/DialogContext.jsx';
import useLocalStorage from '../hooks/useLocalStorage.js';
import useDebounce from '../hooks/useDebounce.js';
import usePlayer from '../hooks/usePlayer.js';
import { formatCode } from '../utils/morse.js';
import { sendToTranslator } from '../utils/draft.js';
import { copyText } from '../utils/clipboard.js';
import { downloadFile } from '../utils/files.js';
import { formatDateTime, todayKey, toKey, uid } from '../utils/format.js';

const SORTS = [
  { value: 'new', label: 'Newest first' },
  { value: 'old', label: 'Oldest first' },
  { value: 'long', label: 'Longest first' },
  { value: 'az', label: 'A to Z' }
];
const name = (e) => e.title || e.text;

export default function History() {
  const { settings } = useSettings();
  const toast = useToast();
  const confirm = useConfirm();
  const go = useNavigate();
  const pl = usePlayer();
  const [list, setList] = useLocalStorage('history', []);
  const [favs, setFavs] = useLocalStorage('favorites', []);
  const [q, setQ] = useState('');
  const dq = useDebounce(q, 200);
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('new');
  const [date, setDate] = useState('');
  const [limit, setLimit] = useState(40);
  const [playing, setPlaying] = useState(null);

  const view = useMemo(() => {
    const s = dq.trim().toLowerCase();
    const a = list.filter((e) => {
      if (filter === 'pinned' && !e.pinned) return false;
      if ((filter === 'text' || filter === 'morse') && e.dir !== filter) return false;
      if (date && toKey(new Date(e.ts)) !== date) return false;
      return !s || name(e).toLowerCase().includes(s) || e.text.toLowerCase().includes(s);
    });
    const cmp = {
      new: (x, y) => y.ts - x.ts,
      old: (x, y) => x.ts - y.ts,
      long: (x, y) => name(y).length - name(x).length,
      az: (x, y) => name(x).localeCompare(name(y))
    }[sort];
    return a.slice().sort((x, y) => (y.pinned ? 1 : 0) - (x.pinned ? 1 : 0) || cmp(x, y));
  }, [list, dq, filter, sort, date]);

  const today = todayKey();
  const todayCount = list.filter((e) => toKey(new Date(e.ts)) === today).length;
  const isPlaying = (e) => playing === e.id && pl.status !== 'idle';

  const play = (e) => {
    if (isPlaying(e)) { pl.stop(); setPlaying(null); return; }
    setPlaying(e.id);
    pl.play(e.code, settings);
  };
  const pin = (id) => setList((l) => l.map((e) => (e.id === id ? { ...e, pinned: !e.pinned } : e)));
  const del = (id) => { setList((l) => l.filter((e) => e.id !== id)); toast.info('Entry deleted'); };
  const fav = (e) => {
    const t = name(e);
    if (favs.some((f) => f.text === t)) { toast.info('Already in favorites'); return; }
    setFavs((l) => [{ id: uid(), ts: Date.now(), text: t, pinned: false }, ...l]);
    toast.success('Saved to favorites');
  };
  const clearAll = async () => {
    if (await confirm({ title: 'Clear history?', message: 'All entries, including pinned ones, will be deleted from this device.', confirmLabel: 'Clear', danger: true })) {
      setList([]);
      toast.success('History cleared');
    }
  };

  return (
    <Page title="History" subtitle="Everything you translated" icon={HistoryIcon}>
      <div className="stat-grid">
        <div className="stat"><b><Counter value={list.length} /></b><span>Entries</span></div>
        <div className="stat"><b><Counter value={list.filter((e) => e.pinned).length} /></b><span>Pinned</span></div>
        <div className="stat"><b><Counter value={todayCount} /></b><span>Today</span></div>
      </div>

      <div className="card stack">
        <SearchInput value={q} onChange={setQ} placeholder="Search history" />
        <div className="chips">
          {[['all', 'All'], ['pinned', 'Pinned'], ['text', 'Text to Morse'], ['morse', 'Morse to text']].map(([v, l]) => (
            <Chip key={v} active={filter === v} onClick={() => setFilter(v)}>{l}</Chip>
          ))}
        </div>
        <div className="grid2">
          <Dropdown label="Sort" value={sort} options={SORTS} onChange={setSort} />
          <DatePicker label="Date" value={date} onChange={setDate} max={today} />
        </div>
        <div className="row-btns">
          <Button variant="secondary" size="sm" icon={FileJson} disabled={!list.length} onClick={() => downloadFile('morse-history.json', JSON.stringify(list, null, 2), 'application/json')}>JSON</Button>
          <Button variant="secondary" size="sm" icon={FileText} disabled={!list.length} onClick={() => downloadFile('morse-history.txt', list.map((e) => name(e) + '\n' + formatCode(e.code, settings)).join('\n\n'))}>Text</Button>
          <Button variant="danger" size="sm" icon={Trash2} disabled={!list.length} onClick={clearAll}>Clear all</Button>
        </div>
      </div>

      {!list.length ? (
        <EmptyState icon={HistoryIcon} title="No history yet" message="Translations are saved here automatically while you type." action={<Button onClick={() => go('/translator')}>Open translator</Button>} />
      ) : !view.length ? (
        <EmptyState icon={Search} title="No matches" message="Try another search, filter or date." action={<Button variant="secondary" onClick={() => { setQ(''); setFilter('all'); setDate(''); }}>Reset filters</Button>} />
      ) : (
        <>
          {view.slice(0, limit).map((e) => (
            <EntryCard
              key={e.id}
              title={name(e)}
              meta={formatDateTime(e.ts) + ' - ' + (e.dir === 'text' ? 'Text to Morse' : 'Morse to text')}
              code={formatCode(e.code, settings)}
              playing={isPlaying(e)}
              badge={e.pinned ? <span className="pill">Pinned</span> : null}
              actions={[
                { icon: isPlaying(e) ? Square : Play, label: isPlaying(e) ? 'Stop' : 'Play', onClick: () => play(e) },
                { icon: Pin, label: e.pinned ? 'Unpin' : 'Pin', active: e.pinned, onClick: () => pin(e.id) },
                { icon: Star, label: 'Save to favorites', onClick: () => fav(e) },
                { icon: Copy, label: 'Copy', onClick: async () => { toast[(await copyText(name(e))) ? 'success' : 'error']('Copy'); } },
                { icon: Languages, label: 'Open in translator', onClick: () => sendToTranslator(go, e.text, e.dir) },
                { icon: Trash2, label: 'Delete', tone: 'danger', onClick: () => del(e.id) }
              ]}
            />
          ))}
          {view.length > limit && <Button variant="secondary" onClick={() => setLimit((n) => n + 40)}>Show more</Button>}
        </>
      )}
    </Page>
  );
}
