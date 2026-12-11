import { memo } from 'react';
import { formatCode } from '../../utils/morse.js';

function MorseView({ words, active = -1, settings, showChars = true }) {
  let idx = -1;
  return (
    <div className="mv">
      {words.map((w, wi) => (
        <span className="mv-word" key={wi}>
          {w.map((l) => {
            idx += 1;
            return (
              <span key={idx} className={'mv-glyph' + (idx === active ? ' on' : '') + (l.invalid ? ' bad' : '')}>
                {showChars && <span className="mv-ch">{l.ch}</span>}
                <span className="mv-code mono">{formatCode(l.code, settings)}</span>
              </span>
            );
          })}
        </span>
      ))}
    </div>
  );
}

export default memo(MorseView);
