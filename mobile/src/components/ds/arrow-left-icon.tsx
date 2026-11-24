import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useTheme, type ColorToken } from '@/theme';

/** "Volver" arrow, `icon` size (24px). Decorative: the button carries the accessible name. */
export function ArrowLeftIcon({ color = 'text' }: { color?: ColorToken }) {
  const { colors, size } = useTheme();
  // Accessibility props live on the View: react-native-svg forwards them to the DOM on web.
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={size.icon} height={size.icon} viewBox="0 0 24 24">
        <Path
          d="M19 12H5M11 5l-7 7 7 7"
          stroke={colors[color]}
          strokeWidth={2.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </Svg>
    </View>
  );
}
