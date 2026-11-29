import type { ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme';

import { ChevronDownIcon } from './chevron-down-icon';
import { Chip } from './chip';

const SOFT_ELEVATION = 3;

type TopicBetCardProps = {
  title: string;
  description: string;
  /** "Sin pulsos" or the kept amount ("5 pulsos"). */
  stakeLabel: string;
  /** The kept amount is shown in `brand-soft`; "Sin pulsos" in `surface-2`. */
  hasStake: boolean;
  /** Controlled from above: only one card is open at a time. */
  open: boolean;
  onToggle: () => void;
  /**
   * Read-only while "Jugar la sesión" is sending (H10): stays closed, keeps its chip and
   * ignores taps. Not in the DS (provisional).
   */
  locked?: boolean;
  /** Accessible name of the header (title, description and chip in one phrase). */
  accessibilityLabel: string;
  /** Open content: `ConfidenceControl` and "Guardar". */
  children?: ReactNode;
};

/**
 * DS TopicBetCard (`Topic Reel/Default.png`, `General expanded.png`): `surface`, `line`
 * border, `radius-lg`. The whole closed card is the touch area that opens it; open, it
 * shows a `line` separator and the given content. It opens and closes without a
 * transition (none is required), so reduced motion needs no other version.
 */
export function TopicBetCard({
  title,
  description,
  stakeLabel,
  hasStake,
  open,
  onToggle,
  locked = false,
  accessibilityLabel,
  children,
}: TopicBetCardProps) {
  const { colors, shadows, space, radius, border, typography } = useTheme();

  return (
    <View
      style={[
        {
          backgroundColor: colors.surface,
          borderRadius: radius['radius-lg'],
          borderWidth: border['border-w'],
          borderColor: colors.line,
        },
        Platform.OS === 'android' ? { elevation: SOFT_ELEVATION } : shadows['shadow-soft'],
      ]}>
      <Pressable
        onPress={onToggle}
        disabled={locked}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ expanded: open, disabled: locked }}
        style={{ padding: space['space-4'], gap: space['space-1'] }}>
        <View style={[styles.header, { gap: space['space-3'] }]}>
          <Text style={[typography.heading, styles.grow, { color: colors.text }]}>{title}</Text>
          <Chip label={stakeLabel} tone={hasStake ? 'brand' : 'neutral'} />
          <ChevronDownIcon up={open} />
        </View>
        {/* Below the header row so it spans the full card width (PO, 2026-11-25). */}
        <Text style={[typography['body-sm'], styles.tabular, { color: colors['text-muted'] }]}>{description}</Text>
      </Pressable>
      {open && (
        <>
          <View style={{ height: border['border-w'], backgroundColor: colors.line }} />
          <View style={{ padding: space['space-4'], gap: space['space-5'] }}>{children}</View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  grow: {
    flex: 1,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
});
