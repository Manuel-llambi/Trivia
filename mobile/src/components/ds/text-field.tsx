import { useEffect, useImperativeHandle, useRef, useState, type ComponentRef, type Ref } from 'react';
import {
  AccessibilityInfo,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';

import { ExclamationIcon } from '@/components/ds/exclamation-icon';
import { useTheme } from '@/theme';

/** Imperative handle: programmatic focus ("Cambiar mail", H11; first field with an error, H2). */
export type TextFieldHandle = {
  focus: () => void;
};

type TextFieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  /** Help under the box; replaced by `error` while there is one. */
  helper?: string;
  /** Error under the box (red border, exclamation and text). Cleared by the screen on edit. */
  error?: string;
  /** `false` while waiting for the server: `surface-2`, no lip, muted text. */
  editable?: boolean;
  keyboardType?: TextInputProps['keyboardType'];
  autoCapitalize?: TextInputProps['autoCapitalize'];
  autoCorrect?: boolean;
  autoComplete?: TextInputProps['autoComplete'];
  textContentType?: TextInputProps['textContentType'];
  returnKeyType?: TextInputProps['returnKeyType'];
  onSubmitEditing?: () => void;
  ref?: Ref<TextFieldHandle>;
};

/** Focus ring: 3px `focus-ring` with a 3px gap (DS accessibility). */
const RING_WIDTH = 3;
const RING_GAP = 3;
const ERROR_ICON_SIZE = 18;

/**
 * DS TextField (defined in component-map-H2, C8 and C9 of the consistency report).
 * Label on top, box with a hard decorative `lip-neutral` (it does not sink), help or error below.
 * States: rest (`line-strong`), active (`edge` + focus ring), error (`danger-text` border, neutral
 * lip) and disabled (`surface-2`, no lip). State changes are instant (no animation).
 */
export function TextField({
  label,
  value,
  onChangeText,
  placeholder,
  helper,
  error,
  editable = true,
  keyboardType,
  autoCapitalize,
  autoCorrect,
  autoComplete,
  textContentType,
  returnKeyType,
  onSubmitEditing,
  ref,
}: TextFieldProps) {
  const { colors, lips, lipOffset, space, radius, border, size, typography, fontFamily } = useTheme();
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);

  useImperativeHandle(ref, () => ({ focus: () => inputRef.current?.focus() }), []);

  // Errors are announced politely (C17): Android uses the live region below, iOS needs an announcement.
  useEffect(() => {
    if (error && Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(`${label}: ${error}`);
  }, [error, label]);

  const hasError = Boolean(error);
  const showLip = editable;
  const borderColor = !editable
    ? colors['surface-2']
    : hasError
      ? colors['danger-text']
      : focused
        ? colors.edge
        : colors['line-strong'];
  const lipColor = lips['lip-neutral'];

  return (
    <View style={{ gap: space['space-2'] }}>
      {/* DS: label in `body` at weight 800 (C8); Urbanist is the only 800 face loaded. */}
      {/* The visible label is the accessible name of the input, so the text itself is hidden. */}
      <Text
        accessibilityElementsHidden
        importantForAccessibility="no"
        style={[typography.body, { fontFamily: fontFamily.display, color: colors.text }]}>
        {label}
      </Text>
      <View style={{ paddingBottom: showLip ? lipOffset : 0 }}>
        {focused && editable && (
          <View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill,
              {
                margin: -(RING_WIDTH + RING_GAP),
                borderWidth: RING_WIDTH,
                borderColor: colors['focus-ring'],
                borderRadius: radius['radius-md'] + RING_WIDTH + RING_GAP,
              },
            ]}
          />
        )}
        {showLip && Platform.OS === 'android' && (
          <View
            style={[
              StyleSheet.absoluteFill,
              { top: lipOffset, borderRadius: radius['radius-md'], backgroundColor: lipColor },
            ]}
          />
        )}
        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors['text-muted']}
          editable={editable}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          autoComplete={autoComplete}
          textContentType={textContentType}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          submitBehavior={returnKeyType === 'next' ? 'submit' : undefined}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          accessibilityLabel={label}
          accessibilityHint={error ?? helper}
          accessibilityState={{ disabled: !editable }}
          style={[
            typography.body,
            {
              minHeight: size['tap-min'],
              paddingHorizontal: space['space-4'],
              borderRadius: radius['radius-md'],
              borderWidth: border['border-w'],
              borderColor,
              backgroundColor: editable ? colors.surface : colors['surface-2'],
              color: editable ? colors.text : colors['text-muted'],
            },
            showLip && Platform.OS === 'ios'
              ? { shadowColor: lipColor, shadowOffset: { width: 0, height: lipOffset }, shadowRadius: 0, shadowOpacity: 1 }
              : null,
          ]}
        />
      </View>
      <View accessibilityLiveRegion="polite">
        {hasError ? (
          <View style={[styles.errorRow, { gap: space['space-2'] }]}>
            <View style={styles.errorIcon}>
              <ExclamationIcon color="danger-text" size={ERROR_ICON_SIZE} />
            </View>
            <Text style={[typography['body-sm'], styles.flexText, { color: colors['danger-text'] }]}>{error}</Text>
          </View>
        ) : helper ? (
          <Text style={[typography['body-sm'], { color: colors['text-muted'] }]}>{helper}</Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  errorRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  // Centers the 18px icon on the first 20px line of `body-sm`.
  errorIcon: {
    paddingTop: 1,
  },
  flexText: {
    flex: 1,
  },
});
