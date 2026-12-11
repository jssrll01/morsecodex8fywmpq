import { lazy } from 'react';
import { BookOpen, GraduationCap, History as HistoryIcon, Info, LayoutGrid, Languages, Radio, Settings as SettingsIcon, Shuffle, Star } from 'lucide-react';
import Page from './components/layout/Page.jsx';
import { EmptyState } from './components/states/States.jsx';

export const ROUTES = [
  { path: '/translator', label: 'Translate', icon: Languages, file: 'Translator', nav: true },
  { path: '/practice', label: 'Practice', icon: GraduationCap, file: 'Practice', nav: true },
  { path: '/keyer', label: 'Keyer', icon: Radio, file: 'TapKeyer', nav: true },
  { path: '/history', label: 'History', icon: HistoryIcon, file: 'History', nav: true },
  { path: '/generator', label: 'Generator', icon: Shuffle, file: 'Generator' },
  { path: '/chart', label: 'Chart & Tools', icon: BookOpen, file: 'Chart' },
  { path: '/favorites', label: 'Favorites', icon: Star, file: 'Favorites' },
  { path: '/settings', label: 'Settings', icon: SettingsIcon, file: 'Settings' },
  { path: '/about', label: 'About', icon: Info, file: 'About' }
];

export const MORE_ICON = LayoutGrid;

const modules = import.meta.glob('./pages/*.jsx');

export const pageComponents = Object.fromEntries(
  ROUTES.map((r) => {
    const loader = modules['./pages/' + r.file + '.jsx'];
    const Comp = loader
      ? lazy(loader)
      : lazy(() => Promise.resolve({
          default: () => (
            <Page title={r.label} icon={r.icon}>
              <EmptyState icon={r.icon} title="Page not installed yet" message="This screen arrives in Phase 2. The app shell and navigation are working." />
            </Page>
          )
        }));
    return [r.path, Comp];
  })
);
