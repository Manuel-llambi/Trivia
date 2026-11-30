import { Platform, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ds/button';
import { getHomeTabContent, isHomeTabEmpty, type HomeTab } from '@/features/home/home-tabs';
import type { MatchCardData, PlayedTodayCardData } from '@/features/home/match-cards-source';
import { useCountdown } from '@/features/home/use-countdown';
import type { MatchCardsState } from '@/features/home/use-match-cards';
import { useTheme } from '@/theme';

import { MatchCard } from './match-card';
import { PlayedMatchCard } from './played-match-card';

const SOFT_ELEVATION = 3;

/** Provisional empty texts per tab (no reference; map H3). "Todas" keeps the H2 empty state. */
const TAB_EMPTY_TEXT: Record<Exclude<HomeTab, 'all'>, string> = {
  'your-turn': 'No tenés partidas por jugar hoy.',
  played: 'Todavía no jugaste ninguna partida hoy.',
};

type MatchCardsSectionProps = {
  state: MatchCardsState;
  tab: HomeTab;
  onRetry: () => void;
  /**
   * Called when a countdown reaches 0 (a window closes or the next session opens):
   * the server decides the new state of each card.
   */
  onWindowExpired: () => void;
  /** Opens the Match detail (H4): "Jugar", "Ver ranking" and the compact played card. */
  onOpenMatch: (matchId: string) => void;
  /** H23: "Descubrir tema" of a played quick match opens the draw of its next session (H6). */
  onDiscoverTopic: (matchId: string) => void;
};

/** Home list of match cards for the selected tab, with the DS "Carga y error" states. */
export function MatchCardsSection({
  state,
  tab,
  onRetry,
  onWindowExpired,
  onOpenMatch,
  onDiscoverTopic,
}: MatchCardsSectionProps) {
  const { colors, space, typography } = useTheme();

  if (state.status === 'loading') return <MatchCardSkeleton />;
  if (state.status === 'error') return <LoadError onRetry={onRetry} />;

  const content = getHomeTabContent(state.cards, tab);
  if (isHomeTabEmpty(content)) {
    return tab === 'all' ? <EmptyHome /> : <EmptyTab text={TAB_EMPTY_TEXT[tab]} />;
  }

  return (
    <View style={{ gap: space['space-6'] }}>
      {content.fullCards.map((card) => (
        <CountdownMatchCard key={card.id} card={card} onWindowExpired={onWindowExpired} onOpen={onOpenMatch} />
      ))}
      {content.playedToday.length > 0 && (
        <View style={{ gap: space['space-3'] }}>
          {content.showPlayedTodayLabel && (
            <Text
              accessibilityRole="header"
              style={[typography.label, { color: colors['text-muted'], paddingHorizontal: space['space-2'] }]}>
              Partidas completadas hoy
            </Text>
          )}
          <View style={{ gap: space['space-4'] }}>
            {content.playedToday.map((card) => (
              <CountdownPlayedMatchCard
                key={card.id}
                card={card}
                onSessionOpened={onWindowExpired}
                onOpen={onOpenMatch}
                onDiscoverTopic={onDiscoverTopic}
              />
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

function CountdownMatchCard({
  card,
  onWindowExpired,
  onOpen,
}: {
  card: MatchCardData;
  onWindowExpired: () => void;
  onOpen: (matchId: string) => void;
}) {
  // Only a playable card counts down; closed and out cards show their chip instead.
  const remainingMs = useCountdown(card.closesAt, card.status === 'playable' ? onWindowExpired : undefined);
  // "Jugar" and "Ver ranking" both open the Match detail (H4), which decides its own button.
  const open = () => onOpen(card.id);
  return <MatchCard card={card} remainingMs={remainingMs} onPlay={open} onViewRanking={open} />;
}

function CountdownPlayedMatchCard({
  card,
  onSessionOpened,
  onOpen,
  onDiscoverTopic,
}: {
  card: PlayedTodayCardData;
  onSessionOpened: () => void;
  onOpen: (matchId: string) => void;
  onDiscoverTopic: (matchId: string) => void;
}) {
  // Ticks every second so "Abre en ..." stays current; at 0 the server says it is playable again.
  // A quick match (H23) has no opening to wait for, so it never asks again on its own.
  const remainingMs = useCountdown(card.nextSessionOpensAt, card.fastMode ? undefined : onSessionOpened);
  const nowMs = Date.parse(card.nextSessionOpensAt) - remainingMs;
  // The whole card opens the Match detail (H4); a quick one also draws its next topic (H23).
  return (
    <PlayedMatchCard
      card={card}
      nowMs={nowMs}
      onPress={() => onOpen(card.id)}
      onDiscoverTopic={() => onDiscoverTopic(card.id)}
    />
  );
}

/** Skeleton with the card's shape: `surface-2` blocks, no spinner and no figures. */
function MatchCardSkeleton() {
  const { colors, shadows, space, radius, size } = useTheme();
  const bar = { backgroundColor: colors['surface-2'], borderRadius: radius['radius-pill'] };

  return (
    <View
      accessible
      accessibilityLabel="Cargando tus partidas"
      style={[
        {
          backgroundColor: colors.surface,
          borderRadius: radius['radius-lg'],
          padding: space['space-4'],
          gap: space['space-4'],
        },
        Platform.OS === 'android' ? { elevation: SOFT_ELEVATION } : shadows['shadow-soft'],
      ]}>
      <View style={styles.row}>
        <View style={[bar, styles.chipBar]} />
        <View style={[bar, styles.shortBar]} />
      </View>
      <View style={styles.row}>
        <View style={{ gap: space['space-2'] }}>
          <View style={[bar, styles.titleBar]} />
          <View style={[bar, styles.shortBar]} />
        </View>
        <View style={[bar, { width: size['avatar-sm'] * 2.5, height: size['avatar-sm'] }]} />
      </View>
      <View style={[styles.block, { backgroundColor: colors['surface-2'], borderRadius: radius['radius-md'] }]} />
      <View style={{ height: size['tap-min'], backgroundColor: colors['surface-2'], borderRadius: radius['radius-md'] }} />
    </View>
  );
}

/** DS "Carga y error": a `surface-2` block where the content would be, no red. */
function LoadError({ onRetry }: { onRetry: () => void }) {
  const { colors, space, radius, typography } = useTheme();
  return (
    <View
      style={{
        backgroundColor: colors['surface-2'],
        borderRadius: radius['radius-lg'],
        padding: space['space-4'],
        gap: space['space-4'],
      }}>
      <Text style={[typography.body, { color: colors['text-muted'] }]}>
        No pudimos conectarnos. Revisá tu conexión y probá de nuevo.
      </Text>
      <Button label="Reintentar" variant="neutral" onPress={onRetry} />
    </View>
  );
}

/** Provisional empty state (PO, 2026-11-23): no empty cards, no button. */
function EmptyHome() {
  const { colors, space, typography } = useTheme();
  return (
    <View style={{ gap: space['space-2'], paddingVertical: space['space-6'] }}>
      <Text style={[typography.heading, { color: colors.text }]}>Todavía no tenés partidas</Text>
      <Text style={[typography.body, { color: colors['text-muted'] }]}>Cuando te sumen a una, la vas a ver acá.</Text>
    </View>
  );
}

/** Provisional empty state of a single tab: neutral `surface-2` block, no button, no red. */
function EmptyTab({ text }: { text: string }) {
  const { colors, space, radius, typography } = useTheme();
  return (
    <View style={{ backgroundColor: colors['surface-2'], borderRadius: radius['radius-lg'], padding: space['space-4'] }}>
      <Text style={[typography.body, { color: colors['text-muted'] }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chipBar: {
    width: 150,
    height: 28,
  },
  shortBar: {
    width: 80,
    height: 16,
  },
  titleBar: {
    width: 180,
    height: 20,
  },
  block: {
    height: 84,
  },
});
