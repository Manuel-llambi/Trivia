import { Platform, StyleSheet, Text, View } from 'react-native';

import { Chip } from '@/components/ds/chip';
import { formatNetParts, formatOrdinal, type NetTone } from '@/features/home/match-card-format';
import { buildMyStandingA11yLabel } from '@/features/match-detail/match-detail-format';
import { useTheme, type ColorToken } from '@/theme';

/** Android stand-in for `shadow-soft` (iOS uses the token's shadow props). */
const SOFT_ELEVATION = 3;

const NET_COLOR: Record<NetTone, ColorToken> = {
  gain: 'brand-text',
  loss: 'danger-text',
  muted: 'text-muted',
};

type MyStandingCardProps = {
  position: number;
  /** Match net, signed (N8): "+24 pulsos ganados", "-8 pulsos perdidos" or "sin cambios". */
  net: number;
  /** Window closed (R6). Provisional place: inside this card, a `forest` chip on `forest` would not show. */
  closed: boolean;
};

/** "Tu puesto" card: `surface`, `radius-lg`, `shadow-soft`; position in `number-xl`. Render-only. */
export function MyStandingCard({ position, net, closed }: MyStandingCardProps) {
  const { colors, shadows, space, radius, typography, fontFamily } = useTheme();
  const parts = formatNetParts(net);
  const netColor = colors[NET_COLOR[parts.tone]];

  return (
    <View
      style={[
        {
          backgroundColor: colors.surface,
          borderRadius: radius['radius-lg'],
          padding: space['space-5'],
          gap: space['space-2'],
        },
        Platform.OS === 'android' ? { elevation: SOFT_ELEVATION } : shadows['shadow-soft'],
      ]}>
      <View style={styles.row}>
        <Text style={[typography.label, { color: colors['text-muted'] }]}>Tu puesto</Text>
        {closed && <Chip label="Cerrada" tone="forest" />}
      </View>
      <View
        accessible
        accessibilityLabel={buildMyStandingA11yLabel(position, net)}
        style={[styles.row, { gap: space['space-3'] }]}>
        <Text style={[typography['number-xl'], { color: colors.text }]}>{formatOrdinal(position)}</Text>
        <View style={[styles.net, { gap: space['space-2'] }]}>
          {parts.amount !== null && (
            <Text style={[typography['number-md'], { color: netColor }]}>{parts.amount}</Text>
          )}
          <Text style={[styles.netWords, { fontFamily: fontFamily.display, color: netColor }]}>{parts.words}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  net: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  // Reference: "pulsos ganados" in display 800 at 16px, same as the MatchCard net line.
  netWords: {
    fontSize: 16,
    lineHeight: 20,
  },
});
