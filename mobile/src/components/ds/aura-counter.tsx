import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme';

import { AuraRing } from './aura-ring';

const RING_SIZE = 40;

export type AuraCounterProps =
  | { state: 'loading'; emblemSlot?: ReactNode }
  | { state: 'error'; onRetry: () => void; emblemSlot?: ReactNode }
  | {
      state: 'ready';
      aura: number;
      progress: number;
      pulsosPerAura: number;
      /** Reserved for the emblem (no visual design yet): rendered next to the pill. */
      emblemSlot?: ReactNode;
    };

/**
 * Header aura counter on `forest`. Static (no tap target) except in the error state,
 * where the pill itself retries. Loading and error variants are a DS extension
 * decided by the PO on 2026-11-23 (H1, B1).
 */
export function AuraCounter(props: AuraCounterProps) {
  return (
    <View style={styles.row}>
      {props.emblemSlot}
      <CounterPill {...props} />
    </View>
  );
}

function CounterPill(props: AuraCounterProps) {
  const { colors, space, size, radius, border, typography } = useTheme();

  const pill = {
    minHeight: size['tap-min'],
    minWidth: size['tap-min'],
    borderRadius: radius['radius-pill'],
    borderWidth: border['border-w'],
    borderColor: colors['aura-pill-line-on-forest'],
    backgroundColor: colors['aura-pill-on-forest'],
    paddingLeft: space['space-1'],
    paddingRight: space['space-4'],
    gap: space['space-2'],
  };

  if (props.state === 'loading') {
    return (
      <View style={[styles.pill, pill]} accessible accessibilityLabel="Cargando tu aura">
        <AuraRing filled={0} size={RING_SIZE} onForest />
        <View
          style={[
            styles.skeletonBar,
            { borderRadius: radius['radius-pill'], backgroundColor: colors['aura-track-on-forest'] },
          ]}
        />
      </View>
    );
  }

  if (props.state === 'error') {
    return (
      <Pressable
        onPress={props.onRetry}
        accessibilityRole="button"
        accessibilityLabel="No pudimos cargar tu aura. Reintentar"
        style={({ pressed }) => [
          styles.pill,
          pill,
          { paddingLeft: space['space-4'], opacity: pressed ? 0.7 : 1 },
        ]}>
        <Text style={[typography['body-sm'], { color: colors['on-forest'] }]}>Reintentar</Text>
      </Pressable>
    );
  }

  const { aura, progress, pulsosPerAura } = props;
  return (
    <View
      style={[styles.pill, pill]}
      accessible
      accessibilityLabel={`Tu aura: ${aura}, ${progress} de ${pulsosPerAura} pulsos para la siguiente`}>
      <AuraRing segments={pulsosPerAura} filled={progress} aura={aura} size={RING_SIZE} onForest />
      <Text style={styles.figures}>
        <Text style={[typography.title, styles.tabular, { color: colors['on-forest'] }]}>{progress}</Text>
        <Text style={[typography['body-sm'], styles.tabular, { color: colors['on-forest-muted'] }]}>
          /{pulsosPerAura}
        </Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  figures: {
    includeFontPadding: false,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
  skeletonBar: {
    width: 44,
    height: 16,
  },
});
