/**
 * Closes already played in this app run (H21: one close per balance change, it never repeats).
 * Keyed by the resolved match, the balance change the server reported. If the end-of-match
 * screen mounts again for a match whose close already played (before "Continuar" marked it
 * seen), it shows the final state without a second pulse or vibration. In memory only: a cold
 * start plays the sequence again (provisional, H19 doubt 8). Not a mock: nothing here moves Pulsos.
 */
const played = new Set<string>();

export function markAuraClosePlayed(matchId: string): void {
  played.add(matchId);
}

export function auraClosePlayed(matchId: string): boolean {
  return played.has(matchId);
}

/** Tests only. */
export function resetAuraClosesPlayed(): void {
  played.clear();
}
