import { useNavigate } from 'react-router-dom';
import { Info, Keyboard, Lock, WifiOff } from 'lucide-react';
import Page from '../components/layout/Page.jsx';
import Button from '../components/ui/Button.jsx';
import Counter from '../components/ui/Counter.jsx';
import { Logo, Signal } from '../components/ui/Signal.jsx';
import { Section, SettingRow } from '../components/ui/Field.jsx';
import { getTables } from '../utils/morse.js';
import { storageAvailable } from '../utils/storage.js';
import { PHRASES, QCODES } from '../data/morseData.js';

const KEYS = [
  ['Space', 'Hold to key in Straight key mode'],
  ['Z / X', 'Dot and dash in Pads mode'],
  ['Enter', 'Check or continue in practice'],
  ['Esc', 'Close dialogs and menus']
];

export default function About() {
  const go = useNavigate();
  return (
    <Page title="About" subtitle="Morse Codex 1.0" icon={Info}>
      <div className="about-hero">
        <Logo size={72} />
        <h2>Morse Codex</h2>
        <p>Translate, hear, see and practice Morse code. Fast, private and fully offline.</p>
        <Signal pattern="-- --- .-. ... ." />
        <Button onClick={() => go('/translator')}>Open translator</Button>
      </div>

      <div className="stat-grid">
        <div className="stat"><b><Counter value={getTables('intl').enc.size} /></b><span>Characters</span></div>
        <div className="stat"><b><Counter value={PHRASES.length} /></b><span>Phrases</span></div>
        <div className="stat"><b><Counter value={QCODES.length} /></b><span>Q codes</span></div>
      </div>

      <Section title="Good to know">
        <SettingRow icon={Lock} label="Private by design" hint="Everything is stored on this device. Nothing is uploaded." />
        <SettingRow icon={WifiOff} label="Works offline" hint="After the first visit the whole app runs without a connection." />
        {!storageAvailable() && <SettingRow label="Storage unavailable" hint="Your browser blocks saving. Data lasts only until you close the app." />}
      </Section>

      <Section title="Shortcuts">
        {KEYS.map(([k, d]) => (
          <SettingRow key={k} icon={Keyboard} label={d}><span className="kbd">{k}</span></SettingRow>
        ))}
      </Section>
    </Page>
  );
}
