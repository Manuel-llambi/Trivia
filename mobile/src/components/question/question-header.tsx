import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ds/button';
import { Chip } from '@/components/ds/chip';
import { CloseIcon } from '@/components/ds/close-icon';
import { StepsBar } from '@/components/ds/progress-bar';
import { buildSteps, formatQuestionChip, formatStepsLabel } from '@/features/question/question';
import { useTheme } from '@/theme';

type QuestionHeaderProps = {
  /** Null while the question loads: chip and steps are not invented. */
  position: { number: number; total: number } | null;
  /** The timer (or its skeleton). */
  timer: ReactNode;
  onClose: () => void;
};

/**
 * Header of the DS template "Pregunta" (`Pregunta/Elegida.png`): `surface` band with the chip
 * "Pregunta N de 7" (`sky-soft`), the square `neutral` close button, one step per question and
 * the timer. A `line` rule separates it from the `bg` content.
 */
export function QuestionHeader({ position, timer, onClose }: QuestionHeaderProps) {
  const { colors, space, border, radius } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        paddingTop: insets.top + space['space-4'],
        paddingBottom: space['space-5'],
        paddingHorizontal: space['space-5'],
        gap: space['space-4'],
        borderBottomWidth: border['border-w'],
        borderBottomColor: colors.line,
      }}>
      <View style={styles.row}>
        {position ? (
          <Chip label={formatQuestionChip(position.number, position.total)} tone="sky" />
        ) : (
          <View style={[styles.chipSkeleton, { borderRadius: radius['radius-pill'], backgroundColor: colors['surface-2'] }]} />
        )}
        <Button label="Cerrar" variant="neutral" icon={<CloseIcon />} onPress={onClose} />
      </View>
      {position && (
        <StepsBar
          steps={buildSteps(position.number, position.total)}
          accessibilityLabel={formatStepsLabel(position.number, position.total)}
        />
      )}
      {timer}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chipSkeleton: {
    width: 140,
    height: 28,
  },
});
