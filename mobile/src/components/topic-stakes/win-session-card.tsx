import { useState } from 'react';

import { Button } from '@/components/ds/button';
import { CheckIcon } from '@/components/ds/check-icon';
import { ConfidenceControl } from '@/components/ds/confidence-control';
import { TopicBetCard } from '@/components/ds/topic-bet-card';
import {
  formatGain,
  formatPreviewAnnouncement,
  formatStakeChip,
  formatTotal,
  formatWinSessionDescription,
  selectionFromOther,
  winSessionPreview,
  type StakeSelection,
} from '@/features/topic-stakes/topic-stakes';
import type { WinSessionContext } from '@/features/topic-stakes/topic-stakes-source';

import { buildAmountPills } from './amount-pills';
import { OtherAmountOverlay } from './other-amount-overlay';

const TITLE = 'Ganar la sesión';

type WinSessionCardProps = {
  context: WinSessionContext;
  presets: readonly number[];
  /** Amount kept with "Guardar" (shown in the chip). */
  savedAmount: number;
  open: boolean;
  /** Unsaved choice while open. */
  draft: StakeSelection;
  /** Pulsos this card may use: the bag minus what the other card keeps. */
  max: number;
  onToggle: () => void;
  /** Read-only while "Jugar la sesión" is sending (H10). */
  locked?: boolean;
  onSelect: (selection: StakeSelection) => void;
  onSave: () => void;
};

/**
 * "Ganar la sesión" (H8). The multiplier and the players come from the server; the cell is a
 * display preview with the shared rounding rule. Nothing is sent here: the kept amount goes
 * to the server on "Jugar la sesión" (H10).
 */
export function WinSessionCard({
  context,
  presets,
  savedAmount,
  open,
  draft,
  max,
  onToggle,
  locked = false,
  onSelect,
  onSave,
}: WinSessionCardProps) {
  const [otherOpen, setOtherOpen] = useState(false);
  const description = formatWinSessionDescription(context);
  const stakeLabel = formatStakeChip(savedAmount);
  const preview = winSessionPreview(draft.amount, context);
  const pills = buildAmountPills({ presets, draft, max, onSelect, onOther: () => setOtherOpen(true) });

  return (
    <TopicBetCard
      title={TITLE}
      description={description}
      stakeLabel={stakeLabel}
      hasStake={savedAmount > 0}
      open={open}
      onToggle={onToggle}
      locked={locked}
      accessibilityLabel={`${TITLE}. ${description} ${stakeLabel}.`}>
      <ConfidenceControl
        pills={pills}
        preview={
          preview && { gain: formatGain(preview.gain), total: formatTotal(preview.total), neutral: preview.gain === 0 }
        }
        announcement={formatPreviewAnnouncement(preview)}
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
