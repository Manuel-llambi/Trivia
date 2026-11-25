import { StyleSheet, Text, View } from 'react-native';

import { Chip } from '@/components/ds/chip';
import { MATCH_END_CHIP } from '@/features/match-end/match-end-format';
import { useTheme } from '@/theme';

/** Title of the end of match: 26/30 Urbanist 800 (`animacion_fin_partida.html`, `h1`). */
const TITLE_SIZE = 26;
const TITLE_LINE = 30;
/** Subtitle: 15/22 (prototype `.sub`). */
const SUBTITLE_SIZE = 15;
const SUBTITLE_LINE = 22;

type MatchEndHeroProps = {
  title: string;
  /** "Quedaste 2º de 4 jugadores", already formatted. */
  subtitle: string;
  /** "Ganó Sofía" when this player did not win (H20, provisional); none otherwise. */
  winner?: string | null;
};

/**
 * `forest` chip "Partida terminada", the match title and the final position (`Gana.png`); below,
 * who won when it was not this player (H20, provisional, same style as the subtitle).
 */
export function MatchEndHero({ title, subtitle, winner }: MatchEndHeroProps) {
  const { colors, space, typography } = useTheme();
  return (
    <View style={[styles.hero, { gap: space['space-1'] }]}>
      <Chip label={MATCH_END_CHIP} tone="forest" />
      <Text
        accessibilityRole="header"
        style={[styles.title, { fontFamily: typography.title.fontFamily, color: colors.text, marginTop: space['space-2'] }]}>
        {title}
      </Text>
      <Text style={[styles.subtitle, { fontFamily: typography.body.fontFamily, color: colors['text-muted'] }]}>
        {subtitle}
      </Text>
      {winner ? (
        <Text style={[styles.subtitle, { fontFamily: typography.body.fontFamily, color: colors['text-muted'] }]}>
          {winner}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
  },
  title: {
    fontSize: TITLE_SIZE,
    lineHeight: TITLE_LINE,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: SUBTITLE_SIZE,
    lineHeight: SUBTITLE_LINE,
    textAlign: 'center',
  },
});
