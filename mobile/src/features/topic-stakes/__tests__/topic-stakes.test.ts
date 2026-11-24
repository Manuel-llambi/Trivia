import { describe, expect, it } from '@jest/globals';

import {
  applyMultiplier,
  clampSavedStakes,
  closeOpenCard,
  atLeastMultiplier,
  atLeastPayout,
  atLeastPreview,
  defaultThreshold,
  effectiveThreshold,
  formatAtLeastAnnouncement,
  formatAtLeastPreviewLabel,
  formatThresholdPillLabel,
  selectThreshold,
  formatAvailable,
  formatGain,
  formatMultiplier,
  formatOtherHelp,
  formatPillLabel,
  formatPreviewAnnouncement,
  formatStakeChip,
  formatTotal,
  formatWinSessionDescription,
  INITIAL_STAKES_STATE,
  isOtherAvailable,
  isPresetAvailable,
  maxStakeFor,
  NO_STAKES,
  parseOtherInput,
  remainingPulsos,
  sanitizeOtherInput,
  saveDraft,
  selectDraft,
  selectionFor,
  selectionFromOther,
  toggleCard,
  winSessionMultiplier,
  winSessionPreview,
  type StakesState,
} from '../topic-stakes';

const PRESETS = [0, 1, 5, 10];
const SIX = { standingAtOpen: 6, factor: 90 };
const TWO = { standingAtOpen: 2, factor: 90 };
const TIERS = [
  { threshold: 4, multiplier: 130 },
  { threshold: 5, multiplier: 200 },
  { threshold: 6, multiplier: 400 },
  { threshold: 7, multiplier: 800 },
];
const MVP = { atLeastTiers: TIERS };

describe('win session preview (mirror of packages/rules)', () => {
  it('multiplies the factor by the standing players', () => {
    expect(winSessionMultiplier(SIX)).toBe(540);
    expect(winSessionMultiplier(TWO)).toBe(180);
  });

  it('pays 27 total (+22) for 5 pulsos with 6 players', () => {
    expect(winSessionPreview(5, SIX)).toEqual({ gain: 22, total: 27 });
  });

  it('pays 9 total (+4) for 5 pulsos with 2 players', () => {
    expect(winSessionPreview(5, TWO)).toEqual({ gain: 4, total: 9 });
  });

  it('rounds down in integer math', () => {
    expect(applyMultiplier(1, 540)).toBe(5);
    expect(applyMultiplier(3, 270)).toBe(8);
    expect(applyMultiplier(1, 180)).toBe(1);
  });

  it('hides the preview with stake 0', () => {
    expect(winSessionPreview(0, SIX)).toBeNull();
  });
});

describe('available pulsos and maximum per card', () => {
  it('subtracts both kept amounts from the bag', () => {
    expect(remainingPulsos(62, NO_STAKES)).toBe(62);
    expect(remainingPulsos(62, { 'win-session': 5, 'at-least': 0 })).toBe(57);
    expect(remainingPulsos(62, { 'win-session': 5, 'at-least': 10 })).toBe(47);
  });

  it('never goes below 0', () => {
    expect(remainingPulsos(3, { 'win-session': 5, 'at-least': 0 })).toBe(0);
  });

  it('lets a card use everything except what the other card keeps', () => {
    const saved = { 'win-session': 5, 'at-least': 10 };
    expect(maxStakeFor('win-session', 62, saved)).toBe(52);
    expect(maxStakeFor('at-least', 62, saved)).toBe(57);
  });

  it('disables pills above the maximum but keeps 0', () => {
    expect(isPresetAvailable(10, 7)).toBe(false);
    expect(isPresetAvailable(5, 7)).toBe(true);
    expect(isPresetAvailable(0, 0)).toBe(true);
    expect(isOtherAvailable(0)).toBe(false);
    expect(isOtherAvailable(1)).toBe(true);
  });
});

describe('"Otro" input', () => {
  it('keeps only digits and drops leading zeros', () => {
    expect(sanitizeOtherInput('a1,2', 62)).toBe('12');
    expect(sanitizeOtherInput('007', 62)).toBe('7');
    expect(sanitizeOtherInput('0', 62)).toBe('0');
    expect(sanitizeOtherInput('', 62)).toBe('');
  });

  it('replaces a value above the maximum with the maximum', () => {
    expect(sanitizeOtherInput('100', 62)).toBe('62');
    expect(parseOtherInput('100', 62)).toBe(62);
  });

  it('reads empty as 0', () => {
    expect(parseOtherInput('', 62)).toBe(0);
  });

  it('goes back to the 0 pill with empty or 0', () => {
    expect(selectionFromOther(0)).toEqual({ amount: 0, custom: false });
    expect(selectionFromOther(25)).toEqual({ amount: 25, custom: true });
  });

  it('marks a kept amount outside the presets as "Otro"', () => {
    expect(selectionFor(5, PRESETS)).toEqual({ amount: 5, custom: false });
    expect(selectionFor(25, PRESETS)).toEqual({ amount: 25, custom: true });
  });
});

describe('card state', () => {
  it('opens one card at a time on the kept amount', () => {
    const kept = { ...INITIAL_STAKES_STATE, saved: { 'win-session': 25, 'at-least': 0 } };
    const opened = toggleCard(kept, 'win-session', PRESETS);
    expect(opened.openCard).toBe('win-session');
    expect(opened.draft).toEqual({ amount: 25, custom: true });
    expect(toggleCard(opened, 'at-least', PRESETS).openCard).toBe('at-least');
  });

  it('closing without saving drops the draft and keeps the saved amount', () => {
    let state = toggleCard(INITIAL_STAKES_STATE, 'win-session', PRESETS);
    state = selectDraft(state, { amount: 10, custom: false });
    state = toggleCard(state, 'win-session', PRESETS);
    expect(state.openCard).toBeNull();
    expect(state.saved['win-session']).toBe(0);
  });

  it('"Guardar" keeps the amount, closes the card and lowers the chip', () => {
    let state = toggleCard(INITIAL_STAKES_STATE, 'win-session', PRESETS);
    state = selectDraft(state, { amount: 5, custom: false });
    state = saveDraft(state, 62);
    expect(state.openCard).toBeNull();
    expect(state.saved['win-session']).toBe(5);
    expect(remainingPulsos(62, state.saved)).toBe(57);
  });

  it('saving 0 brings the chip back', () => {
    let state = { ...INITIAL_STAKES_STATE, saved: { 'win-session': 5, 'at-least': 0 } };
    state = toggleCard(state, 'win-session', PRESETS);
    state = saveDraft(selectDraft(state, { amount: 0, custom: false }), 62);
    expect(remainingPulsos(62, state.saved)).toBe(62);
  });

  it('never keeps more than the card maximum', () => {
    let state = { ...INITIAL_STAKES_STATE, saved: { 'win-session': 0, 'at-least': 60 } };
    state = toggleCard(state, 'win-session', PRESETS);
    state = saveDraft(selectDraft(state, { amount: 10, custom: false }), 62);
    expect(state.saved['win-session']).toBe(2);
  });

  it('ignores a selection with no open card', () => {
    expect(selectDraft(INITIAL_STAKES_STATE, { amount: 5, custom: false })).toBe(INITIAL_STAKES_STATE);
  });
});

describe('copy', () => {
  it('formats multipliers with a decimal comma', () => {
    expect(formatMultiplier(540)).toBe('×5,4');
    expect(formatMultiplier(180)).toBe('×1,8');
    expect(formatMultiplier(900)).toBe('×9');
    expect(formatMultiplier(1080)).toBe('×10,8');
    expect(formatMultiplier(125)).toBe('×1,25');
  });

  it('describes the card with the multiplier and the players', () => {
    expect(formatWinSessionDescription(SIX)).toBe('Acertá más que el resto hoy. Paga ×5,4 con 6 jugadores.');
    expect(formatWinSessionDescription(TWO)).toBe('Acertá más que el resto hoy. Paga ×1,8 con 2 jugadores.');
  });

  it('uses the singular for 1 pulso', () => {
    expect(formatStakeChip(0)).toBe('Sin pulsos');
    expect(formatStakeChip(1)).toBe('1 pulso');
    expect(formatStakeChip(5)).toBe('5 pulsos');
    expect(formatAvailable(62)).toBe('62 pulsos disponibles');
    expect(formatAvailable(1)).toBe('1 pulso disponible');
    expect(formatOtherHelp(62)).toBe('Podés arriesgar hasta 62 pulsos');
    expect(formatOtherHelp(1)).toBe('Podés arriesgar hasta 1 pulso');
  });

  it('shows the gain with its sign and the total', () => {
    expect(formatGain(22)).toBe('+22 pulsos');
    expect(formatGain(1)).toBe('+1 pulso');
    expect(formatTotal(27)).toBe('Cobrás 27 total');
  });

  it('announces the new preview', () => {
    expect(formatPreviewAnnouncement({ gain: 22, total: 27 })).toBe('Si acertás, más 22 pulsos. Cobrás 27 en total.');
    expect(formatPreviewAnnouncement(null)).toBe('Sin pulsos');
  });

  it('names disabled pills as not available', () => {
    expect(formatPillLabel(10, false)).toBe('10 pulsos, no disponible');
    expect(formatPillLabel(5, true)).toBe('5 pulsos');
  });
});

describe('"at least X" preview (mirror of packages/rules)', () => {
  it('pays 20 total (+15) for 5 pulsos at 6 or more (×4)', () => {
    expect(atLeastMultiplier(6, MVP)).toBe(400);
    expect(atLeastPreview(5, 6, MVP)).toEqual({ gain: 15, total: 20 });
  });

  it('pays the configured total for every threshold', () => {
    expect(atLeastPayout(10, 4, MVP)).toBe(13);
    expect(atLeastPayout(10, 5, MVP)).toBe(20);
    expect(atLeastPayout(10, 7, MVP)).toBe(80);
  });

  it('rounds down: 5 × 1,3 = 6,5 → 6', () => {
    expect(atLeastPreview(5, 4, MVP)).toEqual({ gain: 1, total: 6 });
  });

  it('can round the gain down to 0 (1 pulso at ×1,3)', () => {
    expect(atLeastPreview(1, 4, MVP)).toEqual({ gain: 0, total: 1 });
  });

  it('hides the preview with stake 0', () => {
    expect(atLeastPreview(0, 6, MVP)).toBeNull();
  });

  it('throws on a threshold that is not configured', () => {
    expect(() => atLeastPayout(5, 3, MVP)).toThrow();
  });
});

describe('"at least X" threshold', () => {
  it('defaults to the lowest configured threshold', () => {
    expect(defaultThreshold(TIERS)).toBe(4);
    expect(defaultThreshold([{ threshold: 6, multiplier: 300 }, { threshold: 5, multiplier: 150 }])).toBe(5);
  });

  it('falls back to the default when nothing was picked or the server no longer offers it', () => {
    expect(effectiveThreshold(null, TIERS)).toBe(4);
    expect(effectiveThreshold(6, TIERS)).toBe(6);
    expect(effectiveThreshold(3, TIERS)).toBe(4);
  });

  it('only changes the threshold while that card is open', () => {
    expect(selectThreshold(INITIAL_STAKES_STATE, 6)).toBe(INITIAL_STAKES_STATE);
    const winOpen = toggleCard(INITIAL_STAKES_STATE, 'win-session', PRESETS);
    expect(selectThreshold(winOpen, 6)).toBe(winOpen);
    const atLeastOpen = toggleCard(INITIAL_STAKES_STATE, 'at-least', PRESETS);
    expect(selectThreshold(atLeastOpen, 6).draftThreshold).toBe(6);
  });

  it('"Guardar" keeps the threshold and the amount; reopening shows both', () => {
    let state = toggleCard(INITIAL_STAKES_STATE, 'at-least', PRESETS);
    state = selectThreshold(selectDraft(state, { amount: 5, custom: false }), 6);
    state = saveDraft(state, 62);
    expect(state.saved['at-least']).toBe(5);
    expect(state.savedThreshold).toBe(6);
    state = toggleCard(state, 'at-least', PRESETS);
    expect(state.draftThreshold).toBe(6);
    expect(state.draft).toEqual({ amount: 5, custom: false });
  });

  it('closing without saving drops the threshold change', () => {
    let state = toggleCard(INITIAL_STAKES_STATE, 'at-least', PRESETS);
    state = toggleCard(selectThreshold(state, 7), 'at-least', PRESETS);
    expect(state.savedThreshold).toBeNull();
    expect(toggleCard(state, 'at-least', PRESETS).draftThreshold).toBeNull();
  });

  it('saving the other card keeps the threshold', () => {
    let state: StakesState = { ...INITIAL_STAKES_STATE, savedThreshold: 6 };
    state = saveDraft(selectDraft(toggleCard(state, 'win-session', PRESETS), { amount: 5, custom: false }), 62);
    expect(state.savedThreshold).toBe(6);
  });
});

describe('both cards share the bag', () => {
  it('each card is limited by what the other keeps, both ways', () => {
    let state = toggleCard(INITIAL_STAKES_STATE, 'win-session', PRESETS);
    state = saveDraft(selectDraft(state, { amount: 50, custom: true }), 62);
    expect(maxStakeFor('at-least', 62, state.saved)).toBe(12);
    state = toggleCard(state, 'at-least', PRESETS);
    state = saveDraft(selectDraft(state, { amount: 30, custom: true }), 62);
    expect(state.saved['at-least']).toBe(12);
    expect(remainingPulsos(62, state.saved)).toBe(0);
    expect(maxStakeFor('win-session', 62, state.saved)).toBe(50);
  });
});

describe('"at least X" copy', () => {
  it('titles the cell with the threshold and the multiplier', () => {
    expect(formatAtLeastPreviewLabel(6, 400)).toBe('Si acertás 6 · (×4)');
    expect(formatAtLeastPreviewLabel(4, 130)).toBe('Si acertás 4 · (×1,3)');
  });

  it('announces threshold, multiplier, gain and total', () => {
    expect(formatAtLeastAnnouncement(6, 400, { gain: 15, total: 20 })).toBe(
      'Si acertás al menos 6, paga por 4: más 15 pulsos. Cobrás 20 en total.',
    );
    expect(formatAtLeastAnnouncement(4, 130, null)).toBe('Si acertás al menos 4, paga por 1,3. Sin pulsos.');
  });

  it('names the threshold pills', () => {
    expect(formatThresholdPillLabel(6, 400)).toBe('Al menos 6 de 7, paga por 4');
  });
});

describe('"Jugar la sesión" (H10)', () => {
  const presets = [0, 1, 5, 10];

  it('closes an open card and drops its unsaved draft, keeping what was saved', () => {
    let state: StakesState = toggleCard(INITIAL_STAKES_STATE, 'win-session', presets);
    state = saveDraft(selectDraft(state, { amount: 5, custom: false }), 62);
    state = toggleCard(state, 'at-least', presets);
    state = selectThreshold(selectDraft(state, { amount: 10, custom: false }), 7);
    const closed = closeOpenCard(state);
    expect(closed.openCard).toBeNull();
    expect(closed.saved).toEqual({ 'win-session': 5, 'at-least': 0 });
    expect(closed.draftThreshold).toBeNull();
    expect(closed.savedThreshold).toBeNull();
  });

  it('leaves the state alone when no card is open', () => {
    expect(closeOpenCard(INITIAL_STAKES_STATE)).toBe(INITIAL_STAKES_STATE);
  });

  it('bounds the kept amounts to the bag the server sends', () => {
    expect(clampSavedStakes({ 'win-session': 5, 'at-least': 5 }, 7)).toEqual({ 'win-session': 5, 'at-least': 2 });
    expect(clampSavedStakes({ 'win-session': 10, 'at-least': 5 }, 3)).toEqual({ 'win-session': 3, 'at-least': 0 });
    expect(clampSavedStakes({ 'win-session': 1, 'at-least': 1 }, 62)).toEqual({ 'win-session': 1, 'at-least': 1 });
    expect(clampSavedStakes({ 'win-session': 1, 'at-least': 1 }, -4)).toEqual(NO_STAKES);
  });
});
