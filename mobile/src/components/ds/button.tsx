import { useRef, type ReactNode } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useTheme, type ColorToken, type LipToken } from '@/theme';

export type ButtonVariant = 'brand' | 'neutral' | 'ghost' | 'coral';

type ButtonProps = {
  label: string;
  variant?: ButtonVariant;
  /** Optional: a button without a destination yet stays pressable but does nothing. */
  onPress?: () => void;
  /** Waiting for the server: `surface-2`, no lip, same label (DS "Carga y error"). */
  disabled?: boolean;
  /**
   * Sending to the server (H10 "Jugar la sesión"): looks like `disabled` and announces busy.
   * No spinner (DS "Carga y error").
   */
  busy?: boolean;
  accessibilityLabel?: string;
  /**
   * Square icon button (DS "Botón de ícono cuadrado": cerrar, volver): `tap-min` square,
   * only the icon is drawn and `label` becomes the accessible name. Not a new variant.
   */
  icon?: ReactNode;
  /** Small icon before the label ("Guardar" with its check mark). Decorative. */
  leadingIcon?: ReactNode;
  /** Underlined label: only the top-right "Cambiar mail" link of Código (PO, C6). Not a variant. */
  underline?: boolean;
};

type VariantStyle = {
  face: ColorToken | 'transparent';
  text: ColorToken;
  lip?: LipToken;
  borderColor?: ColorToken;
};

const VARIANTS: Record<ButtonVariant, VariantStyle> = {
  brand: { face: 'brand', text: 'on-brand', lip: 'lip-brand' },
  neutral: { face: 'surface', text: 'text', lip: 'lip-neutral', borderColor: 'line-strong' },
  ghost: { face: 'transparent', text: 'text' },
  coral: { face: 'coral', text: 'on-coral', lip: 'lip-coral' },
};

const PRESS_DURATION_MS = 100;

/**
 * DS Button: colored face over a hard 4px lip; it sinks onto the lip when pressed.
 * iOS draws the lip as a zero-radius shadow, Android as a sibling view behind the face.
 */
export function Button({
  label,
  variant = 'brand',
  onPress,
  disabled: disabledProp = false,
  busy = false,
  accessibilityLabel,
  icon,
  leadingIcon,
  underline = false,
}: ButtonProps) {
  const { colors, lips, lipOffset, size, radius, border, space, fontFamily } = useTheme();
  const reducedMotion = useReducedMotion();
  const translateY = useRef(new Animated.Value(0)).current;
  const disabled = disabledProp || busy;

  const spec = VARIANTS[variant];
  const lipColor = !disabled && spec.lip ? lips[spec.lip] : undefined;
  // A disabled `ghost` (footer link) draws no `surface-2` box: muted text over transparent (C6).
  const faceColor =
    spec.face === 'transparent' ? 'transparent' : disabled ? colors['surface-2'] : colors[spec.face];
  const textColor = disabled ? colors['text-muted'] : colors[spec.text];

  const sink = (to: number) => {
    if (!lipColor) return;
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
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled, busy }}
      style={[{ paddingBottom: lipColor ? lipOffset : 0 }, icon ? styles.iconButton : null]}>
      {({ pressed }) => {
        const showLip = lipColor !== undefined && !pressed;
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
                  paddingHorizontal: icon ? 0 : space['space-6'],
                  width: icon ? size['tap-min'] : undefined,
                  borderRadius: radius['radius-md'],
                  backgroundColor: faceColor,
                  transform: [{ translateY }],
                },
                spec.borderColor && !disabled
                  ? { borderWidth: border['border-w'], borderColor: colors[spec.borderColor] }
                  : null,
                variant === 'ghost' && pressed && !disabled ? { backgroundColor: colors['surface-2'] } : null,
                showLip && Platform.OS === 'ios'
                  ? { shadowColor: lipColor, shadowOffset: { width: 0, height: lipOffset }, shadowRadius: 0, shadowOpacity: 1 }
                  : null,
              ]}>
              {icon ?? (
                <View style={[styles.labelRow, { gap: space['space-2'] }]}>
                  {leadingIcon}
                  {/* DS: display 800 at 17px (bundle.css `.d-btn`). */}
                  <Text
                    style={[
                      { fontFamily: fontFamily.display, fontSize: 17, color: textColor },
                      underline ? styles.underline : null,
                    ]}>
                    {label}
                  </Text>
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
  iconButton: {
    alignSelf: 'flex-start',
  },
  face: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  underline: {
    textDecorationLine: 'underline',
  },
});
