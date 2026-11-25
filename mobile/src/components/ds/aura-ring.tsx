import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { useTheme } from '@/theme';

/** DS geometry (section 3, AuraRing): viewBox 64x64, radius 24, 1.5deg gap on each side of a segment. */
const VIEWBOX = 64;
const CENTER = VIEWBOX / 2;
const RADIUS = 24;
const GAP_DEG = 1.5;
const STROKE_WIDTH = 8;
/** Large ring of the end of match (`animacion_fin_partida.html`): thinner stroke, 7. */
const LARGE_STROKE_WIDTH = 7;
/** Starting point marker: from radius 19 to 29.5, 2.2 wide, `text-muted` at 80% (prototype). */
const MARKER_INNER = 19;
const MARKER_OUTER = 29.5;
const MARKER_WIDTH = 2.2;
const MARKER_OPACITY = 0.8;
/** Center lit in `brand-soft` during the aura close (prototype disc, r 17). */
const CENTER_DISC_RADIUS = 17;
/** Large number: Urbanist 800 84px (prototype `.num`, 84/78; line height kept at 84 so it is not clipped). */
const LARGE_NUMBER_SIZE = 84;
/** "Aura" under the large number: 14/18, tracking .1em (prototype `.un`). */
const CAPTION_SIZE = 14;
const CAPTION_LINE = 18;
/** The DS forbids rendering the ring below 40px: segments become too thin. */
const MIN_SIZE = 40;

type AuraRingProps = {
  /**
   * Total segments; one per Pulso of an aura. Comes from server config, never hardcoded.
   * Omit (e.g. while loading, before config arrives) to draw a plain unsegmented track.
   */
  segments?: number;
  /** Filled segments (Pulsos toward the next aura), already computed by the server. */
  filled: number;
  /** Current aura shown in the center. Omit to render the bare track (loading). */
  aura?: number;
  /** Rendered size in px (>= 40). */
  size?: number;
  /** Ring sits on the `forest` header and uses the on-forest track token. */
  onForest?: boolean;
  /** `large`: end of match (H19), big number and thinner stroke. Default `compact` (header). */
  variant?: 'compact' | 'large';
  /** Radial marker at this progress: the starting point of the match (DS, Fin de partida). */
  startMarker?: number;
  /** Word under the number ("Aura"), uppercase by style. */
  caption?: string;
  /** Segments from this index up to `filled` are drawn as just gained, in `brand-text`. */
  gainFrom?: number | null;
  /** Center lit in `brand-soft` (aura close). */
  centerLit?: boolean;
  /**
   * Transitions of the aura close (H21, `animacion_cierre_aura.html`). Omit for instant updates
   * (header, loading, reduced motion): only the end of match passes it.
   */
  motion?: AuraRingMotion;
};

/** Durations come from the server config; the flags from the end-of-match sequence. */
export type AuraRingMotion = {
  /** Draw-in time of a segment that becomes filled (0: at once). */
  fillMs: number;
  /** Fade of the lit center, in and out. */
  centerFadeInMs: number;
  centerFadeOutMs: number;
  /** The number is fading out to jump; it fades back in when this turns false. */
  numberFading: boolean;
  /** Each half of the number fade. */
  numberFadeMs: number;
  /** The full ring drains, from the last segment to the first, in the colors set by `gainFrom`. */
  draining: boolean;
  drainSegmentMs: number;
  drainStaggerMs: number;
};

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const polar = (deg: number, radius = RADIUS) => {
  // 0deg points up; angles grow clockwise.
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: CENTER + radius * Math.cos(rad), y: CENTER + radius * Math.sin(rad) };
};

const segmentPath = (index: number, segments: number) => {
  const slot = 360 / segments;
  const start = polar(index * slot + GAP_DEG);
  const end = polar((index + 1) * slot - GAP_DEG);
  return `M ${start.x} ${start.y} A ${RADIUS} ${RADIUS} 0 0 1 ${end.x} ${end.y}`;
};

/** Arc length of one segment: dash and gap of the draw-in and the drain. */
const segmentLength = (segments: number) => (RADIUS * (360 / segments - 2 * GAP_DEG) * Math.PI) / 180;

type SegmentProps = { index: number; segments: number; color: string; strokeWidth: number };

/** A filled segment that draws itself clockwise when it appears (`ease-out`, like the prototype). */
function FilledSegment({ index, segments, color, strokeWidth, drawMs }: SegmentProps & { drawMs: number }) {
  const length = segmentLength(segments);
  // The draw-in time is read once, when the segment appears; later changes (color) never redraw it.
  const [draw] = useState(() => ({ ms: drawMs, offset: new Animated.Value(drawMs > 0 ? length : 0) }));

  useEffect(() => {
    if (draw.ms <= 0) return;
    const animation = Animated.timing(draw.offset, {
      toValue: 0,
      duration: draw.ms,
      easing: Easing.out(Easing.ease),
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [draw]);

  return (
    <AnimatedPath
      d={segmentPath(index, segments)}
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="butt"
      strokeDasharray={[length, length]}
      strokeDashoffset={draw.offset}
      fill="none"
    />
  );
}

type DrainingSegmentProps = SegmentProps & { durationMs: number; delayMs: number };

/** A segment of the full ring retracting toward its start while the ring drains. */
function DrainingSegment({ index, segments, color, strokeWidth, durationMs, delayMs }: DrainingSegmentProps) {
  const length = segmentLength(segments);
  const [offset] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const animation = Animated.timing(offset, {
      toValue: length,
      duration: durationMs,
      delay: delayMs,
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [offset, length, durationMs, delayMs]);

  return (
    <AnimatedPath
      d={segmentPath(index, segments)}
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="butt"
      strokeDasharray={[length, length]}
      strokeDashoffset={offset}
      fill="none"
    />
  );
}

/** An animated value that moves toward `to` whenever it changes; with 0 ms it jumps. */
function useFade(to: number, durationMs: number, nativeDriver: boolean) {
  const [value] = useState(() => new Animated.Value(to));
  useEffect(() => {
    if (durationMs <= 0) {
      value.setValue(to);
      return;
    }
    const animation = Animated.timing(value, { toValue: to, duration: durationMs, useNativeDriver: nativeDriver });
    animation.start();
    return () => animation.stop();
  }, [value, to, durationMs, nativeDriver]);
  return value;
}

/**
 * Presentational aura ring: segmented track with the current aura in the center.
 * Purely visual; the parent owns the accessible label. Without `motion` updates are instant, so
 * reduced motion needs no special handling (the header never animates, PO 23/11/2026). The end of
 * match animates it by changing its props over time (H19), passes `motion` for the transitions of
 * the aura close (H21) and wraps it in `AuraClose` for the pulse.
 */
export function AuraRing({
  segments,
  filled,
  aura,
  size = MIN_SIZE,
  onForest = false,
  variant = 'compact',
  startMarker,
  caption,
  gainFrom = null,
  centerLit = false,
  motion,
}: AuraRingProps) {
  const { colors, typography } = useTheme();
  const ringSize = Math.max(size, MIN_SIZE);
  const trackColor = onForest ? colors['aura-track-on-forest'] : colors.line;
  const numberColor = onForest ? colors['on-forest'] : colors.text;
  const large = variant === 'large';
  const strokeWidth = large ? LARGE_STROKE_WIDTH : STROKE_WIDTH;
  const fillColor = (index: number) => (gainFrom !== null && index >= gainFrom ? colors['brand-text'] : colors.brand);
  const segmentColor = (index: number) => (index >= filled ? trackColor : fillColor(index));
  const centerOpacity = useFade(
    centerLit ? 1 : 0,
    motion ? (centerLit ? motion.centerFadeInMs : motion.centerFadeOutMs) : 0,
    false,
  );
  const numberOpacity = useFade(motion?.numberFading ? 0 : 1, motion?.numberFadeMs ?? 0, true);
  const marker =
    segments !== undefined && startMarker !== undefined
      ? {
          inner: polar((startMarker / segments) * 360, MARKER_INNER),
          outer: polar((startMarker / segments) * 360, MARKER_OUTER),
        }
      : null;

  return (
    <View
      style={{ width: ringSize, height: ringSize }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      <Svg width={ringSize} height={ringSize} viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`}>
        {motion ? (
          <AnimatedCircle
            cx={CENTER}
            cy={CENTER}
            r={CENTER_DISC_RADIUS}
            fill={colors['brand-soft']}
            opacity={centerOpacity}
          />
        ) : (
          centerLit && <Circle cx={CENTER} cy={CENTER} r={CENTER_DISC_RADIUS} fill={colors['brand-soft']} />
        )}
        {segments === undefined ? (
          <Circle cx={CENTER} cy={CENTER} r={RADIUS} stroke={trackColor} strokeWidth={strokeWidth} fill="none" />
        ) : motion ? (
          <>
            {/* Track under every segment, so a segment drawing in or draining shows it. */}
            {Array.from({ length: segments }, (_, index) => (
              <Path
                key={`track-${index}`}
                d={segmentPath(index, segments)}
                stroke={trackColor}
                strokeWidth={strokeWidth}
                strokeLinecap="butt"
                fill="none"
              />
            ))}
            {Array.from({ length: Math.min(filled, segments) }, (_, index) => (
              <FilledSegment
                key={`fill-${index}`}
                index={index}
                segments={segments}
                color={fillColor(index)}
                strokeWidth={strokeWidth}
                drawMs={motion.fillMs}
              />
            ))}
            {motion.draining &&
              Array.from({ length: segments }, (_, index) => (
                <DrainingSegment
                  key={`drain-${index}`}
                  index={index}
                  segments={segments}
                  color={fillColor(index)}
                  strokeWidth={strokeWidth}
                  durationMs={motion.drainSegmentMs}
                  delayMs={(segments - 1 - index) * motion.drainStaggerMs}
                />
              ))}
          </>
        ) : (
          Array.from({ length: segments }, (_, index) => (
            <Path
              key={index}
              d={segmentPath(index, segments)}
              stroke={segmentColor(index)}
              strokeWidth={strokeWidth}
              strokeLinecap="butt"
              fill="none"
            />
          ))
        )}
        {marker && (
          <Line
            x1={marker.inner.x}
            y1={marker.inner.y}
            x2={marker.outer.x}
            y2={marker.outer.y}
            stroke={colors['text-muted']}
            strokeOpacity={MARKER_OPACITY}
            strokeWidth={MARKER_WIDTH}
            strokeLinecap="round"
          />
        )}
      </Svg>
      {aura !== undefined && (
        <View style={styles.center}>
          <Animated.Text
            style={[
              large ? [styles.largeNumber, { fontFamily: typography.heading.fontFamily }] : typography.heading,
              styles.number,
              { color: numberColor, opacity: numberOpacity },
            ]}>
            {aura}
          </Animated.Text>
          {caption ? (
            <Animated.Text style={[typography.label, styles.caption, { color: colors['text-muted'] }]}>
              {caption}
            </Animated.Text>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  number: {
    fontVariant: ['tabular-nums'],
  },
  largeNumber: {
    fontSize: LARGE_NUMBER_SIZE,
    lineHeight: LARGE_NUMBER_SIZE,
  },
  caption: {
    fontSize: CAPTION_SIZE,
    lineHeight: CAPTION_LINE,
    letterSpacing: CAPTION_SIZE * 0.1,
  },
});
