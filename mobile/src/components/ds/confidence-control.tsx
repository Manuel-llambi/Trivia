import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useTheme, type ColorToken, type LipToken } from '@/theme';

const PRESS_DURATION_MS = 100;

/** One pill, already worded by the screen (amounts 0, 1, 5, 10 and "Otro", or a threshold). */
export type ConfidencePill = {
  key: string;
  label: string;
  accessibilityLabel: string;
  selected: boolean;
  /** Above the available Pulsos (R5): `surface-2`, no lip. */
  disabled: boolean;
  onPress: () => void;
};

/** "Si acertás" cell, already worded ("+22 pulsos", "Cobrás 27 total"). */
export type ConfidencePreview = {
  gain: string;
  total: string;
  /** A rounded-down gain of 0 ("0 pulsos"): `text-muted`, never green (R3). */
  neutral?: boolean;
};

/** Labelled row of pills shown before the amounts ("Acertar al menos X": thresholds 4 to 7). */
export type ConfidencePillGroup = { label: string; pills: readonly ConfidencePill[] };

/**
 * One cell of the question variant, already worded: big figure ("+5", "-5", "0") and unit.
 * `neutral` (stake 0): `surface-2` and `text-muted`, no sign and no color (R3).
 */
export type ConfidenceOutcome = { label: string; figure: string; unit: string; tone: 'gain' | 'loss' | 'neutral' };

/** `topic`: inside `TopicBetCard` (H8, H9). `question`: the question screen (H11). */
export type ConfidenceVariant = 'topic' | 'question';

type ConfidenceControlProps = {
  variant?: ConfidenceVariant;
  pills: readonly ConfidencePill[];
  /** Label above the amount pills ("Elegí cuántos pulsos arriesgás"); none in "Ganar la sesión". */
  pillsLabel?: string;
  /** Extra row before the amounts, same pill style ("at least X" variant). */
  thresholds?: ConfidencePillGroup;
  /** Title of the cell: "Si acertás" by default, "Si acertás 6 · (×4)" in "at least X". */
  previewLabel?: string;
  /** Topic variant: null hides the cell (stake 0, R3). */
  preview?: ConfidencePreview | null;
  /** Question variant: "Si acertás" and "Si errás", always visible. */
  outcomes?: readonly [ConfidenceOutcome, ConfidenceOutcome];
  /** Read aloud each time the possible result changes. */
  announcement: string;
  /** Pills keep their look but no longer respond (H11: answer sent). */
  locked?: boolean;
};

/**
 * DS ConfidenceControl, topic-card variant (`Topic Reel/General expanded.png`): five pills
 * 0, 1, 5, 10 and "Otro", the chosen one `brand-soft` with `brand-deep` stroke and lip, and a
 * single "Si acertás" cell with the gain and the total. 0 looks like any other amount.
 * "At least X" variant (`Al menos X expanded.png`): a labelled threshold row first, a label
 * over the amounts and the threshold with its multiplier in the cell title.
 * Question variant (`Pregunta/Elegida.png`): the chosen pill is solid `brand`, sunk onto its
 * place, and two cells are always visible: "Si acertás" (`brand-soft`) and "Si errás"
 * (`coral-soft`), with the figure in large `display`.
 */
export function ConfidenceControl({
  variant = 'topic',
  pills,
  pillsLabel,
  thresholds,
  previewLabel = 'Si acertás',
  preview = null,
  outcomes,
  announcement,
  locked = false,
}: ConfidenceControlProps) {
  const { colors, space, radius, typography } = useTheme();
  const firstRender = useRef(true);

  // Each amount change announces the new possible result (iOS; Android uses the live region).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(announcement);
  }, [announcement]);

  return (
    <View style={{ gap: space['space-4'] }}>
      {thresholds && <PillRow label={thresholds.label} pills={thresholds.pills} variant={variant} locked={locked} />}
      <PillRow label={pillsLabel} pills={pills} variant={variant} locked={locked} />
      <View accessibilityLiveRegion="polite">
        {outcomes && (
          <View accessible accessibilityLabel={announcement} style={[styles.pills, { gap: space['space-2'] }]}>
            {outcomes.map((outcome) => (
              <OutcomeCell key={outcome.label} {...outcome} />
            ))}
          </View>
        )}
        {preview && (
          <View
            accessible
            accessibilityLabel={announcement}
            style={{
              backgroundColor: colors['brand-soft'],
              borderRadius: radius['radius-md'],
              padding: space['space-4'],
              gap: space['space-1'],
            }}>
            <Text style={[typography.label, styles.tabular, { color: colors['text-muted'] }]}>{previewLabel}</Text>
            <Text
              style={[
                typography.heading,
                styles.tabular,
                { color: preview.neutral ? colors['text-muted'] : colors['brand-text'] },
              ]}>
              {preview.gain}
            </Text>
            <Text style={[typography['body-sm'], styles.tabular, { color: colors.text }]}>{preview.total}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const OUTCOME_LOOK: Record<ConfidenceOutcome['tone'], { face: ColorToken; text: ColorToken }> = {
  gain: { face: 'brand-soft', text: 'brand-text' },
  loss: { face: 'coral-soft', text: 'danger-text' },
  neutral: { face: 'surface-2', text: 'text-muted' },
};

/** `.d-conf__cell`: label, then the figure in `number-md` with its unit beside it. */
function OutcomeCell({ label, figure, unit, tone }: ConfidenceOutcome) {
  const { colors, space, radius, typography } = useTheme();
  const look = OUTCOME_LOOK[tone];
  return (
    <View
      style={[
        styles.cell,
        { backgroundColor: colors[look.face], borderRadius: radius['radius-md'], padding: space['space-4'], gap: space['space-1'] },
      ]}>
      <Text numberOfLines={1} style={[typography.label, { color: colors['text-muted'] }]}>
        {label}
      </Text>
      <Text numberOfLines={1} adjustsFontSizeToFit style={[typography['number-md'], { color: colors[look.text] }]}>
        {figure}
        <Text style={[typography.body, { color: colors[look.text] }]}> {unit}</Text>
      </Text>
    </View>
  );
}

/** Optional `label` over a row of equal-width pills. */
function PillRow({
  label,
  pills,
  variant,
  locked,
}: {
  label?: string;
  pills: readonly ConfidencePill[];
  variant: ConfidenceVariant;
  locked: boolean;
}) {
  const { colors, space, typography } = useTheme();
  const row = (
    <View style={[styles.pills, { gap: space['space-2'] }]}>
      {pills.map(({ key, ...pill }) => (
        <StakePill key={key} {...pill} variant={variant} locked={locked} />
      ))}
    </View>
  );
  if (!label) return row;
  return (
    <View style={{ gap: space['space-2'] }}>
      <Text style={[typography.label, { color: colors['text-muted'] }]}>{label}</Text>
      {row}
    </View>
  );
}

/** `sunk`: drawn in its pressed place, without lip (`.d-pill[aria-pressed]`). */
type PillLook = { face: ColorToken; text: ColorToken; border?: ColorToken; lip?: LipToken; sunk?: boolean };

const REST: PillLook = { face: 'surface', text: 'text', border: 'line-strong', lip: 'lip-neutral' };
// `lip-brand` is the `brand-deep` color: the chosen pill's stroke and lip match.
const CHOSEN: PillLook = { face: 'brand-soft', text: 'brand-text', border: 'brand-deep', lip: 'lip-brand' };
const DISABLED: PillLook = { face: 'surface-2', text: 'text-muted' };
// Question variant: solid `brand`, no lip, sunk 4px (`.d-pill[aria-pressed]`, `Pregunta/Elegida.png`).
const CHOSEN_SOLID: PillLook = { face: 'brand', text: 'on-brand', border: 'brand', sunk: true };

type StakePillProps = Omit<ConfidencePill, 'key'> & { variant: ConfidenceVariant; locked: boolean };

/** Amount pill with a 4px lip; it sinks onto the lip while pressed. */
function StakePill({ label, accessibilityLabel, selected, disabled, onPress, variant, locked }: StakePillProps) {
  const { colors, lips, lipOffset, size, radius, border, space } = useTheme();
  const reducedMotion = useReducedMotion();
  const translateY = useRef(new Animated.Value(0)).current;
  const look = disabled ? DISABLED : selected ? (variant === 'question' ? CHOSEN_SOLID : CHOSEN) : REST;
  const lipColor = look.lip ? lips[look.lip] : undefined;

  const sink = (to: number) => {
    if (!lipColor || locked) return;
    if (reducedMotion) {
      translateY.setValue(to);
      return;
    }
    Animated.timing(translateY, { toValue: to, duration: PRESS_DURATION_MS, useNativeDriver: true }).start();
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => sink(lipOffset)}
      onPressOut={() => sink(0)}
      disabled={disabled || locked}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected, disabled: disabled || locked }}
      style={[
        styles.pill,
        look.sunk ? { paddingTop: lipOffset } : { paddingBottom: lipColor ? lipOffset : 0 },
      ]}>
      {({ pressed }) => {
        const showLip = lipColor !== undefined && !(pressed && !locked);
        return (
          <>
            {showLip && Platform.OS === 'android' && (
              <View
                style={[
                  StyleSheet.absoluteFill,
                  { top: lipOffset, borderRadius: radius['radius-md'], backgroundColor: lipColor },
                ]}
              />
            )}
            <Animated.View
              style={[
                styles.face,
                {
                  minHeight: size['tap-min'],
                  paddingHorizontal: space['space-1'],
                  borderRadius: radius['radius-md'],
                  backgroundColor: colors[look.face],
                  transform: [{ translateY }],
                },
                look.border ? { borderWidth: border['border-w'], borderColor: colors[look.border] } : null,
                showLip && Platform.OS === 'ios'
                  ? { shadowColor: lipColor, shadowOffset: { width: 0, height: lipOffset }, shadowRadius: 0, shadowOpacity: 1 }
                  : null,
              ]}>
              {/* DS `.d-pill`: display 800 at 18px (`heading`). */}
              <PillText label={label} color={colors[look.text]} />
            </Animated.View>
          </>
        );
      }}
    </Pressable>
  );
}

function PillText({ label, color }: { label: string; color: string }) {
  const { typography } = useTheme();
  return (
    <Text numberOfLines={1} adjustsFontSizeToFit style={[typography.heading, styles.tabular, { color }]}>
      {label}
    </Text>
  );
}

const styles = StyleSheet.create({
  pills: {
    flexDirection: 'row',
  },
  pill: {
    flex: 1,
    minWidth: 0,
  },
  cell: {
    flex: 1,
    minWidth: 0,
  },
  face: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
});
