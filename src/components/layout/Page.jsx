import useReady from '../../hooks/useReady.js';
import { ListSkeleton } from '../ui/Skeleton.jsx';

export default function Page({ title, subtitle, icon: Icon, right, children, skeleton }) {
  const ready = useReady();
  return (
    <section className="page">
      <header className="page-head">
        {Icon && <span className="page-ic"><Icon size={22} aria-hidden="true" /></span>}
        <div className="page-tx">
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {right && <div className="page-right">{right}</div>}
      </header>
      {ready ? <div className="page-body stagger">{children}</div> : skeleton || <ListSkeleton />}
    </section>
  );
}
