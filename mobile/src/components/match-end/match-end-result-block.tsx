import { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';

import type { ResultBlock, ResultTone } from '@/features/match-end/match-end-format';
import { useTheme, type ColorToken } from '@/theme';

/** The block rises 8px while it fades in (prototype `.two`). */
const RISE = 8;
/** Value 28/34 Urbanist 800 tabular (prototype `.bl .v`). */
const VALUE_SIZE = 28;
const VALUE_LINE = 34;
/** Prototype `.bl`: padding 10/28, at least 180 wide. */
const PADDING_V = 10;
const PADDING_H = 28;
const MIN_WIDTH = 180;

const TONE_COLOR: Record<ResultTone, ColorToken> = {
  gain: 'brand-text',
  loss: 'danger-text',
  neutral: 'text-muted',
};

type MatchEndResultBlockProps = {
  block: ResultBlock;
  visible: boolean;
  /** Fade and rise, from the server config (400 ms); 0 shows it at once. */
  appearMs: number;
  /** Spoken label ("Ganaste 6 pulsos"). */
  accessibilityLabel: string;
};

/**
 * `surface-2` block with "Ganaste" / "Perdiste" and the signed figure (`brand-text` /
 * `danger-text`; the reference rules here over R9, N7). No shadow. It keeps its place while hidden
 * so nothing jumps when it appears. The prize (H20) goes in a separate block, never in here.
 */
export function MatchEndResultBlock({ block, visible, appearMs, accessibilityLabel }: MatchEndResultBlockProps) {
  const { colors, radius, typography } = useTheme();
  const [progress] = useState(() => new Animated.Value(visible ? 1 : 0));

  useEffect(() => {
    if (!visible) {
      progress.setValue(0);
      return;
    }
    if (appearMs <= 0) {
      progress.setValue(1);
      return;
    }
    Animated.timing(progress, { toValue: 1, duration: appearMs, useNativeDriver: true }).start();
  }, [visible, appearMs, progress]);

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [RISE, 0] });

  return (
    <Animated.View
      accessible={visible}
      accessibilityLabel={accessibilityLabel}
      accessibilityElementsHidden={!visible}
      importantForAccessibility={visible ? 'yes' : 'no-hide-descendants'}
      style={[
        styles.block,
        {
          opacity: progress,
          transform: [{ translateY }],
          backgroundColor: colors['surface-2'],
          borderRadius: radius['radius-md'],
        },
      ]}>
      {block.label ? <Text style={[typography.label, { color: colors['text-muted'] }]}>{block.label}</Text> : null}
      <Text style={[styles.value, { fontFamily: typography.title.fontFamily, color: colors[TONE_COLOR[block.tone]] }]}>
        {block.value}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  block: {
    alignItems: 'center',
    alignSelf: 'center',
    minWidth: MIN_WIDTH,
    paddingVertical: PADDING_V,
    paddingHorizontal: PADDING_H,
  },
  value: {
    fontSize: VALUE_SIZE,
    lineHeight: VALUE_LINE,
    fontVariant: ['tabular-nums'],
  },
});
