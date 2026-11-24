import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useTheme } from '@/theme';

const FLOAT_ELEVATION = 8;
/**
 * The DS has no scrim token (provisional, no reference). The veil reuses the dark color of
 * the theme's `shadow-float` (forest in light, black in dark) at this opacity.
 */
const SCRIM_OPACITY = 0.5;

type OverlayProps = {
  visible: boolean;
  title: string;
  /** Tapping the veil or the system back button: same as the cancel action. */
  onDismiss: () => void;
  children?: ReactNode;
  /** One or two DS buttons, stacked. Optional when the content brings its own. */
  actions?: ReactNode;
};

/**
 * DS Overlay: a short decision or a help note over the darkened screen; never an error.
 * A separate layer, so it may carry its own `brand` action. Fades in, or appears at once
 * with reduced motion.
 */
export function Overlay({ visible, title, onDismiss, children, actions }: OverlayProps) {
  const { colors, shadows, space, radius, typography } = useTheme();
  const reducedMotion = useReducedMotion();

  return (
    <Modal
      visible={visible}
      transparent
      animationType={reducedMotion ? 'none' : 'fade'}
      onRequestClose={onDismiss}
      statusBarTranslucent>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.root, { padding: space['space-5'] }]}>
        <Pressable
          accessible={false}
          importantForAccessibility="no"
          onPress={onDismiss}
          style={[StyleSheet.absoluteFill, { backgroundColor: shadows['shadow-float'].shadowColor, opacity: SCRIM_OPACITY }]}
        />
        <View
          accessibilityViewIsModal
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderRadius: radius['radius-lg'],
              padding: space['space-5'],
              gap: space['space-4'],
            },
            Platform.OS === 'android' ? { elevation: FLOAT_ELEVATION } : shadows['shadow-float'],
          ]}>
          <Text accessibilityRole="header" style={[typography.title, { color: colors.text }]}>
            {title}
          </Text>
          {children}
          {actions && <View style={{ gap: space['space-2'] }}>{actions}</View>}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
});
