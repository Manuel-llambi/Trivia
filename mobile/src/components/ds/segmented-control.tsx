import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme';

/** Android stand-in for `shadow-soft` (iOS uses the token's shadow props). */
const SOFT_ELEVATION = 3;

export type SegmentedOption<K extends string> = { key: K; label: string };

type SegmentedControlProps<K extends string> = {
  options: readonly SegmentedOption<K>[];
  value: K;
  onChange: (key: K) => void;
  /** Names the group for screen readers (e.g. "Filtrar partidas"). */
  accessibilityLabel?: string;
};

/**
 * Shared segmented control (N1, PO 2026-11-23): Home tabs (H3) and Match detail (H4, H5).
 * `surface-2` pill track; active segment `surface` with `shadow-soft`; display 800 text,
 * `text` when active and `text-muted` otherwise; at least `tap-min` tall; no lip and no
 * strong color. Switching is instant, so reduced motion needs no special case.
 * Note: bundle.css `.d-segment` (brand + lip) predates N1 and is not followed.
 */
export function SegmentedControl<K extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
}: SegmentedControlProps<K>) {
  const { colors, shadows, space, radius, size, fontFamily } = useTheme();

  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      style={[
        styles.track,
        { backgroundColor: colors['surface-2'], borderRadius: radius['radius-pill'], padding: space['space-1'] },
      ]}>
      {options.map((option) => {
        const selected = option.key === value;
        return (
          <Pressable
            key={option.key}
            onPress={() => onChange(option.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={option.label}
            style={[
              styles.segment,
              { minHeight: size['tap-min'], borderRadius: radius['radius-pill'], paddingHorizontal: space['space-2'] },
              selected && { backgroundColor: colors.surface },
              selected && (Platform.OS === 'android' ? { elevation: SOFT_ELEVATION } : shadows['shadow-soft']),
            ]}>
            <Text
              numberOfLines={1}
              style={[styles.label, { fontFamily: fontFamily.display, color: selected ? colors.text : colors['text-muted'] }]}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
  },
  segment: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Same size as the DS button label (17px) to match the reference proportions.
  label: {
    fontSize: 17,
    lineHeight: 22,
  },
});
