import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme';

type AvatarProps = {
  /** Initials as delivered by the data source (e.g. "MA"). Omit for a placeholder disc. */
  initials?: string;
  /** Disc color; the DS allows brand, sky, coral, sun or violet. */
  tone?: AvatarTone;
  /** `md` (44px) for the header, `sm` (32px) for stacked avatars on cards. */
  size?: 'sm' | 'md';
  /**
   * Gray disc for a dimmed leaderboard row (`data-out`, CSS `grayscale(1)`). Provisional
   * colors: `edge` disc with `on-forest` initials, read from Match Detail/Ranking.png.
   */
  muted?: boolean;
};

export type AvatarTone = 'brand' | 'sky' | 'coral' | 'sun' | 'violet';

/** Initials disc (DS: StatPill, chips, pulsos y avatares). Decorative: the name is read elsewhere. */
export function Avatar({ initials, tone = 'brand', size: avatarSize = 'md', muted = false }: AvatarProps) {
  const { colors, size, radius, typography } = useTheme();
  const diameter = avatarSize === 'sm' ? size['avatar-sm'] : size['avatar-md'];
  const initialsType = avatarSize === 'sm' ? typography.label : typography.heading;
  const placeholder = initials === undefined;

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.disc,
        {
          width: diameter,
          height: diameter,
          borderRadius: radius['radius-pill'],
          backgroundColor: placeholder ? colors['aura-pill-on-forest'] : muted ? colors.edge : colors[tone],
        },
      ]}>
      {!placeholder && (
        <Text style={[initialsType, { color: muted ? colors['on-forest'] : colors[`on-${tone}`] }]}>{initials}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  disc: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
