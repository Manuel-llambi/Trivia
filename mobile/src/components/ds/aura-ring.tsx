import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { useTheme } from '@/theme';

/** DS geometry (section 3, AuraRing): viewBox 64x64, radius 24, 1.5deg gap on each side of a segment. */
const VIEWBOX = 64;
const CENTER = VIEWBOX / 2;
const RADIUS = 24;
const GAP_DEG = 1.5;
const STROKE_WIDTH = 8;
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
};

const polar = (deg: number) => {
  // 0deg points up; angles grow clockwise.
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: CENTER + RADIUS * Math.cos(rad), y: CENTER + RADIUS * Math.sin(rad) };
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
 * so reduced motion needs no special handling here.
 */
export function AuraRing({ segments, filled, aura, size = MIN_SIZE, onForest = false }: AuraRingProps) {
  const { colors, typography } = useTheme();
  const ringSize = Math.max(size, MIN_SIZE);
  const trackColor = onForest ? colors['aura-track-on-forest'] : colors.line;
  const numberColor = onForest ? colors['on-forest'] : colors.text;

  return (
    <View
      style={{ width: ringSize, height: ringSize }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      <Svg width={ringSize} height={ringSize} viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`}>
        {segments === undefined ? (
          <Circle cx={CENTER} cy={CENTER} r={RADIUS} stroke={trackColor} strokeWidth={STROKE_WIDTH} fill="none" />
        ) : (
          Array.from({ length: segments }, (_, index) => (
          <Path
            key={index}
            d={segmentPath(index, segments)}
            stroke={index < filled ? colors.brand : trackColor}
            strokeWidth={STROKE_WIDTH}
            strokeLinecap="butt"
            fill="none"
          />
          ))
        )}
      </Svg>
      {aura !== undefined && (
        <View style={styles.center}>
          <Text style={[typography.heading, styles.number, { color: numberColor }]}>{aura}</Text>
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
});
