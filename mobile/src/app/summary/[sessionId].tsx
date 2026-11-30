import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ds/button';
import { DaySummaryCard, DaySummarySkeleton, SummaryNotice } from '@/components/day-summary/day-summary-card';
import { MatchDetailError, MyStandingSkeleton, RankingList } from '@/components/match-detail/match-detail-body';
import { MatchDetailHeader } from '@/components/match-detail/match-detail-header';
import { MyStandingCard } from '@/components/match-detail/my-standing-card';
import {
  buildSummaryRows,
  DAY_DONE_TEXT,
  getSummaryAction,
  RESULTS_PENDING_MESSAGE,
  showsFinalDayNotice,
  type SummaryAction,
} from '@/features/day-summary/day-summary-format';
import { mockDaySummarySource } from '@/features/day-summary/mock-day-summary-source';
import { useDaySummary } from '@/features/day-summary/use-day-summary';
import { formatDay } from '@/features/home/match-card-format';
import { useTheme } from '@/theme';

/**
 * Day summary (H17), shown after the last question of the session. No reference image and no
 * DS template (MVP "Faltan en las referencias"): the layout is the provisional one of the map,
 * built on the Match detail template. Forest header with the day chip, the match title and
 * "Listo por hoy"; "Tu puesto" with the match net (N8); the summary card (correct answers, "al
 * menos X", "ganar la sesión", day net and bag); the current ranking; and one `brand` button.
 * Everything comes from the server; the screen only formats it. No celebration: no
 * `AuraClose`, no vibration, no counting figures.
 *
 * Leaving (N2, N3): "Ver partida" goes to the Match detail (in quick mode, "Descubrir tema" opens
 * the next draw, H23; after the last session, "Ver partida" again). A quick match also shows the
 * "MODO RÁPIDO" chip and "Sesión N de 5" (H23). The question screen replaced itself with this one, so the system back
 * button and the iOS swipe also land on the Match detail, never on the question. Hook point for
 * H18 and H19 (not built): the expulsion sheet and the match end open on top of the Match
 * detail, after this summary, in that order (N3).
 */
export default function DaySummaryScreen() {
  const { sessionId, matchId } = useLocalSearchParams<{ sessionId: string; matchId?: string }>();
  const { state, retry } = useDaySummary(mockDaySummarySource, sessionId);

  const leave = (action: SummaryAction, targetMatchId: string | undefined) => {
    if (!targetMatchId) {
      router.dismissTo('/');
      return;
    }
    if (action.target === 'topic') {
      router.replace({ pathname: '/topic/[matchId]', params: { matchId: targetMatchId } });
      return;
    }
    router.dismissTo({ pathname: '/match/[id]', params: { id: targetMatchId } });
  };

  if (state.status === 'ready') {
    const { summary } = state;
    const action = getSummaryAction(summary.mode, summary.isFinalDay);
    const fastMode = summary.mode === 'quick';
    return (
      <Screen
        header={
          <MatchDetailHeader
            content={{
              dayText: formatDay(summary.day, summary.totalDays, fastMode),
              title: summary.matchTitle,
              subtitle: DAY_DONE_TEXT,
              fastMode,
            }}
          />
        }
        footer={<Button label={action.label} variant="brand" onPress={() => leave(action, matchId ?? summary.matchId)} />}>
        {showsFinalDayNotice(summary) && <SummaryNotice message={RESULTS_PENDING_MESSAGE} />}
        <MyStandingCard position={summary.myPosition} net={summary.matchNet} closed={false} />
        <DaySummaryCard rows={buildSummaryRows(summary)} />
        {summary.ranking.length > 0 && <RankingList ranking={summary.ranking} />}
      </Screen>
    );
  }

  if (state.status === 'error') {
    // DS "Carga y error" with "Reintentar"; "Ver partida" stays so the player is never stuck
    // (provisional: the map does not say whether the summary can be skipped on error).
    const action = getSummaryAction('normal');
    return (
      <Screen
        header={<MatchDetailHeader />}
        footer={<Button label={action.label} variant="brand" onPress={() => leave(action, matchId)} />}>
        <View accessibilityLiveRegion="polite">
          <MatchDetailError onRetry={retry} />
        </View>
      </Screen>
    );
  }

  // Loading: skeletons only, no stale figures and no button until the mode is known.
  return (
    <Screen header={<MatchDetailHeader />}>
      <MyStandingSkeleton />
      <DaySummarySkeleton />
    </Screen>
  );
}

type ScreenProps = {
  header: ReactNode;
  /** Single `brand` button fixed at the foot, like the Match detail. */
  footer?: ReactNode;
  children: ReactNode;
};

function Screen({ header, footer, children }: ScreenProps) {
  const { colors, space } = useTheme();
  const insets = useSafeAreaInsets();
  const bottomPadding = insets.bottom + space['space-5'];

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      {/* Light status bar text over the forest header. */}
      <StatusBar style="light" />
      {header}
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: space['space-5'],
          paddingTop: space['space-6'],
          paddingBottom: footer ? space['space-6'] : bottomPadding,
          gap: space['space-6'],
        }}>
        {children}
      </ScrollView>
      {footer && (
        <View
          style={{
            paddingHorizontal: space['space-5'],
            paddingTop: space['space-3'],
            paddingBottom: bottomPadding,
            backgroundColor: colors.bg,
          }}>
          {footer}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
