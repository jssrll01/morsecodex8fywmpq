import { Pause, Play, Repeat, SlidersHorizontal, Square } from 'lucide-react';
import Button from '../ui/Button.jsx';
import IconButton from '../ui/IconButton.jsx';
import { useSettings } from '../../context/SettingsContext.jsx';
import { tap } from '../../utils/haptics.js';

export default function PlayerBar({ pl, code, disabled, onOpenAudio }) {
  const { settings, update } = useSettings();
  const playing = pl.status === 'playing';
  const pct = Math.round(pl.progress * 100);
  const toggle = () => { tap(12); pl.toggle(code, settings); };
  const loop = () => { update({ loop: !settings.loop }); pl.setOpts({ loop: !settings.loop }); };
  return (
    <div className="stack">
      <div className="lamp-row">
        <span className={'lamp' + (pl.on ? ' on' : '')} aria-hidden="true" />
        <div className="pbar" role="progressbar" aria-label="Playback progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
          <i style={{ transform: 'scaleX(' + pl.progress + ')' }} />
        </div>
        <span className="mono hint">{pct}%</span>
      </div>
      <div className="pctl">
        <Button className="pctl-main" size="lg" icon={playing ? Pause : Play} disabled={disabled} onClick={toggle}>
          {playing ? 'Pause' : pl.status === 'paused' ? 'Resume' : 'Play'}
        </Button>
        <IconButton icon={Square} label="Stop" disabled={pl.status === 'idle'} onClick={() => pl.stop()} />
        <IconButton icon={Repeat} label="Loop playback" active={settings.loop} onClick={loop} />
        {onOpenAudio && <IconButton icon={SlidersHorizontal} label="Audio and output settings" onClick={onOpenAudio} />}
      </div>
    </div>
  );
}
