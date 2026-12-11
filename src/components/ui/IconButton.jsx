import { memo } from 'react';

function IconButton({ icon: Icon, label, active = false, tone = 'default', size = 20, className = '', ...rest }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...rest}
      className={'icon-btn' + (active ? ' active' : '') + ' tone-' + tone + (className ? ' ' + className : '')}
    >
      <Icon size={size} strokeWidth={2.1} aria-hidden="true" />
    </button>
  );
}

export default memo(IconButton);
