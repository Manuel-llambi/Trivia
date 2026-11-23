import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { AvatarStack } from '@/components/ds/avatar-stack';
import { Chip } from '@/components/ds/chip';
import { formatDay } from '@/features/home/match-card-format';
import type { PlayedTodayCardData } from '@/features/home/match-cards-source';
import { buildPlayedCardA11yLabel, formatPlayedSummary } from '@/features/home/played-card-format';
import { useTheme } from '@/theme';

/** Android stand-in for `shadow-soft` (iOS uses the token's shadow props). */
const SOFT_ELEVATION = 3;

type PlayedMatchCardProps = {
  card: PlayedTodayCardData;
  /** Current time, from the countdown to the next opening (re-renders every second). */
  nowMs: number;
  /** Whole card opens the Match detail (H4): destination pending. */
  onPress?: () => void;
};

/** DS MatchCard, compact "Jugada hoy" variant: no gray block and no button. Render-only. */
export function PlayedMatchCard({ card, nowMs, onPress }: PlayedMatchCardProps) {
  const { colors, shadows, space, radius, typography, size } = useTheme();
  const dayText = formatDay(card.day, card.totalDays);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={buildPlayedCardA11yLabel(
        card.title,
        dayText,
        card.standing,
        card.correctAnswers,
        card.nextSessionOpensAt,
        nowMs,
      )}
      style={[
        styles.card,
        {
          minHeight: size['tap-min'],
          backgroundColor: colors.surface,
          borderRadius: radius['radius-lg'],
          padding: space['space-4'],
          gap: space['space-3'],
        },
        Platform.OS === 'android' ? { elevation: SOFT_ELEVATION } : shadows['shadow-soft'],
      ]}>
      <View style={[styles.row, { gap: space['space-3'] }]}>
        <Chip label="Jugada hoy" tone="neutral" />
        <Text style={[typography['body-sm'], styles.tabular, { color: colors['text-muted'] }]}>{dayText}</Text>
      </View>

      <View style={[styles.row, { gap: space['space-3'] }]}>
        <View style={styles.textColumn}>
          <Text style={[typography.heading, { color: colors.text }]}>{card.title}</Text>
          {/* The line may wrap to two rows; the avatars stay vertically centered. */}
          <Text style={[typography['body-sm'], styles.tabular, { color: colors['text-muted'] }]}>
            {formatPlayedSummary(card.standing, card.correctAnswers, card.nextSessionOpensAt, nowMs)}
          </Text>
        </View>
        <AvatarStack avatars={card.avatars} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  textColumn: {
    flexShrink: 1,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
});
