import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Platform, StyleSheet, Text, View } from 'react-native';

import type { MovementTone } from '@/features/question/question-result';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useTheme, type ColorToken } from '@/theme';

/** Android stand-in for `shadow-soft` (same value as the other soft cards). */
const SOFT_ELEVATION = 3;
/** Fade-in of the card when the verdict arrives; no DS duration for it (provisional). */
const APPEAR_MS = 200;

const TONE_COLOR: Record<MovementTone, ColorToken> = {
  gain: 'brand-text',
  loss: 'danger-text',
  neutral: 'text-muted',
};

type ResultCardProps = {
  /** "Acertaste", "No era esa" or "Se terminó el tiempo". */
  title: string;
  /** Movement written to the Pulsos ledger, already formatted ("+5 pulsos", "-5 pulsos", "0 pulsos"). */
  movement: string;
  tone: MovementTone;
  /** Line before the explanation; only when time is over ("Cuenta como error, no perdiste pulsos."). */
  note?: string;
  explanation: string;
  /** Read once when the card appears (title, movement and explanation). */
  announcement: string;
};

/**
 * DS ResultCard (`Pregunta/Respondida.png`): `surface` card with `radius-lg` and `shadow-soft`;
 * the title and the signed movement on one line in `display` (gain `brand-text`, loss
 * `danger-text`, 0 `text-muted`), the explanation below in `text-muted`. The error state ("No
 * era esa", H13) has the same structure, and the time-over state ("Se terminó el tiempo", H14)
 * adds the `note` line before the explanation (neither has a reference image). A static block:
 * no celebration, no sound, no vibration. It fades in, and appears at once with reduced motion.
 * Announced to screen readers when it appears.
 */
export function ResultCard({ title, movement, tone, note, explanation, announcement }: ResultCardProps) {
  const { colors, shadows, space, radius, typography } = useTheme();
  const reducedMotion = useReducedMotion();
  const [opacity] = useState(() => new Animated.Value(reducedMotion ? 1 : 0));

  useEffect(() => {
    if (reducedMotion) {
      opacity.setValue(1);
      return;
    }
    Animated.timing(opacity, { toValue: 1, duration: APPEAR_MS, useNativeDriver: true }).start();
  }, [opacity, reducedMotion]);

  // iOS announces; Android reads the live region.
  useEffect(() => {
    if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(announcement);
  }, [announcement]);

  return (
    <Animated.View
      accessible
      accessibilityLabel={announcement}
      accessibilityLiveRegion="polite"
      style={[
        {
          opacity,
          gap: space['space-2'],
          paddingHorizontal: space['space-4'],
          paddingVertical: space['space-5'],
          borderRadius: radius['radius-lg'],
          backgroundColor: colors.surface,
        },
        Platform.OS === 'android' ? { elevation: SOFT_ELEVATION } : shadows['shadow-soft'],
      ]}>
      <View style={[styles.top, { gap: space['space-3'] }]}>
        <Text style={[typography.heading, styles.title, { color: colors.text }]}>{title}</Text>
        <Text style={[typography.heading, styles.figures, { color: colors[TONE_COLOR[tone]] }]}>{movement}</Text>
      </View>
      {note ? <Text style={[typography['body-sm'], { color: colors['text-muted'] }]}>{note}</Text> : null}
      <Text style={[typography['body-sm'], { color: colors['text-muted'] }]}>{explanation}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  top: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  title: {
    flexShrink: 1,
  },
  figures: {
    fontVariant: ['tabular-nums'],
  },
});
