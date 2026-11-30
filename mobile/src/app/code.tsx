import { router, Stack, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, Keyboard, KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ArrowLeftIcon } from '@/components/ds/arrow-left-icon';
import { Button } from '@/components/ds/button';
import { CodeInput, type CodeInputHandle } from '@/components/ds/code-input';
import { InlineNotice } from '@/components/ds/inline-notice';
import { ConnectionError } from '@/components/sign-up/connection-error';
import { useAuthSession } from '@/features/auth/auth-session';
import { requestEmailFocus } from '@/features/auth/change-email-intent';
import {
  attemptsLeftText,
  CHANGE_EMAIL_LABEL,
  CODE_TITLE,
  codeInputMode,
  ENTER_LABEL,
  EXHAUSTED_BODY,
  EXHAUSTED_TITLE,
  EXPIRED_BODY,
  EXPIRED_TITLE,
  initialStatusFor,
  isCodeComplete,
  isLockedStatus,
  isRedStatus,
  MISMATCH_TITLE,
  parseCodeParams,
  refocusesAfterRequest,
  REQUEST_NEW_CODE_LABEL,
  RESEND_LABEL,
  statusAfterEdit,
  statusAfterRejection,
  statusAfterResend,
  type CodeParams,
  type CodeStatus,
} from '@/features/auth/code-entry';
import { mockResendCodeSource } from '@/features/auth/mock-resend-code-source';
import { mockVerifyCodeSource } from '@/features/auth/mock-verify-code-source';
import {
  clearPendingCode,
  getPendingCode,
  pendingAfterResend,
  pendingAfterVerify,
  setPendingCode,
} from '@/features/auth/pending-code';
import { RESEND_CONFIRMATION_MS, visibleEventNotice } from '@/features/auth/resend-code';
import { EMAIL_NOT_SENT_BODY, EMAIL_NOT_SENT_TITLE } from '@/features/auth/sign-up-code-request';
import { useResendCode } from '@/features/auth/use-resend-code';
import { useResendCountdown } from '@/features/auth/use-resend-countdown';
import { useVerifyCode } from '@/features/auth/use-verify-code';
import { useTheme } from '@/theme';

/**
 * Código (H7): six boxes for the mailed code, the resend wait and "Entrar".
 *
 * Params (from H3 / H5): `email` (normalized), `flow` (`sign-up` | `sign-in`, which form asked for
 * the code), `resendAvailableAt` and `expiresAt` (server times, epoch ms). When the app reopens on a
 * pending code (H13) it is the stack root with the stored values and, once the server reported
 * any, `attemptsLeft`: `0` opens D2 locked with empty boxes; any other value the normal Código.
 * Every server answer is kept with the pending code (`pending-code.ts`), so reopening resumes it.
 *
 * The code is sent by itself on the sixth digit; "Entrar" is the backup. While checking, everything
 * that could leave or resend is disabled (C15). A valid code opens the game with no celebration:
 * `signIn()` flips the root guards and the navigator shows the home. A connection error unlocks the
 * boxes with the digits kept; "Reintentar" sends them again and spends no attempt.
 * A wrong code (H8) keeps the digits in red boxes, shows the attempts the server reported and swaps
 * "Entrar" for "Pedir un código nuevo"; editing any digit goes back to the H7 look. Since "Entrar"
 * is gone while red, the same rejected code cannot be sent again without touching it.
 * Exhausted attempts (D2, H9) keep the last digits in red locked boxes (PO, 30/11/2026), show "Hiciste
 * demasiados intentos" and the same "Pedir un código nuevo" as H8, and close the keyboard: the
 * exhausted code cannot be sent again. An expired code (H12, only when the server says so on a check;
 * the app never times it) looks the same as D2 with "Ese código venció": the boxes lock and the
 * keyboard closes.
 * "Pedir otro código" and "Pedir un código nuevo" share one action (H10): while asking, everything
 * is disabled (C15); a new code empties the boxes, focuses box 1, shows "Te mandamos otro código."
 * for about 3 s and restarts the wait with the server time. A failure keeps the status and the boxes
 * as they were and does not restart the wait.
 * "Cambiar mail" (H11) goes back like Volver and also focuses the form's Mail field with the keyboard
 * open; Volver and Android back only go back. Each new code updates the pending code (`pending-code.ts`)
 * so the form applies the same 60 s wait if the player comes back and sends the same mail again.
 */
export default function Code() {
  const { colors, space, typography, fontFamily, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const arrival = parseCodeParams(useLocalSearchParams<CodeParams>());
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<CodeStatus>(() => initialStatusFor(arrival));
  const codeInputRef = useRef<CodeInputHandle>(null);
  const mismatch = status.kind === 'mismatch' ? status : null;
  // H8, D2 (H9) and expired (H12) share the red layout: footer "Cambiar mail" and "Pedir un código nuevo".
  const red = isRedStatus(status);
  // Server time from the route, then from each new code (H10). `expiresAt` is not used here: the
  // expired notice follows the server answer (H12); only reopening the app reads it (H13).
  const [resendAvailableAt, setResendAvailableAt] = useState(arrival.resendAvailableAt ?? 0);
  const [confirmationUntil, setConfirmationUntil] = useState<number | null>(null);
  const countdown = useResendCountdown(resendAvailableAt, confirmationUntil);
  const complete = isCodeComplete(code);
  const { signIn } = useAuthSession();

  const verification = useVerifyCode(mockVerifyCodeSource, {
    // No celebration, sound or vibration (AuraClose owns those): just open the game.
    onSignedIn: () => {
      clearPendingCode();
      signIn(arrival.email);
    },
    onRejected: (result) => {
      // The attempts the server reported survive closing the app (H13, PO punto 3).
      setPendingCode(pendingAfterVerify(getPendingCode(), arrival, result));
      const next = statusAfterRejection(result);
      setStatus(next);
      // D2 (H9) and expired (H12): the boxes lock, so the numeric keyboard closes (C16).
      if (isLockedStatus(next)) Keyboard.dismiss();
    },
  });
  const verifying = verification.state.verifying;

  // A new code was mailed (H10): back to Código (H7) with empty boxes and the restarted wait.
  const clearAfterResend = useRef(false);
  const resend = useResendCode(mockResendCodeSource, {
    onSent: (result) => {
      setResendAvailableAt(result.resendAvailableAt);
      // Same wait in the form if the player goes back and sends this mail again (H11).
      setPendingCode(pendingAfterResend(getPendingCode(), { ...result, flow: arrival.flow }));
      setConfirmationUntil(Date.now() + RESEND_CONFIRMATION_MS);
      setStatus(statusAfterResend());
      setCode('');
      clearAfterResend.current = true;
    },
  });
  const resending = resend.state.sending;
  // One request at a time on the whole screen (C15).
  const busy = verifying || resending;
  const eventNotice = visibleEventNotice(verification.state.connectionError, resend.state.eventNotice);

  // When a request ends without signing in, focus goes back to the boxes with the keyboard open
  // (C16): the field is not editable while loading, so it may have lost it. After a new code the
  // boxes are emptied and box 1 gets the focus. Runs after the re-render that makes the field
  // editable again. In D2 (H9) and expired (H12) the boxes stay locked and the keyboard closed,
  // also after a failed new-code request; `status` is the one set with the server answer (same
  // batched render).
  const wasBusy = useRef(false);
  useEffect(() => {
    if (wasBusy.current && !busy) {
      if (clearAfterResend.current) codeInputRef.current?.clear();
      else if (refocusesAfterRequest(status)) codeInputRef.current?.focus();
      clearAfterResend.current = false;
    }
    wasBusy.current = busy;
    // A status change alone does nothing: `wasBusy` is already false by then.
  }, [busy, status]);

  // Any edit clears the red and the notice: back to Código (H7) with "Entrar".
  const changeCode = (next: string) => {
    setCode(next);
    setStatus(statusAfterEdit());
  };

  const send = (digits: string) => {
    if (busy || !isCodeComplete(digits)) return;
    // The latest event notice replaces the previous one (C4); editing alone keeps it (as in H3).
    resend.clearNotice();
    verification.verify({ email: arrival.email, code: digits, flow: arrival.flow });
  };

  // "Pedir otro código" and "Pedir un código nuevo" (H8; H9 and H12 reuse it).
  const requestNewCode = () => {
    if (busy) return;
    verification.clearConnectionError();
    resend.request({ email: arrival.email, flow: arrival.flow });
  };

  // Back to the form that asked for the code, which stays mounted under this screen and keeps what
  // was typed (H11). As the stack root (resumed code, H13), it opens that form instead.
  const goBack = () => {
    if (router.canGoBack()) router.back();
    else if (arrival.flow === 'sign-up') router.replace('/sign-up');
    else router.replace(arrival.email ? { pathname: '/sign-in', params: { email: arrival.email } } : '/sign-in');
  };

  // "Cambiar mail" (H11): the same way back, plus focus on the form's Mail field (C8, C16).
  // Disabled while checking or asking (C15), so no guard is needed here.
  const changeEmail = () => {
    requestEmailFocus();
    goBack();
  };

  // Android back works like "Volver" (also as the stack root) and is ignored while checking or
  // asking a new code (C15). Registered once; the handler reads the latest values through a ref.
  const backState = useRef({ busy, goBack });
  useEffect(() => {
    backState.current = { busy, goBack };
  });
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (backState.current.busy) return true;
      if (router.canGoBack()) return false;
      backState.current.goBack();
      return true;
    });
    return () => subscription.remove();
  }, []);

  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.container, { backgroundColor: colors.bg }]}>
      {/* iOS back swipe is disabled while checking or asking, like every other way back (C15). */}
      <Stack.Screen options={{ gestureEnabled: !busy }} />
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
          <Button label="Volver" variant="neutral" icon={<ArrowLeftIcon />} onPress={goBack} disabled={busy} />
          {/* Not shown while red: "Cambiar mail" moves to the footer (PO, 26/11/2026). */}
          {!red && (
            // The ghost side padding is pulled back so the text lines up with the margin (reference C).
            <View style={{ marginRight: -space['space-6'] }}>
              <Button label={CHANGE_EMAIL_LABEL} variant="ghost" underline onPress={changeEmail} disabled={busy} />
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
            {/* Dropped while red (H8, H9; PO 26/11/2026). */}
            {!red && ' Puede tardar un minuto.'}
          </Text>
        </View>

        <View style={{ gap: space['space-3'] }}>
          {/* Focus on box 1 with the numeric keyboard open (PO, 30/11/2026). */}
          <CodeInput
            ref={codeInputRef}
            value={code}
            onChangeText={changeCode}
            onComplete={send}
            mode={codeInputMode({ verifying, resending, status })}
            autoFocus
          />
          {/* Status notice slot (C4, C5): mismatch (H8), D2 (H9) or expired (H12). Never replaced by the
              connection or mail-not-sent notice, which go above the button. */}
          {mismatch && <InlineNotice tone="danger" title={MISMATCH_TITLE} body={attemptsLeftText(mismatch.attemptsLeft)} />}
          {status.kind === 'exhausted' && <InlineNotice tone="danger" title={EXHAUSTED_TITLE} body={EXHAUSTED_BODY} />}
          {status.kind === 'expired' && <InlineNotice tone="danger" title={EXPIRED_TITLE} body={EXPIRED_BODY} />}
          {/* Wait or "Te mandamos otro código." (H10). Announced by `useResendCountdown` (C17), so it
              is not a live region. */}
          {countdown.text !== null && (
            <Text style={[typography['body-sm'], { color: colors['text-muted'], fontVariant: ['tabular-nums'] }]}>
              {countdown.text}
            </Text>
          )}
        </View>

        <View style={[styles.footer, { gap: space['space-3'] }]}>
          {/* Event notice slot (C4, C5) right above the main button, one at a time: connection block
              (no red, no attempt spent; "Reintentar" repeats what failed) or mail not sent (red, the
              previous code still works). Focus stays. */}
          {eventNotice === 'verify-connection' && <ConnectionError onRetry={() => send(code)} />}
          {eventNotice === 'resend-connection' && <ConnectionError onRetry={requestNewCode} />}
          {eventNotice === 'email-not-sent' && (
            <InlineNotice tone="danger" title={EMAIL_NOT_SENT_TITLE} body={EMAIL_NOT_SENT_BODY} />
          )}
          {red ? (
            <View style={{ gap: space['space-2'] }}>
              {/* The only `brand` while red; disabled while the wait runs, busy while asking (H10). */}
              <Button
                label={REQUEST_NEW_CODE_LABEL}
                variant="brand"
                onPress={requestNewCode}
                disabled={!countdown.canResend || verifying}
                busy={resending}
              />
              {/* Footer link, no underline (PO, C6); focuses the form's Mail field (H11). */}
              <Button label={CHANGE_EMAIL_LABEL} variant="ghost" onPress={changeEmail} disabled={busy} />
            </View>
          ) : (
            <View style={{ gap: space['space-2'] }}>
              {/* The only `brand`; backup of the automatic send, disabled with fewer than 6 digits. */}
              <Button
                label={ENTER_LABEL}
                variant="brand"
                onPress={() => send(code)}
                disabled={!complete || resending}
                busy={verifying}
              />
              {/* Disabled while the wait runs and while checking (C15); busy while asking (H10). */}
              <Button
                label={RESEND_LABEL}
                variant="ghost"
                onPress={requestNewCode}
                disabled={!countdown.canResend || verifying}
                busy={resending}
              />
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
