import { lazy } from 'react';
import { createBrowserRouter, Navigate } from 'react-router';
import { AppShell } from './components/AppShell';

const Home = lazy(() => import('./pages/Home'));
const Learn = lazy(() => import('./pages/Learn'));
const Lesson = lazy(() => import('./pages/Lesson'));
const Labs = lazy(() => import('./pages/Labs'));
const Lab = lazy(() => import('./pages/Lab'));
const Cases = lazy(() => import('./pages/Cases'));
const CasePlayer = lazy(() => import('./pages/CasePlayer'));
const Practice = lazy(() => import('./pages/Practice'));
const Reference = lazy(() => import('./pages/Reference'));
const Progress = lazy(() => import('./pages/Progress'));
const NotFound = lazy(() => import('./pages/NotFound'));

/** Paths from the previous version of the app, kept so old links still land somewhere useful. */
const legacy: Array<[string, string]> = [
  ['bayesian', '/labs/bayes'],
  ['fagan', '/labs/nomogram'],
  ['roc', '/labs/roc'],
  ['ppv-npv', '/labs/predictive-values'],
  ['cascade', '/learn/value'],
  ['stewardship', '/cases'],
  ['stewardship/case/:caseId', '/cases'],
  ['modules', '/learn'],
  ['modules/:moduleId', '/learn'],
  ['assessment', '/practice'],
  ['assessment/:assessmentId', '/practice'],
  ['glossary', '/reference#glossary'],
  ['settings', '/progress'],
];

export const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: [
      { index: true, element: <Home /> },
      { path: 'learn', element: <Learn /> },
      { path: 'learn/:lessonId', element: <Lesson /> },
      { path: 'labs', element: <Labs /> },
      { path: 'labs/:labId', element: <Lab /> },
      { path: 'cases', element: <Cases /> },
      { path: 'cases/:caseId', element: <CasePlayer /> },
      { path: 'practice', element: <Practice /> },
      { path: 'reference', element: <Reference /> },
      { path: 'progress', element: <Progress /> },
      ...legacy.map(([path, to]) => ({ path, element: <Navigate to={to} replace /> })),
      { path: '*', element: <NotFound /> },
    ],
  },
]);
