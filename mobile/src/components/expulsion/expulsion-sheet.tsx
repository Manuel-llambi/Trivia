import { Text, View } from 'react-native';

import { Button } from '@/components/ds/button';
import { Overlay } from '@/components/ds/overlay';
import { buildExpulsionSheetCopy } from '@/features/expulsion/expulsion-format';
import type { ExpulsionNotice } from '@/features/expulsion/expulsion-source';
import { useTheme } from '@/theme';

type ExpulsionSheetProps = {
  /** The unseen expulsion; null hides the sheet. */
  notice: ExpulsionNotice | null;
  /** "Ver ranking", the veil or the system back button: all lead to the Match detail ranking. */
  onClose: () => void;
};

/**
 * Expulsion sheet (H18; DS `Overlay`, informative notice, PO 23/11/2026). No reference image:
 * the veil and the `surface` card of the `Overlay`, the title, three text blocks (what
 * happened, what next, the reflection) and a single `neutral` "Ver ranking". No red, no alarm
 * icon, no vibration and no animation beyond the `Overlay` fade (none with reduced motion).
 * The reflection block sits on `surface-2` (provisional, map tokens). The texts are read in
 * order: the card is a modal view, so screen readers stay inside it.
 */
export function ExpulsionSheet({ notice, onClose }: ExpulsionSheetProps) {
  const { colors, space, radius, typography } = useTheme();
  if (!notice) return null;
  const copy = buildExpulsionSheetCopy(notice);
  const bodyText = [typography.body, { color: colors.text }];

  return (
    <Overlay
      visible
      title={copy.title}
      onDismiss={onClose}
      actions={<Button label={copy.action} variant="neutral" onPress={onClose} />}>
      <Text style={bodyText}>{copy.whatHappened}</Text>
      <View style={{ gap: space['space-1'] }}>
        {copy.whatNext.map((line) => (
          <Text key={line} style={[typography.body, { color: colors['text-muted'] }]}>
            {line}
          </Text>
        ))}
      </View>
      {copy.reflection && (
        <View
          style={{
            backgroundColor: colors['surface-2'],
            borderRadius: radius['radius-md'],
            padding: space['space-4'],
          }}>
          <Text style={bodyText}>{copy.reflection}</Text>
        </View>
      )}
    </Overlay>
  );
}
