import { useEffect } from 'react';
import { AccessibilityInfo, Platform, Text, View } from 'react-native';

import { Button } from '@/components/ds/button';
import { CONNECTION_ERROR_MESSAGE, RETRY_LABEL } from '@/features/auth/sign-up-code-request';
import { useTheme } from '@/theme';

/**
 * DS "Carga y error" block right above the button that failed: `surface-2`, message in
 * `text-muted` and `neutral` "Reintentar". No red: it is not the player's fault.
 * Announced as a polite live region without moving focus (C16, C17).
 */
export function ConnectionError({ onRetry }: { onRetry: () => void }) {
  const { colors, space, radius, typography } = useTheme();

  useEffect(() => {
    if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(CONNECTION_ERROR_MESSAGE);
  }, []);

  return (
    <View
      style={{
        backgroundColor: colors['surface-2'],
        borderRadius: radius['radius-lg'],
        padding: space['space-4'],
        gap: space['space-4'],
      }}>
      <Text accessibilityLiveRegion="polite" style={[typography.body, { color: colors['text-muted'] }]}>
        {CONNECTION_ERROR_MESSAGE}
      </Text>
      <Button label={RETRY_LABEL} variant="neutral" onPress={onRetry} />
    </View>
  );
}
