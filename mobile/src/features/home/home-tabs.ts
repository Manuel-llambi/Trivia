/**
 * Home tabs (H3). Pure filtering by the status the server reports (N4, PO 2026-11-23):
 * - "Te toca": only playable cards, plus a played quick match whose next session is ready (H23:
 *   it carries "Descubrir tema", so it is still the player's turn).
 * - "Jugadas": only cards played today.
 * - "Todas": everything, including "Cerrada" and "Fuera de la partida".
 * The app never decides which matches were played today: it only reads `status`.
 */
import type { HomeMatch, MatchCardData, PlayedTodayCardData } from './match-cards-source';

export type HomeTab = 'your-turn' | 'played' | 'all';

export const HOME_TABS: readonly { key: HomeTab; label: string }[] = [
  { key: 'your-turn', label: 'Te toca' },
  { key: 'played', label: 'Jugadas' },
  { key: 'all', label: 'Todas' },
];

/** Provisional: the reference only shows "Todas" selected, so it is the starting tab. */
export const DEFAULT_HOME_TAB: HomeTab = 'all';

export type HomeTabContent = {
  /** Full MatchCards, in server order. */
  fullCards: MatchCardData[];
  /** Compact "Jugada hoy" cards, in server order. */
  playedToday: PlayedTodayCardData[];
  /** Whether the "Partidas completadas hoy" label goes above the compact cards. */
  showPlayedTodayLabel: boolean;
};

const isPlayedToday = (match: HomeMatch): match is PlayedTodayCardData => match.status === 'played-today';

/** H23: a played quick match whose next session can be drawn now (server flags). */
const isFastNextReady = (card: PlayedTodayCardData): boolean => card.fastMode === true && card.nextSessionReady === true;

export function getHomeTabContent(matches: readonly HomeMatch[], tab: HomeTab): HomeTabContent {
  const playedToday = matches.filter(isPlayedToday);
  const fullCards = matches.filter((match): match is MatchCardData => !isPlayedToday(match));

  switch (tab) {
    case 'your-turn':
      return {
        fullCards: fullCards.filter((card) => card.status === 'playable'),
        playedToday: playedToday.filter(isFastNextReady),
        showPlayedTodayLabel: false,
      };
    case 'played':
      // Provisional: the label is only defined for "Todas" (DS); the tab name already says it.
      return { fullCards: [], playedToday, showPlayedTodayLabel: false };
    case 'all':
      return { fullCards, playedToday, showPlayedTodayLabel: playedToday.length > 0 };
  }
}

export function isHomeTabEmpty(content: HomeTabContent): boolean {
  return content.fullCards.length === 0 && content.playedToday.length === 0;
}
