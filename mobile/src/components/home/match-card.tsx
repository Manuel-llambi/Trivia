import { Platform, StyleSheet, Text, View } from 'react-native';

import { AvatarStack } from '@/components/ds/avatar-stack';
import { Button } from '@/components/ds/button';
import { Chip } from '@/components/ds/chip';
import { FastModeChip } from '@/components/fast-mode/fast-mode-chip';
import { MissedSessionNotice } from '@/components/home/missed-session-notice';
import {
  buildResultA11yLabel,
  cardShowsMissedSessionNotice,
  formatCountdown,
  formatDay,
  formatNet,
  formatPlayerCount,
  formatStanding,
  type NetTone,
} from '@/features/home/match-card-format';
import type { MatchCardData } from '@/features/home/match-cards-source';
import { useTheme, type ColorToken } from '@/theme';

/** Android stand-in for `shadow-soft` (iOS uses the token's shadow props). */
const SOFT_ELEVATION = 3;

const NET_COLOR: Record<NetTone, ColorToken> = {
  gain: 'brand-text',
  loss: 'danger-text',
  muted: 'text-muted',
};

type MatchCardProps = {
  card: MatchCardData;
  /** Time left to `card.closesAt`, from the countdown hook. */
  remainingMs: number;
  /** "Jugar": opens the Match detail (H4). */
  onPlay?: () => void;
  /** "Ver ranking": opens the Match detail (H4), which shows no play button. */
  onViewRanking?: () => void;
};

/** DS MatchCard (Classic match the player has to play). Render-only. */
export function MatchCard({ card, remainingMs, onPlay, onViewRanking }: MatchCardProps) {
  const { colors, shadows, space, radius, typography, fontFamily } = useTheme();
  const isOut = card.status === 'out';
  const net = formatNet(card.net, card.status);
  const standing = formatStanding(card.standing, card.status);
  const countdown = formatCountdown(remainingMs);

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderRadius: radius['radius-lg'],
          padding: space['space-4'],
          gap: space['space-4'],
        },
        Platform.OS === 'android' ? { elevation: SOFT_ELEVATION } : shadows['shadow-soft'],
      ]}>
      <View style={[styles.row, { gap: space['space-3'] }]}>
        {/* Wraps under the status chip on narrow screens when "MODO RÁPIDO" is added (H23). */}
        <View style={[styles.chips, { gap: space['space-2'] }]}>
          {isOut ? (
            <Chip label="Fuera de la partida" tone="neutral" />
          ) : card.status === 'closed' ? (
            <Chip label="Cerrada" tone="forest" />
          ) : (
            // No live region: the countdown is read on focus, never announced every second.
            <Chip label={`Vence en ${countdown}`} tone="coral" />
          )}
          {card.fastMode && <FastModeChip />}
        </View>
        <Text style={[typography['body-sm'], styles.tabular, { color: colors['text-muted'] }]}>
          {formatDay(card.day, card.totalDays, card.fastMode)}
        </Text>
      </View>

      <View style={[styles.row, { gap: space['space-3'] }]}>
        <View style={styles.titleColumn}>
          <Text style={[typography.heading, { color: colors.text }]}>{card.title}</Text>
          <Text style={[typography['body-sm'], styles.tabular, { color: colors['text-muted'] }]}>
            {formatPlayerCount(card.playerCount)}
          </Text>
        </View>
        <AvatarStack avatars={card.avatars} />
      </View>

      <View
        accessible
        accessibilityLabel={buildResultA11yLabel(card.bag, card.net, card.standing, card.status)}
        style={[
          styles.row,
          {
            backgroundColor: colors['surface-2'],
            borderRadius: radius['radius-md'],
            paddingVertical: space['space-3'],
            paddingHorizontal: space['space-4'],
            gap: space['space-3'],
          },
        ]}>
        <View>
          {/* DS: bag in display 40px with tabular figures. */}
          <Text style={[styles.bag, styles.tabular, { fontFamily: fontFamily.display, color: isOut ? colors['text-muted'] : colors.text }]}>
            {card.bag}
          </Text>
          <Text style={[typography['body-sm'], styles.netLine, styles.tabular, { fontFamily: fontFamily.display, color: colors[NET_COLOR[net.tone]] }]}>
            {net.text}
          </Text>
        </View>
        <View style={styles.positionColumn}>
          <Text style={[typography.label, { color: colors['text-muted'] }]}>Posición</Text>
          <Text style={[typography.heading, styles.tabular, { color: isOut ? colors['text-muted'] : colors.text }]}>
            {standing}
          </Text>
        </View>
      </View>

      {/* H22: the window closed without playing; the bag above is the untouched match bag. */}
      {cardShowsMissedSessionNotice(card) && <MissedSessionNotice />}

      {card.status === 'playable' ? (
        <Button label="Jugar" variant="brand" onPress={onPlay} />
      ) : (
        <Button label="Ver ranking" variant="neutral" onPress={onViewRanking} />
      )}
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
  titleColumn: {
    flexShrink: 1,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    flexShrink: 1,
  },
  positionColumn: {
    alignItems: 'flex-end',
  },
  bag: {
    fontSize: 40,
    lineHeight: 44,
  },
  netLine: {
    fontSize: 16,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
});
