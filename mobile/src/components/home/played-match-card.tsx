import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { AvatarStack } from '@/components/ds/avatar-stack';
import { Button } from '@/components/ds/button';
import { Chip } from '@/components/ds/chip';
import { FastModeChip } from '@/components/fast-mode/fast-mode-chip';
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
  /** Whole card opens the Match detail (H4). */
  onPress?: () => void;
  /** H23, quick match with the next session ready: `brand` "Descubrir tema" opens the draw (H6). */
  onDiscoverTopic?: () => void;
};

/**
 * DS MatchCard, compact "Jugada hoy" variant: no gray block and no button. Render-only.
 *
 * Quick match (H23, PO 23/11/2026): "MODO RÁPIDO" next to "Jugada hoy", "Sesión N de 5", and
 * instead of "Abre mañana 00:00" the `brand` "Descubrir tema" of the next session. Then only the
 * upper part opens the Match detail, so the button is not nested inside another pressable.
 */
export function PlayedMatchCard({ card, nowMs, onPress, onDiscoverTopic }: PlayedMatchCardProps) {
  const { colors, shadows, space, radius, typography, size } = useTheme();
  const fastMode = card.fastMode === true;
  const dayText = formatDay(card.day, card.totalDays, fastMode);
  const showDiscover = fastMode && card.nextSessionReady === true;

  const cardStyle = [
    styles.card,
    {
      backgroundColor: colors.surface,
      borderRadius: radius['radius-lg'],
      padding: space['space-4'],
      gap: space['space-3'],
    },
    Platform.OS === 'android' ? { elevation: SOFT_ELEVATION } : shadows['shadow-soft'],
  ];

  const content = (
    <>
      <View style={[styles.row, { gap: space['space-3'] }]}>
        <View style={[styles.chips, { gap: space['space-2'] }]}>
          <Chip label="Jugada hoy" tone="neutral" />
          {fastMode && <FastModeChip />}
        </View>
        <Text style={[typography['body-sm'], styles.tabular, { color: colors['text-muted'] }]}>{dayText}</Text>
      </View>

      <View style={[styles.row, { gap: space['space-3'] }]}>
        <View style={styles.textColumn}>
          <Text style={[typography.heading, { color: colors.text }]}>{card.title}</Text>
          {/* The line may wrap to two rows; the avatars stay vertically centered. */}
          <Text style={[typography['body-sm'], styles.tabular, { color: colors['text-muted'] }]}>
            {formatPlayedSummary(card.standing, card.correctAnswers, card.nextSessionOpensAt, nowMs, fastMode)}
          </Text>
        </View>
        <AvatarStack avatars={card.avatars} />
      </View>
    </>
  );

  const a11yLabel = buildPlayedCardA11yLabel(
    card.title,
    dayText,
    card.standing,
    card.correctAnswers,
    card.nextSessionOpensAt,
    nowMs,
    fastMode,
  );

  if (!showDiscover) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={a11yLabel}
        style={[cardStyle, { minHeight: size['tap-min'] }]}>
        {content}
      </Pressable>
    );
  }

  return (
    <View style={[cardStyle, { gap: space['space-4'] }]}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={a11yLabel}
        style={{ minHeight: size['tap-min'], gap: space['space-3'] }}>
        {content}
      </Pressable>
      <Button label="Descubrir tema" variant="brand" onPress={onDiscoverTopic} />
    </View>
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
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    flexShrink: 1,
  },
  textColumn: {
    flexShrink: 1,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
});
