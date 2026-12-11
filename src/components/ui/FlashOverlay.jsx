import { memo } from 'react';

function FlashOverlay({ on }) {
  return <div className={'flash' + (on ? ' on' : '')} aria-hidden="true" />;
}

export default memo(FlashOverlay);
