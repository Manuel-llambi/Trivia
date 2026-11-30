import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, BackHandler, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AuraClose } from '@/components/ds/aura-close';
import { AuraRing, type AuraRingMotion } from '@/components/ds/aura-ring';
import { Button } from '@/components/ds/button';
import { MatchDetailError } from '@/components/match-detail/match-detail-body';
import { FadeIn } from '@/components/match-end/fade-in';
import { MatchEndAchievements } from '@/components/match-end/match-end-achievements';
import { MatchEndHero } from '@/components/match-end/match-end-hero';
import { MatchEndPrizeBlock } from '@/components/match-end/match-end-prize-block';
import { MatchEndProgress } from '@/components/match-end/match-end-progress';
import { MatchEndResultBlock } from '@/components/match-end/match-end-result-block';
import { MATCH_END_RING_SIZE, MatchEndSkeleton } from '@/components/match-end/match-end-skeleton';
import {
  AURA_CAPTION,
  formatAchievementRows,
  formatMatchEndAnnouncement,
  formatMatchEndPosition,
  formatPrize,
  formatProgressLines,
  formatResultBlock,
  formatResultBlockLabel,
  formatRingLabel,
  formatWinners,
  MATCH_END_CONTINUE,
} from '@/features/match-end/match-end-format';
import type { MatchEnd, MatchEndTimings } from '@/features/match-end/match-end-source';
import type { MatchEndView } from '@/features/match-end/match-end-timeline';
import { mockMatchEndSource } from '@/features/match-end/mock-match-end-source';
import { useMatchEnd } from '@/features/match-end/use-match-end';
import { useMatchEndSequence } from '@/features/match-end/use-match-end-sequence';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useTheme } from '@/theme';

/** "Continuar" fades in like the prototype dock (400 ms); at once with reduced motion. */
const DOCK_FADE_MS = 400;

const source = mockMatchEndSource;

/**
 * Fin de partida (H19, `Fin de partida/Gana.png`, `animacion_fin_partida.html`). Opens when the
 * server reports the match resolved and unseen: from the home on the next opening, or from the
 * Match detail after the Day summary and the expulsion sheet (N3). Full screen, no tab bar, no
 * forest header. The ring animates from the starting point to the final balance; the only exit
 * is "Continuar", shown at the end, which opens the next pending end or goes home.
 *
 * H20: who won (when it was not this player), the prize block and "Tus logros" go between the
 * result block and the dock, in a scrolling column; they fade in, with no celebration of their own.
 */
export default function MatchEndScreen() {
  const { matchId } = useLocalSearchParams<{ matchId: string }>();
  const { state, retry } = useMatchEnd(source, matchId);
  const reducedMotion = useReducedMotion();
  const end = state.status === 'ready' ? state.end : null;
  const view = useMatchEndSequence(end, reducedMotion);
  const [leaving, setLeaving] = useState(false);

  // The Android back button does nothing: "Continuar" is the only exit (provisional).
  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => true);
      return () => subscription.remove();
    }, []),
  );

  const onContinue = async () => {
    if (leaving) return;
    setLeaving(true);
    await source.markMatchEndSeen(matchId).catch(() => undefined);
    const pending = await source.getPendingMatchEnds().catch(() => [] as string[]);
    const next = pending.find((id) => id !== matchId);
    if (next !== undefined) {
      router.replace({ pathname: '/match-end/[matchId]', params: { matchId: next } });
    } else {
      router.dismissTo('/');
    }
  };

  return (
    <>
      {/* No iOS back gesture either. */}
      <Stack.Screen options={{ gestureEnabled: false }} />
      {end && view ? (
        <MatchEndContent end={end} view={view} reducedMotion={reducedMotion} leaving={leaving} onContinue={onContinue} />
      ) : (
        <Frame>{state.status === 'error' ? <MatchDetailError onRetry={retry} /> : <MatchEndSkeleton />}</Frame>
      )}
    </>
  );
}

type MatchEndContentProps = {
  end: MatchEnd;
  view: MatchEndView;
  reducedMotion: boolean;
  leaving: boolean;
  onContinue: () => void;
};

function MatchEndContent({ end, view, reducedMotion, leaving, onContinue }: MatchEndContentProps) {
  const { space } = useTheme();
  const announcement = formatMatchEndAnnouncement(end.net, end.after, end.pulsosPerAura, end.prize);
  const achievements = formatAchievementRows(end.achievements);
  const extrasMs = end.timings.extrasAppearMs;

  // The single announcement of the screen, once the sequence settles (N6). iOS announces;
  // Android reads the live region below.
  useEffect(() => {
    if (view.settled && Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(announcement);
  }, [view.settled, announcement]);

  return (
    <Frame
      dock={
        view.dock ? (
          <FadeIn durationMs={DOCK_FADE_MS} reducedMotion={reducedMotion}>
            <Button label={MATCH_END_CONTINUE} variant="brand" busy={leaving} onPress={onContinue} />
          </FadeIn>
        ) : null
      }>
      <MatchEndHero
        title={end.title}
        subtitle={formatMatchEndPosition(end.position, end.playerCount, end.sharedPosition)}
        winner={formatWinners(end.winners, end.isWinner)}
      />
      <View
        style={[styles.ring, { marginTop: space['space-2'] }]}
        accessible
        accessibilityRole="image"
        accessibilityLabel={formatRingLabel(view.aura, view.filled, end.pulsosPerAura)}>
        <AuraClose closes={view.closes} pulseMs={end.timings.pulseMs} reducedMotion={reducedMotion}>
          <AuraRing
            variant="large"
            size={MATCH_END_RING_SIZE}
            segments={end.pulsosPerAura}
            filled={view.filled}
            aura={view.aura}
            caption={AURA_CAPTION}
            startMarker={end.before.progress}
            gainFrom={view.gainFrom}
            centerLit={view.centerLit}
            motion={reducedMotion ? undefined : auraRingMotion(view, end.timings)}
          />
        </AuraClose>
      </View>
      <MatchEndProgress lines={formatProgressLines(view.aura, view.filled, end.pulsosPerAura, view.completed)} />
      <MatchEndResultBlock
        block={formatResultBlock(end.net, view.shown, view.settled)}
        visible={view.blockVisible}
        appearMs={reducedMotion ? 0 : end.timings.blockAppearMs}
        accessibilityLabel={formatResultBlockLabel(end.net)}
      />
      {/* H20: the prize in its own block, never inside the net (N7, PO 25/11/2026). */}
      {end.prize && view.prizeVisible ? (
        <FadeIn durationMs={extrasMs} reducedMotion={reducedMotion}>
          <MatchEndPrizeBlock prize={formatPrize(end.prize)} />
        </FadeIn>
      ) : null}
      {view.achievementsVisible && achievements.length > 0 ? (
        <FadeIn durationMs={extrasMs} reducedMotion={reducedMotion}>
          <MatchEndAchievements rows={achievements} />
        </FadeIn>
      ) : null}
      {view.settled && Platform.OS === 'android' ? (
        <Text accessibilityLiveRegion="polite" style={styles.srOnly}>
          {announcement}
        </Text>
      ) : null}
    </Frame>
  );
}

/** Transitions of the aura close (H21) for the current frame; durations from the server config. */
const auraRingMotion = (view: MatchEndView, timings: MatchEndTimings): AuraRingMotion => ({
  fillMs: view.fillMs,
  centerFadeInMs: timings.centerFadeInMs,
  centerFadeOutMs: timings.centerFadeOutMs,
  numberFading: view.numberFading,
  numberFadeMs: timings.numberSwapMs,
  draining: view.draining,
  drainSegmentMs: timings.drainSegmentMs,
  drainStaggerMs: timings.drainStaggerMs,
});

/** Full screen on `bg`: scrolling column (room for H20) and the dock anchored at the foot. */
function Frame({ children, dock }: { children: ReactNode; dock?: ReactNode }) {
  const { colors, space, size, lipOffset, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      {/* No forest header here: status bar text follows the scheme. */}
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + space['space-7'],
          paddingHorizontal: space['space-5'],
          paddingBottom: space['space-6'],
          gap: space['space-4'],
        }}>
        {children}
      </ScrollView>
      <View
        style={{
          paddingHorizontal: space['space-5'],
          paddingTop: space['space-3'],
          paddingBottom: insets.bottom + space['space-6'],
        }}>
        {/* Reserves the button's height, so the content does not move when it appears. */}
        <View style={{ minHeight: size['tap-min'] + lipOffset }}>{dock}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  ring: {
    alignSelf: 'center',
  },
  srOnly: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
  },
});
