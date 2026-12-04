import { lazy, Suspense } from 'react';
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom';
import { IconContext } from '@phosphor-icons/react';
import { Layout } from './components/layout/Layout';
import { ErrorBoundary, PageLoader } from './components/ui/Feedback';
import Home from './pages/Home';

// Les autres salles sont chargées à la demande : la page d'accueil reste légère.
const TimeMachine = lazy(() => import('./pages/TimeMachine'));
const Visit = lazy(() => import('./pages/Visit'));
const Museum = lazy(() => import('./pages/Museum'));
const RoomPage = lazy(() => import('./pages/RoomPage'));
const ExhibitPage = lazy(() => import('./pages/ExhibitPage'));
const Challenge = lazy(() => import('./pages/Challenge'));
const CreateFuture = lazy(() => import('./pages/CreateFuture'));
const Passport = lazy(() => import('./pages/Passport'));
const AccessibilityPage = lazy(() => import('./pages/AccessibilityPage'));
const Credits = lazy(() => import('./pages/Credits'));
const NotFound = lazy(() => import('./pages/NotFound'));

function AppRoutes() {
  const { pathname } = useLocation();
  return (
    <ErrorBoundary key={pathname}>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/visite" element={<Visit />} />
          <Route path="/time-machine" element={<TimeMachine />} />
          <Route path="/museum" element={<Museum />} />
          <Route path="/museum/:roomId" element={<RoomPage />} />
          <Route path="/exhibit/:exhibitId" element={<ExhibitPage />} />
          <Route path="/challenge" element={<Challenge />} />
          <Route path="/create" element={<CreateFuture />} />
          <Route path="/passport" element={<Passport />} />
          <Route path="/accessibility" element={<AccessibilityPage />} />
          <Route path="/credits" element={<Credits />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}

export default function App() {
  return (
    <IconContext.Provider value={{ weight: 'fill', size: '1em', color: 'currentColor', mirrored: false }}>
      <HashRouter>
        <Layout>
          <AppRoutes />
        </Layout>
      </HashRouter>
    </IconContext.Provider>
  );
}
