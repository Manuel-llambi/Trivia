import * as WebBrowser from 'expo-web-browser';
import { Text } from 'react-native';

import type { LegalLinks } from '@/features/auth/auth-config';
import { useTheme } from '@/theme';

type LegalNoticeProps = {
  links: LegalLinks;
  /** While a request is in flight (H3) the links do nothing. */
  disabled?: boolean;
};

/**
 * "Al continuar aceptás los Términos y la Política de privacidad." (Crear cuenta, H2).
 * The two links are nested, underlined `Text` in `text` inside the `text-muted` sentence (C6, C7).
 * Each one opens its page inside the app; without an address (texts pending), tapping does nothing.
 */
export function LegalNotice({ links, disabled = false }: LegalNoticeProps) {
  const { colors, typography } = useTheme();

  const open = (url: string | null) => {
    if (disabled || !url) return;
    WebBrowser.openBrowserAsync(url);
  };

  const linkStyle = { color: colors.text, textDecorationLine: 'underline' } as const;

  return (
    <Text style={[typography['body-sm'], { color: colors['text-muted'], textAlign: 'center' }]}>
      Al continuar aceptás los{' '}
      <Text
        accessibilityRole="link"
        accessibilityState={{ disabled }}
        onPress={() => open(links.terms)}
        style={linkStyle}>
        Términos
      </Text>{' '}
      y la{' '}
      <Text
        accessibilityRole="link"
        accessibilityState={{ disabled }}
        onPress={() => open(links.privacy)}
        style={linkStyle}>
        Política de privacidad
      </Text>
      .
    </Text>
  );
}
