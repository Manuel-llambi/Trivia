import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/ds/button';
import { Overlay } from '@/components/ds/overlay';
import { formatOtherHelp, parseOtherInput, sanitizeOtherInput } from '@/features/topic-stakes/topic-stakes';
import { useTheme } from '@/theme';

type OtherAmountOverlayProps = {
  visible: boolean;
  /** Pulsos this card may use: the bag minus what the other card keeps. */
  max: number;
  /** Amount already typed through "Otro", to edit it; 0 starts empty. */
  initialAmount: number;
  /** Empty or 0 means 0 (the screen goes back to the 0 pill). */
  onSave: (amount: number) => void;
  onCancel: () => void;
};

/**
 * "Otro" amount (DS Overlay): numeric field with automatic focus and number pad. A value
 * above the maximum is replaced by the maximum as it is typed, with no red and no reproach.
 * "Cancelar" or the veil close it without changes.
 */
export function OtherAmountOverlay({ visible, max, initialAmount, onSave, onCancel }: OtherAmountOverlayProps) {
  return (
    <Overlay visible={visible} title="¿Cuántos pulsos arriesgás?" onDismiss={onCancel}>
      {/* Remounted on each opening so the field starts from the current amount. */}
      {visible && <OtherAmountForm max={max} initialAmount={initialAmount} onSave={onSave} onCancel={onCancel} />}
    </Overlay>
  );
}

function OtherAmountForm({ max, initialAmount, onSave, onCancel }: Omit<OtherAmountOverlayProps, 'visible'>) {
  const { colors, space, radius, border, size, typography } = useTheme();
  const [text, setText] = useState(() => (initialAmount > 0 ? sanitizeOtherInput(String(initialAmount), max) : ''));
  const [focused, setFocused] = useState(false);
  const help = formatOtherHelp(max);

  return (
    <>
      <TextInput
        value={text}
        onChangeText={(value) => setText(sanitizeOtherInput(value, max))}
        keyboardType="number-pad"
        inputMode="numeric"
        autoFocus
        maxLength={String(max).length}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onSubmitEditing={() => onSave(parseOtherInput(text, max))}
        accessibilityLabel="Pulsos que arriesgás"
        accessibilityHint={help}
        style={[
          typography.title,
          styles.tabular,
          {
            minHeight: size['tap-min'],
            paddingHorizontal: space['space-4'],
            borderRadius: radius['radius-md'],
            borderWidth: border['border-w'],
            borderColor: focused ? colors.edge : colors['line-strong'],
            backgroundColor: colors.surface,
            color: colors.text,
          },
        ]}
      />
      <Text style={[typography['body-sm'], styles.tabular, { color: colors['text-muted'] }]}>{help}</Text>
      <View style={{ gap: space['space-2'] }}>
        <Button label="Guardar" variant="brand" onPress={() => onSave(parseOtherInput(text, max))} />
        <Button label="Cancelar" variant="ghost" onPress={onCancel} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  tabular: {
    fontVariant: ['tabular-nums'],
  },
});
