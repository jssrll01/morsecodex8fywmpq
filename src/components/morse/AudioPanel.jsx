import { Volume2 } from 'lucide-react';
import Modal from '../ui/Modal.jsx';
import Slider from '../ui/Slider.jsx';
import Toggle from '../ui/Toggle.jsx';
import Dropdown from '../ui/Dropdown.jsx';
import Button from '../ui/Button.jsx';
import { Section, SettingRow } from '../ui/Field.jsx';
import { useSettings } from '../../context/SettingsContext.jsx';
import { WAVEFORMS } from '../../utils/settings.js';
import { beep } from '../../utils/audio.js';

export default function AudioPanel({ open, onClose }) {
  const { settings: s, update } = useSettings();
  const set = (k) => (v) => update({ [k]: v });
  return (
    <Modal open={open} onClose={onClose} title="Audio and output" variant="sheet">
      <div className="stack">
        <Slider label="Speed" value={s.wpm} min={5} max={40} unit=" WPM" onChange={set('wpm')} />
        <Slider label="Tone frequency" value={s.frequency} min={300} max={1000} step={10} unit=" Hz" onChange={set('frequency')} />
        <Slider label="Volume" value={s.volume} min={0} max={1} step={0.05} format={(v) => Math.round(v * 100)} unit="%" onChange={set('volume')} />
        <Dropdown label="Waveform" value={s.waveform} options={WAVEFORMS} onChange={set('waveform')} />
        <Section>
          <SettingRow label="Farnsworth spacing" hint="Normal character speed, longer gaps"><Toggle label="Farnsworth spacing" checked={s.farnsworthOn} onChange={set('farnsworthOn')} /></SettingRow>
          {s.farnsworthOn && (
            <SettingRow stack label="Effective speed">
              <Slider label="Farnsworth WPM" value={Math.min(s.farnsworth, Math.max(3, s.wpm - 1))} min={2} max={Math.max(3, s.wpm - 1)} unit=" WPM" onChange={set('farnsworth')} />
            </SettingRow>
          )}
          <SettingRow label="Sound"><Toggle label="Sound" checked={s.soundOn} onChange={set('soundOn')} /></SettingRow>
          <SettingRow label="Vibration" hint="On supported phones"><Toggle label="Vibration" checked={s.hapticsOn} onChange={set('hapticsOn')} /></SettingRow>
          <SettingRow label="Screen flash" hint="Whole screen blinks with the signal"><Toggle label="Screen flash" checked={s.flashOn} onChange={set('flashOn')} /></SettingRow>
        </Section>
        <Button variant="secondary" icon={Volume2} onClick={() => beep(s, 240)}>Test tone</Button>
      </div>
    </Modal>
  );
}
