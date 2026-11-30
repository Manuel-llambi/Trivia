import { Chip } from '@/components/ds/chip';
import { FAST_MODE_LABEL } from '@/features/home/match-card-format';

/**
 * H23 (PO 23/11/2026): "MODO RÁPIDO" on a quick match, visible to every player. Neutral chip
 * (`surface-2`, `label` in uppercase, `radius-pill`): never `coral`, `sun` or `brand`, since it
 * is not urgency, a reward or the main action. Render-only.
 */
export function FastModeChip() {
  return <Chip label={FAST_MODE_LABEL} tone="neutral" />;
}
