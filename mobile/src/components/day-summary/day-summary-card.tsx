import { Platform, StyleSheet, Text, View } from 'react-native';

import type { SummaryRow, SummaryTone } from '@/features/day-summary/day-summary-format';
import { useTheme, type ColorToken } from '@/theme';

/** Android stand-in for `shadow-soft` (iOS uses the token's shadow props). */
const SOFT_ELEVATION = 3;
/** Skeleton rows: the usual five (correct answers, two stakes, net, bag). */
const SKELETON_ROWS = 5;

const VALUE_COLOR: Record<SummaryTone, ColorToken> = {
  gain: 'brand-text',
  loss: 'danger-text',
  muted: 'text-muted',
  plain: 'text',
};

/**
 * Day summary card (H17, provisional: no reference and no DS component). `surface` card,
 * `radius-lg`, `shadow-soft`, label/value rows split by `line` (same rows as the Historial
 * tab, H5): label in `body` `text-muted`, optional note in `body-sm`, value in `heading` with
 * tabular figures, signed and colored. Rows are not pressable. Render-only.
 */
export function DaySummaryCard({ rows }: { rows: SummaryRow[] }) {
  const { colors, shadows, radius, border } = useTheme();
  return (
    <View
      style={[
        { backgroundColor: colors.surface, borderRadius: radius['radius-lg'] },
        Platform.OS === 'android' ? { elevation: SOFT_ELEVATION } : shadows['shadow-soft'],
      ]}>
      {rows.map((row, index) => (
        <View
          key={row.key}
          style={index > 0 ? { borderTopWidth: border['border-w'], borderTopColor: colors.line } : null}>
          <SummaryRowView row={row} />
        </View>
      ))}
    </View>
  );
}

function SummaryRowView({ row }: { row: SummaryRow }) {
  const { colors, space, typography } = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={row.accessibilityLabel}
      style={[styles.row, { gap: space['space-3'], paddingVertical: space['space-4'], paddingHorizontal: space['space-5'] }]}>
      <View style={styles.labelColumn}>
        <Text style={[typography.body, styles.tabular, { color: colors['text-muted'] }]}>{row.label}</Text>
        {row.note && (
          <Text style={[typography['body-sm'], styles.tabular, { color: colors['text-muted'] }]}>{row.note}</Text>
        )}
      </View>
      {/* No fixed width: with no stake caps the figures can be long (map H17, Riesgos). */}
      <Text style={[typography.heading, styles.tabular, { color: colors[VALUE_COLOR[row.value.tone]] }]}>
        {row.value.text}
      </Text>
    </View>
  );
}

/** Day 5 notice (N5): `surface-2` block with `text-muted`, no `Overlay`, no red. */
export function SummaryNotice({ message }: { message: string }) {
  const { colors, space, radius, typography } = useTheme();
  return (
    <View style={{ backgroundColor: colors['surface-2'], borderRadius: radius['radius-lg'], padding: space['space-4'] }}>
      <Text style={[typography.body, { color: colors['text-muted'] }]}>{message}</Text>
    </View>
  );
}

/** DS "Carga y error" skeleton shaped like the summary card: static `surface-2` bars, no spinner. */
export function DaySummarySkeleton() {
  const { colors, shadows, space, radius, border } = useTheme();
  const bar = { backgroundColor: colors['surface-2'], borderRadius: radius['radius-pill'] };
  return (
    <View
      accessible
      accessibilityLabel="Cargando el resumen del día"
      style={[
        { backgroundColor: colors.surface, borderRadius: radius['radius-lg'] },
        Platform.OS === 'android' ? { elevation: SOFT_ELEVATION } : shadows['shadow-soft'],
      ]}>
      {Array.from({ length: SKELETON_ROWS }, (_, index) => (
        <View
          key={index}
          style={[
            styles.row,
            { paddingVertical: space['space-4'], paddingHorizontal: space['space-5'] },
            index > 0 ? { borderTopWidth: border['border-w'], borderTopColor: colors.line } : null,
          ]}>
          <View style={[bar, styles.labelBar]} />
          <View style={[bar, styles.valueBar]} />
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
  labelBar: {
    width: 160,
    height: 16,
  },
  valueBar: {
    width: 72,
    height: 20,
  },
});
