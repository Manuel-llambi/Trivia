import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ArrowLeftIcon } from '@/components/ds/arrow-left-icon';
import { Button } from '@/components/ds/button';
import { InlineNotice } from '@/components/ds/inline-notice';
import { TextField, type TextFieldHandle } from '@/components/ds/text-field';
import { ConnectionError } from '@/components/sign-up/connection-error';
import { LegalNotice } from '@/components/sign-up/legal-notice';
import { LEGAL_LINKS } from '@/features/auth/auth-config';
import { consumeEmailFocus } from '@/features/auth/change-email-intent';
import { codeRouteParams } from '@/features/auth/code-entry';
import { EMAIL_HAS_ACCOUNT_NOTICE, SEND_CODE_LABEL, SIGN_IN_LABEL } from '@/features/auth/email-has-account';
import { mockResendCodeSource } from '@/features/auth/mock-resend-code-source';
import { mockSignUpCodeSource } from '@/features/auth/mock-sign-up-code-source';
import {
  formSendAction,
  getPendingCode,
  pendingAfterResend,
  setPendingCode,
  sharesPendingMail,
  type FormSendAction,
  type PendingCode,
} from '@/features/auth/pending-code';
import { EMAIL_NOT_SENT_BODY, EMAIL_NOT_SENT_TITLE } from '@/features/auth/sign-up-code-request';
import { useResendCode } from '@/features/auth/use-resend-code';
import { useResendCountdown } from '@/features/auth/use-resend-countdown';
import { useSignUpCodeRequest } from '@/features/auth/use-sign-up-code-request';
import { useSignUpForm } from '@/features/auth/use-sign-up-form';
import { useTheme } from '@/theme';

/**
 * Crear cuenta (H2, H3): nickname and mail, validated for format when "Enviar código" is pressed,
 * then sent through the sign-up code port (H3): loading, taken nickname, mail not sent and
 * connection error. A "mail already has an account" answer shows A2 (H4) under the Mail field: the
 * primary becomes "Iniciar sesión" and the footer link and the legal line hide until the mail is
 * edited. The code screen is H7.
 *
 * Optional `email` param: prefilled mail when arriving from B2 (H6), with an empty nickname.
 * Coming back from the code screen (H11) keeps both values because this screen stays mounted;
 * "Cambiar mail" also focuses the Mail field. Sending the pending code's mail again waits for the
 * server wait (H11, H10), even with a changed nickname; then the same nickname is a resend through
 * the H10 port and a changed one is a new H3 request that checks it again (PO, 30/11/2026).
 */
export default function SignUp() {
  const { colors, space, typography, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ email?: string }>();
  const form = useSignUpForm(typeof params.email === 'string' ? params.email : '');
  const nicknameRef = useRef<TextFieldHandle>(null);
  const emailRef = useRef<TextFieldHandle>(null);

  const pendingNicknameFocus = useRef(false);
  // Code mailed earlier in this run (H11): read again every time this screen is shown.
  const [pending, setPending] = useState<PendingCode | null>(getPendingCode);
  // Which request the event notice belongs to: the latest one replaces the other (C4).
  const [lastRequest, setLastRequest] = useState<Exclude<FormSendAction, 'wait'>>('request');
  // Nickname of the H3 request in flight, kept with the pending code.
  const sentNickname = useRef('');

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

  const codeRequest = useSignUpCodeRequest(mockSignUpCodeSource, {
    onCodeSent: (sent) => {
      rememberPending({
        email: sent.email,
        flow: 'sign-up',
        nickname: sentNickname.current,
        resendAvailableAt: sent.resendAvailableAt,
      });
      // Código (H7), without celebration (instant with reduced motion, set in the root layout).
      // Push, so this form stays mounted underneath and Volver finds it as typed (H11).
      // Keeping the send time to resume Código after closing the app is H13.
      router.push({ pathname: '/code', params: codeRouteParams(sent, 'sign-up') });
    },
    onEmailHasAccount: (email) => {
      // A2 (H4): shown at once, no transition, no focus move (C17). The typed nickname is discarded.
      form.markEmailHasAccount(email);
    },
    onNicknameTaken: () => {
      form.markNicknameTaken();
      // C16: focus Apodo once the field is editable again (next render).
      pendingNicknameFocus.current = true;
    },
  });
  // Same mail and nickname as the pending code after its wait (H11): another code through the H10
  // port, which keeps the nickname of the first send.
  const resend = useResendCode(mockResendCodeSource, {
    onSent: (sent) => {
      rememberPending(pendingAfterResend(pending, { ...sent, flow: 'sign-up' }));
      router.push({ pathname: '/code', params: codeRouteParams(sent, 'sign-up') });
    },
  });
  const sending = codeRequest.state.sending || resend.state.sending;
  const eventNotice = lastRequest === 'resend' ? resend.state.eventNotice : codeRequest.state.eventNotice;
  // Wait of the pending code, only while the typed mail is that one (server time, H10).
  const waitAt = sharesPendingMail(pending, 'sign-up', form.email) ? pending.resendAvailableAt : 0;
  const countdown = useResendCountdown(waitAt);
  /** A2 (H4): normalized mail the server reported as registered, or `null`. */
  const accountEmail = form.emailHasAccount;
  const showsAccountNotice = accountEmail !== null;

  useEffect(() => {
    if (sending || !pendingNicknameFocus.current) return;
    pendingNicknameFocus.current = false;
    nicknameRef.current?.focus();
  }, [sending]);

  // C15: a mail already sent cannot be cancelled, so the Android back button is ignored meanwhile.
  useEffect(() => {
    if (!sending) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => subscription.remove();
  }, [sending]);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/welcome');
  };

  const submit = () => {
    if (sending) return;
    const result = form.validate();
    if (!result.valid) {
      // C16: every error shows at once and focus goes to the first field with an error.
      if (result.errors.nickname) nicknameRef.current?.focus();
      else emailRef.current?.focus();
      return;
    }
    const action = formSendAction(
      pending,
      { flow: 'sign-up', email: result.request.email, nickname: result.request.nickname },
      Date.now(),
    );
    // The button is disabled meanwhile; the keyboard "Enviar" key does nothing either.
    if (action === 'wait') return;
    setLastRequest(action);
    // Sending accepts the terms implicitly: no checkbox, no extra step.
    if (action === 'resend') {
      resend.request({ email: result.request.email, flow: 'sign-up' });
      return;
    }
    sentNickname.current = result.request.nickname;
    codeRequest.request(result.request);
  };

  // A2 primary: Iniciar sesión (H5) with the normalized mail prefilled and the nickname discarded;
  // no code is sent from here. Replace, so Volver on either form always lands on Entrada.
  const goToSignIn = () => {
    if (accountEmail === null) return;
    router.replace({ pathname: '/sign-in', params: { email: accountEmail } });
  };

  // "Ya tengo cuenta": Iniciar sesión (H5) without prefill (the story only prefills from A2/H13).
  const goToEmptySignIn = () => router.replace('/sign-in');

  const primaryAction = showsAccountNotice ? goToSignIn : submit;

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
            Creá tu cuenta.
          </Text>
          <Text style={[typography.body, { color: colors['text-muted'] }]}>
            Elegí un apodo y poné tu mail. Te mandamos un código de 6 dígitos: no hace falta contraseña.
          </Text>
        </View>

        <View style={{ gap: space['space-6'] }}>
          <TextField
            ref={nicknameRef}
            label="Apodo"
            value={form.nickname}
            onChangeText={form.setNickname}
            helper="Es lo que ven tus amigos en el ranking."
            error={form.errors.nickname}
            editable={!sending}
            keyboardType="default"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="off"
            textContentType="nickname"
            returnKeyType="next"
            onSubmitEditing={() => emailRef.current?.focus()}
          />
          {/* Mail and its status notice slot (A2 here; B2 and "sesión cerrada" use the same slot in H5). */}
          <View style={{ gap: space['space-3'] }}>
            <TextField
              ref={emailRef}
              label="Mail"
              value={form.email}
              onChangeText={form.setEmail}
              helper="Solo lo usamos para mandarte el código."
              error={form.errors.email}
              editable={!sending}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="send"
              onSubmitEditing={primaryAction}
            />
            {/* Neutral, no icon, no red: it is not the player's mistake (C1, C2, C12). */}
            {showsAccountNotice && <InlineNotice tone="neutral" body={EMAIL_HAS_ACCOUNT_NOTICE} />}
          </View>
        </View>

        <View style={[styles.footer, { gap: space['space-3'] }]}>
          {/* Hidden in A2: no code is sent, so nothing is accepted (PO, C11). */}
          {!showsAccountNotice && <LegalNotice links={LEGAL_LINKS} disabled={sending} />}
          {/* Event notice slot (C4): one at a time, right above "Enviar código". */}
          {eventNotice === 'email-not-sent' && (
            <InlineNotice tone="danger" title={EMAIL_NOT_SENT_TITLE} body={EMAIL_NOT_SENT_BODY} />
          )}
          {eventNotice === 'connection' && <ConnectionError onRetry={submit} />}
          {/* Wait of the pending code (H11, H10), right above the button it disables. Provisional
              place: no reference. Announced by `useResendCountdown` (C17), not a live region. */}
          {!showsAccountNotice && countdown.text !== null && (
            <Text style={[typography['body-sm'], { color: colors['text-muted'], fontVariant: ['tabular-nums'] }]}>
              {countdown.text}
            </Text>
          )}
          <View style={{ gap: space['space-2'] }}>
            {/* The only `brand`: "Enviar código", or "Iniciar sesión" in A2 (no request, never busy). */}
            <Button
              label={showsAccountNotice ? SIGN_IN_LABEL : SEND_CODE_LABEL}
              variant="brand"
              onPress={primaryAction}
              disabled={!showsAccountNotice && !countdown.canResend}
              busy={sending}
            />
            {/* Hidden in A2: it would repeat the primary (PO, C11). */}
            {!showsAccountNotice && (
              <Button label="Ya tengo cuenta" variant="ghost" onPress={goToEmptySignIn} disabled={sending} />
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
