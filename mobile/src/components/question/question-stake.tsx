import { useState } from 'react';

import { ConfidenceControl } from '@/components/ds/confidence-control';
import { buildAmountPills } from '@/components/topic-stakes/amount-pills';
import { OtherAmountOverlay } from '@/components/topic-stakes/other-amount-overlay';
import { formatOutcome, formatStakeAnnouncement, questionPreview } from '@/features/question/question';
import { selectionFromOther, type StakeSelection } from '@/features/topic-stakes/topic-stakes';

type QuestionStakeProps = {
  presets: readonly number[];
  selection: StakeSelection;
  /** Bag minus the topic reservations: the maximum of "Otro"; pills above it are disabled. */
  available: number;
  /** Sending or settled: the amount can no longer change. */
  locked: boolean;
  onSelect: (selection: StakeSelection) => void;
};

/**
 * Per-question confidence (H11): "Elegí cuántos pulsos arriesgás" with the amount pills of the
 * topic cards (0, 1, 5, 10 and "Otro", same "Otro" `Overlay`) and the two cells, always
 * visible. The "Si errás" cell is what is at stake. The cells are a display preview; the
 * server settles the answer.
 */
export function QuestionStake({ presets, selection, available, locked, onSelect }: QuestionStakeProps) {
  const [otherOpen, setOtherOpen] = useState(false);
  const preview = questionPreview(selection.amount);
  const pills = buildAmountPills({
    presets,
    draft: selection,
    max: available,
    onSelect,
    onOther: () => setOtherOpen(true),
  });

  return (
    <>
      <ConfidenceControl
        variant="question"
        pills={pills}
        pillsLabel="Elegí cuántos pulsos arriesgás"
        outcomes={[
          { label: 'Si acertás', ...formatOutcome(preview.ifCorrect) },
          { label: 'Si errás', ...formatOutcome(preview.ifWrong) },
        ]}
        announcement={formatStakeAnnouncement(selection.amount)}
        locked={locked}
      />
      <OtherAmountOverlay
        visible={otherOpen && !locked}
        max={available}
        initialAmount={selection.custom ? selection.amount : 0}
        onCancel={() => setOtherOpen(false)}
        onSave={(amount) => {
          setOtherOpen(false);
          onSelect(selectionFromOther(amount));
        }}
      />
    </>
  );
}
