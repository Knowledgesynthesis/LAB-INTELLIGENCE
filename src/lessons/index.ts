import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

export const lessonComponents: Record<string, LazyExoticComponent<ComponentType>> = {
  'base-rates': lazy(() => import('./base-rates')),
  accuracy: lazy(() => import('./accuracy')),
  'predictive-values': lazy(() => import('./predictive-values')),
  'likelihood-ratios': lazy(() => import('./likelihood-ratios')),
  sequential: lazy(() => import('./sequential')),
  thresholds: lazy(() => import('./thresholds')),
  roc: lazy(() => import('./roc')),
  variation: lazy(() => import('./variation')),
  preanalytic: lazy(() => import('./preanalytic')),
  value: lazy(() => import('./value')),
  pathways: lazy(() => import('./pathways')),
  'decision-support': lazy(() => import('./decision-support')),
};
