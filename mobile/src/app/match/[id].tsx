import { router, useFocusEffect, useIsFocused, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ds/button';
import { SegmentedControl } from '@/components/ds/segmented-control';
import { ExpulsionSheet } from '@/components/expulsion/expulsion-sheet';
import {
  MatchDetailError,
  MyStandingSkeleton,
  RankingList,
  RankingSkeleton,
} from '@/components/match-detail/match-detail-body';
import { MissedSessionNotice } from '@/components/home/missed-session-notice';
import { MatchDetailHeader } from '@/components/match-detail/match-detail-header';
import { MatchHistoryList, MatchHistorySkeleton } from '@/components/match-detail/match-history';
import { MyStandingCard } from '@/components/match-detail/my-standing-card';
import { mockExpulsionSource } from '@/features/expulsion/mock-expulsion-source';
import { useExpulsionNotice } from '@/features/expulsion/use-expulsion-notice';
import { formatDay } from '@/features/home/match-card-format';
import { useCountdown } from '@/features/home/use-countdown';
import {
  detailShowsMissedSessionNotice,
  formatHeaderSubtitle,
  getBottomAction,
  getPlayTarget,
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
import { mockMatchEndSource } from '@/features/match-end/mock-match-end-source';
import { usePendingMatchEnds } from '@/features/match-end/use-pending-match-ends';
import { useMatchDetail } from '@/features/match-detail/use-match-detail';
import { useMatchHistory } from '@/features/match-detail/use-match-history';
import { useTheme } from '@/theme';

/**
 * Match detail (H4) with its Historial tab (H5). Container: wires the data ports to the
 * render-only header, card, ranking and history. The history loads on its own port, so
 * its skeleton or error only replaces the Historial tab content.
 *
 * Expulsion (H18): when the server reports the player out and the expulsion sheet unseen (the
 * bag reached 0 when "ganar la sesión" resolved, or the player left the session before seeing
 * it), the sheet opens over this screen; after the Day summary its "Ver partida" lands here, so
 * the order is summary, then sheet (N3). Closing it shows the Ranking tab from the top and
 * marks it as seen.
 *
 * End of match (H19, N3): once this screen has its data and no expulsion sheet is pending or
 * open, a resolved match opens its end screen on top (after the Day summary of the last day, or
 * after closing the sheet). Its "Continuar" goes home.
 */
export default function MatchDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, retry, refresh } = useMatchDetail(mockMatchDetailSource, id);
  const { state: historyState, retry: retryHistory, refresh: refreshHistory } = useMatchHistory(
    mockMatchHistorySource,
    id,
  );
  const [tab, setTab] = useState<MatchDetailTab>(DEFAULT_MATCH_DETAIL_TAB);
  const readyDetail = state.status === 'ready' ? state.detail : null;
  const expulsion = useExpulsionNotice(mockExpulsionSource, id, readyDetail?.myStatus === 'out', readyDetail);
  const openMatchEnd = usePendingMatchEnds(mockMatchEndSource, (matchId) =>
    router.push({ pathname: '/match-end/[matchId]', params: { matchId } }),
  );
  const sheetOpen = expulsion.notice !== null;
  // Only while this screen is in view, so a refresh behind the end screen never opens it twice.
  const focused = useIsFocused();
  // Asked again with each Match detail response (focus refresh) and when the sheet closes.
  useEffect(() => {
    if (!focused || !readyDetail || !expulsion.settled || sheetOpen) return;
    openMatchEnd(id);
  }, [focused, readyDetail, expulsion.settled, sheetOpen, openMatchEnd, id]);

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

  // Coming back from the session ("Salir", the last question) or the topic screen: the server
  // may now report an open session or a played one, so reload silently (not on the first focus,
  // which the initial load already covers).
  const focusedBefore = useRef(false);
  useFocusEffect(
    useCallback(() => {
      if (focusedBefore.current) {
        refresh();
        refreshHistory();
      }
      focusedBefore.current = true;
    }, [refresh, refreshHistory]),
  );

  // Back always returns to the home (H2), also when the screen was opened by a deep link.
  const goBack = () => router.dismissTo('/');

  // "Ver ranking" after the window closed: we are already here, so it shows the Ranking tab
  // from the top (provisional, R6 names the button but not its effect on this screen).
  // With a session already open, straight back into it (H16); otherwise the topic draw (H6).
  const playSession = (detail: MatchDetail) => {
    const target = getPlayTarget(detail.myStatus, detail.openSessionId);
    if (target.kind === 'session') {
      router.push({ pathname: '/session/[sessionId]', params: { sessionId: target.sessionId, matchId: id } });
    } else {
      router.push({ pathname: '/topic/[matchId]', params: { matchId: id } });
    }
  };

  const showRanking = () => {
    setTab('ranking');
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };

  if (state.status === 'ready') {
    return (
      <>
        <ReadyMatchDetail
          detail={state.detail}
          tab={tab}
          onTabChange={setTab}
          history={history}
          onBack={goBack}
          onWindowExpired={onWindowExpired}
          onViewRanking={showRanking}
          onPlaySession={() => playSession(state.detail)}
          onDiscoverTopic={() => router.push({ pathname: '/topic/[matchId]', params: { matchId: id } })}
          scrollRef={scrollRef}
        />
        {/* "Ver ranking", the veil or the system back button: the ranking of this screen. */}
        <ExpulsionSheet
          notice={expulsion.notice}
          onClose={() => {
            expulsion.dismiss();
            showRanking();
          }}
        />
      </>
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
  /** H23: "Descubrir tema" of a quick match whose next session is ready. */
  onDiscoverTopic: () => void;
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
  onDiscoverTopic,
  scrollRef,
}: ReadyMatchDetailProps) {
  // While the window is open the subtitle counts down; at 0 the server decides the close.
  const remainingMs = useCountdown(detail.closesAt, detail.windowStatus === 'open' ? onWindowExpired : undefined);
  const action = getBottomAction(detail.windowStatus, detail.myStatus, detail.fastMode === true && detail.nextSessionReady === true);

  const footer =
    action === 'play' || action === 'resume' ? (
      // Opens "Descubrí el tema de hoy" (H6), or goes back into the open session (H16; same
      // label, provisional: no copy defined for resuming).
      <Button label="Jugar la sesión" variant="brand" onPress={onPlaySession} />
    ) : action === 'view-ranking' ? (
      <Button label="Ver ranking" variant="neutral" onPress={onViewRanking} />
    ) : action === 'discover-topic' ? (
      // H23: quick match, session just played: straight to the next draw (H6), no waiting.
      <Button label="Descubrir tema" variant="brand" onPress={onDiscoverTopic} />
    ) : undefined;

  return (
    <Screen
      header={
        <MatchDetailHeader
          onBack={onBack}
          content={{
            dayText: formatDay(detail.day, detail.totalDays, detail.fastMode),
            title: detail.title,
            subtitle: formatHeaderSubtitle(detail.playerCount, detail.windowStatus, remainingMs),
            fastMode: detail.fastMode,
          }}
        />
      }
      tabs={{ value: tab, onChange: onTabChange }}
      scrollRef={scrollRef}
      footer={footer}
      before={
        <>
          <MyStandingCard
            position={detail.myPosition}
            net={detail.myNet}
            closed={showClosedChip(detail.windowStatus, detail.myStatus)}
          />
          {/* H22 (provisional place): right under "Tu puesto", whose net the lost day did not touch. */}
          {detailShowsMissedSessionNotice(detail.windowStatus, detail.myStatus) && <MissedSessionNotice />}
        </>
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
