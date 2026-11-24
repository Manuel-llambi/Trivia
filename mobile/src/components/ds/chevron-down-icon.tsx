import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useTheme, type ColorToken } from '@/theme';

/** Chevron of `TopicBetCard`, `icon` size (24px); points up when `up`. Decorative. */
export function ChevronDownIcon({ color = 'text-muted', up = false }: { color?: ColorToken; up?: boolean }) {
  const { colors, size } = useTheme();
  // Accessibility props live on the View: react-native-svg forwards them to the DOM on web.
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={up ? { transform: [{ rotate: '180deg' }] } : undefined}>
      <Svg width={size.icon} height={size.icon} viewBox="0 0 24 24">
        <Path
          d="M6 9l6 6 6-6"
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
