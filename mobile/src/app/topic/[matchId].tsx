import { useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ds/button';
import { TopicReel, type TopicReelMode } from '@/components/ds/topic-reel';
import { MatchDetailError } from '@/components/match-detail/match-detail-body';
import { mockTopicRevealSource } from '@/features/topic-reveal/mock-topic-reveal-source';
import {
  ACTION_DELAY_MS,
  buildReelRows,
  formatTopicAnnouncement,
  getPrimaryAction,
  SECTION_DELAY_MS,
  SECTION_FADE_MS,
  SECTION_SHIFT,
  showsConfidenceSection,
  type RevealPhase,
} from '@/features/topic-reveal/topic-reel';
import { useTopicReveal, type TopicRevealState } from '@/features/topic-reveal/use-topic-reveal';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useTheme } from '@/theme';

/** Stage of a reveal that this player just triggered (the reel spins once). */
type SpinStage = 'spinning' | 'settling' | 'ready';

/**
 * "Descubrí el tema de hoy" (H6, DS template "Sorteo de tema"). Container: wires the
 * topic port to the reel and the single `brand` button. The topic always comes from the
 * server; the reel only reveals it. No header and no back button, like the references:
 * the system back gesture/button returns to the Match detail.
 */
export default function TopicRevealScreen() {
  const { matchId } = useLocalSearchParams<{ matchId: string }>();
  const { state, retryLoad, reveal } = useTopicReveal(mockTopicRevealSource, matchId);
  const reducedMotion = useReducedMotion();
  const [stage, setStage] = useState<SpinStage>('spinning');

  // "Jugar la sesión" replaces "Descubrir tema" a moment after the reel stops (prototype).
  useEffect(() => {
    if (stage !== 'settling') return;
    const timer = setTimeout(() => setStage('ready'), ACTION_DELAY_MS);
    return () => clearTimeout(timer);
  }, [stage]);

  const topicName = state.status === 'revealed' ? state.topic.name : undefined;

  // Called once when the reel stops. No vibration: it is reserved for AuraClose (R10a).
  const onSettled = useCallback(() => {
    if (topicName && Platform.OS === 'ios') {
      AccessibilityInfo.announceForAccessibility(formatTopicAnnouncement(topicName));
    }
    setStage(reducedMotion ? 'ready' : 'settling');
  }, [reducedMotion, topicName]);

  const phase = getPhase(state, stage);
  const action = getPrimaryAction(phase);
  // The confidence section animates in only after a spin; reopening shows it at once.
  const animateSection = state.status === 'revealed' && state.animate && !reducedMotion;

  const footer = action ? (
    <>
      {phase === 'request-error' && <MatchDetailError onRetry={reveal} />}
      <Button
        label={action.label}
        variant="brand"
        disabled={action.disabled}
        // "Jugar la sesión" reserves the confidence and starts the questions: pending (H10).
        onPress={action.kind === 'discover' ? reveal : undefined}
      />
    </>
  ) : undefined;

  return (
    <Screen footer={footer}>
      {phase === 'load-error' ? (
        // Error block where the reel would be (DS "Carga y error"); no topic is invented.
        <MatchDetailError onRetry={retryLoad} />
      ) : (
        <TopicReel mode={getReelMode(state, stage, onSettled)} instant={reducedMotion} />
      )}
      {showsConfidenceSection(phase) && (
        <ConfidenceSectionSlot animate={animateSection}>
          {/* TODO(H8, H9, H10): "¿Confiás en tu conocimiento?", chip de pulsos disponibles y TopicBetCard. */}
          {null}
        </ConfidenceSectionSlot>
      )}
    </Screen>
  );
}

function getPhase(state: TopicRevealState, stage: SpinStage): RevealPhase {
  switch (state.status) {
    case 'loading':
      return 'loading';
    case 'load-error':
      return 'load-error';
    case 'hidden':
      return state.request === 'pending' ? 'requesting' : state.request === 'error' ? 'request-error' : 'idle';
    case 'revealed':
      return state.animate ? stage : 'ready';
  }
}

function getReelMode(state: TopicRevealState, stage: SpinStage, onSettled: () => void): TopicReelMode {
  if (state.status === 'loading') return { kind: 'loading' };
  if (state.status !== 'revealed') return { kind: 'idle' };
  if (state.animate && stage === 'spinning') {
    return {
      kind: 'spin',
      rows: buildReelRows(state.reelTopics, state.topic.name),
      topicName: state.topic.name,
      onSettled,
    };
  }
  return { kind: 'revealed', topicName: state.topic.name };
}

/**
 * Place of the confidence section (H8 to H10) under the reel. It fades in and rises
 * 14px, 650 ms after the reel stops (prototype); with reduced motion it just appears.
 */
function ConfidenceSectionSlot({ animate, children }: { animate: boolean; children: ReactNode }) {
  const [progress] = useState(() => new Animated.Value(animate ? 0 : 1));

  useEffect(() => {
    if (!animate) return;
    const animation = Animated.timing(progress, {
      toValue: 1,
      delay: SECTION_DELAY_MS,
      duration: SECTION_FADE_MS,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [animate, progress]);

  return (
    <Animated.View
      style={{
        opacity: progress,
        transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [SECTION_SHIFT, 0] }) }],
      }}>
      {children}
    </Animated.View>
  );
}

function Screen({ footer, children }: { footer?: ReactNode; children: ReactNode }) {
  const { colors, space, typography, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const bottomPadding = insets.bottom + space['space-5'];

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: space['space-5'],
          paddingTop: insets.top + space['space-6'],
          paddingBottom: footer ? space['space-6'] : bottomPadding,
          gap: space['space-6'],
        }}>
        <View style={{ gap: space['space-1'] }}>
          <Text accessibilityRole="header" style={[typography.title, styles.center, { color: colors.text }]}>
            Descubrí el tema de hoy
          </Text>
          <Text style={[typography.body, styles.center, { color: colors['text-muted'] }]}>
            Un solo tema al azar para todos los jugadores de la partida.
          </Text>
        </View>
        {children}
      </ScrollView>
      {footer && (
        // Main button anchored at the foot (references and prototype `dock`).
        <View
          style={{
            paddingHorizontal: space['space-5'],
            paddingTop: space['space-3'],
            paddingBottom: bottomPadding,
            gap: space['space-4'],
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
  center: {
    textAlign: 'center',
  },
});
