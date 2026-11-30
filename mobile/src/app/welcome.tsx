import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ds/button';
import { WelcomeIllustration } from '@/components/welcome/welcome-illustration';
import { useTheme } from '@/theme';

/**
 * Welcome (Entrada, H1): shown only when there is no stored session (decided in the root layout).
 * Static: nothing comes from the server. It is the root of its stack, so the Android back button
 * closes the app.
 */
export default function Welcome() {
  const { colors, space, typography } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      {/* Light status bar text over the forest block. */}
      <StatusBar style="light" />
      <ScrollView bounces={false} contentContainerStyle={styles.scroll}>
        <WelcomeIllustration />
        <View
          style={[
            styles.body,
            {
              paddingHorizontal: space['space-5'],
              paddingTop: space['space-7'],
              paddingBottom: insets.bottom + space['space-4'],
              gap: space['space-7'],
            },
          ]}>
          <View style={{ gap: space['space-3'] }}>
            <Text accessibilityRole="header" style={[typography['display-xl'], { color: colors.text }]}>
              Umbral
            </Text>
            {/* Provisional: `body` (the reference looks slightly larger; PO pending). */}
            <Text style={[typography.body, { color: colors['text-muted'] }]}>
              ¿Qué tanto confiás en tu conocimiento?
            </Text>
          </View>
          <View style={{ gap: space['space-3'] }}>
            <Button label="Empezar" variant="brand" onPress={() => router.push('/sign-up')} />
            <Button label="Iniciar sesión" variant="neutral" onPress={() => router.push('/sign-in')} />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
  },
  body: {
    flex: 1,
    justifyContent: 'space-between',
  },
});
