import { StyleSheet, Text, View } from 'react-native';

import { CheckIcon } from '@/components/ds/check-icon';
import { SIGN_IN_INFO } from '@/features/auth/sign-in-form';
import { useTheme } from '@/theme';

/**
 * Iniciar sesión informative block (reference B, C2): `surface-2`, `radius-lg`, decorative
 * `CheckIcon` and `body` text in `text`. Static content, so unlike `InlineNotice` it is not a live
 * region: it is read in order with the rest of the screen.
 */
export function SignInInfo() {
  const { colors, space, radius, typography } = useTheme();
  return (
    <View
      style={[
        styles.row,
        {
          gap: space['space-3'],
          padding: space['space-4'],
          borderRadius: radius['radius-lg'],
          backgroundColor: colors['surface-2'],
        },
      ]}>
      <CheckIcon color="text" />
      <Text style={[typography.body, styles.text, { color: colors.text }]}>{SIGN_IN_INFO}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  text: {
    flex: 1,
  },
});
