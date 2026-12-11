import { CircleCheck, Inbox, RefreshCw, TriangleAlert, WifiOff } from 'lucide-react';
import Button from '../ui/Button.jsx';

function State({ icon: Icon, tone = 'default', title, message, action, children }) {
  return (
    <div className={'state tone-' + tone} role={tone === 'error' ? 'alert' : 'status'}>
      <span className="state-ic"><Icon size={28} strokeWidth={1.8} aria-hidden="true" /></span>
      <h3>{title}</h3>
      {message && <p>{message}</p>}
      {action}
      {children}
    </div>
  );
}

export function EmptyState({ icon = Inbox, title = 'Nothing here yet', message, action }) {
  return <State icon={icon} title={title} message={message} action={action} />;
}

export function ErrorState({ title = 'Something went wrong', message, onRetry }) {
  return (
    <State
      icon={TriangleAlert}
      tone="error"
      title={title}
      message={message}
      action={onRetry && <Button variant="secondary" icon={RefreshCw} onClick={onRetry}>Try again</Button>}
    />
  );
}

export function OfflineState({ message = 'This feature needs a connection. Everything else keeps working offline.' }) {
  return <State icon={WifiOff} title="You are offline" message={message} />;
}

export function SuccessState({ title = 'Done', message, action }) {
  return <State icon={CircleCheck} tone="success" title={title} message={message} action={action} />;
}
