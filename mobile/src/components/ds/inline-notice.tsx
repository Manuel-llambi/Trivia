import { useEffect } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, Text, View } from 'react-native';

import { ExclamationIcon } from '@/components/ds/exclamation-icon';
import { useTheme } from '@/theme';

type InlineNoticeProps = {
  tone: 'neutral' | 'danger';
  /** `danger` always carries a title (PO, C3); `neutral` has none (C2). */
  title?: string;
  body: string;
};

/**
 * DS InlineNotice (defined in component-map-H8, C1): a notice inside a screen. Not an Overlay and
 * not the "Carga y error" block. `danger`: `coral-soft`, `ExclamationIcon` and title in
 * `danger-text`, body in `text`. `neutral`: `surface-2`, body only. Not pressable (no lip, no
 * shadow). Announced once (title + body) as a polite live region, without moving focus (C17).
 */
export function InlineNotice({ tone, title, body }: InlineNoticeProps) {
  const { colors, space, radius, typography, fontFamily } = useTheme();
  const danger = tone === 'danger';
  const message = title ? `${title}. ${body}` : body;

  useEffect(() => {
    if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(message);
  }, [message]);

  return (
    <View
      accessible
      accessibilityLabel={message}
      accessibilityLiveRegion="polite"
      style={[
        styles.row,
        {
          gap: space['space-3'],
          padding: space['space-4'],
          borderRadius: radius['radius-lg'],
          backgroundColor: danger ? colors['coral-soft'] : colors['surface-2'],
        },
      ]}>
      {danger && <ExclamationIcon color="danger-text" />}
      <View style={styles.texts}>
        {title && (
          <Text style={[typography.body, { fontFamily: fontFamily.display, color: colors['danger-text'] }]}>
            {title}
          </Text>
        )}
        {/* Tabular digits: counts like the attempts left (H8) keep their width. */}
        <Text style={[typography.body, { color: colors.text, fontVariant: ['tabular-nums'] }]}>{body}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  texts: {
    flex: 1,
  },
});
