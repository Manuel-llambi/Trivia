import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Polygon, Rect, Stop } from 'react-native-svg';

import {
  formatTopicAnnouncement,
  getReelOffset,
  IDLE_ROW_LABEL,
  REEL_EASING,
  REEL_ROW_HEIGHT,
  REEL_SPIN_MS,
} from '@/features/topic-reveal/topic-reel';
import { useTheme } from '@/theme';

/** `shadow-float` on Android (iOS uses the token's shadowRadius 36). */
const FLOAT_ELEVATION = 8;
/** Fades over the neighbors (DS `.d-reel::before/::after`, 32px of `surface-2`). */
const FADE_HEIGHT = 32;
/** Pointer triangles (DS `.d-reel__ptr`, 14×24). */
const POINTER_WIDTH = 14;
const POINTER_HEIGHT = 24;
/** DS `.d-reel__row`: Urbanist 800 at 32/36 with -0.02em, the size of `Topic Reel/Default.png`. */
const ROW_FONT_SIZE = 32;
const ROW_LINE_HEIGHT = 36;

export type TopicReelMode =
  /** Skeleton of the window while the screen asks the server (DS "Carga y error"). */
  | { kind: 'loading' }
  /** "Tema de hoy", before spinning. */
  | { kind: 'idle' }
  /** One run from the idle row to the last row (the server topic), then `onSettled`. */
  | { kind: 'spin'; rows: string[]; topicName: string; onSettled: () => void }
  /** Already revealed: the topic, without movement. */
  | { kind: 'revealed'; topicName: string };

type TopicReelProps = {
  mode: TopicReelMode;
  /** Reduced motion: the spin jumps to the final row with no animation. */
  instant: boolean;
};

/**
 * DS TopicReel: a one-row window where topics pass and settle on the one the server
 * decided. Only reveals: it never picks. No lights, sparkles, sounds or vibration.
 */
export function TopicReel({ mode, instant }: TopicReelProps) {
  const { colors, radius, border, shadows, fontFamily } = useTheme();

  const loading = mode.kind === 'loading';
  const rows =
    mode.kind === 'spin' ? mode.rows : mode.kind === 'revealed' ? [mode.topicName] : loading ? [] : [IDLE_ROW_LABEL];
  const label =
    mode.kind === 'revealed' ? formatTopicAnnouncement(mode.topicName) : loading ? undefined : IDLE_ROW_LABEL;

  return (
    <View
      accessible={!loading}
      accessibilityLabel={label}
      // Android announces the change once the reel settles; iOS is announced by the screen.
      accessibilityLiveRegion="polite"
      style={[
        styles.window,
        {
          borderRadius: radius['radius-lg'],
          backgroundColor: loading ? colors['surface-2'] : colors.surface,
        },
        loading
          ? null
          : [
              // The border sits outside the 112px rows, so the window grows by it.
              { height: REEL_ROW_HEIGHT + 2 * border['border-w'], borderWidth: border['border-w'], borderColor: colors.line },
              Platform.OS === 'android' ? { elevation: FLOAT_ELEVATION } : shadows['shadow-float'],
            ],
      ]}>
      {!loading && (
        <View
          style={[StyleSheet.absoluteFill, styles.clip, { borderRadius: radius['radius-lg'] - border['border-w'] }]}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants">
          {mode.kind === 'spin' ? (
            <SpinningStrip
              key={mode.topicName}
              rows={rows}
              instant={instant}
              onSettled={mode.onSettled}
              textStyle={{ fontFamily: fontFamily.display, color: colors.text }}
            />
          ) : (
            <ReelRow text={rows[0]} textStyle={{ fontFamily: fontFamily.display, color: colors.text }} />
          )}
          <Fade position="top" color={colors['surface-2']} />
          <Fade position="bottom" color={colors['surface-2']} />
          <Pointer side="left" color={colors.brand} />
          <Pointer side="right" color={colors.brand} />
        </View>
      )}
    </View>
  );
}

type TextColorStyle = { fontFamily: string; color: string };

function SpinningStrip({
  rows,
  instant,
  onSettled,
  textStyle,
}: {
  rows: string[];
  instant: boolean;
  onSettled: () => void;
  textStyle: TextColorStyle;
}) {
  const [translateY] = useState(() => new Animated.Value(0));
  // The run happens once per mount; later prop changes never restart it.
  const run = useRef({ rows, instant, onSettled });

  useEffect(() => {
    const { rows: stripRows, instant: noMotion, onSettled: settle } = run.current;
    const offset = getReelOffset(stripRows.length);
    if (noMotion) {
      translateY.setValue(offset);
      settle();
      return;
    }
    const animation = Animated.timing(translateY, {
      toValue: offset,
      duration: REEL_SPIN_MS,
      easing: Easing.bezier(...REEL_EASING),
      useNativeDriver: true,
    });
    animation.start(({ finished }) => {
      if (finished) settle();
    });
    return () => animation.stop();
  }, [translateY]);

  return (
    <Animated.View style={{ transform: [{ translateY }] }}>
      {rows.map((row, index) => (
        <ReelRow key={`${index}-${row}`} text={row} textStyle={textStyle} />
      ))}
    </Animated.View>
  );
}

function ReelRow({ text, textStyle }: { text: string; textStyle: TextColorStyle }) {
  const { space } = useTheme();
  return (
    <View style={[styles.row, { paddingHorizontal: space['space-6'] }]}>
      <Text numberOfLines={2} style={[styles.rowText, textStyle]}>
        {text}
      </Text>
    </View>
  );
}

function Fade({ position, color }: { position: 'top' | 'bottom'; color: string }) {
  const id = `reel-fade-${position}`;
  return (
    <View pointerEvents="none" style={[styles.fade, position === 'top' ? styles.fadeTop : styles.fadeBottom]}>
      <Svg width="100%" height={FADE_HEIGHT}>
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={color} stopOpacity={position === 'top' ? 1 : 0} />
            <Stop offset="1" stopColor={color} stopOpacity={position === 'top' ? 0 : 1} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height={FADE_HEIGHT} fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

function Pointer({ side, color }: { side: 'left' | 'right'; color: string }) {
  const points =
    side === 'left'
      ? `0,0 ${POINTER_WIDTH},${POINTER_HEIGHT / 2} 0,${POINTER_HEIGHT}`
      : `${POINTER_WIDTH},0 0,${POINTER_HEIGHT / 2} ${POINTER_WIDTH},${POINTER_HEIGHT}`;
  return (
    <View pointerEvents="none" style={[styles.pointer, side === 'left' ? styles.pointerLeft : styles.pointerRight]}>
      <Svg width={POINTER_WIDTH} height={POINTER_HEIGHT}>
        <Polygon points={points} fill={color} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  window: {
    height: REEL_ROW_HEIGHT,
  },
  clip: {
    overflow: 'hidden',
  },
  row: {
    height: REEL_ROW_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: {
    fontSize: ROW_FONT_SIZE,
    lineHeight: ROW_LINE_HEIGHT,
    letterSpacing: -0.02 * ROW_FONT_SIZE,
    textAlign: 'center',
  },
  fade: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: FADE_HEIGHT,
  },
  fadeTop: {
    top: 0,
  },
  fadeBottom: {
    bottom: 0,
  },
  pointer: {
    position: 'absolute',
    top: '50%',
    marginTop: -POINTER_HEIGHT / 2,
  },
  pointerLeft: {
    left: 0,
  },
  pointerRight: {
    right: 0,
  },
});
