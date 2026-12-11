import { Download, Share, X } from 'lucide-react';
import Button from '../ui/Button.jsx';
import IconButton from '../ui/IconButton.jsx';
import { Logo } from '../ui/Signal.jsx';
import { useSettings } from '../../context/SettingsContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import useInstall from '../../hooks/useInstall.js';
import useLocalStorage from '../../hooks/useLocalStorage.js';

export default function InstallBanner() {
  const { settings } = useSettings();
  const toast = useToast();
  const { canInstall, installed, ios, install } = useInstall();
  const [dismissed, setDismissed] = useLocalStorage('installDismissed', false);
  if (!settings.onboarded || installed || dismissed || !(canInstall || ios)) return null;
  const go = async () => { const r = await install(); if (r === 'accepted') toast.success('Installing Morse Codex'); };
  return (
    <div className="install">
      <div className="install-card" role="region" aria-label="Install app">
        <Logo size={36} />
        <div className="install-tx">
          <b>Install Morse Codex</b>
          <span>{canInstall ? 'Faster launch and full offline use.' : 'Tap Share, then Add to Home Screen.'}</span>
        </div>
        {canInstall ? <Button size="sm" icon={Download} onClick={go}>Install</Button> : <Share size={20} aria-hidden="true" />}
        <IconButton icon={X} label="Dismiss" size={18} onClick={() => setDismissed(true)} />
      </div>
    </div>
  );
}
