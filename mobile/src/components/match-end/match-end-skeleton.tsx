import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';

/** Same box as the large ring, so the layout does not jump when the result arrives. */
export const MATCH_END_RING_SIZE = 236;

/**
 * Loading state of the end of match (DS "Carga y error"): static `surface-2` shapes where the
 * title, the ring and the result block go. No figures, no animation, no button.
 */
export function MatchEndSkeleton() {
  const { colors, space, radius } = useTheme();
  const shape = { backgroundColor: colors['surface-2'] };

  return (
    <View
      style={[styles.column, { gap: space['space-4'] }]}
      accessible
      accessibilityLabel="Cargando el resultado de la partida">
      <View style={[shape, styles.chip, { borderRadius: radius['radius-pill'] }]} />
      <View style={[shape, styles.title, { borderRadius: radius['radius-sm'] }]} />
      <View style={[shape, styles.ring, { borderRadius: MATCH_END_RING_SIZE / 2 }]} />
      <View style={[shape, styles.block, { borderRadius: radius['radius-md'] }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  column: {
    alignItems: 'center',
  },
  chip: {
    width: 150,
    height: 28,
  },
  title: {
    width: 220,
    height: 30,
  },
  ring: {
    width: MATCH_END_RING_SIZE * 0.86,
    height: MATCH_END_RING_SIZE * 0.86,
    marginVertical: MATCH_END_RING_SIZE * 0.07,
  },
  block: {
    width: 180,
    height: 60,
  },
});
