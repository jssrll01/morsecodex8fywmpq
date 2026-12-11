import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Download } from 'lucide-react';
import { MORE_ICON, ROUTES } from '../../routes.jsx';
import { useSettings } from '../../context/SettingsContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import Modal from '../ui/Modal.jsx';
import useInstall from '../../hooks/useInstall.js';
import { tap } from '../../utils/haptics.js';

export default function BottomNav() {
  const { settings } = useSettings();
  const loc = useLocation();
  const go = useNavigate();
  const toast = useToast();
  const { canInstall, installed, install } = useInstall();
  const [more, setMore] = useState(false);
  const main = ROUTES.filter((r) => r.nav);
  const rest = ROUTES.filter((r) => !r.nav);
  const moreActive = rest.some((r) => loc.pathname.indexOf(r.path) === 0);
  const MoreIcon = MORE_ICON;

  const open = (path) => { setMore(false); go(path); };
  const doInstall = async () => {
    const res = await install();
    setMore(false);
    if (res === 'accepted') toast.success('Installing Morse Codex');
  };

  return (
    <>
      <nav className="nav" aria-label="Main navigation">
        <div className="nav-inner">
          {main.map((r) => (
            <NavLink key={r.path} to={r.path} onClick={() => tap(8)} className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')} aria-label={r.label}>
              <span className="nav-ic"><r.icon size={22} aria-hidden="true" /></span>
              {settings.navLabels && <span className="nav-lb">{r.label}</span>}
            </NavLink>
          ))}
          <button type="button" className={'nav-item' + (moreActive ? ' active' : '')} aria-label="More" aria-haspopup="dialog" onClick={() => { tap(8); setMore(true); }}>
            <span className="nav-ic"><MoreIcon size={22} aria-hidden="true" /></span>
            {settings.navLabels && <span className="nav-lb">More</span>}
          </button>
        </div>
      </nav>
      <Modal open={more} onClose={() => setMore(false)} title="More" variant="sheet">
        <ul className="more-list">
          {rest.map((r) => (
            <li key={r.path}>
              <button type="button" className={'more-item' + (loc.pathname.indexOf(r.path) === 0 ? ' active' : '')} onClick={() => open(r.path)}>
                <span className="row-ic"><r.icon size={19} aria-hidden="true" /></span>
                <span>{r.label}</span>
              </button>
            </li>
          ))}
          {canInstall && !installed && (
            <li>
              <button type="button" className="more-item" onClick={doInstall}>
                <span className="row-ic"><Download size={19} aria-hidden="true" /></span>
                <span>Install app</span>
              </button>
            </li>
          )}
        </ul>
      </Modal>
    </>
  );
}
