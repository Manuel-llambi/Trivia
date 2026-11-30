import { Text, View } from 'react-native';

import { MISSED_SESSION_MESSAGE } from '@/features/home/match-card-format';
import { useTheme } from '@/theme';

/**
 * Notice for a session that closed without being played (H22). No reference yet: provisional
 * design from the map, the DS "Carga y error" block without its button: `surface-2`,
 * `radius-md`, `body` in `text-muted`. No red, no coral, no alert icon, no animation.
 * Used on the closed MatchCard (home) and in the Match detail. Render-only.
 */
export function MissedSessionNotice() {
  const { colors, space, radius, typography } = useTheme();
  return (
    <View
      style={{
        backgroundColor: colors['surface-2'],
        borderRadius: radius['radius-md'],
        paddingVertical: space['space-3'],
        paddingHorizontal: space['space-4'],
      }}>
      <Text style={[typography.body, { color: colors['text-muted'] }]}>{MISSED_SESSION_MESSAGE}</Text>
    </View>
  );
}
