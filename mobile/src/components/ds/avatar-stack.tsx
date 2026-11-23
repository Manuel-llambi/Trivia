import { StyleSheet, View } from 'react-native';

import { Avatar, type AvatarTone } from './avatar';

/** DS: stacked avatars overlap by 8px. */
const OVERLAP = 8;

type AvatarStackProps = {
  avatars: readonly { initials: string; tone: AvatarTone }[];
};

/** Small (32px) avatars stacked left to right. Decorative: the player count is read as text. */
export function AvatarStack({ avatars }: AvatarStackProps) {
  return (
    <View style={styles.row} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {avatars.map((avatar, index) => (
        <View key={`${avatar.initials}-${index}`} style={index > 0 ? { marginLeft: -OVERLAP } : undefined}>
          <Avatar initials={avatar.initials} tone={avatar.tone} size="sm" />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
});
