import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useTheme, type ColorToken } from '@/theme';

/** Check mark of "Guardar" (20px) and "Correcta" (16px), inline with the label. Decorative. */
export function CheckIcon({ color = 'text', size = 20 }: { color?: ColorToken; size?: number }) {
  const { colors } = useTheme();
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path
          d="M5 12.5l4.5 4.5L19 7.5"
          stroke={colors[color]}
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </Svg>
    </View>
  );
}
