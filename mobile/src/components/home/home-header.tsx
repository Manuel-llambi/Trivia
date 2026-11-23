import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AuraCounter } from '@/components/ds/aura-counter';
import { Avatar } from '@/components/ds/avatar';
import type { HomeHeaderState } from '@/features/home/use-home-header';
import { useTheme } from '@/theme';

type HomeHeaderProps = {
  state: HomeHeaderState;
  onRetry: () => void;
};

/** Home header on `forest`: avatar, greeting, nickname and the aura counter. Render-only. */
export function HomeHeader({ state, onRetry }: HomeHeaderProps) {
  const { colors, space, radius, typography } = useTheme();
  const insets = useSafeAreaInsets();
  const data = state.status === 'ready' ? state.data : undefined;

  return (
    <View
      style={[
        styles.header,
        {
          backgroundColor: colors.forest,
          borderBottomLeftRadius: radius['radius-xl'],
          borderBottomRightRadius: radius['radius-xl'],
          paddingTop: insets.top + space['space-5'],
          paddingBottom: space['space-6'],
          paddingHorizontal: space['space-5'],
          gap: space['space-3'],
        },
      ]}>
      <View style={[styles.identity, { gap: space['space-3'] }]}>
        <Avatar initials={data?.initials} />
        <View style={styles.greeting}>
          <Text style={[typography['body-sm'], { color: colors['on-forest-muted'] }]}>Hola de nuevo</Text>
          {data ? (
            <Text numberOfLines={1} style={[typography.title, { color: colors['on-forest'] }]}>
              {data.nickname}
            </Text>
          ) : (
            <View
              style={[
                styles.nameSkeleton,
                { borderRadius: radius['radius-pill'], backgroundColor: colors['aura-pill-on-forest'] },
              ]}
            />
          )}
        </View>
      </View>

      {state.status === 'ready' ? (
        <AuraCounter
          state="ready"
          aura={state.data.aura}
          progress={state.data.progress}
          pulsosPerAura={state.data.pulsosPerAura}
        />
      ) : state.status === 'error' ? (
        <AuraCounter state="error" onRetry={onRetry} />
      ) : (
        <AuraCounter state="loading" />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  identity: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  greeting: {
    flexShrink: 1,
  },
  nameSkeleton: {
    width: 96,
    height: 24,
    marginTop: 4,
  },
});
