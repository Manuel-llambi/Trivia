import { Nunito_600SemiBold } from '@expo-google-fonts/nunito/600SemiBold';
import { Urbanist_800ExtraBold } from '@expo-google-fonts/urbanist/800ExtraBold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { AuthSessionProvider } from '@/features/auth/auth-session';
import { mockSessionSource } from '@/features/auth/mock-session-source';
import { signedOutHref, type SignedOutDestination } from '@/features/auth/startup-route';
import { useSessionGate } from '@/features/auth/use-session-gate';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { ThemeProvider, useTheme } from '@/theme';

SplashScreen.preventAutoHideAsync();

/**
 * Two guarded groups: the game needs a session, the sign-up / sign-in flow is only for players
 * without one. Each group's first screen becomes the root of the stack, so the Android back button
 * closes the app from there.
 *
 * Without a session, the game screens redirect (`redirectTo`, Expo Router SDK 58) to the first
 * screen H13 decided: Entrada, Código resumed after reopening the app, or Iniciar sesión with
 * "Tu sesión se cerró." when the server closed the session. A guarded screen renders a `Redirect`
 * (a replace), so that screen is the stack root and Entrada is never drawn first.
 */
function ThemedStack({ signedIn, signedOut }: { signedIn: boolean; signedOut: SignedOutDestination }) {
  const { colors, scheme } = useTheme();
  const reducedMotion = useReducedMotion();
  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Protected guard={signedIn} redirectTo={signedOutHref(signedOut)}>
          <Stack.Screen name="index" />
          <Stack.Screen name="match/[id]" />
          <Stack.Screen name="topic/[matchId]" />
          <Stack.Screen name="session/[sessionId]" />
          <Stack.Screen name="summary/[sessionId]" />
          <Stack.Screen name="match-end/[matchId]" />
        </Stack.Protected>
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="welcome" />
          <Stack.Screen name="sign-up" />
          <Stack.Screen name="sign-in" />
          {/* Instant with reduced motion, both ways (H3 / H5 push it, Volver pops it). */}
          <Stack.Screen name="code" options={{ animation: reducedMotion ? 'none' : 'default' }} />
        </Stack.Protected>
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ Urbanist_800ExtraBold, Nunito_600SemiBold });
  const session = useSessionGate(mockSessionSource);
  // The splash stays until the first screen is known too, so the welcome screen never flashes (H13).
  const ready = (fontsLoaded || fontError !== null) && session.status === 'ready';

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready || session.status !== 'ready') return null;

  return (
    <ThemeProvider>
      {/* A valid code (H7) flips the guards at runtime: the welcome group leaves the history and */}
      {/* the navigator redirects to the home, its anchor (Expo Router "Protected routes"). */}
      <AuthSessionProvider signIn={session.signIn} closeSession={session.closeSession}>
        <ThemedStack signedIn={session.session !== null} signedOut={session.signedOut} />
      </AuthSessionProvider>
    </ThemeProvider>
  );
}
