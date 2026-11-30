import { Platform, StyleSheet, Text, View } from 'react-native';

import { Avatar } from '@/components/ds/avatar';
import {
  buildRowA11yLabel,
  formatRowName,
  formatRowSummary,
  isDimmedRow,
} from '@/features/match-detail/match-detail-format';
import type { RankingEntry } from '@/features/match-detail/match-detail-source';
import { useTheme } from '@/theme';

/** Android stand-in for `shadow-soft` (iOS uses the token's shadow props). */
const SOFT_ELEVATION = 3;
/** bundle.css `.d-rank__pos`: 36px position cell. */
const POSITION_SIZE = 36;
/** White ring around the avatar of the 1º and "Vos" rows, read from the reference (not in the DS). */
const AVATAR_RING = 3;

type LeaderboardRowProps = {
  entry: RankingEntry;
};

/**
 * DS LeaderboardRow (bundle.css `.d-rank`). Not pressable, so no lip on the row.
 * - 1º (`data-first`, shared when tied): `brand-soft` and a `sun` disc with `lip-sun`.
 * - Own row (`data-me`): "Vos", `sky-soft` and a 2px `edge` border.
 * - Out / did not play (`data-out`): `surface-2`, no shadow, muted text, gray avatar and the
 *   reason instead of the correct answers ("Sin pulsos", "No jugó 2 días").
 * Provisional (N8 still open): the own row when dimmed keeps the `edge` border over `data-out`;
 * when the own row is 1º it keeps `sky-soft` plus the `sun` disc.
 * Render-only: positions, ties and statuses come from the server.
 */
export function LeaderboardRow({ entry }: LeaderboardRowProps) {
  const { colors, lips, lipOffset, shadows, space, radius, border, typography, fontFamily } = useTheme();
  const isFirst = entry.position === 1;
  const dimmed = isDimmedRow(entry.status);

  const background = dimmed
    ? colors['surface-2']
    : entry.isMe
      ? colors['sky-soft']
      : isFirst
        ? colors['brand-soft']
        : colors.surface;
  const strongText = dimmed ? colors['text-muted'] : colors.text;
  const withRing = !dimmed && (isFirst || entry.isMe);

  return (
    <View
      accessible
      accessibilityLabel={buildRowA11yLabel(entry)}
      style={[
        styles.row,
        {
          gap: space['space-3'],
          paddingVertical: space['space-3'],
          paddingHorizontal: space['space-4'],
          borderRadius: radius['radius-md'],
          backgroundColor: background,
          // Every row keeps the 2px border so "Vos" does not shift the layout.
          borderWidth: border['border-w'],
          borderColor: entry.isMe ? colors.edge : 'transparent',
        },
        dimmed ? null : Platform.OS === 'android' ? { elevation: SOFT_ELEVATION } : shadows['shadow-soft'],
      ]}>
      <View style={[styles.position, { paddingBottom: isFirst && !dimmed ? lipOffset : 0 }]}>
        {isFirst && !dimmed ? (
          <>
            {Platform.OS === 'android' && (
              <View
                style={[
                  styles.disc,
                  { position: 'absolute', top: lipOffset, borderRadius: radius['radius-pill'], backgroundColor: lips['lip-sun'] },
                ]}
              />
            )}
            <View
              style={[
                styles.disc,
                { borderRadius: radius['radius-pill'], backgroundColor: colors.sun },
                Platform.OS === 'ios'
                  ? { shadowColor: lips['lip-sun'], shadowOffset: { width: 0, height: lipOffset }, shadowRadius: 0, shadowOpacity: 1 }
                  : null,
              ]}>
              <Text style={[styles.positionText, { fontFamily: fontFamily.display, color: colors['on-sun'] }]}>
                {entry.position}
              </Text>
            </View>
          </>
        ) : (
          <Text style={[styles.positionText, { fontFamily: fontFamily.display, color: strongText }]}>{entry.position}</Text>
        )}
      </View>

      <View
        style={
          withRing
            ? { padding: AVATAR_RING, borderRadius: radius['radius-pill'], backgroundColor: colors.surface }
            : { padding: AVATAR_RING }
        }>
        <Avatar initials={entry.initials} tone={entry.tone} muted={dimmed} />
      </View>

      <View style={styles.nameColumn}>
        <Text numberOfLines={1} style={[typography.heading, { color: strongText }]}>
          {formatRowName(entry)}
        </Text>
        <Text numberOfLines={1} style={[typography['body-sm'], styles.tabular, { color: colors['text-muted'] }]}>
          {formatRowSummary(entry.correctAnswers, entry.status)}
        </Text>
      </View>

      <View style={styles.scoreColumn}>
        {/* DS: pulsos in display 26px with tabular figures, the biggest thing in the row. */}
        <Text style={[styles.score, styles.tabular, { fontFamily: fontFamily.display, color: strongText }]}>{entry.bag}</Text>
        <Text style={[typography['body-sm'], { color: colors['text-muted'] }]}>Pulsos</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  position: {
    width: POSITION_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disc: {
    width: POSITION_SIZE,
    height: POSITION_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  positionText: {
    fontSize: 20,
    lineHeight: 24,
    fontVariant: ['tabular-nums'],
  },
  nameColumn: {
    flex: 1,
  },
  scoreColumn: {
    alignItems: 'flex-end',
  },
  score: {
    fontSize: 26,
    lineHeight: 30,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
});
