import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { useTheme, type ColorToken } from '@/theme';

/** "?" in a circle for the help button (`Topic Reel/Default.png`), `icon` size. Decorative. */
export function HelpIcon({ color = 'text-muted' }: { color?: ColorToken }) {
  const { colors, size } = useTheme();
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={size.icon} height={size.icon} viewBox="0 0 24 24">
        <Circle cx={12} cy={12} r={9} stroke={colors[color]} strokeWidth={2.25} fill="none" />
        <Path
          d="M9.6 9.5a2.5 2.5 0 0 1 4.85.85c0 1.65-2.45 2.15-2.45 3.65"
          stroke={colors[color]}
          strokeWidth={2.25}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <Circle cx={12} cy={17} r={1.3} fill={colors[color]} />
      </Svg>
    </View>
  );
}
