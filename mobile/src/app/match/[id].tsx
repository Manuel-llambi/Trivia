import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState, type ReactNode, type RefObject } from 'react';
import { ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ds/button';
import { SegmentedControl } from '@/components/ds/segmented-control';
import {
  MatchDetailError,
  MyStandingSkeleton,
  RankingList,
  RankingSkeleton,
} from '@/components/match-detail/match-detail-body';
import { MatchDetailHeader } from '@/components/match-detail/match-detail-header';
import { MatchHistoryList, MatchHistorySkeleton } from '@/components/match-detail/match-history';
import { MyStandingCard } from '@/components/match-detail/my-standing-card';
import { formatDay } from '@/features/home/match-card-format';
import { useCountdown } from '@/features/home/use-countdown';
import {
  formatHeaderSubtitle,
  getBottomAction,
  showClosedChip,
} from '@/features/match-detail/match-detail-format';
import type { MatchDetail } from '@/features/match-detail/match-detail-source';
import {
  DEFAULT_MATCH_DETAIL_TAB,
  MATCH_DETAIL_TABS,
  type MatchDetailTab,
} from '@/features/match-detail/match-detail-tabs';
import { mockMatchDetailSource } from '@/features/match-detail/mock-match-detail-source';
import { mockMatchHistorySource } from '@/features/match-detail/mock-match-history-source';
import { useMatchDetail } from '@/features/match-detail/use-match-detail';
import { useMatchHistory } from '@/features/match-detail/use-match-history';
import { useTheme } from '@/theme';

/**
 * Match detail (H4) with its Historial tab (H5). Container: wires the data ports to the
 * render-only header, card, ranking and history. The history loads on its own port, so
 * its skeleton or error only replaces the Historial tab content.
 */
export default function MatchDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, retry, refresh } = useMatchDetail(mockMatchDetailSource, id);
  const { state: historyState, retry: retryHistory, refresh: refreshHistory } = useMatchHistory(
    mockMatchHistorySource,
    id,
  );
  const [tab, setTab] = useState<MatchDetailTab>(DEFAULT_MATCH_DETAIL_TAB);

  const history =
    historyState.status === 'ready' ? (
      <MatchHistoryList days={historyState.history.days} />
    ) : historyState.status === 'error' ? (
      <MatchDetailError onRetry={retryHistory} />
    ) : (
      <MatchHistorySkeleton />
    );

  // At the window close the server may resolve a pending "ganar la sesión": reload both.
  const onWindowExpired = () => {
    refresh();
    refreshHistory();
  };
  const scrollRef = useRef<ScrollViewInstance>(null);

  // Back always returns to the home (H2), also when the screen was opened by a deep link.
  const goBack = () => router.dismissTo('/');

  // "Ver ranking" after the window closed: we are already here, so it shows the Ranking tab
  // from the top (provisional, R6 names the button but not its effect on this screen).
  const playSession = () => router.push({ pathname: '/topic/[matchId]', params: { matchId: id } });

  const showRanking = () => {
    setTab('ranking');
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };

  if (state.status === 'ready') {
    return (
      <ReadyMatchDetail
        detail={state.detail}
        tab={tab}
        onTabChange={setTab}
        history={history}
        onBack={goBack}
        onWindowExpired={onWindowExpired}
        onViewRanking={showRanking}
        onPlaySession={playSession}
        scrollRef={scrollRef}
      />
    );
  }

  if (state.status === 'error') {
    // Error block where the content would be; no tabs and no figures (DS "Carga y error").
    return (
      <Screen header={<MatchDetailHeader onBack={goBack} />} scrollRef={scrollRef}>
        <MatchDetailError onRetry={retry} />
      </Screen>
    );
  }

  return (
    <Screen
      header={<MatchDetailHeader onBack={goBack} />}
      before={<MyStandingSkeleton />}
      tabs={{ value: tab, onChange: setTab }}
      scrollRef={scrollRef}>
      {tab === 'ranking' ? <RankingSkeleton /> : history}
    </Screen>
  );
}

type ReadyMatchDetailProps = {
  detail: MatchDetail;
  tab: MatchDetailTab;
  /** Historial tab content (list, empty, skeleton or error), loaded on its own port. */
  history: ReactNode;
  onTabChange: (tab: MatchDetailTab) => void;
  onBack: () => void;
  onWindowExpired: () => void;
  onViewRanking: () => void;
  onPlaySession: () => void;
  scrollRef: RefObject<ScrollViewInstance | null>;
};

function ReadyMatchDetail({
  detail,
  tab,
  history,
  onTabChange,
  onBack,
  onWindowExpired,
  onViewRanking,
  onPlaySession,
  scrollRef,
}: ReadyMatchDetailProps) {
  // While the window is open the subtitle counts down; at 0 the server decides the close.
  const remainingMs = useCountdown(detail.closesAt, detail.windowStatus === 'open' ? onWindowExpired : undefined);
  const action = getBottomAction(detail.windowStatus, detail.myStatus);

  const footer =
    action === 'play' ? (
      // Opens "Descubrí el tema de hoy" (H6).
      <Button label="Jugar la sesión" variant="brand" onPress={onPlaySession} />
    ) : action === 'view-ranking' ? (
      <Button label="Ver ranking" variant="neutral" onPress={onViewRanking} />
    ) : undefined;

  return (
    <Screen
      header={
        <MatchDetailHeader
          onBack={onBack}
          content={{
            dayText: formatDay(detail.day, detail.totalDays),
            title: detail.title,
            subtitle: formatHeaderSubtitle(detail.playerCount, detail.windowStatus, remainingMs),
          }}
        />
      }
      tabs={{ value: tab, onChange: onTabChange }}
      scrollRef={scrollRef}
      footer={footer}
      before={
        <MyStandingCard
          position={detail.myPosition}
          net={detail.myNet}
          closed={showClosedChip(detail.windowStatus, detail.myStatus)}
        />
      }>
      {tab === 'ranking' ? <RankingList ranking={detail.ranking} /> : history}
    </Screen>
  );
}

type ScreenProps = {
  header: ReactNode;
  /** Content above the tabs ("Tu puesto" or its skeleton). */
  before?: ReactNode;
  /** Ranking / Historial control; hidden on error. */
  tabs?: { value: MatchDetailTab; onChange: (tab: MatchDetailTab) => void };
  scrollRef: RefObject<ScrollViewInstance | null>;
  /** Button fixed at the foot, so it stays reachable with many players (provisional, map H4). */
  footer?: ReactNode;
  children: ReactNode;
};

function Screen({ header, before, tabs, scrollRef, footer, children }: ScreenProps) {
  const { colors, space } = useTheme();
  const insets = useSafeAreaInsets();
  const bottomPadding = insets.bottom + space['space-5'];

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      {/* Light status bar text over the forest header. */}
      <StatusBar style="light" />
      {header}
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{
          paddingHorizontal: space['space-5'],
          paddingTop: space['space-6'],
          paddingBottom: footer ? space['space-6'] : bottomPadding,
          gap: space['space-6'],
        }}>
        {before}
        {tabs && (
          <SegmentedControl
            options={MATCH_DETAIL_TABS}
            value={tabs.value}
            onChange={tabs.onChange}
            accessibilityLabel="Secciones de la partida"
          />
        )}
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
