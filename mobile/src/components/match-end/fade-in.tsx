import { useEffect, useState, type ReactNode } from 'react';
import { Animated } from 'react-native';

type FadeInProps = {
  /** Fade duration (from the server config); 0 or reduced motion shows it at once. */
  durationMs: number;
  reducedMotion: boolean;
  children: ReactNode;
};

/**
 * Soft entrance of the end-of-match blocks that appear late ("Continuar", prize and achievements,
 * H19 and H20): opacity only, no movement, no celebration. Mounted when the block appears.
 */
export function FadeIn({ durationMs, reducedMotion, children }: FadeInProps) {
  const instant = reducedMotion || durationMs <= 0;
  const [opacity] = useState(() => new Animated.Value(instant ? 1 : 0));

  useEffect(() => {
    if (instant) {
      opacity.setValue(1);
      return;
    }
    Animated.timing(opacity, { toValue: 1, duration: durationMs, useNativeDriver: true }).start();
  }, [opacity, instant, durationMs]);

  return <Animated.View style={{ opacity }}>{children}</Animated.View>;
}
