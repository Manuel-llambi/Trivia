import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ds/button';
import { Chip } from '@/components/ds/chip';
import { HelpIcon } from '@/components/ds/help-icon';
import { MatchDetailError } from '@/components/match-detail/match-detail-body';
import {
  effectiveThreshold,
  formatAvailable,
  maxStakeFor,
  remainingPulsos,
  type StakeSelection,
  type StakesState,
  type TopicCardId,
} from '@/features/topic-stakes/topic-stakes';
import type { TopicStakesLoad } from '@/features/topic-stakes/use-topic-stakes';
import { useTheme } from '@/theme';

import { AtLeastCard } from './at-least-card';
import { ConfidenceHelpOverlay } from './confidence-help-overlay';
import { WinSessionCard } from './win-session-card';

const CHIP_HEIGHT = 28;
const CHIP_SKELETON_WIDTH = 180;
const CARD_SKELETON_HEIGHT = 96;

type ConfidenceSectionProps = {
  load: TopicStakesLoad;
  stakes: StakesState;
  onRetry: () => void;
  onToggle: (card: TopicCardId) => void;
  onSelect: (selection: StakeSelection) => void;
  onSelectThreshold: (threshold: number) => void;
  onSave: () => void;
  /** "Jugar la sesión" is sending (H10): cards stay closed and ignore taps. */
  locked?: boolean;
};

/**
 * Confidence in today's topic, under the reel (DS template "Sorteo de tema"): heading with the
 * help button, the available chip (a preview: bag minus what the cards keep) and the topic
 * cards: "Ganar la sesión" (H8) and "Acertar al menos X de las 7" (H9), sharing `stakes`.
 */
export function ConfidenceSection(props: ConfidenceSectionProps) {
  const { colors, space, typography } = useTheme();
  const [helpOpen, setHelpOpen] = useState(false);

  return (
    <View style={{ gap: space['space-4'] }}>
      <View style={{ gap: space['space-1'] }}>
        <View style={styles.headingRow}>
          <Text accessibilityRole="header" style={[typography.title, styles.shrink, { color: colors.text }]}>
            ¿Confiás en tu conocimiento?
          </Text>
          <Button
            label="Cómo funciona la confianza"
            variant="ghost"
            icon={<HelpIcon />}
            onPress={() => setHelpOpen(true)}
          />
        </View>
        <Text style={[typography['body-sm'], { color: colors['text-muted'] }]}>
          Arriesgá pulsos para ganar más, todo depende de qué tanto confiás en tu conocimiento
        </Text>
      </View>
      <SectionBody {...props} />
      <ConfidenceHelpOverlay visible={helpOpen} onClose={() => setHelpOpen(false)} />
    </View>
  );
}

function SectionBody({
  load,
  stakes,
  onRetry,
  onToggle,
  onSelect,
  onSelectThreshold,
  onSave,
  locked = false,
}: ConfidenceSectionProps) {
  const { colors, space, typography } = useTheme();

  if (load.status === 'error') {
    // DS "Carga y error": the block goes where the chip and the cards would be.
    return <MatchDetailError onRetry={onRetry} />;
  }
  if (load.status !== 'ready') return <SectionSkeleton />;

  const { context } = load;
  const available = remainingPulsos(context.availablePulsos, stakes.saved);

  return (
    <>
      {/* `brand` instead of the DS `surface-2`, to stand out (PO, 2026-11-25). */}
      <Chip label={formatAvailable(available)} tone="brand" />
      <View style={{ gap: space['space-3'] }}>
        <Text style={[typography['body-sm'], { color: colors['text-muted'] }]}>¿Cómo querés arriesgar?</Text>
        <WinSessionCard
          context={context.winSession}
          presets={context.stakePresets}
          savedAmount={stakes.saved['win-session']}
          open={stakes.openCard === 'win-session'}
          draft={stakes.draft}
          max={maxStakeFor('win-session', context.availablePulsos, stakes.saved)}
          onToggle={() => onToggle('win-session')}
          locked={locked}
          onSelect={onSelect}
          onSave={onSave}
        />
        {/* Without configured thresholds the server offers no "at least X": the card is left out. */}
        {context.atLeastTiers.length > 0 && (
          <AtLeastCard
            tiers={context.atLeastTiers}
            presets={context.stakePresets}
            savedAmount={stakes.saved['at-least']}
            open={stakes.openCard === 'at-least'}
            draft={stakes.draft}
            threshold={effectiveThreshold(stakes.draftThreshold, context.atLeastTiers)}
            max={maxStakeFor('at-least', context.availablePulsos, stakes.saved)}
            onToggle={() => onToggle('at-least')}
            locked={locked}
            onSelect={onSelect}
            onSelectThreshold={onSelectThreshold}
            onSave={onSave}
          />
        )}
      </View>
    </>
  );
}

/** Static skeletons with the shape of the chip and the card (DS "Carga y error"). */
function SectionSkeleton() {
  const { colors, space, radius } = useTheme();
  return (
    <View accessible accessibilityLabel="Cargando tus pulsos disponibles" style={{ gap: space['space-4'] }}>
      <View
        style={{
          width: CHIP_SKELETON_WIDTH,
          height: CHIP_HEIGHT,
          borderRadius: radius['radius-pill'],
          backgroundColor: colors['surface-2'],
        }}
      />
      <View style={{ height: CARD_SKELETON_HEIGHT, borderRadius: radius['radius-lg'], backgroundColor: colors['surface-2'] }} />
    </View>
  );
}

const styles = StyleSheet.create({
  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  shrink: {
    flexShrink: 1,
  },
});
