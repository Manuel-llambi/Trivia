import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { useTheme, type ColorToken } from '@/theme';

type ExclamationIconProps = {
  color?: ColorToken;
  /** Defaults to the DS `icon` size (24px). */
  size?: number;
};

/**
 * Circled exclamation (consistency report C2): the only error icon of the auth flow. Used in
 * `danger` notices and before a `TextField` error. Decorative: the text next to it carries the
 * meaning, so it never relies on color alone.
 */
export function ExclamationIcon({ color = 'danger-text', size: sizeProp }: ExclamationIconProps) {
  const { colors, size } = useTheme();
  const px = sizeProp ?? size.icon;
  // Accessibility props live on the View: react-native-svg forwards them to the DOM on web.
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={px} height={px} viewBox="0 0 24 24">
        <Circle cx={12} cy={12} r={9.5} stroke={colors[color]} strokeWidth={2.25} fill="none" />
        <Path d="M12 7.5v5.5" stroke={colors[color]} strokeWidth={2.5} strokeLinecap="round" fill="none" />
        <Circle cx={12} cy={16.6} r={1.35} fill={colors[color]} />
      </Svg>
    </View>
  );
}
