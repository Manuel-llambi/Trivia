import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ArrowLeftIcon } from '@/components/ds/arrow-left-icon';
import { Button } from '@/components/ds/button';
import { Chip } from '@/components/ds/chip';
import { FastModeChip } from '@/components/fast-mode/fast-mode-chip';
import { useTheme } from '@/theme';

type MatchDetailHeaderProps = {
  /** Undefined while loading or on error: bars instead of text (no stale figures). */
  content?: { dayText: string; title: string; subtitle: string; fastMode?: boolean };
  /** Omitted on the Day summary (H17), whose only action is the button at the foot. */
  onBack?: () => void;
};

/**
 * Forest header of the Match detail: square `neutral` back button (DS "Botón de ícono
 * cuadrado", R7), `brand-soft` day chip, title and "6 jugadores · Cierra en 6 h". A quick match
 * (H23) adds the neutral "MODO RÁPIDO" chip before the step chip, which reads "Sesión N de 5".
 * The back button works in every state, including loading and error; without `onBack` the
 * chip stays on the right and no back button is drawn. Render-only.
 */
export function MatchDetailHeader({ content, onBack }: MatchDetailHeaderProps) {
  const { colors, space, radius, typography } = useTheme();
  const insets = useSafeAreaInsets();
  const bar = { backgroundColor: colors['aura-pill-on-forest'], borderRadius: radius['radius-pill'] };

  return (
    <View
      style={{
        backgroundColor: colors.forest,
        borderBottomLeftRadius: radius['radius-xl'],
        borderBottomRightRadius: radius['radius-xl'],
        paddingTop: insets.top + space['space-4'],
        paddingBottom: space['space-6'],
        paddingHorizontal: space['space-5'],
        gap: space['space-4'],
      }}>
      <View style={[styles.topRow, !onBack && styles.chipOnly]}>
        {onBack && <Button label="Volver" variant="neutral" icon={<ArrowLeftIcon />} onPress={onBack} />}
        {content ? (
          <View style={[styles.chips, { gap: space['space-2'] }]}>
            {content.fastMode && <FastModeChip />}
            <Chip label={content.dayText} tone="brand" />
          </View>
        ) : (
          <View style={[bar, styles.chipBar]} />
        )}
      </View>

      {content ? (
        <View style={{ gap: space['space-1'] }}>
          <Text accessibilityRole="header" style={[typography['display-lg'], { color: colors['on-forest'] }]}>
            {content.title}
          </Text>
          <Text style={[typography.body, styles.tabular, { color: colors['on-forest-muted'] }]}>{content.subtitle}</Text>
        </View>
      ) : (
        <View style={{ gap: space['space-3'] }}>
          <View style={[bar, styles.titleBar]} />
          <View style={[bar, styles.subtitleBar]} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    flexShrink: 1,
  },
  chipOnly: {
    justifyContent: 'flex-end',
  },
  chipBar: {
    width: 110,
    height: 28,
  },
  titleBar: {
    width: 240,
    height: 36,
  },
  subtitleBar: {
    width: 180,
    height: 18,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
});
