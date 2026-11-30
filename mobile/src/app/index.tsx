import { router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SegmentedControl } from '@/components/ds/segmented-control';
import { HomeHeader } from '@/components/home/home-header';
import { MatchCardsSection } from '@/components/home/match-cards-section';
import { useAuthSession } from '@/features/auth/auth-session';
import { DEFAULT_HOME_TAB, HOME_TABS, type HomeTab } from '@/features/home/home-tabs';
import { mockHomeHeaderSource } from '@/features/home/mock-home-header-source';
import { mockMatchCardsSource } from '@/features/home/mock-match-cards-source';
import { useHomeHeader } from '@/features/home/use-home-header';
import { useMatchCards } from '@/features/home/use-match-cards';
import { mockMatchEndSource } from '@/features/match-end/mock-match-end-source';
import { usePendingMatchEnds } from '@/features/match-end/use-pending-match-ends';
import { useTheme } from '@/theme';

/** Home (Inicio). Container: wires the data ports to the render-only header, tabs and cards. */
export default function Index() {
  const { colors, space } = useTheme();
  const insets = useSafeAreaInsets();
  // The server closed the session (H13): the guards send the player to Iniciar sesión with the mail.
  const { closeSession } = useAuthSession();
  const { state, retry } = useHomeHeader(mockHomeHeaderSource, { onSessionClosed: closeSession });
  const matchCards = useMatchCards(mockMatchCardsSource, { onSessionClosed: closeSession });
  const [tab, setTab] = useState<HomeTab>(DEFAULT_HOME_TAB);

  // Coming back from a match: the server may now report it out (H18), played or closed, so the
  // cards reload silently (not on the first focus, which the initial load already covers).
  // End of match (H19): a resolved match the player has not seen opens on the next opening and
  // each time the home comes back into view (one at a time; "Continuar" walks the queue).
  const openMatchEnd = usePendingMatchEnds(mockMatchEndSource, (matchId) =>
    router.push({ pathname: '/match-end/[matchId]', params: { matchId } }),
  );
  const { refresh } = matchCards;
  const focusedBefore = useRef(false);
  useFocusEffect(
    useCallback(() => {
      if (focusedBefore.current) refresh();
      focusedBefore.current = true;
      openMatchEnd();
    }, [refresh, openMatchEnd]),
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      {/* Light status bar text over the forest header. */}
      <StatusBar style="light" />
      <HomeHeader state={state} onRetry={retry} />
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: space['space-5'],
          paddingTop: space['space-6'],
          paddingBottom: insets.bottom + space['space-6'],
          gap: space['space-6'],
        }}>
        <SegmentedControl options={HOME_TABS} value={tab} onChange={setTab} accessibilityLabel="Filtrar partidas" />
        <MatchCardsSection
          state={matchCards.state}
          tab={tab}
          onRetry={matchCards.retry}
          onWindowExpired={matchCards.refresh}
          onOpenMatch={(id) => router.push({ pathname: '/match/[id]', params: { id } })}
          onDiscoverTopic={(matchId) => router.push({ pathname: '/topic/[matchId]', params: { matchId } })}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
