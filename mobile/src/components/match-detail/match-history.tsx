import { Platform, StyleSheet, Text, View } from 'react-native';

import type { NetTone } from '@/features/home/match-card-format';
import {
  buildHistoryRowA11yLabel,
  formatDayNet,
  formatHistoryLabel,
  SESSION_WIN_PENDING_TEXT,
} from '@/features/match-detail/match-history-format';
import type { HistoryDay } from '@/features/match-detail/match-history-source';
import { useTheme, type ColorToken } from '@/theme';

/** Android stand-in for `shadow-soft` (iOS uses the token's shadow props). */
const SOFT_ELEVATION = 3;
/** Skeleton rows shown while loading the history. */
const SKELETON_ROWS = 3;

const NET_COLOR: Record<NetTone, ColorToken> = {
  gain: 'brand-text',
  loss: 'danger-text',
  muted: 'text-muted',
};

/**
 * "Historial" tab (H5): one label/value row per past day (H17 pattern), most recent first,
 * inside a `surface` card; or the neutral empty block. Rows are not pressable (no lip, no
 * chevron, no button role). Render-only: everything comes from the server.
 */
export function MatchHistoryList({ days }: { days: HistoryDay[] }) {
  const { colors, shadows, radius, border } = useTheme();

  if (days.length === 0) return <MatchHistoryEmpty />;

  return (
    <View
      style={[
        { backgroundColor: colors.surface, borderRadius: radius['radius-lg'] },
        Platform.OS === 'android' ? { elevation: SOFT_ELEVATION } : shadows['shadow-soft'],
      ]}>
      {days.map((entry, index) => (
        <View
          key={entry.day}
          style={index > 0 ? { borderTopWidth: border['border-w'], borderTopColor: colors.line } : null}>
          <HistoryRow entry={entry} />
        </View>
      ))}
    </View>
  );
}

function HistoryRow({ entry }: { entry: HistoryDay }) {
  const { colors, space, typography } = useTheme();
  const net = entry.kind === 'played' ? formatDayNet(entry.net) : null;

  return (
    <View
      accessible
      accessibilityLabel={buildHistoryRowA11yLabel(entry)}
      style={[styles.row, { gap: space['space-3'], paddingVertical: space['space-4'], paddingHorizontal: space['space-5'] }]}>
      <View style={styles.labelColumn}>
        <Text style={[typography.body, styles.tabular, { color: colors['text-muted'] }]}>{formatHistoryLabel(entry)}</Text>
        {entry.kind === 'played' && entry.sessionWinPending && (
          <Text style={[typography['body-sm'], { color: colors['text-muted'] }]}>{SESSION_WIN_PENDING_TEXT}</Text>
        )}
      </View>
      {net && (
        <Text style={[typography.heading, styles.tabular, { color: colors[NET_COLOR[net.tone]] }]}>{net.text}</Text>
      )}
    </View>
  );
}

/** Day 1 before playing: neutral `surface-2` block, no invented rows. */
function MatchHistoryEmpty() {
  const { colors, space, radius, typography } = useTheme();
  return (
    <View style={{ backgroundColor: colors['surface-2'], borderRadius: radius['radius-lg'], padding: space['space-4'] }}>
      <Text style={[typography.body, { color: colors['text-muted'] }]}>Todavía no hay días anteriores</Text>
    </View>
  );
}

/** DS "Carga y error" skeleton shaped like the history card: static `surface-2` bars, no spinner. */
export function MatchHistorySkeleton() {
  const { colors, shadows, space, radius, border } = useTheme();
  const bar = { backgroundColor: colors['surface-2'], borderRadius: radius['radius-pill'] };
  return (
    <View
      accessible
      accessibilityLabel="Cargando el historial"
      style={[
        { backgroundColor: colors.surface, borderRadius: radius['radius-lg'] },
        Platform.OS === 'android' ? { elevation: SOFT_ELEVATION } : shadows['shadow-soft'],
      ]}>
      {Array.from({ length: SKELETON_ROWS }, (_, index) => (
        <View
          key={index}
          style={[
            styles.row,
            { paddingVertical: space['space-4'], paddingHorizontal: space['space-5'] },
            index > 0 ? { borderTopWidth: border['border-w'], borderTopColor: colors.line } : null,
          ]}>
          <View style={[bar, styles.labelBar]} />
          <View style={[bar, styles.netBar]} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  labelColumn: {
    flex: 1,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
  labelBar: {
    width: 200,
    height: 16,
  },
  netBar: {
    width: 36,
    height: 20,
  },
});
