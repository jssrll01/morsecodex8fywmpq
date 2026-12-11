import { WifiOff } from 'lucide-react';

export default function OfflineBanner({ online }) {
  return (
    <div className={'offline' + (online ? '' : ' show')} role="status" aria-live="polite" aria-hidden={online}>
      <WifiOff size={16} aria-hidden="true" />
      <span>Offline mode. Everything still works.</span>
    </div>
  );
}
