import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ArrowLeftIcon } from '@/components/ds/arrow-left-icon';
import { Button } from '@/components/ds/button';
import { InlineNotice } from '@/components/ds/inline-notice';
import { TextField, type TextFieldHandle } from '@/components/ds/text-field';
import { SignInInfo } from '@/components/sign-in/sign-in-info';
import { ConnectionError } from '@/components/sign-up/connection-error';
import { consumeEmailFocus } from '@/features/auth/change-email-intent';
import { SEND_CODE_LABEL } from '@/features/auth/email-has-account';
import { codeRouteParams } from '@/features/auth/code-entry';
import { mockResendCodeSource } from '@/features/auth/mock-resend-code-source';
import { mockSignInCodeSource } from '@/features/auth/mock-sign-in-code-source';
import {
  formSendAction,
  getPendingCode,
  pendingAfterResend,
  setPendingCode,
  sharesPendingMail,
  type FormSendAction,
  type PendingCode,
} from '@/features/auth/pending-code';
import {
  CREATE_ACCOUNT_LABEL,
  NO_ACCOUNT_NOTICE,
  parseSignInParams,
  SESSION_CLOSED_NOTICE,
  signInStatusNotice,
  type SignInParams,
} from '@/features/auth/sign-in-form';
import { EMAIL_NOT_SENT_BODY, EMAIL_NOT_SENT_TITLE } from '@/features/auth/sign-up-code-request';
import { useResendCode } from '@/features/auth/use-resend-code';
import { useResendCountdown } from '@/features/auth/use-resend-countdown';
import { useSignInCodeRequest } from '@/features/auth/use-sign-in-code-request';
import { useSignInForm } from '@/features/auth/use-sign-in-form';
import { useTheme } from '@/theme';

/**
 * Iniciar sesión (H5): mail validated for format when "Enviar código" is pressed, then sent
 * normalized through the sign-in code port: loading, mail not sent and connection error, like
 * Crear cuenta (H3). "No account" shows B2 (H6) in the status slot and turns the primary into
 * "Crear cuenta"; the code screen is H7.
 *
 * Params: `email` prefills the mail (from A2, H4, or a closed session, H13); `reason=session-closed`
 * (H13) shows the neutral "sesión cerrada" notice in place of the informative block (PO, C10).
 * Coming back from the code screen (H11) keeps the mail because this screen stays mounted;
 * "Cambiar mail" also focuses the Mail field. Sending the pending code's mail again is a resend
 * (H11, H10): disabled with the wait line while the server wait runs, then through the resend port.
 */
export default function SignIn() {
  const { colors, space, typography, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const arrival = parseSignInParams(useLocalSearchParams<SignInParams>());
  const form = useSignInForm(arrival.initialEmail);
  const emailRef = useRef<TextFieldHandle>(null);
  // Code mailed earlier in this run (H11): read again every time this screen is shown.
  const [pending, setPending] = useState<PendingCode | null>(getPendingCode);
  // Which request the event notice belongs to: the latest one replaces the other (C4).
  const [lastRequest, setLastRequest] = useState<Exclude<FormSendAction, 'wait'>>('request');

  const rememberPending = (next: PendingCode) => {
    setPendingCode(next);
    setPending(next);
  };

  // Back from Código: refresh the pending code (a resend there moves the wait) and, only after
  // "Cambiar mail", focus Mail with the mail keyboard open (C8, C16). Also when this screen opens
  // as the stack root from Código (H13).
  useFocusEffect(
    useCallback(() => {
      setPending(getPendingCode());
      if (consumeEmailFocus()) emailRef.current?.focus();
    }, []),
  );

  const codeRequest = useSignInCodeRequest(mockSignInCodeSource, {
    onCodeSent: (sent) => {
      rememberPending({ email: sent.email, flow: 'sign-in', nickname: null, resendAvailableAt: sent.resendAvailableAt });
      // Código (H7), without celebration (instant with reduced motion, set in the root layout).
      // Push, so this form stays mounted underneath and Volver finds it as typed (H11).
      // Keeping the send time to resume Código after closing the app is H13.
      router.push({ pathname: '/code', params: codeRouteParams(sent, 'sign-in') });
    },
    onNoAccount: (email) => {
      // B2 (H6): shown at once, no transition, no vibration, no focus move (C16, C17).
      form.markNoAccount(email);
    },
  });
  // Same mail as the pending code after its wait (H11): another code through the H10 port.
  const resend = useResendCode(mockResendCodeSource, {
    onSent: (sent) => {
      rememberPending(pendingAfterResend(pending, { ...sent, flow: 'sign-in' }));
      router.push({ pathname: '/code', params: codeRouteParams(sent, 'sign-in') });
    },
  });
  const sending = codeRequest.state.sending || resend.state.sending;
  const eventNotice = lastRequest === 'resend' ? resend.state.eventNotice : codeRequest.state.eventNotice;
  // Wait of the pending code, only while the typed mail is that one (server time, H10).
  const waitAt = sharesPendingMail(pending, 'sign-in', form.email) ? pending.resendAvailableAt : 0;
  const countdown = useResendCountdown(waitAt);
  /** B2 (H6): normalized mail the server reported as having no account, or `null`. */
  const noAccountEmail = form.noAccount;
  const showsNoAccount = noAccountEmail !== null;
  const statusNotice = signInStatusNotice({ sessionClosed: arrival.sessionClosed, noAccount: noAccountEmail });

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/welcome');
  };

  // Android back works like "Volver" (to Entrada, even when this screen is the stack root, H13),
  // and is ignored while sending: a mail already sent cannot be cancelled (C15).
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (sending) return true;
      if (router.canGoBack()) return false;
      router.replace('/welcome');
      return true;
    });
    return () => subscription.remove();
  }, [sending]);

  const submit = () => {
    if (sending) return;
    const result = form.validate();
    if (!result.valid) {
      // C16: focus goes to the field with the error.
      emailRef.current?.focus();
      return;
    }
    const action = formSendAction(pending, { flow: 'sign-in', email: result.email, nickname: null }, Date.now());
    // The button is disabled meanwhile; the keyboard "Enviar" key does nothing either.
    if (action === 'wait') return;
    setLastRequest(action);
    if (action === 'resend') resend.request({ email: result.email, flow: 'sign-in' });
    else codeRequest.request({ email: result.email });
  };

  // Crear cuenta (H2) keeps the typed mail (component map H5). Replace, so Volver on either form
  // always lands on Entrada and the two forms never pile up.
  const goToSignUp = () => {
    router.replace(form.email ? { pathname: '/sign-up', params: { email: form.email } } : '/sign-up');
  };

  // B2 primary: Crear cuenta (H2) with the normalized mail prefilled and an empty nickname; no code
  // is sent from here. Replace, so Volver on either form always lands on Entrada.
  const goToSignUpFromNoAccount = () => {
    if (noAccountEmail === null) return;
    router.replace({ pathname: '/sign-up', params: { email: noAccountEmail } });
  };

  const primaryAction = showsNoAccount ? goToSignUpFromNoAccount : submit;

  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.container, { backgroundColor: colors.bg }]}>
      {/* iOS back swipe is disabled while sending, like every other way back (C15). */}
      <Stack.Screen options={{ gestureEnabled: !sending }} />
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
        <Button label="Volver" variant="neutral" icon={<ArrowLeftIcon />} onPress={goBack} disabled={sending} />

        <View style={{ gap: space['space-3'] }}>
          <Text accessibilityRole="header" style={[typography['display-lg'], { color: colors.text }]}>
            Volvé a jugar.
          </Text>
          <Text style={[typography.body, { color: colors['text-muted'] }]}>
            Poné tu mail y te mandamos un código de 6 dígitos para entrar.
          </Text>
        </View>

        {/* Mail and its single status slot (PO, C10): informative block, "sesión cerrada" or B2. */}
        {/* Gap read from reference B (about 16 pt between the help text and the block). */}
        <View style={{ gap: space['space-4'] }}>
          <TextField
            ref={emailRef}
            label="Mail"
            value={form.email}
            onChangeText={form.setEmail}
            placeholder="vos@mail.com"
            helper="Usá el mail con el que creaste tu cuenta."
            error={form.error}
            editable={!sending}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="send"
            onSubmitEditing={primaryAction}
          />
          {/* Neutral, no icon, no red: neither is the player's fault (C1, C2, C12). */}
          {statusNotice === 'no-account' && <InlineNotice tone="neutral" body={NO_ACCOUNT_NOTICE} />}
          {statusNotice === 'session-closed' && <InlineNotice tone="neutral" body={SESSION_CLOSED_NOTICE} />}
          {statusNotice === 'info' && <SignInInfo />}
        </View>

        <View style={[styles.footer, { gap: space['space-3'] }]}>
          {/* Event notice slot (C4): one at a time, right above "Enviar código". */}
          {eventNotice === 'email-not-sent' && (
            <InlineNotice tone="danger" title={EMAIL_NOT_SENT_TITLE} body={EMAIL_NOT_SENT_BODY} />
          )}
          {eventNotice === 'connection' && <ConnectionError onRetry={submit} />}
          {/* Wait of the pending code (H11, H10), right above the button it disables. Provisional
              place: no reference. Announced by `useResendCountdown` (C17), not a live region. */}
          {!showsNoAccount && countdown.text !== null && (
            <Text style={[typography['body-sm'], { color: colors['text-muted'], fontVariant: ['tabular-nums'] }]}>
              {countdown.text}
            </Text>
          )}
          <View style={{ gap: space['space-2'] }}>
            {/* The only `brand`: "Enviar código", or "Crear cuenta" in B2 (no request, never busy). */}
            <Button
              label={showsNoAccount ? CREATE_ACCOUNT_LABEL : SEND_CODE_LABEL}
              variant="brand"
              onPress={primaryAction}
              disabled={!showsNoAccount && !countdown.canResend}
              busy={sending}
            />
            {/* Hidden in B2: it would repeat the primary (PO, C11). */}
            {!showsNoAccount && (
              <Button label={CREATE_ACCOUNT_LABEL} variant="ghost" onPress={goToSignUp} disabled={sending} />
            )}
          </View>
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
  // Anchored to the bottom like the reference; scrolls with the form when the keyboard is open.
  footer: {
    marginTop: 'auto',
  },
});
