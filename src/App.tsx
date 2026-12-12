import { useEffect } from 'react';
import { createHashRouter, Navigate, RouterProvider, useLocation, useParams } from 'react-router-dom';
import { Layout } from './components/Layout.tsx';
import { ChapterScreen } from './screens/ChapterScreen.tsx';
import { CardScreen } from './screens/CardScreen.tsx';
import { CoursScreen } from './screens/CoursScreen.tsx';
import { DashboardScreen } from './screens/DashboardScreen.tsx';
import { DecksScreen } from './screens/DecksScreen.tsx';
import { FicheScreen } from './screens/FicheScreen.tsx';
import { NotFound } from './screens/NotFound.tsx';
import { CasQuizRoute } from './screens/CasQuizScreen.tsx';
import { QuizRoute } from './screens/QuizScreen.tsx';
import { DailySessionScreen, FreeSessionScreen, TestRoute } from './screens/SessionScreen.tsx';
import { SettingsScreen } from './screens/SettingsScreen.tsx';
import { SubjectsScreen } from './screens/SubjectsScreen.tsx';
import { ThemeScreen } from './screens/ThemeScreen.tsx';
import { TodayScreen } from './screens/TodayScreen.tsx';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

// Old addresses of the fiches tab, before it became the subjects tab: an installed app may still open them.
function OldFicheRoute() {
  const { deckId = '' } = useParams();
  return <Navigate to={`/matieres/${deckId}/fiche`} replace />;
}

function Root() {
  return (
    <>
      <ScrollToTop />
      <Layout />
    </>
  );
}

const router = createHashRouter([
  // Sessions are full screen: no tab bar.
  { path: '/session', element: <DailySessionScreen /> },
  { path: '/session/libre/:deckId/:themeId', element: <FreeSessionScreen /> },
  { path: '/test/:deckId', element: <TestRoute /> },
  { path: '/test/:deckId/:themeId', element: <TestRoute /> },
  // A fiche is read full screen too.
  { path: '/matieres/:deckId/fiche', element: <FicheScreen /> },
  { path: '/matieres/:deckId/flash', element: <FicheScreen mode="flash" /> },
  { path: '/matieres/:deckId/exos', element: <FicheScreen mode="exos" /> },
  { path: '/matieres/:deckId/cours', element: <CoursScreen /> },
  { path: '/fiches/:deckId', element: <OldFicheRoute /> },
  { path: '/cas/:scope', element: <CasQuizRoute /> },
  { path: '/quiz/matiere/:ue', element: <QuizRoute /> },
  { path: '/quiz/:deckId', element: <QuizRoute /> },
  {
    element: <Root />,
    children: [
      { path: '/', element: <TodayScreen /> },
      { path: '/paquets', element: <DecksScreen /> },
      { path: '/paquets/:deckId/:themeId', element: <ThemeScreen /> },
      { path: '/matieres', element: <SubjectsScreen /> },
      { path: '/matieres/:deckId', element: <ChapterScreen /> },
      { path: '/fiches', element: <Navigate to="/matieres" replace /> },
      { path: '/carte/:cardId', element: <CardScreen /> },
      { path: '/tableau', element: <DashboardScreen /> },
      { path: '/reglages', element: <SettingsScreen /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
