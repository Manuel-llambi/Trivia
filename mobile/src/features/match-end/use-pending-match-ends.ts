import { useCallback, useEffect, useRef } from 'react';

import type { MatchEndSource } from './match-end-source';

/**
 * Asks the server for resolved matches whose end screen is ready (H19) and hands the one to open
 * to `onOpen`. With `matchId`, only that match counts (the Match detail, after the Day summary or
 * the expulsion sheet: N3). The server decides readiness: an unseen expulsion sheet goes first.
 * A failed request opens nothing; the next check asks again (provisional). Overlapping checks
 * are ignored, so a quick focus change never opens the screen twice.
 */
export function usePendingMatchEnds(source: MatchEndSource, onOpen: (matchId: string) => void) {
  const checking = useRef(false);
  const open = useRef(onOpen);
  useEffect(() => {
    open.current = onOpen;
  });

  return useCallback(
    (matchId?: string) => {
      if (checking.current) return;
      checking.current = true;
      source
        .getPendingMatchEnds()
        .then((ids) => {
          const next = matchId === undefined ? ids[0] : ids.find((id) => id === matchId);
          if (next !== undefined) open.current(next);
        })
        .catch(() => undefined)
        .finally(() => {
          checking.current = false;
        });
    },
    [source],
  );
}
