import { useEffect } from 'react';

const BASE = 'Lab Intelligence';

/** Sets document.title for the current page. */
export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${BASE}` : `${BASE} — diagnostic reasoning and laboratory stewardship`;
  }, [title]);
}
