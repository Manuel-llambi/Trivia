import { StyleSheet, Text, View } from 'react-native';

import type { ProgressLines } from '@/features/match-end/match-end-format';
import { useTheme } from '@/theme';

/** "22" in Urbanist 800 24/26 tabular; " de 25 pulsos" 16/22 (prototype `.pl`). */
const COUNT_SIZE = 24;
const COUNT_LINE = 26;
const REST_SIZE = 16;
const REST_LINE = 22;
/** "Completaste tu 2ª aura": Urbanist 800 20/26 (prototype `.msg`). */
const COMPLETED_SIZE = 20;
const COMPLETED_LINE = 26;
/** Keeps the height stable while the lines change (prototype `min-height: 44px`). */
const MIN_HEIGHT = 48;

/**
 * Lines under the ring: "22 de 25 pulsos / para tu 2ª aura", or after an aura close "Completaste
 * tu 2ª aura / Seguís desde 4 de 25 pulsos" in the same place (H21, N6). Read through the ring's
 * label and the final announcement, so it is hidden from screen readers while it changes.
 */
export function MatchEndProgress({ lines }: { lines: ProgressLines }) {
  const { colors, typography } = useTheme();
  const display = typography.title.fontFamily;
  const body = typography.body.fontFamily;

  return (
    <View
      style={styles.block}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      {lines.kind === 'progress' ? (
        <Text style={[styles.rest, { fontFamily: body, color: colors.text }]}>
          <Text style={[styles.count, { fontFamily: display }]}>{lines.count}</Text> {lines.rest}
        </Text>
      ) : (
        <Text style={[styles.completed, { fontFamily: display, color: colors.text }]}>{lines.title}</Text>
      )}
      <Text style={[typography['body-sm'], styles.center, { color: colors['text-muted'] }]}>{lines.caption}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    alignItems: 'center',
    minHeight: MIN_HEIGHT,
  },
  center: {
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  count: {
    fontSize: COUNT_SIZE,
    lineHeight: COUNT_LINE,
    fontVariant: ['tabular-nums'],
  },
  rest: {
    fontSize: REST_SIZE,
    lineHeight: REST_LINE,
    textAlign: 'center',
  },
  completed: {
    fontSize: COMPLETED_SIZE,
    lineHeight: COMPLETED_LINE,
    textAlign: 'center',
  },
});
