import { StyleSheet, Text, View } from 'react-native';

import { useTheme, type ColorToken } from '@/theme';

/** Each chip color has a fixed meaning (DS "StatPill, chips, pulsos y avatares"). */
export type ChipTone = 'neutral' | 'brand' | 'coral' | 'sky' | 'sun' | 'forest';

const TONES: Record<ChipTone, { bg: ColorToken; text: ColorToken }> = {
  neutral: { bg: 'surface-2', text: 'text' },
  brand: { bg: 'brand-soft', text: 'brand-text' },
  coral: { bg: 'coral-soft', text: 'danger-text' },
  sky: { bg: 'sky-soft', text: 'text' },
  sun: { bg: 'sun', text: 'on-sun' },
  forest: { bg: 'forest', text: 'on-forest' },
};

const CHIP_HEIGHT = 28;

type ChipProps = {
  label: string;
  tone?: ChipTone;
  accessibilityLabel?: string;
};

/** Pill-shaped status chip with `label` type (uppercase). Figures inside are tabular. */
export function Chip({ label, tone = 'neutral', accessibilityLabel }: ChipProps) {
  const { colors, space, radius, typography } = useTheme();
  const spec = TONES[tone];

  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel ?? label}
      style={[
        styles.chip,
        {
          height: CHIP_HEIGHT,
          paddingHorizontal: space['space-3'],
          borderRadius: radius['radius-pill'],
          backgroundColor: colors[spec.bg],
        },
      ]}>
      <Text numberOfLines={1} style={[typography.label, styles.tabular, { color: colors[spec.text] }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
});
