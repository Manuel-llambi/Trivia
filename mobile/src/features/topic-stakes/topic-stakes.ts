/**
 * Pure logic of the confidence in today's topic (H8 "Ganar la sesión", H9 "Acertar al menos
 * X de las 7"). Display previews only: nothing here moves Pulsos. The server sends the bag,
 * presets, factor, standing players and "at least X" tiers; it recalculates and validates
 * the stakes on "Jugar la sesión" (H10).
 */
import type { AtLeastTier, Hundredths, WinSessionContext } from './topic-stakes-source';

// ---------------------------------------------------------------------------
// Rules (mirror of `packages/rules`)
// ---------------------------------------------------------------------------
// These functions mirror `applyMultiplier`, `atLeastMultiplier` and `atLeastPayout`
// (src/topic.ts) and `winSessionMultiplier` (src/win-session.ts) of the shared rules engine.
// R2 asks the app to use that same module; Metro/Jest are not wired to import it yet, so keep
// the copies identical until they are. Only differences: `atLeastMultiplier` is exported here
// (the cell shows it) and the config is narrowed to the field these functions read.

/** Single rounding rule for every multiplied payout: floor, in integer math. */
export function applyMultiplier(stake: number, multiplier: Hundredths): number {
  return Math.floor((stake * multiplier) / 100);
}

/** factor × standing players at opening (0.9 × 6 → 540). Same for everyone that day. */
export function winSessionMultiplier({ factor, standingAtOpen }: WinSessionContext): Hundredths {
  return factor * standingAtOpen;
}

/** The part of the rules config the "at least X" functions read. */
export type AtLeastConfig = { readonly atLeastTiers: readonly AtLeastTier[] };

export function atLeastMultiplier(threshold: number, config: AtLeastConfig): Hundredths {
  const tier = config.atLeastTiers.find((t) => t.threshold === threshold);
  if (!tier) throw new Error(`No "at least" tier configured for threshold ${threshold}`);
  return tier.multiplier;
}

/** Total paid when the threshold is reached, stake included. Used for previews too. */
export function atLeastPayout(stake: number, threshold: number, config: AtLeastConfig): number {
  return applyMultiplier(stake, atLeastMultiplier(threshold, config));
}

export type StakePreview = {
  /** Net gain if it wins: total minus the stake. */
  gain: number;
  /** Total paid, stake included ("Cobrás N total"). */
  total: number;
};

/** "Si acertás" preview. Null with stake 0: the cell is hidden (R3). */
export function winSessionPreview(stake: number, context: WinSessionContext): StakePreview | null {
  if (stake <= 0) return null;
  const total = applyMultiplier(stake, winSessionMultiplier(context));
  return { gain: total - stake, total };
}

/** "Si acertás {X}" preview. Null with stake 0: the cell is hidden (R3). */
export function atLeastPreview(stake: number, threshold: number, config: AtLeastConfig): StakePreview | null {
  if (stake <= 0) return null;
  const total = atLeastPayout(stake, threshold, config);
  return { gain: total - stake, total };
}

// ---------------------------------------------------------------------------
// "At least X" threshold
// ---------------------------------------------------------------------------

/** Threshold chosen when nothing was picked yet: the lowest configured one (MVP: 4). */
export function defaultThreshold(tiers: readonly AtLeastTier[]): number {
  return Math.min(...tiers.map((t) => t.threshold));
}

/** The picked threshold if the server still offers it; the default otherwise. */
export function effectiveThreshold(picked: number | null, tiers: readonly AtLeastTier[]): number {
  return picked !== null && tiers.some((t) => t.threshold === picked) ? picked : defaultThreshold(tiers);
}

// ---------------------------------------------------------------------------
// Stakes on the two topic cards
// ---------------------------------------------------------------------------

export type TopicCardId = 'win-session' | 'at-least';

/** Amounts kept with "Guardar". Not reserved yet: that happens on "Jugar la sesión" (H10). */
export type SavedStakes = Record<TopicCardId, number>;

export const NO_STAKES: SavedStakes = { 'win-session': 0, 'at-least': 0 };

/** Available chip: the bag minus what both cards keep. Never below 0. */
export function remainingPulsos(available: number, saved: SavedStakes): number {
  return Math.max(0, available - saved['win-session'] - saved['at-least']);
}

/** Maximum for one card: the bag minus what the other card keeps (no per-card cap). */
export function maxStakeFor(card: TopicCardId, available: number, saved: SavedStakes): number {
  const other: TopicCardId = card === 'win-session' ? 'at-least' : 'win-session';
  return Math.max(0, available - saved[other]);
}

/** A pill above the maximum is disabled (R5); 0 is always available. */
export function isPresetAvailable(amount: number, max: number): boolean {
  return amount <= max;
}

/** "Otro" needs something to choose besides 0. */
export function isOtherAvailable(max: number): boolean {
  return max > 0;
}

/** Keeps only digits; a value above the maximum is replaced by the maximum (no red). */
export function sanitizeOtherInput(text: string, max: number): string {
  const digits = text.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
  if (digits === '') return '';
  return Number(digits) > max ? String(max) : digits;
}

/** Amount of the "Otro" field: empty means 0. */
export function parseOtherInput(text: string, max: number): number {
  const clean = sanitizeOtherInput(text, max);
  return clean === '' ? 0 : Number(clean);
}

/** Pill selection inside an open card. `custom` = chosen through "Otro". */
export type StakeSelection = { amount: number; custom: boolean };

/** Selection shown when a card opens on a kept amount. */
export function selectionFor(amount: number, presets: readonly number[]): StakeSelection {
  return { amount, custom: !presets.includes(amount) };
}

/** Result of the "Otro" overlay: empty or 0 goes back to the 0 pill. */
export function selectionFromOther(amount: number): StakeSelection {
  return amount > 0 ? { amount, custom: true } : { amount: 0, custom: false };
}

export type StakesState = {
  /** Only one card open at a time. */
  openCard: TopicCardId | null;
  saved: SavedStakes;
  /** Unsaved pill choice of the open card. */
  draft: StakeSelection;
  /** Threshold of "Acertar al menos X" kept with "Guardar". Null: the default one. */
  savedThreshold: number | null;
  /** Unsaved threshold while that card is open. Null: the default one. */
  draftThreshold: number | null;
};

export const INITIAL_STAKES_STATE: StakesState = {
  openCard: null,
  saved: NO_STAKES,
  draft: { amount: 0, custom: false },
  savedThreshold: null,
  draftThreshold: null,
};

/**
 * Tapping a card opens it (closing the other) or closes it. Closing without "Guardar"
 * drops the draft; the kept amount stays.
 */
export function toggleCard(state: StakesState, card: TopicCardId, presets: readonly number[]): StakesState {
  if (state.openCard === card) {
    return { ...state, openCard: null, draft: INITIAL_STAKES_STATE.draft, draftThreshold: null };
  }
  return {
    ...state,
    openCard: card,
    draft: selectionFor(state.saved[card], presets),
    draftThreshold: card === 'at-least' ? state.savedThreshold : null,
  };
}

export function selectDraft(state: StakesState, selection: StakeSelection): StakesState {
  return state.openCard ? { ...state, draft: selection } : state;
}

/** Threshold pill of "Acertar al menos X"; ignored unless that card is open. */
export function selectThreshold(state: StakesState, threshold: number): StakesState {
  return state.openCard === 'at-least' ? { ...state, draftThreshold: threshold } : state;
}

/**
 * "Guardar": keeps the draft (bounded by the card maximum) and closes the card. On
 * "Acertar al menos X" it also keeps the threshold, even with 0 (whether H10 sends a
 * threshold with 0 is still open).
 */
export function saveDraft(state: StakesState, available: number): StakesState {
  const card = state.openCard;
  if (!card) return state;
  const amount = Math.min(state.draft.amount, maxStakeFor(card, available, state.saved));
  return {
    openCard: null,
    saved: { ...state.saved, [card]: amount },
    draft: INITIAL_STAKES_STATE.draft,
    savedThreshold: card === 'at-least' ? state.draftThreshold : state.savedThreshold,
    draftThreshold: null,
  };
}

/**
 * Closes the open card and drops its unsaved draft (H10: "Jugar la sesión" confirms only
 * what was kept with "Guardar"; provisional, the story does not say).
 */
export function closeOpenCard(state: StakesState): StakesState {
  if (!state.openCard) return state;
  return { ...state, openCard: null, draft: INITIAL_STAKES_STATE.draft, draftThreshold: null };
}

/**
 * Bounds the kept amounts to a new bag sent by the server (H10: it rejected a total above
 * the bag). "Ganar la sesión" keeps its amount first, "al menos X" gets what is left
 * (provisional order). Display state only: the server validates again on the next try.
 */
export function clampSavedStakes(saved: SavedStakes, available: number): SavedStakes {
  const bag = Math.max(0, available);
  const winSession = Math.min(saved['win-session'], bag);
  return { 'win-session': winSession, 'at-least': Math.min(saved['at-least'], bag - winSession) };
}

// ---------------------------------------------------------------------------
// Copy
// ---------------------------------------------------------------------------

/** "1 pulso", "5 pulsos". */
export function formatPulsos(amount: number): string {
  return amount === 1 ? '1 pulso' : `${amount} pulsos`;
}

/** Chip of a closed card: "Sin pulsos" or the kept amount. */
export function formatStakeChip(amount: number): string {
  return amount > 0 ? formatPulsos(amount) : 'Sin pulsos';
}

/** "62 pulsos disponibles", "1 pulso disponible". */
export function formatAvailable(amount: number): string {
  return amount === 1 ? '1 pulso disponible' : `${amount} pulsos disponibles`;
}

/** Hundredths as a multiplier: 540 → "×5,4", 180 → "×1,8", 900 → "×9". */
export function formatMultiplier(multiplier: Hundredths): string {
  const whole = Math.floor(multiplier / 100);
  const decimals = String(multiplier % 100).padStart(2, '0').replace(/0+$/, '');
  return decimals ? `×${whole},${decimals}` : `×${whole}`;
}

/** "Acertá más que el resto hoy. Paga ×5,4 con 6 jugadores." */
export function formatWinSessionDescription(context: WinSessionContext): string {
  const players = context.standingAtOpen === 1 ? '1 jugador' : `${context.standingAtOpen} jugadores`;
  return `Acertá más que el resto hoy. Paga ${formatMultiplier(winSessionMultiplier(context))} con ${players}.`;
}

/** Gain with its sign: "+22 pulsos", "+1 pulso". */
export function formatGain(gain: number): string {
  if (gain > 0) return `+${formatPulsos(gain)}`;
  if (gain < 0) return `-${formatPulsos(-gain)}`;
  return formatPulsos(0);
}

/** "Cobrás 27 total". */
export function formatTotal(total: number): string {
  return `Cobrás ${total} total`;
}

/** "Si acertás 6 · (×4)": title of the "at least X" cell (shown in `label`, uppercase). */
export function formatAtLeastPreviewLabel(threshold: number, multiplier: Hundredths): string {
  return `Si acertás ${threshold} · (${formatMultiplier(multiplier)})`;
}

/** Spoken multiplier: 400 → "por 4", 130 → "por 1,3" (the "×" sign is not read well). */
export function formatSpokenMultiplier(multiplier: Hundredths): string {
  return formatMultiplier(multiplier).replace('×', 'por ');
}

/**
 * Live announcement of "Acertar al menos X" when the threshold or the amount changes:
 * "Si acertás al menos 6, paga por 4: más 15 pulsos. Cobrás 20 en total."
 */
export function formatAtLeastAnnouncement(
  threshold: number,
  multiplier: Hundredths,
  preview: StakePreview | null,
): string {
  const head = `Si acertás al menos ${threshold}, paga ${formatSpokenMultiplier(multiplier)}`;
  if (!preview) return `${head}. Sin pulsos.`;
  const gain = preview.gain >= 0 ? `más ${formatPulsos(preview.gain)}` : `menos ${formatPulsos(-preview.gain)}`;
  return `${head}: ${gain}. Cobrás ${preview.total} en total.`;
}

/** Accessible name of a threshold pill: "Al menos 6 de 7, paga por 4". */
export function formatThresholdPillLabel(threshold: number, multiplier: Hundredths): string {
  return `Al menos ${threshold} de 7, paga ${formatSpokenMultiplier(multiplier)}`;
}

/** Live announcement when the amount changes. */
export function formatPreviewAnnouncement(preview: StakePreview | null): string {
  if (!preview) return 'Sin pulsos';
  const gain = preview.gain >= 0 ? `más ${formatPulsos(preview.gain)}` : `menos ${formatPulsos(-preview.gain)}`;
  return `Si acertás, ${gain}. Cobrás ${preview.total} en total.`;
}

/** Help of the "Otro" overlay: "Podés arriesgar hasta 62 pulsos". */
export function formatOtherHelp(max: number): string {
  return `Podés arriesgar hasta ${formatPulsos(max)}`;
}

/** Accessible name of an amount pill. */
export function formatPillLabel(amount: number, available: boolean): string {
  return available ? formatPulsos(amount) : `${formatPulsos(amount)}, no disponible`;
}
