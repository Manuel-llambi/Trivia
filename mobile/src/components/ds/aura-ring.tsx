import { StyleSheet, Text, View } from 'react-native';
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
};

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

/**
 * Presentational aura ring: segmented track with the current aura in the center.
 * Purely visual; the parent owns the accessible label. Updates are instant (no animation),
 * so reduced motion needs no special handling here; the end of match animates it by changing
 * its props over time (H19) and wraps it in `AuraClose` for the pulse.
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
}: AuraRingProps) {
  const { colors, typography } = useTheme();
  const ringSize = Math.max(size, MIN_SIZE);
  const trackColor = onForest ? colors['aura-track-on-forest'] : colors.line;
  const numberColor = onForest ? colors['on-forest'] : colors.text;
  const large = variant === 'large';
  const strokeWidth = large ? LARGE_STROKE_WIDTH : STROKE_WIDTH;
  const segmentColor = (index: number) => {
    if (index >= filled) return trackColor;
    return gainFrom !== null && index >= gainFrom ? colors['brand-text'] : colors.brand;
  };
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
        {centerLit && <Circle cx={CENTER} cy={CENTER} r={CENTER_DISC_RADIUS} fill={colors['brand-soft']} />}
        {segments === undefined ? (
          <Circle cx={CENTER} cy={CENTER} r={RADIUS} stroke={trackColor} strokeWidth={strokeWidth} fill="none" />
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
          <Text
            style={[
              large ? [styles.largeNumber, { fontFamily: typography.heading.fontFamily }] : typography.heading,
              styles.number,
              { color: numberColor },
            ]}>
            {aura}
          </Text>
          {caption ? (
            <Text style={[typography.label, styles.caption, { color: colors['text-muted'] }]}>{caption}</Text>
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
