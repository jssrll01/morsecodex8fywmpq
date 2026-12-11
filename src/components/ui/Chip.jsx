import { memo } from 'react';

function Chip({ active = false, onClick, icon: Icon, children }) {
  return (
    <button type="button" className={'chip' + (active ? ' on' : '')} aria-pressed={active} onClick={onClick}>
      {Icon && <Icon size={15} aria-hidden="true" />}
      <span>{children}</span>
    </button>
  );
}

export default memo(Chip);
