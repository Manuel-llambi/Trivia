import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useTheme, type ColorToken } from '@/theme';

/**
 * Cross of "Cerrar" (`icon` size, 24px) and of "Incorrecta" (16px, mirroring the check of
 * "Correcta"). Decorative: the button or the card carries the accessible name.
 */
export function CloseIcon({ color = 'text', size: iconSize }: { color?: ColorToken; size?: number }) {
  const { colors, size } = useTheme();
  const px = iconSize ?? size.icon;
  // Small marks get the same heavier stroke as the 16px check.
  const strokeWidth = px < size.icon ? 3 : 2.75;
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={px} height={px} viewBox="0 0 24 24">
        <Path d="M6 6l12 12M18 6L6 18" stroke={colors[color]} strokeWidth={strokeWidth} strokeLinecap="round" fill="none" />
      </Svg>
    </View>
  );
}
