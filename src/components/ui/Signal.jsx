import { memo, useId } from 'react';

export function Logo({ size = 28 }) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--accent-1)" />
          <stop offset="1" stopColor="var(--accent-2)" />
        </linearGradient>
      </defs>
      <rect x="14" y="30" width="16" height="16" rx="8" fill={'url(#' + id + ')'} />
      <rect x="38" y="30" width="48" height="16" rx="8" fill={'url(#' + id + ')'} />
      <rect x="14" y="54" width="48" height="16" rx="8" fill={'url(#' + id + ')'} />
      <rect x="70" y="54" width="16" height="16" rx="8" fill={'url(#' + id + ')'} />
    </svg>
  );
}

function SignalBase({ pattern = '.-.', live = false, className = '' }) {
  return (
    <span className={'signal' + (live ? ' live' : '') + (className ? ' ' + className : '')} aria-hidden="true">
      {pattern.split('').map((c, i) => <i key={i} className={c === '.' ? 'dot' : 'dash'} style={{ '--i': i }} />)}
    </span>
  );
}

export const Signal = memo(SignalBase);
