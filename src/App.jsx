import { Suspense, useEffect, useRef } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { SettingsProvider, useSettings } from './context/SettingsContext.jsx';
import { ToastProvider, useToast } from './context/ToastContext.jsx';
import { DialogProvider } from './context/DialogContext.jsx';
import { ROUTES, pageComponents } from './routes.jsx';
import BottomNav from './components/layout/BottomNav.jsx';
import OfflineBanner from './components/layout/OfflineBanner.jsx';
import Onboarding from './components/layout/Onboarding.jsx';
import InstallBanner from './components/layout/InstallBanner.jsx';
import Page from './components/layout/Page.jsx';
import ErrorBoundary from './components/states/ErrorBoundary.jsx';
import { EmptyState } from './components/states/States.jsx';
import { PageSkeleton } from './components/ui/Skeleton.jsx';
import Button from './components/ui/Button.jsx';
import useOnline from './hooks/useOnline.js';

function NotFound() {
  const go = useNavigate();
  return (
    <Page title="Not found" icon={Compass}>
      <EmptyState icon={Compass} title="This page does not exist" message="Check the address or head back to the translator." action={<Button onClick={() => go('/translator')}>Open translator</Button>} />
    </Page>
  );
}

function Shell() {
  const { settings } = useSettings();
  const loc = useLocation();
  const toast = useToast();
  const online = useOnline();
  const first = useRef(true);
  const start = ROUTES.some((r) => r.path === settings.startPage) ? settings.startPage : '/translator';

  useEffect(() => { window.scrollTo(0, 0); }, [loc.pathname]);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (online) toast.success('Back online');
    else toast.info('You are offline', 'Everything keeps working.');
  }, [online, toast]);

  useEffect(() => {
    const h = () => toast.error('Storage is full', 'Export a backup and clear some history in Settings.');
    window.addEventListener('codex:quota', h);
    return () => window.removeEventListener('codex:quota', h);
  }, [toast]);

  return (
    <div className="app">
      <OfflineBanner online={online} />
      <main className="app-main" id="main">
        <ErrorBoundary key={loc.pathname}>
          <Suspense fallback={<PageSkeleton />}>
            <div key={loc.pathname} className="page-enter">
              <Routes>
                <Route path="/" element={<Navigate to={start} replace />} />
                {ROUTES.map((r) => {
                  const C = pageComponents[r.path];
                  return <Route key={r.path} path={r.path} element={<C />} />;
                })}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </div>
          </Suspense>
        </ErrorBoundary>
      </main>
      <InstallBanner />
      <BottomNav />
      <Onboarding />
    </div>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <ToastProvider>
        <DialogProvider>
          <Shell />
        </DialogProvider>
      </ToastProvider>
    </SettingsProvider>
  );
}
