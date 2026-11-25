import { useCallback, useEffect, useState } from 'react';

import type { ExpulsionNotice, ExpulsionSource } from './expulsion-source';

/**
 * The unseen expulsion of a match, for the sheet shown on opening it (H18, expulsion when
 * "ganar la sesión" resolved). It asks only while `shouldCheck` (the server reports the player
 * out) and again whenever `checkToken` changes (each new Match detail response). A failed
 * request shows nothing: the Match detail already shows the out state and the next response
 * asks again (provisional). `dismiss` hides the sheet and tells the server it was seen.
 * `settled` is true once the answer for the current `checkToken` arrived (or nothing is asked),
 * so the Match detail knows the sheet goes first before opening the end of match (H19, N3).
 */
export function useExpulsionNotice(
  source: ExpulsionSource,
  matchId: string,
  shouldCheck: boolean,
  checkToken: unknown,
) {
  const [notice, setNotice] = useState<ExpulsionNotice | null>(null);
  const [answeredToken, setAnsweredToken] = useState<unknown>(undefined);

  useEffect(() => {
    if (!shouldCheck) return;
    let active = true;
    source
      .getPendingExpulsion(matchId)
      .then((pending) => {
        if (!active) return;
        setNotice(pending);
        setAnsweredToken(checkToken);
      })
      .catch(() => {
        if (active) setAnsweredToken(checkToken);
      });
    return () => {
      active = false;
    };
  }, [source, matchId, shouldCheck, checkToken]);

  const dismiss = useCallback(() => {
    setNotice(null);
    // Fire and forget: if it fails, the server still has it unseen and the sheet comes back
    // on the next opening (provisional).
    source.markExpulsionSeen(matchId).catch(() => undefined);
  }, [source, matchId]);

  const settled = !shouldCheck || answeredToken === checkToken;
  return { notice, dismiss, settled };
}
