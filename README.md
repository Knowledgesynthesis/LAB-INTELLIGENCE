# Lab Intelligence

Interactive course in diagnostic reasoning and laboratory stewardship: what a result means, when a test is worth ordering, and when the result itself is wrong.

**Live:** https://lab-intelligence.vercel.app

## What's inside

| | |
|---|---|
| **12 lessons in 4 units** | Probability foundations · Bayesian reasoning · Reading the numbers · Stewardship in practice. Each lesson mixes short explanations, live widgets and retrieval-practice questions with explained feedback. |
| **9 labs** | Bayes calculator with a 1,000-person icon array, predictive values vs prevalence, Fagan nomogram with chained results, combining tests (with correlation), test/treatment thresholds, ROC explorer, reference change values, a pre-analytic error detective game, and alert burden/calibration. |
| **7 branching cases** | Chest pain (hs-troponin pathways), pleuritic pain (PERC, YEARS, age-adjusted D-dimer), pneumonia to septic shock (cultures, procalcitonin), bacteriuria and delirium, C. difficile testing, biotin interference, adrenal incidentaloma. Every decision is rated best / acceptable / low value / harmful, with the evidence. |
| **Practice** | Interleaved 10-question quiz, practice by lesson, review of missed questions, and an unlimited calculation gym. |
| **Reference** | Formulas, likelihood-ratio guide, accuracy of common tests, interval LRs, biological variation and RCVs, glossary, and the full source list. |

Progress, theme and answers are stored locally in the browser. The app installs as a PWA and works offline.

## Evidence policy

- Every figure and recommendation is tied to a source in [`src/data/sources.ts`](src/data/sources.ts), each with a PubMed ID or DOI that was checked against PubMed. Content was last reviewed in **December 2026** (2026 AHA/ACC pulmonary embolism guideline, Surviving Sepsis Campaign 2026, ESC/ACC/AHA chest-pain and ACS guidelines, IDSA, ESE/ENSAT, and others).
- Calculations are pure functions in [`src/lib/math`](src/lib/math) with unit and property tests. Numeric quiz answers are recomputed from first principles in the test suite.
- Content tests fail the build if a cited source is missing, a case path dead-ends, a lesson lacks questions, or a correct answer is given away by its length. Answer options are shown in random order.

## Development

Requires Node 22.22 or later.

```bash
npm install
npm run dev          # http://localhost:5173
npm run check        # typecheck + lint + unit tests
npm run build        # production build in dist/
npm run test:e2e     # Playwright: every route on desktop and mobile, axe (light and dark), user flows
```

The end-to-end suite builds nothing itself: run `npm run build` first; it serves `dist/` with `vite preview`.

## Stack

React 19, React Router 8, TypeScript 6, Vite 8, Tailwind CSS 4, Zustand, vite-plugin-pwa. Charts are hand-built SVG components in [`src/components/viz`](src/components/viz). Tests: Vitest, Playwright and axe-core. Deployed on Vercel from `main` (`vercel.json` rewrites routes to the single-page app).

```
src/
  lessons/   one file per lesson         labs/     interactive labs
  data/      sources, questions, cases, reference tables
  lib/math/  probability, thresholds, ROC, variation (tested)
  components/viz, widgets, ui            pages/    routes
e2e/         Playwright specs
```

A learning tool, not clinical advice: apply local protocols and clinical judgment.
