import { Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AuraRing } from '@/components/ds/aura-ring';
import { useTheme } from '@/theme';

/**
 * Geometry read from the reference (`0. Entrada@2x.png`, 390pt wide). The illustration is a
 * drawing, not data: the filled segments and the bar positions never represent real Pulsos.
 */
const OPTION_SIZE = 48;
const OPTION_LETTER_SIZE = 20;
const OPTION_LETTER_LINE = 24;
/** Gap between the two options of a column (A over C, B over D). */
const OPTION_COLUMN_GAP = 60;
const RING_SIZE = 154;
const RING_SEGMENTS = 25;
const RING_FILLED = 17;
const QUESTION_MARK_SIZE = 72;
/** Dimmed options: light border at half strength over the translucent fill. */
const OPTION_BORDER_OPACITY = 0.5;
const BAR_HEIGHT = 16;
/** Brand stretch and marker of the DUDO / SÉ bar, as fractions of its width. */
const BAR_FILL_START = 0.4;
const BAR_FILL_END = 0.74;
const BAR_MARKER_AT = 0.62;
const MARKER_WIDTH = 8;
const MARKER_HEIGHT = 28;
/** Forest outline that cuts the brand stretch around the marker, as in the reference. */
const MARKER_OUTLINE = 3;

type OptionProps = { letter: string; chosen?: boolean };

/** One answer letter of the drawing. Not an `AnswerCard`: no states, not pressable. */
function OptionCircle({ letter, chosen = false }: OptionProps) {
  const { colors, lips, lipOffset, border, radius, fontFamily } = useTheme();
  const lip = lips['lip-brand'];

  return (
    <View style={{ width: OPTION_SIZE, height: OPTION_SIZE + (chosen ? lipOffset : 0) }}>
      {chosen && Platform.OS === 'android' && (
        <View
          style={[
            styles.circle,
            { top: lipOffset, position: 'absolute', borderRadius: radius['radius-pill'], backgroundColor: lip },
          ]}
        />
      )}
      <View
        style={[
          styles.circle,
          { borderRadius: radius['radius-pill'] },
          chosen
            ? { backgroundColor: colors.brand }
            : { backgroundColor: colors['aura-track-on-forest'] },
          chosen && Platform.OS === 'ios'
            ? { shadowColor: lip, shadowOffset: { width: 0, height: lipOffset }, shadowRadius: 0, shadowOpacity: 1 }
            : null,
        ]}>
        {!chosen && (
          <View
            style={[
              StyleSheet.absoluteFill,
              {
                borderRadius: radius['radius-pill'],
                borderWidth: border['border-w'],
                borderColor: colors['on-forest-muted'],
                opacity: OPTION_BORDER_OPACITY,
              },
            ]}
          />
        )}
        <Text
          style={{
            fontFamily: fontFamily.display,
            fontSize: OPTION_LETTER_SIZE,
            lineHeight: OPTION_LETTER_LINE,
            color: chosen ? colors['on-brand'] : colors['on-forest'],
          }}>
          {letter}
        </Text>
      </View>
    </View>
  );
}

/** The DUDO / SÉ bar: translucent track, brand stretch and a white marker. Not a `ProgressBar`. */
function ConfidenceBar() {
  const { colors, radius, typography, space } = useTheme();
  const percent = (fraction: number) => `${fraction * 100}%` as const;

  return (
    <View style={{ gap: space['space-3'] }}>
      <View style={styles.barLabels}>
        <Text style={[typography.label, { color: colors['on-forest-muted'] }]}>DUDO</Text>
        <Text style={[typography.label, { color: colors['on-forest-muted'] }]}>SÉ</Text>
      </View>
      <View style={{ height: MARKER_HEIGHT, justifyContent: 'center' }}>
        <View
          style={{
            height: BAR_HEIGHT,
            borderRadius: radius['radius-pill'],
            backgroundColor: colors['aura-track-on-forest'],
            overflow: 'hidden',
          }}>
          <View
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: percent(BAR_FILL_START),
              right: percent(1 - BAR_FILL_END),
              borderRadius: radius['radius-pill'],
              backgroundColor: colors.brand,
            }}
          />
        </View>
        <View
          style={{
            position: 'absolute',
            left: percent(BAR_MARKER_AT),
            marginLeft: -(MARKER_WIDTH / 2 + MARKER_OUTLINE),
            width: MARKER_WIDTH + MARKER_OUTLINE * 2,
            height: MARKER_HEIGHT,
            borderRadius: radius['radius-pill'],
            borderWidth: MARKER_OUTLINE,
            borderColor: colors.forest,
            backgroundColor: colors['on-forest'],
          }}
        />
      </View>
    </View>
  );
}

/**
 * Forest block of the welcome screen (H1): options, ring with "?", DUDO / SÉ bar and tagline.
 * Static and decorative: everything but the tagline is hidden from the screen reader.
 */
export function WelcomeIllustration() {
  const { colors, radius, space, fontFamily, typography } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{
        backgroundColor: colors.forest,
        borderBottomLeftRadius: radius['radius-xl'],
        borderBottomRightRadius: radius['radius-xl'],
        paddingTop: insets.top + space['space-7'],
        paddingBottom: space['space-6'],
        paddingHorizontal: space['space-5'],
        gap: space['space-7'],
      }}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ gap: space['space-7'] }}>
        <View style={styles.optionsRow}>
          <View style={styles.optionColumn}>
            <OptionCircle letter="A" />
            <OptionCircle letter="C" />
          </View>
          <View>
            <AuraRing onForest segments={RING_SEGMENTS} filled={RING_FILLED} size={RING_SIZE} />
            {/* "?" drawn over the ring: AuraRing's center is reserved for the real aura number. */}
            <View style={styles.ringCenter}>
              <Text
                style={{
                  fontFamily: fontFamily.display,
                  fontSize: QUESTION_MARK_SIZE,
                  lineHeight: QUESTION_MARK_SIZE,
                  color: colors['on-forest'],
                }}>
                ?
              </Text>
            </View>
          </View>
          <View style={styles.optionColumn}>
            <OptionCircle letter="B" chosen />
            <OptionCircle letter="D" />
          </View>
        </View>
        <ConfidenceBar />
      </View>
      {/* Provisional (PO pending): Urbanist 800 for the bold tagline; it stays readable. */}
      <Text
        style={{
          fontFamily: fontFamily.display,
          fontSize: typography.body.fontSize,
          lineHeight: typography.body.lineHeight,
          color: colors['on-forest'],
          textAlign: 'center',
        }}>
        Cuánto sabés y cuánto te animás a respaldarlo.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  optionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionColumn: {
    gap: OPTION_COLUMN_GAP,
    alignItems: 'center',
  },
  barLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  circle: {
    width: OPTION_SIZE,
    height: OPTION_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringCenter: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
