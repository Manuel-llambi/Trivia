import { StyleSheet, Text, View } from 'react-native';

import { Chip } from '@/components/ds/chip';
import { PRIZE_CHIP, type PrizeBlock } from '@/features/match-end/match-end-format';
import { useTheme } from '@/theme';

/** Prize amount: Urbanist 800 20/26 tabular, smaller than the net (provisional, no reference). */
const AMOUNT_SIZE = 20;
const AMOUNT_LINE = 26;
/** Same width rule as the result block of H19 (prototype `.bl`). */
const PADDING_V = 10;
const PADDING_H = 28;
const MIN_WIDTH = 180;

/**
 * Prize block of the end of match (H20; format decided by the PO, 23/11/2026): under the result,
 * a `sun-soft` block with the `sun` chip "Premio" and "+150 pulsos" in `brand-text`; with a tie,
 * "· Premio dividido entre 4" in `text-muted`. Static: no count, no sparkle, no trophy icon, no
 * shadow or lip (not pressable). The only celebration of the screen is `AuraClose`.
 */
export function MatchEndPrizeBlock({ prize }: { prize: PrizeBlock }) {
  const { colors, space, radius, typography } = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={prize.accessibilityLabel}
      style={[
        styles.block,
        { gap: space['space-2'], backgroundColor: colors['sun-soft'], borderRadius: radius['radius-md'] },
      ]}>
      <Chip label={PRIZE_CHIP} tone="sun" />
      <Text style={[styles.line, { fontFamily: typography.body.fontFamily, color: colors['text-muted'] }]}>
        <Text style={[styles.amount, { fontFamily: typography.title.fontFamily, color: colors['brand-text'] }]}>
          {prize.amount}
        </Text>
        {prize.split ? ` ${prize.split}` : null}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    alignItems: 'center',
    alignSelf: 'center',
    minWidth: MIN_WIDTH,
    paddingVertical: PADDING_V,
    paddingHorizontal: PADDING_H,
  },
  line: {
    fontSize: 14,
    lineHeight: AMOUNT_LINE,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  amount: {
    fontSize: AMOUNT_SIZE,
    lineHeight: AMOUNT_LINE,
    fontVariant: ['tabular-nums'],
  },
});
