import type { ConfidencePill } from '@/components/ds/confidence-control';
import {
  formatPillLabel,
  formatPulsos,
  isOtherAvailable,
  isPresetAvailable,
  type StakeSelection,
} from '@/features/topic-stakes/topic-stakes';

const OTHER_LABEL = 'Otro';

type AmountPillsOptions = {
  presets: readonly number[];
  /** Unsaved choice of the open card. */
  draft: StakeSelection;
  /** Pulsos this card may use: the bag minus what the other card keeps. */
  max: number;
  onSelect: (selection: StakeSelection) => void;
  /** Opens the "Otro" overlay. */
  onOther: () => void;
};

/**
 * Amount pills shared by both topic cards: the server presets (pills above the maximum are
 * disabled, R5) plus "Otro", which shows the typed number once chosen.
 */
export function buildAmountPills({ presets, draft, max, onSelect, onOther }: AmountPillsOptions): ConfidencePill[] {
  const otherAvailable = isOtherAvailable(max);
  return [
    ...presets.map((amount) => {
      const available = isPresetAvailable(amount, max);
      return {
        key: String(amount),
        label: String(amount),
        accessibilityLabel: formatPillLabel(amount, available),
        selected: !draft.custom && draft.amount === amount,
        disabled: !available,
        onPress: () => onSelect({ amount, custom: false }),
      };
    }),
    {
      key: 'other',
      label: draft.custom ? String(draft.amount) : OTHER_LABEL,
      accessibilityLabel: !otherAvailable
        ? `${OTHER_LABEL}, no disponible`
        : draft.custom
          ? `${OTHER_LABEL}, ${formatPulsos(draft.amount)}`
          : OTHER_LABEL,
      selected: draft.custom,
      disabled: !otherAvailable,
      onPress: onOther,
    },
  ];
}
