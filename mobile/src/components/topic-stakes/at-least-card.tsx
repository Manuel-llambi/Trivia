import { useState } from 'react';

import { Button } from '@/components/ds/button';
import { CheckIcon } from '@/components/ds/check-icon';
import { ConfidenceControl, type ConfidencePill } from '@/components/ds/confidence-control';
import { TopicBetCard } from '@/components/ds/topic-bet-card';
import {
  atLeastMultiplier,
  atLeastPreview,
  formatAtLeastAnnouncement,
  formatAtLeastPreviewLabel,
  formatGain,
  formatStakeChip,
  formatThresholdPillLabel,
  formatTotal,
  selectionFromOther,
  type StakeSelection,
} from '@/features/topic-stakes/topic-stakes';
import type { AtLeastTier } from '@/features/topic-stakes/topic-stakes-source';

import { buildAmountPills } from './amount-pills';
import { OtherAmountOverlay } from './other-amount-overlay';

const TITLE = 'Acertar al menos X de las 7';
const DESCRIPTION = 'Elegí cuántas preguntas creés que vas a acertar del tema de hoy.';
const THRESHOLDS_LABEL = 'Elegí cuántas preguntas vas a acertar';
const AMOUNTS_LABEL = 'Elegí cuántos pulsos arriesgás';

type AtLeastCardProps = {
  /** Thresholds the server allows (MVP: 4 to 7) with their total payout. */
  tiers: readonly AtLeastTier[];
  presets: readonly number[];
  /** Amount kept with "Guardar" (shown in the chip). */
  savedAmount: number;
  open: boolean;
  /** Unsaved amount while open. */
  draft: StakeSelection;
  /** Threshold shown while open (already resolved to a configured one). */
  threshold: number;
  /** Pulsos this card may use: the bag minus what the other card keeps. */
  max: number;
  onToggle: () => void;
  /** Read-only while "Jugar la sesión" is sending (H10). */
  locked?: boolean;
  onSelect: (selection: StakeSelection) => void;
  onSelectThreshold: (threshold: number) => void;
  onSave: () => void;
};

/**
 * "Acertar al menos X de las 7" (H9). Thresholds and multipliers come from the server; the
 * cell is a display preview with the shared rounding rule (5 × 1,3 = 6,5 → 6). Nothing is
 * sent here: the kept threshold and amount go to the server on "Jugar la sesión" (H10).
 */
export function AtLeastCard({
  tiers,
  presets,
  savedAmount,
  open,
  draft,
  threshold,
  max,
  onToggle,
  locked = false,
  onSelect,
  onSelectThreshold,
  onSave,
}: AtLeastCardProps) {
  const [otherOpen, setOtherOpen] = useState(false);
  const config = { atLeastTiers: tiers };
  const stakeLabel = formatStakeChip(savedAmount);
  const multiplier = atLeastMultiplier(threshold, config);
  const preview = atLeastPreview(draft.amount, threshold, config);

  const thresholdPills: ConfidencePill[] = tiers.map((tier) => ({
    key: String(tier.threshold),
    label: String(tier.threshold),
    accessibilityLabel: formatThresholdPillLabel(tier.threshold, tier.multiplier),
    selected: tier.threshold === threshold,
    disabled: false,
    onPress: () => onSelectThreshold(tier.threshold),
  }));
  const amountPills = buildAmountPills({ presets, draft, max, onSelect, onOther: () => setOtherOpen(true) });

  return (
    <TopicBetCard
      title={TITLE}
      description={DESCRIPTION}
      stakeLabel={stakeLabel}
      hasStake={savedAmount > 0}
      open={open}
      onToggle={onToggle}
      locked={locked}
      accessibilityLabel={`${TITLE}. ${DESCRIPTION} ${stakeLabel}.`}>
      <ConfidenceControl
        thresholds={{ label: THRESHOLDS_LABEL, pills: thresholdPills }}
        pillsLabel={AMOUNTS_LABEL}
        pills={amountPills}
        previewLabel={formatAtLeastPreviewLabel(threshold, multiplier)}
        preview={
          preview && { gain: formatGain(preview.gain), total: formatTotal(preview.total), neutral: preview.gain === 0 }
        }
        announcement={formatAtLeastAnnouncement(threshold, multiplier, preview)}
      />
      <Button label="Guardar" variant="neutral" leadingIcon={<CheckIcon />} onPress={onSave} />
      <OtherAmountOverlay
        visible={otherOpen}
        max={max}
        initialAmount={draft.custom ? draft.amount : 0}
        onCancel={() => setOtherOpen(false)}
        onSave={(amount) => {
          setOtherOpen(false);
          onSelect(selectionFromOther(amount));
        }}
      />
    </TopicBetCard>
  );
}
