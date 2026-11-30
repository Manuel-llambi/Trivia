import { useImperativeHandle, useRef, useState, type ComponentRef, type Ref } from 'react';
import { Platform, StyleSheet, Text, TextInput, View } from 'react-native';

import {
  CODE_FIELD_LABEL,
  CODE_LENGTH,
  codeCellLook,
  isCodeComplete,
  isCodeEditable,
  sanitizeCode,
  type CodeCellLook,
  type CodeInputMode,
} from '@/features/auth/code-entry';
import { useTheme, type ColorToken, type LipToken } from '@/theme';

/** Imperative handle: focus (screen entry) and programmatic emptying with focus on box 1 (H10). */
export type CodeInputHandle = {
  focus: () => void;
  clear: () => void;
};

type CodeInputProps = {
  /** Digits typed so far (already sanitized by this component). */
  value: string;
  onChangeText: (value: string) => void;
  /** Fired once when the sixth digit arrives (typing, paste or keyboard autofill): auto-submit. */
  onComplete?: (code: string) => void;
  /** `editing` (H7), `loading` (waiting for the server), `error` (H8), `locked` (H9, H12). */
  mode?: CodeInputMode;
  /** Opens with the keyboard on box 1 (PO, 30/11/2026). */
  autoFocus?: boolean;
  ref?: Ref<CodeInputHandle>;
};

/** Box face height read from reference C (about 58 pt plus the 4 pt lip). */
const CELL_HEIGHT = 58;
/** Digits at ~32 px like reference C: `number-md` (28) enlarged (approved 30/11/2026). */
const DIGIT_SIZE = 32;

/**
 * Ink of the hidden input. Not `'transparent'`: that parses to 0, which Android's Fabric renderer
 * reads as "no color" (`HostPlatformColor::UndefinedColor = 0`) and paints the text in the default
 * color, so small digits showed over the boxes. Alpha 1/255 is invisible but a real color. Opacity
 * stays at 1 so iOS keeps the field as an accessibility element.
 */
const INVISIBLE_INK = '#00000001';

const LOOKS: Record<CodeCellLook, { border: ColorToken; lip: LipToken }> = {
  idle: { border: 'line-strong', lip: 'lip-neutral' },
  // The focus lip is the same as the rest lip (C13).
  active: { border: 'edge', lip: 'lip-neutral' },
  // Green like reference C; counts as the same strong color as "Entrar" (PO, C14).
  filled: { border: 'brand-deep', lip: 'lip-brand' },
  // `coral-deep`, not `coral`: 4.49:1 / 3.52:1 over `surface` (C9, C13).
  error: { border: 'coral-deep', lip: 'lip-coral' },
};

/**
 * DS CodeInput (component map H7 is its single definition, C13 and C14): six boxes that act as one
 * field. A single transparent `TextInput` laid over the boxes holds focus and the numeric keyboard,
 * so paste and the keyboard's one-time-code autofill fill the six boxes at once; tapping any box
 * focuses it. Screen readers hear one field, "Código de 6 dígitos", with the whole value.
 * No shake, vibration or animation on any change.
 */
export function CodeInput({ value, onChangeText, onComplete, mode = 'editing', autoFocus, ref }: CodeInputProps) {
  const { colors, lips, lipOffset, space, radius, border, typography } = useTheme();
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);
  const editable = isCodeEditable(mode);

  useImperativeHandle(
    ref,
    () => ({
      focus: () => inputRef.current?.focus(),
      clear: () => {
        onChangeText('');
        inputRef.current?.focus();
      },
    }),
    [onChangeText],
  );

  const handleChange = (text: string) => {
    const next = sanitizeCode(text);
    if (next === value) return;
    onChangeText(next);
    if (isCodeComplete(next)) onComplete?.(next);
  };

  return (
    <View>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[styles.row, { gap: space['space-2'] }]}>
        {Array.from({ length: CODE_LENGTH }, (_, index) => {
          const look = LOOKS[codeCellLook(index, value, focused, mode)];
          const lipColor = lips[look.lip];
          return (
            <View key={index} style={[styles.cell, { paddingBottom: lipOffset }]}>
              {Platform.OS === 'android' && (
                <View
                  style={[
                    StyleSheet.absoluteFill,
                    { top: lipOffset, borderRadius: radius['radius-md'], backgroundColor: lipColor },
                  ]}
                />
              )}
              <View
                style={[
                  styles.face,
                  {
                    height: CELL_HEIGHT,
                    borderRadius: radius['radius-md'],
                    borderWidth: border['border-w'],
                    borderColor: colors[look.border],
                    backgroundColor: colors.surface,
                  },
                  Platform.OS === 'ios'
                    ? { shadowColor: lipColor, shadowOffset: { width: 0, height: lipOffset }, shadowRadius: 0, shadowOpacity: 1 }
                    : null,
                ]}>
                <Text style={[typography['number-md'], { fontSize: DIGIT_SIZE, lineHeight: DIGIT_SIZE + 4, color: colors.text }]}>
                  {value[index] ?? ''}
                </Text>
              </View>
            </View>
          );
        })}
      </View>
      {/* Invisible ink and a 1 pt font (not opacity 0) so iOS keeps it as an accessibility element. */}
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={handleChange}
        editable={editable}
        autoFocus={autoFocus}
        maxLength={CODE_LENGTH}
        keyboardType="number-pad"
        // RN maps 'one-time-code' to `oneTimeCode` on iOS and `sms-otp` on Android.
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        caretHidden
        selectionColor={INVISIBLE_INK}
        cursorColor={INVISIBLE_INK}
        underlineColorAndroid={INVISIBLE_INK}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        accessibilityLabel={CODE_FIELD_LABEL}
        accessibilityState={{ disabled: !editable }}
        style={[StyleSheet.absoluteFill, styles.hiddenInput]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  cell: {
    flex: 1,
  },
  face: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  hiddenInput: {
    color: INVISIBLE_INK,
    backgroundColor: 'transparent',
    fontSize: 1,
    lineHeight: 1,
    textAlign: 'center',
    includeFontPadding: false,
  },
});
