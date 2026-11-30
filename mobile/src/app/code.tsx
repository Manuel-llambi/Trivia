import { router, Stack, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ArrowLeftIcon } from '@/components/ds/arrow-left-icon';
import { Button } from '@/components/ds/button';
import { CodeInput, type CodeInputHandle } from '@/components/ds/code-input';
import { InlineNotice } from '@/components/ds/inline-notice';
import { ConnectionError } from '@/components/sign-up/connection-error';
import { useAuthSession } from '@/features/auth/auth-session';
import {
  attemptsLeftText,
  CHANGE_EMAIL_LABEL,
  CODE_TITLE,
  ENTER_LABEL,
  initialCodeStatus,
  isCodeComplete,
  MISMATCH_TITLE,
  parseCodeParams,
  REQUEST_NEW_CODE_LABEL,
  RESEND_LABEL,
  statusAfterEdit,
  statusAfterRejection,
  type CodeParams,
  type CodeStatus,
} from '@/features/auth/code-entry';
import { mockVerifyCodeSource } from '@/features/auth/mock-verify-code-source';
import { useResendCountdown } from '@/features/auth/use-resend-countdown';
import { useVerifyCode } from '@/features/auth/use-verify-code';
import { useTheme } from '@/theme';

/**
 * Código (H7): six boxes for the mailed code, the resend wait and "Entrar".
 *
 * Params (from H3 / H5): `email` (normalized), `flow` (`sign-up` | `sign-in`, which form asked for
 * the code), `resendAvailableAt` and `expiresAt` (server times, epoch ms).
 *
 * The code is sent by itself on the sixth digit; "Entrar" is the backup. While checking, everything
 * that could leave or resend is disabled (C15). A valid code opens the game with no celebration:
 * `signIn()` flips the root guards and the navigator shows the home. A connection error unlocks the
 * boxes with the digits kept; "Reintentar" sends them again and spends no attempt.
 * A wrong code (H8) keeps the digits in red boxes, shows the attempts the server reported and swaps
 * "Entrar" for "Pedir un código nuevo"; editing any digit goes back to the H7 look. Since "Entrar"
 * is gone while red, the same rejected code cannot be sent again without touching it.
 * Exhausted and expired codes (H9, H12) only unlock the boxes for now (PO, 30/11/2026).
 * Resending is H10 (both resend buttons have no action yet); "Cambiar mail" does the same as Volver
 * until H11.
 */
export default function Code() {
  const { colors, space, typography, fontFamily, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const arrival = parseCodeParams(useLocalSearchParams<CodeParams>());
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<CodeStatus>(initialCodeStatus);
  const codeInputRef = useRef<CodeInputHandle>(null);
  const mismatch = status.kind === 'mismatch' ? status : null;
  const countdown = useResendCountdown(arrival.resendAvailableAt ?? 0);
  const complete = isCodeComplete(code);
  const { signIn } = useAuthSession();

  const verification = useVerifyCode(mockVerifyCodeSource, {
    // No celebration, sound or vibration (AuraClose owns those): just open the game.
    onSignedIn: signIn,
    onRejected: (result) => {
      setStatus(statusAfterRejection(result));
    },
  });
  const verifying = verification.state.verifying;

  // When a check ends without signing in, focus goes back to the boxes with the keyboard open (C16):
  // the field is not editable while loading, so it may have lost it. Runs after the re-render that
  // makes it editable again.
  const wasVerifying = useRef(false);
  useEffect(() => {
    if (wasVerifying.current && !verifying) codeInputRef.current?.focus();
    wasVerifying.current = verifying;
  }, [verifying]);

  // Any edit clears the red and the notice: back to Código (H7) with "Entrar".
  const changeCode = (next: string) => {
    setCode(next);
    setStatus(statusAfterEdit());
  };

  const send = (digits: string) => {
    if (!isCodeComplete(digits)) return;
    verification.verify({ email: arrival.email, code: digits, flow: arrival.flow });
  };

  // Back to the form that asked for the code, which stays mounted under this screen and keeps what
  // was typed (H11). As the stack root (resumed code, H13), it opens that form instead.
  const goBack = () => {
    if (router.canGoBack()) router.back();
    else if (arrival.flow === 'sign-up') router.replace('/sign-up');
    else router.replace(arrival.email ? { pathname: '/sign-in', params: { email: arrival.email } } : '/sign-in');
  };

  // Android back works like "Volver" (also as the stack root) and is ignored while checking (C15).
  // Registered once; the handler reads the latest values through a ref.
  const backState = useRef({ verifying, goBack });
  useEffect(() => {
    backState.current = { verifying, goBack };
  });
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (backState.current.verifying) return true;
      if (router.canGoBack()) return false;
      backState.current.goBack();
      return true;
    });
    return () => subscription.remove();
  }, []);

  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.container, { backgroundColor: colors.bg }]}>
      {/* iOS back swipe is disabled while checking, like every other way back (C15). */}
      <Stack.Screen options={{ gestureEnabled: !verifying }} />
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <ScrollView
        bounces={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scroll,
          {
            paddingHorizontal: space['space-5'],
            paddingTop: insets.top + space['space-4'],
            paddingBottom: insets.bottom + space['space-4'],
            gap: space['space-6'],
          },
        ]}>
        <View style={styles.header}>
          <Button label="Volver" variant="neutral" icon={<ArrowLeftIcon />} onPress={goBack} disabled={verifying} />
          {/* Not shown while red: "Cambiar mail" moves to the footer (PO, 26/11/2026). */}
          {!mismatch && (
            // The ghost side padding is pulled back so the text lines up with the margin (reference C).
            <View style={{ marginRight: -space['space-6'] }}>
              {/* Same as Volver until H11 adds focus on the mail field (PO, 30/11/2026). */}
              <Button label={CHANGE_EMAIL_LABEL} variant="ghost" underline onPress={goBack} disabled={verifying} />
            </View>
          )}
        </View>

        <View style={{ gap: space['space-3'] }}>
          <Text accessibilityRole="header" style={[typography['display-lg'], { color: colors.text }]}>
            {CODE_TITLE}
          </Text>
          <Text style={[typography.body, { color: colors['text-muted'] }]}>
            Te mandamos un código de 6 dígitos a{' '}
            {/* Bold mail: Urbanist 800 is the only 800 face loaded (Nunito 800 is not). */}
            <Text style={{ fontFamily: fontFamily.display, color: colors.text }}>{arrival.email}</Text>.
            {/* Dropped while red (H8, PO 26/11/2026). */}
            {!mismatch && ' Puede tardar un minuto.'}
          </Text>
        </View>

        <View style={{ gap: space['space-3'] }}>
          {/* Focus on box 1 with the numeric keyboard open (PO, 30/11/2026). */}
          <CodeInput
            ref={codeInputRef}
            value={code}
            onChangeText={changeCode}
            onComplete={send}
            mode={verifying ? 'loading' : mismatch ? 'error' : 'editing'}
            autoFocus
          />
          {/* Status notice slot (C4, C5): mismatch (H8); D2 (H9) and expired (H12) later. Never replaced
              by the connection notice, which goes above the button. */}
          {mismatch && <InlineNotice tone="danger" title={MISMATCH_TITLE} body={attemptsLeftText(mismatch.attemptsLeft)} />}
          {/* Announced by `useResendCountdown` (C17), so it is not a live region. */}
          {countdown.text !== null && (
            <Text style={[typography['body-sm'], { color: colors['text-muted'], fontVariant: ['tabular-nums'] }]}>
              {countdown.text}
            </Text>
          )}
        </View>

        <View style={[styles.footer, { gap: space['space-3'] }]}>
          {/* Event notice slot (C4, C5) right above "Entrar": no red, no attempt spent, focus stays. */}
          {verification.state.connectionError && <ConnectionError onRetry={() => send(code)} />}
          {mismatch ? (
            <View style={{ gap: space['space-2'] }}>
              {/* The only `brand` while red; disabled while the wait runs. H10 gives it an action. */}
              <Button label={REQUEST_NEW_CODE_LABEL} variant="brand" disabled={!countdown.canResend || verifying} />
              {/* Footer link, no underline (PO, C6); same as Volver until H11. */}
              <Button label={CHANGE_EMAIL_LABEL} variant="ghost" onPress={goBack} disabled={verifying} />
            </View>
          ) : (
            <View style={{ gap: space['space-2'] }}>
              {/* The only `brand`; backup of the automatic send, disabled with fewer than 6 digits. */}
              <Button
                label={ENTER_LABEL}
                variant="brand"
                onPress={() => send(code)}
                disabled={!complete}
                busy={verifying}
              />
              {/* Disabled while the wait runs (H10 gives it an action) and while checking (C15). */}
              <Button label={RESEND_LABEL} variant="ghost" disabled={!countdown.canResend || verifying} />
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  // Anchored to the bottom like the reference; scrolls with the content when the keyboard is open.
  footer: {
    marginTop: 'auto',
  },
});
