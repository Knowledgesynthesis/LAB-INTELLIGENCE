import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

export const labComponents: Record<string, LazyExoticComponent<ComponentType>> = {
  bayes: lazy(() => import('./BayesLab')),
  'predictive-values': lazy(() => import('./PredictiveValuesLab')),
  nomogram: lazy(() => import('./NomogramLab')),
  combine: lazy(() => import('./CombineLab')),
  thresholds: lazy(() => import('./ThresholdsLab')),
  roc: lazy(() => import('./RocLab')),
  variation: lazy(() => import('./VariationLab')),
  preanalytic: lazy(() => import('./PreanalyticLab')),
  alerts: lazy(() => import('./AlertsLab')),
};
