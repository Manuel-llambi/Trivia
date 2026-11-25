import { StyleSheet, Text, View } from 'react-native';

import { ACHIEVEMENTS_TITLE, type AchievementRow } from '@/features/match-end/match-end-format';
import { useTheme, type ColorToken } from '@/theme';

const VALUE_COLOR: Record<AchievementRow['tone'], ColorToken> = {
  gain: 'brand-text',
  loss: 'danger-text',
  neutral: 'text-muted',
  plain: 'text',
};

/**
 * "Tus logros" (H20, provisional: no reference). `surface-2` block with the `label` title and the
 * label/value rows of the Day summary and the Historial (H17, H5): label in `body` `text-muted`,
 * optional note in `body-sm`, value in `heading` tabular, signed and colored only for Pulsos.
 * No medals, no celebration colors. Each row is read as one element. Nothing when there are none.
 */
export function MatchEndAchievements({ rows }: { rows: AchievementRow[] }) {
  const { colors, space, radius, border, typography } = useTheme();
  if (rows.length === 0) return null;

  return (
    <View style={{ backgroundColor: colors['surface-2'], borderRadius: radius['radius-md'], paddingTop: space['space-4'] }}>
      <Text
        accessibilityRole="header"
        style={[typography.label, { color: colors['text-muted'], paddingHorizontal: space['space-5'] }]}>
        {ACHIEVEMENTS_TITLE}
      </Text>
      {rows.map((row, index) => (
        <View
          key={row.key}
          accessible
          accessibilityLabel={row.accessibilityLabel}
          style={[
            styles.row,
            { gap: space['space-3'], paddingVertical: space['space-3'], paddingHorizontal: space['space-5'] },
            index > 0 ? { borderTopWidth: border['border-w'], borderTopColor: colors.line } : null,
          ]}>
          <View style={styles.labelColumn}>
            <Text style={[typography.body, styles.tabular, { color: colors['text-muted'] }]}>{row.label}</Text>
            {row.note ? (
              <Text style={[typography['body-sm'], styles.tabular, { color: colors['text-muted'] }]}>{row.note}</Text>
            ) : null}
          </View>
          <Text style={[typography.heading, styles.tabular, { color: colors[VALUE_COLOR[row.tone]] }]}>{row.value}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  labelColumn: {
    flex: 1,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
});
