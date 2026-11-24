/** Match detail tabs (H4 Ranking, H5 Historial), shown with the shared segmented control (N1). */
export type MatchDetailTab = 'ranking' | 'history';

export const MATCH_DETAIL_TABS: readonly { key: MatchDetailTab; label: string }[] = [
  { key: 'ranking', label: 'Ranking' },
  { key: 'history', label: 'Historial' },
];

export const DEFAULT_MATCH_DETAIL_TAB: MatchDetailTab = 'ranking';
