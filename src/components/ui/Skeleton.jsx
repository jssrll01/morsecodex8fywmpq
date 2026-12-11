export function Skeleton({ w = '100%', h = 16, r, className = '', style }) {
  return <span className={'skel ' + className} style={{ width: w, height: h, borderRadius: r, ...style }} aria-hidden="true" />;
}

export function SkeletonText({ lines = 3 }) {
  return (
    <div className="skel-stack" aria-hidden="true">
      {Array.from({ length: lines }).map((_, i) => <Skeleton key={i} h={14} w={i === lines - 1 ? '62%' : '100%'} />)}
    </div>
  );
}

export function ListSkeleton({ rows = 4 }) {
  return (
    <div className="skel-stack" role="status" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <div className="skel-row card" key={i}>
          <Skeleton w={44} h={44} r="var(--r-md)" />
          <div className="skel-grow"><Skeleton h={14} w="55%" /><Skeleton h={12} w="85%" /></div>
        </div>
      ))}
      <span className="sr-only">Loading</span>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="page" role="status" aria-busy="true" aria-label="Loading page">
      <div className="page-head">
        <Skeleton w={44} h={44} r="var(--r-md)" />
        <div className="skel-grow"><Skeleton h={22} w="48%" /><Skeleton h={12} w="30%" /></div>
      </div>
      <div className="card skel-stack"><Skeleton h={14} w="40%" /><Skeleton h={110} r="var(--r-md)" /></div>
      <div className="card skel-stack" style={{ marginTop: 'var(--gap)' }}><Skeleton h={14} w="30%" /><Skeleton h={64} r="var(--r-md)" /></div>
      <span className="sr-only">Loading</span>
    </div>
  );
}
