import { useEffect, useState } from 'react';
import { Check, Database, Download, Home, Languages, Moon, PanelBottom, Palette, RotateCcw, Smartphone, Sparkles, Sun, SunMoon, Trash2, Type, Upload, Volume2, Vibrate, Zap, Settings as SettingsIcon } from 'lucide-react';
import Page from '../components/layout/Page.jsx';
import Segmented from '../components/ui/Segmented.jsx';
import Slider from '../components/ui/Slider.jsx';
import Toggle from '../components/ui/Toggle.jsx';
import Dropdown from '../components/ui/Dropdown.jsx';
import Button from '../components/ui/Button.jsx';
import Counter from '../components/ui/Counter.jsx';
import { Section, SettingRow } from '../components/ui/Field.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useConfirm } from '../context/DialogContext.jsx';
import useInstall from '../hooks/useInstall.js';
import { ROUTES } from '../routes.jsx';
import { ACCENTS, SYMBOL_STYLES, WAVEFORMS } from '../utils/settings.js';
import { ALPHABETS, SEPARATORS } from '../utils/morse.js';
import { STORAGE_EVENT, clearAll, emit, exportAll, importAll, remove, usage } from '../utils/storage.js';
import { downloadFile, pickFile, readFileText } from '../utils/files.js';
import { formatBytes } from '../utils/format.js';
import { beep } from '../utils/audio.js';

const START = ROUTES.map((r) => ({ value: r.path, label: r.label }));
const SEPS = Object.entries(SEPARATORS).map(([value, v]) => ({ value, label: v.label }));
const SYMS = SYMBOL_STYLES.map((s) => ({ value: s.id, label: s.label }));
const THEMES = [{ value: 'auto', label: 'Auto', icon: SunMoon }, { value: 'light', label: 'Light', icon: Sun }, { value: 'dark', label: 'Dark', icon: Moon }];

export default function Settings() {
  const { settings: s, update, reset } = useSettings();
  const toast = useToast();
  const confirm = useConfirm();
  const { canInstall, installed, ios, install } = useInstall();
  const [u, setU] = useState(() => usage());
  useEffect(() => {
    const f = () => setU(usage());
    window.addEventListener(STORAGE_EVENT, f);
    return () => window.removeEventListener(STORAGE_EVENT, f);
  }, []);
  const set = (k) => (v) => update({ [k]: v });
  const symId = (SYMBOL_STYLES.find((x) => x.dot === s.dotChar && x.dash === s.dashChar) || SYMBOL_STYLES[0]).id;

  const doExport = () => { downloadFile('morse-codex-backup.json', JSON.stringify(exportAll(), null, 2), 'application/json'); toast.success('Backup saved'); };
  const doImport = async () => {
    const f = await pickFile('.json');
    if (!f) return;
    try {
      const n = importAll(JSON.parse(await readFileText(f)));
      toast.success('Backup restored', n + ' items imported');
    } catch (e) { toast.error('Import failed', e.message || 'Invalid file'); }
  };
  const clearHistory = async () => {
    if (await confirm({ title: 'Clear history?', message: 'All saved translations will be deleted.', confirmLabel: 'Clear', danger: true })) {
      remove('history'); emit('history'); setU(usage()); toast.success('History cleared');
    }
  };
  const doReset = async () => {
    if (await confirm({ title: 'Reset settings?', message: 'Your data stays. Only settings return to defaults.', confirmLabel: 'Reset', danger: true })) { reset(); toast.success('Settings reset'); }
  };
  const wipe = async () => {
    if (await confirm({ title: 'Delete all data?', message: 'History, favorites, templates, stats and settings will be erased from this device. This cannot be undone.', confirmLabel: 'Delete everything', danger: true })) {
      clearAll(); toast.success('All data deleted');
    }
  };
  const doInstall = async () => { const r = await install(); if (r === 'accepted') toast.success('Installing Morse Codex'); };

  return (
    <Page title="Settings" subtitle="Make it yours" icon={SettingsIcon}>
      <Section title="Appearance">
        <SettingRow stack icon={Sun} label="Theme"><Segmented label="Theme" value={s.theme} options={THEMES} onChange={set('theme')} /></SettingRow>
        <SettingRow stack icon={Palette} label="Accent color" hint="Gradient presets from one hue family">
          <div className="swatches">
            {ACCENTS.map((a) => (
              <button key={a.id} type="button" aria-label={a.label} aria-pressed={s.accent === a.id} className={'swatch' + (s.accent === a.id ? ' on' : '')} style={{ background: 'linear-gradient(135deg, hsl(' + a.h + ' 96% 62%), hsl(' + (a.h - 14) + ' 92% 52%))' }} onClick={() => update({ accent: a.id })}>
                {s.accent === a.id && <Check size={20} aria-hidden="true" />}
              </button>
            ))}
          </div>
        </SettingRow>
        <SettingRow stack icon={Type} label="Font size"><Slider label="Font size" value={s.fontScale} min={85} max={130} step={5} unit="%" onChange={set('fontScale')} /></SettingRow>
        <SettingRow stack label="Density"><Segmented label="Density" value={s.density} onChange={set('density')} options={[{ value: 'comfortable', label: 'Comfortable' }, { value: 'compact', label: 'Compact' }]} /></SettingRow>
        <SettingRow stack label="Corner radius"><Segmented label="Corner radius" value={s.radius} onChange={set('radius')} options={[{ value: 'sharp', label: 'Sharp' }, { value: 'soft', label: 'Soft' }, { value: 'round', label: 'Round' }]} /></SettingRow>
        <SettingRow stack icon={Sparkles} label="Animation intensity"><Segmented label="Animation intensity" value={s.animations === 'subtle' ? 'subtle' : 'full'} onChange={set('animations')} options={[{ value: 'full', label: 'Full' }, { value: 'subtle', label: 'Subtle' }]} /></SettingRow>
        <SettingRow label="Reduced motion" hint="Turns animations off. Also follows your device setting."><Toggle label="Reduced motion" checked={s.reducedMotion} onChange={set('reducedMotion')} /></SettingRow>
        <SettingRow icon={PanelBottom} label="Navigation labels" hint="Show text under the bottom icons"><Toggle label="Navigation labels" checked={s.navLabels} onChange={set('navLabels')} /></SettingRow>
        <SettingRow stack icon={Home} label="Start page"><Dropdown label="Start page" value={s.startPage} options={START} onChange={set('startPage')} /></SettingRow>
      </Section>

      <Section title="Morse">
        <SettingRow stack icon={Languages} label="Language and alphabet"><Dropdown label="Alphabet" value={s.alphabet} options={ALPHABETS} onChange={set('alphabet')} /></SettingRow>
        <SettingRow stack label="Dot and dash symbols"><Dropdown label="Symbols" value={symId} options={SYMS} onChange={(id) => { const x = SYMBOL_STYLES.find((y) => y.id === id); update({ dotChar: x.dot, dashChar: x.dash }); }} /></SettingRow>
        <SettingRow stack label="Word separator"><Dropdown label="Separator" value={s.separator} options={SEPS} onChange={set('separator')} /></SettingRow>
        <SettingRow stack label="Unsupported characters"><Segmented label="Unsupported characters" value={s.invalidMode} onChange={set('invalidMode')} options={[{ value: 'skip', label: 'Skip' }, { value: 'signal', label: 'Error signal' }]} /></SettingRow>
        <SettingRow label="Prefer prosigns" hint="Decode shared codes as AR, AS, BT, KN"><Toggle label="Prefer prosigns" checked={s.prosignsPreferred} onChange={set('prosignsPreferred')} /></SettingRow>
        <SettingRow label="Live translation" hint="Off shows a Translate button with typed reveal"><Toggle label="Live translation" checked={s.liveTranslate} onChange={set('liveTranslate')} /></SettingRow>
        <SettingRow label="Auto-save history"><Toggle label="Auto-save history" checked={s.autoSaveHistory} onChange={set('autoSaveHistory')} /></SettingRow>
      </Section>

      <Section title="Sound and output">
        <SettingRow stack icon={Volume2} label="Speed"><Slider label="Speed" value={s.wpm} min={5} max={40} unit=" WPM" onChange={set('wpm')} /></SettingRow>
        <SettingRow label="Farnsworth spacing" hint="Longer gaps between characters"><Toggle label="Farnsworth spacing" checked={s.farnsworthOn} onChange={set('farnsworthOn')} /></SettingRow>
        {s.farnsworthOn && <SettingRow stack label="Effective speed"><Slider label="Farnsworth WPM" value={Math.min(s.farnsworth, Math.max(3, s.wpm - 1))} min={2} max={Math.max(3, s.wpm - 1)} unit=" WPM" onChange={set('farnsworth')} /></SettingRow>}
        <SettingRow stack label="Tone frequency"><Slider label="Tone frequency" value={s.frequency} min={300} max={1000} step={10} unit=" Hz" onChange={set('frequency')} /></SettingRow>
        <SettingRow stack label="Volume"><Slider label="Volume" value={s.volume} min={0} max={1} step={0.05} format={(v) => Math.round(v * 100)} unit="%" onChange={set('volume')} /></SettingRow>
        <SettingRow stack label="Waveform"><Dropdown label="Waveform" value={s.waveform} options={WAVEFORMS} onChange={set('waveform')} /></SettingRow>
        <SettingRow label="Sound"><Toggle label="Sound" checked={s.soundOn} onChange={set('soundOn')} /></SettingRow>
        <SettingRow icon={Vibrate} label="Haptics" hint="Vibration on taps and signals"><Toggle label="Haptics" checked={s.hapticsOn} onChange={set('hapticsOn')} /></SettingRow>
        <SettingRow icon={Zap} label="Screen flash output"><Toggle label="Screen flash output" checked={s.flashOn} onChange={set('flashOn')} /></SettingRow>
        <SettingRow label="Loop playback"><Toggle label="Loop playback" checked={s.loop} onChange={set('loop')} /></SettingRow>
        <SettingRow label="Test tone"><Button variant="secondary" size="sm" icon={Volume2} onClick={() => beep(s, 240)}>Play</Button></SettingRow>
      </Section>

      <Section title="Practice">
        <SettingRow stack label="Daily goal" hint="Items answered per day"><Slider label="Daily goal" value={s.dailyGoal} min={5} max={50} step={5} onChange={set('dailyGoal')} /></SettingRow>
        <SettingRow stack label="Tap keyer speed"><Slider label="Keyer speed" value={s.keyerWpm} min={5} max={30} unit=" WPM" onChange={set('keyerWpm')} /></SettingRow>
      </Section>

      <Section title="Data on this device">
        <SettingRow stack icon={Database} label="Storage used" hint={u.items + ' items'}>
          <div className="stack">
            <p className="out-text"><Counter value={u.bytes} format={formatBytes} /></p>
            <div className="usage" role="progressbar" aria-label="Storage used" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((u.bytes / u.limit) * 100)}><i style={{ transform: 'scaleX(' + Math.max(0.01, Math.min(1, u.bytes / u.limit)) + ')' }} /></div>
          </div>
        </SettingRow>
        <SettingRow label="Export backup" hint="All data as JSON"><Button variant="secondary" size="sm" icon={Download} onClick={doExport}>Export</Button></SettingRow>
        <SettingRow label="Import backup" hint="Restore from a JSON file"><Button variant="secondary" size="sm" icon={Upload} onClick={doImport}>Import</Button></SettingRow>
        <SettingRow label="Clear history"><Button variant="danger" size="sm" icon={Trash2} onClick={clearHistory}>Clear</Button></SettingRow>
        <SettingRow label="Reset settings"><Button variant="danger" size="sm" icon={RotateCcw} onClick={doReset}>Reset</Button></SettingRow>
        <SettingRow label="Delete all data"><Button variant="danger" size="sm" icon={Trash2} onClick={wipe}>Delete</Button></SettingRow>
      </Section>

      <Section title="App">
        <SettingRow icon={Smartphone} label="Install app" hint={installed ? 'Installed on this device' : canInstall ? 'Add to your home screen' : ios ? 'Share menu, then Add to Home Screen' : 'Use your browser menu to install'}>
          {canInstall && !installed && <Button size="sm" icon={Download} onClick={doInstall}>Install</Button>}
        </SettingRow>
        <SettingRow icon={Sparkles} label="Welcome walkthrough"><Button variant="secondary" size="sm" onClick={() => update({ onboarded: false })}>Replay</Button></SettingRow>
      </Section>
    </Page>
  );
}
