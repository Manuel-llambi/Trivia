import { StyleSheet, Text, View } from 'react-native';

import { useTheme, type ColorToken } from '@/theme';

/** `.d-bar`: 16px pill track with the fill and its soft highlight on top. */
const BAR_HEIGHT = 16;
/** `.d-steps i`: 8px pills. */
const STEP_HEIGHT = 8;
/** `.d-bar__fill::after`: 4px highlight, 8px in from the sides, 3px from the top. */
const HIGHLIGHT = { inset: 8, top: 3, height: 4, color: 'rgba(255, 255, 255, 0.35)' };
/** `.d-timer__digits`: display 800 at 20px. */
const DIGITS_SIZE = 20;

export type StepState = 'done' | 'current' | 'pending';

const STEP_COLORS: Record<StepState, ColorToken> = {
  done: 'forest',
  current: 'brand',
  pending: 'surface-2',
};

/**
 * DS ProgressBar, steps variant. The DS defines it for the 5 days of a match; the question
 * screen uses one step per question (`Pregunta/Elegida.png`): answered `forest`, current
 * `brand`, pending `surface-2`.
 */
export function StepsBar({ steps, accessibilityLabel }: { steps: readonly StepState[]; accessibilityLabel: string }) {
  const { colors, space, radius } = useTheme();
  return (
    <View accessible accessibilityLabel={accessibilityLabel} style={[styles.row, { gap: space['space-1'] }]}>
      {steps.map((step, index) => (
        <View
          key={index}
          style={[
            styles.grow,
            { height: STEP_HEIGHT, borderRadius: radius['radius-pill'], backgroundColor: colors[STEP_COLORS[step]] },
          ]}
        />
      ))}
    </View>
  );
}

type TimerBarProps = {
  /** 0 to 1: time left over visible time. 0 leaves only the track. */
  fraction: number;
  /** "0:09". */
  digits: string;
  /** 5 s or less (and 0): coral bar and `danger-text` figure. */
  urgent: boolean;
  accessibilityLabel: string;
};

/**
 * DS ProgressBar, timer variant (`.d-timer`): the bar only mirrors the server clock and the
 * figure is always shown next to it, with tabular figures.
 */
export function TimerBar({ fraction, digits, urgent, accessibilityLabel }: TimerBarProps) {
  const { colors, space, radius, fontFamily } = useTheme();
  const percent = `${Math.round(Math.min(1, Math.max(0, fraction)) * 1000) / 10}%` as const;

  return (
    <View
      accessible
      accessibilityRole="timer"
      accessibilityLabel={accessibilityLabel}
      style={[styles.row, styles.center, { gap: space['space-3'] }]}>
      <View
        style={[
          styles.grow,
          styles.track,
          { height: BAR_HEIGHT, borderRadius: radius['radius-pill'], backgroundColor: colors['surface-2'] },
        ]}>
        {fraction > 0 && (
          <View
            style={{
              width: percent,
              height: '100%',
              borderRadius: radius['radius-pill'],
              backgroundColor: urgent ? colors.coral : colors.brand,
            }}>
            <View
              style={{
                position: 'absolute',
                left: HIGHLIGHT.inset,
                right: HIGHLIGHT.inset,
                top: HIGHLIGHT.top,
                height: HIGHLIGHT.height,
                borderRadius: radius['radius-pill'],
                backgroundColor: HIGHLIGHT.color,
              }}
            />
          </View>
        )}
      </View>
      <Text
        style={[
          styles.digits,
          {
            fontFamily: fontFamily.display,
            fontSize: DIGITS_SIZE,
            lineHeight: DIGITS_SIZE + 4,
            color: urgent ? colors['danger-text'] : colors.text,
          },
        ]}>
        {digits}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  center: {
    alignItems: 'center',
  },
  grow: {
    flex: 1,
  },
  track: {
    overflow: 'hidden',
  },
  digits: {
    // `.d-timer__digits`: min-width 4ch, right aligned.
    minWidth: 48,
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
});
