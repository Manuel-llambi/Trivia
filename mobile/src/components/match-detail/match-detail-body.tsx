import { Platform, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ds/button';
import type { RankingEntry } from '@/features/match-detail/match-detail-source';
import { useTheme } from '@/theme';

import { LeaderboardRow } from './leaderboard-row';

/** Android stand-in for `shadow-soft` (iOS uses the token's shadow props). */
const SOFT_ELEVATION = 3;
/** Skeleton rows shown while loading: about one screen of the reference. */
const SKELETON_ROWS = 5;

/** "Posiciones actuales" and the leaderboard rows, in server order. Render-only. */
export function RankingList({ ranking }: { ranking: RankingEntry[] }) {
  const { colors, space, typography } = useTheme();
  return (
    <View style={{ gap: space['space-3'] }}>
      <Text
        accessibilityRole="header"
        style={[typography.label, { color: colors['text-muted'], paddingHorizontal: space['space-2'] }]}>
        Posiciones actuales
      </Text>
      <View style={{ gap: space['space-2'] }}>
        {ranking.map((entry) => (
          <LeaderboardRow key={entry.participantId} entry={entry} />
        ))}
      </View>
    </View>
  );
}

/** DS "Carga y error" skeleton of the "Tu puesto" card: `surface-2` bars, no figures. */
export function MyStandingSkeleton() {
  const { colors, shadows, space, radius } = useTheme();
  const bar = { backgroundColor: colors['surface-2'], borderRadius: radius['radius-pill'] };
  return (
    <View
      accessible
      accessibilityLabel="Cargando tu puesto"
      style={[
        { backgroundColor: colors.surface, borderRadius: radius['radius-lg'], padding: space['space-5'], gap: space['space-3'] },
        Platform.OS === 'android' ? { elevation: SOFT_ELEVATION } : shadows['shadow-soft'],
      ]}>
      <View style={[bar, styles.labelBar]} />
      <View style={styles.row}>
        <View style={[bar, styles.positionBar]} />
        <View style={[bar, styles.netBar]} />
      </View>
    </View>
  );
}

/** DS "Carga y error" skeleton shaped like the leaderboard rows. */
export function RankingSkeleton() {
  const { colors, space, radius, size } = useTheme();
  const bar = { backgroundColor: colors['surface-2'], borderRadius: radius['radius-pill'] };
  return (
    <View accessible accessibilityLabel="Cargando el ranking" style={{ gap: space['space-2'] }}>
      {Array.from({ length: SKELETON_ROWS }, (_, index) => (
        <View
          key={index}
          style={[
            styles.row,
            { gap: space['space-3'], padding: space['space-4'], borderRadius: radius['radius-md'], backgroundColor: colors.surface },
          ]}>
          <View style={[bar, styles.positionCell]} />
          <View style={[bar, { width: size['avatar-md'], height: size['avatar-md'] }]} />
          <View style={[styles.grow, { gap: space['space-2'] }]}>
            <View style={[bar, styles.nameBar]} />
            <View style={[bar, styles.metaBar]} />
          </View>
          <View style={[bar, styles.scoreBar]} />
        </View>
      ))}
    </View>
  );
}

/** DS "Carga y error": a `surface-2` block where the content would be, no red. Also used by the Historial tab. */
/** DS "Carga y error" block. The message and action default to the connection error (R1). */
export function MatchDetailError({
  onRetry,
  message = 'No pudimos conectarnos. Revisá tu conexión y probá de nuevo.',
  actionLabel = 'Reintentar',
}: {
  onRetry: () => void;
  message?: string;
  actionLabel?: string;
}) {
  const { colors, space, radius, typography } = useTheme();
  return (
    <View
      style={{
        backgroundColor: colors['surface-2'],
        borderRadius: radius['radius-lg'],
        padding: space['space-4'],
        gap: space['space-4'],
      }}>
      <Text style={[typography.body, { color: colors['text-muted'] }]}>{message}</Text>
      <Button label={actionLabel} variant="neutral" onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  grow: {
    flex: 1,
  },
  labelBar: {
    width: 90,
    height: 14,
  },
  positionBar: {
    width: 80,
    height: 56,
  },
  netBar: {
    width: 150,
    height: 24,
  },
  positionCell: {
    width: 28,
    height: 28,
  },
  nameBar: {
    width: 100,
    height: 18,
  },
  metaBar: {
    width: 80,
    height: 14,
  },
  scoreBar: {
    width: 48,
    height: 36,
  },
});
