import { useRef } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { CheckIcon } from '@/components/ds/check-icon';
import { CloseIcon } from '@/components/ds/close-icon';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useTheme } from '@/theme';

const PRESS_DURATION_MS = 100;
/** `.d-answer`: min height 64px. */
const MIN_HEIGHT = 64;
/** `.d-answer__key`: 32px disc with display 800 at 14px. */
const KEY_SIZE = 32;
const KEY_FONT = 14;
/** `.d-answer`: 17/22 text. */
const TEXT_SIZE = 17;
const TEXT_LINE = 22;
/**
 * Check of "Correcta", measured on `Pregunta/Respondida.png` (~16px with its stroke). The cross
 * of "Incorrecta" mirrors it (no reference image for the wrong state).
 */
const MARK_ICON = 16;

/** States of `AnswerCard`. `correct`, `wrong` (H13) and `dim` come after the verdict (H12). */
export type AnswerCardState = 'rest' | 'selected' | 'correct' | 'wrong' | 'dim';

type AnswerCardProps = {
  letter: string;
  text: string;
  state: AnswerCardState;
  /** Mark on the right of the chosen, correct or wrong card ("Elegida", "Correcta", "Incorrecta"). */
  mark?: string;
  /** No longer pressable (sending, waiting for the verdict). Keeps its look. */
  locked?: boolean;
  accessibilityLabel: string;
  onPress: () => void;
};

/**
 * DS AnswerCard (`Pregunta/Elegida.png`): letter disc, text and a 4px lip; the whole card is
 * the tap area and it sinks onto the lip while pressed (no transition with reduced motion).
 * Rest: `surface`, `line-strong` stroke, neutral lip. Chosen: `brand-deep` stroke and lip,
 * letter on `brand` and the word "Elegida" in `brand-text`. After the verdict
 * (`Pregunta/Respondida.png`) the cards are no longer pressable: correct is `brand-soft` with
 * `brand-deep` stroke and lip, letter on `brand`, check and "Correcta"; dim is `surface-2`
 * without stroke or lip, `text-muted` text and the letter on a `surface` disc. Wrong (H13, DS
 * `.d-answer[data-state="wrong"]`, no reference image): `coral-soft` with `coral-deep` stroke
 * and `lip-coral`, letter on `coral`, cross and "Incorrecta" in `danger-text`.
 */
export function AnswerCard({ letter, text, state, mark, locked = false, accessibilityLabel, onPress }: AnswerCardProps) {
  const { colors, lips, lipOffset, radius, border, space, fontFamily, typography } = useTheme();
  const reducedMotion = useReducedMotion();
  const translateY = useRef(new Animated.Value(0)).current;
  const selected = state === 'selected';
  const correct = state === 'correct';
  const wrong = state === 'wrong';
  const dim = state === 'dim';
  const settled = correct || wrong || dim;
  const inert = locked || settled;
  const branded = selected || correct;
  const lipColor = branded ? lips['lip-brand'] : wrong ? lips['lip-coral'] : lips['lip-neutral'];
  const markColor = wrong ? 'danger-text' : 'brand-text';

  const sink = (to: number) => {
    if (inert) return;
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
      disabled={inert}
      // Settled options are information, not controls.
      accessibilityRole={settled ? 'text' : 'button'}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={settled ? undefined : { selected, disabled: locked }}
      style={{ paddingBottom: lipOffset }}>
      {({ pressed }) => {
        const showLip = !dim && !(pressed && !inert);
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
                  minHeight: MIN_HEIGHT,
                  gap: space['space-3'],
                  paddingVertical: space['space-3'],
                  paddingHorizontal: space['space-4'],
                  borderRadius: radius['radius-md'],
                  borderWidth: border['border-w'],
                  borderColor: dim
                    ? 'transparent'
                    : branded
                      ? colors['brand-deep']
                      : wrong
                        ? colors['coral-deep']
                        : colors['line-strong'],
                  backgroundColor: correct
                    ? colors['brand-soft']
                    : wrong
                      ? colors['coral-soft']
                      : dim
                        ? colors['surface-2']
                        : colors.surface,
                  transform: [{ translateY }],
                },
                showLip && Platform.OS === 'ios'
                  ? { shadowColor: lipColor, shadowOffset: { width: 0, height: lipOffset }, shadowRadius: 0, shadowOpacity: 1 }
                  : null,
              ]}>
              <View
                style={[
                  styles.key,
                  {
                    width: KEY_SIZE,
                    height: KEY_SIZE,
                    borderRadius: radius['radius-pill'],
                    backgroundColor: branded
                      ? colors.brand
                      : wrong
                        ? colors.coral
                        : dim
                          ? colors.surface
                          : colors['surface-2'],
                  },
                ]}>
                <Text
                  style={{
                    fontFamily: fontFamily.display,
                    fontSize: KEY_FONT,
                    color: branded ? colors['on-brand'] : wrong ? colors['on-coral'] : colors.text,
                  }}>
                  {letter}
                </Text>
              </View>
              <Text
                style={[
                  styles.text,
                  {
                    fontFamily: fontFamily.body,
                    fontSize: TEXT_SIZE,
                    lineHeight: TEXT_LINE,
                    color: dim ? colors['text-muted'] : colors.text,
                  },
                ]}>
                {text}
              </Text>
              {(branded || wrong) && mark && (
                <View style={[styles.mark, { gap: space['space-1'] }]}>
                  {correct && <CheckIcon color="brand-text" size={MARK_ICON} />}
                  {wrong && <CloseIcon color="danger-text" size={MARK_ICON} />}
                  <Text style={[typography.label, { color: colors[markColor] }]}>{mark}</Text>
                </View>
              )}
            </Animated.View>
          </>
        );
      }}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  face: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  key: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
    minWidth: 0,
  },
  mark: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
