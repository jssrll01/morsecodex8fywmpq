import IconButton from '../ui/IconButton.jsx';

export default function EntryCard({ title, meta, code, playing = false, badge, actions = [] }) {
  return (
    <article className={'entry' + (playing ? ' playing' : '')}>
      <div className="entry-top">
        <div className="entry-tx">
          <h3>{title}</h3>
          {meta && <span className="entry-meta">{meta}</span>}
        </div>
        {badge}
      </div>
      {code && <p className="entry-code mono">{code}</p>}
      <div className="entry-actions">
        {actions.map((a) => (
          <IconButton key={a.label} icon={a.icon} label={a.label} active={a.active} tone={a.tone} disabled={a.disabled} onClick={a.onClick} />
        ))}
      </div>
    </article>
  );
}
