import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Copy, Languages, Pin, Play, Plus, Search, Square, Star, Trash2 } from 'lucide-react';
import Page from '../components/layout/Page.jsx';
import Segmented from '../components/ui/Segmented.jsx';
import Button from '../components/ui/Button.jsx';
import Modal from '../components/ui/Modal.jsx';
import Counter from '../components/ui/Counter.jsx';
import { SearchInput, TextArea, TextInput } from '../components/ui/Field.jsx';
import { EmptyState } from '../components/states/States.jsx';
import EntryCard from '../components/morse/EntryCard.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useLocalStorage from '../hooks/useLocalStorage.js';
import usePlayer from '../hooks/usePlayer.js';
import { encode, formatCode } from '../utils/morse.js';
import { sendToTranslator } from '../utils/draft.js';
import { copyText } from '../utils/clipboard.js';
import { formatDateTime, uid } from '../utils/format.js';

const TABS = [{ value: 'fav', label: 'Favorites', icon: Star }, { value: 'tpl', label: 'Templates', icon: Pin }];

export default function Favorites() {
  const { settings } = useSettings();
  const toast = useToast();
  const go = useNavigate();
  const pl = usePlayer();
  const [favs, setFavs] = useLocalStorage('favorites', []);
  const [tpls, setTpls] = useLocalStorage('templates', []);
  const [tab, setTab] = useState('fav');
  const [q, setQ] = useState('');
  const [add, setAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [playing, setPlaying] = useState(null);

  const items = tab === 'fav' ? favs : tpls;
  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return items
      .filter((i) => !s || i.text.toLowerCase().includes(s) || (i.title || '').toLowerCase().includes(s))
      .map((i) => ({ ...i, code: encode(i.text, { alphabet: settings.alphabet }).code }))
      .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.ts - a.ts);
  }, [items, q, settings.alphabet]);

  const isPlaying = (i) => playing === i.id && pl.status !== 'idle';
  const play = (i) => {
    if (isPlaying(i)) { pl.stop(); setPlaying(null); return; }
    setPlaying(i.id);
    pl.play(i.code, settings);
  };
  const setList = tab === 'fav' ? setFavs : setTpls;
  const close = () => { setAdd(false); setTitle(''); setBody(''); };
  const save = () => {
    const t = body.trim().toUpperCase();
    if (!t) { toast.error('Message is empty'); return; }
    if (!encode(t, { alphabet: settings.alphabet }).count) { toast.error('Nothing to encode', 'Use letters, numbers or punctuation.'); return; }
    const entry = { id: uid(), ts: Date.now(), text: t, pinned: false };
    if (tab === 'tpl') entry.title = title.trim() || t.slice(0, 24);
    setList((l) => [entry, ...l]);
    toast.success(tab === 'fav' ? 'Favorite added' : 'Template saved');
    close();
  };

  return (
    <Page title="Favorites" subtitle="Pinned messages and saved phrases" icon={Star} right={<Button size="sm" icon={Plus} onClick={() => setAdd(true)}>Add</Button>}>
      <Segmented label="Collection" value={tab} options={TABS} onChange={(v) => { setTab(v); setQ(''); }} />
      <div className="stat-grid">
        <div className="stat"><b><Counter value={favs.length} /></b><span>Favorites</span></div>
        <div className="stat"><b><Counter value={tpls.length} /></b><span>Templates</span></div>
      </div>
      <SearchInput value={q} onChange={setQ} placeholder={tab === 'fav' ? 'Search favorites' : 'Search templates'} />

      {!items.length ? (
        <EmptyState
          icon={tab === 'fav' ? Star : Pin}
          title={tab === 'fav' ? 'No favorites yet' : 'No templates yet'}
          message={tab === 'fav' ? 'Tap the star in the translator, history or generator.' : 'Save phrases you send often and replay them in one tap.'}
          action={<Button icon={Plus} onClick={() => setAdd(true)}>Add one</Button>}
        />
      ) : !rows.length ? (
        <EmptyState icon={Search} title="No matches" message="Try a different search." />
      ) : (
        rows.map((i) => (
          <EntryCard
            key={i.id}
            title={tab === 'tpl' ? i.title : i.text}
            meta={(tab === 'tpl' ? i.text + ' - ' : '') + formatDateTime(i.ts)}
            code={formatCode(i.code, settings)}
            playing={isPlaying(i)}
            badge={i.pinned ? <span className="pill">Pinned</span> : null}
            actions={[
              { icon: isPlaying(i) ? Square : Play, label: isPlaying(i) ? 'Stop' : 'Play', onClick: () => play(i) },
              { icon: Pin, label: i.pinned ? 'Unpin' : 'Pin', active: i.pinned, onClick: () => setList((l) => l.map((x) => (x.id === i.id ? { ...x, pinned: !x.pinned } : x))) },
              { icon: Copy, label: 'Copy', onClick: async () => { toast[(await copyText(i.text)) ? 'success' : 'error']('Copy'); } },
              { icon: Languages, label: 'Open in translator', onClick: () => sendToTranslator(go, i.text) },
              { icon: Trash2, label: 'Delete', tone: 'danger', onClick: () => { setList((l) => l.filter((x) => x.id !== i.id)); toast.info('Deleted'); } }
            ]}
          />
        ))
      )}

      <Modal
        open={add}
        onClose={close}
        title={tab === 'fav' ? 'Add favorite' : 'Add template'}
        footer={<><Button variant="ghost" onClick={close}>Cancel</Button><Button onClick={save}>Save</Button></>}
      >
        <div className="stack">
          {tab === 'tpl' && <TextInput label="Title" value={title} onChange={setTitle} placeholder="Name this template" maxLength={40} />}
          <TextArea label="Message" value={body} onChange={setBody} rows={3} max={200} placeholder="CQ CQ CQ DE" />
        </div>
      </Modal>
    </Page>
  );
}
