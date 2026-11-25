import type { AuraBalance, MatchEnd } from './match-end-source';

/**
 * Everything the end-of-match screen draws at one moment of the sequence. Built only from the
 * server's two balances, net, prize and timings: the app animates between them, it decides nothing.
 */
export type MatchEndView = {
  /** Number in the center of the ring. */
  aura: number;
  /** Filled segments. */
  filled: number;
  /** Segments from this index up to `filled` are drawn as just gained (`brand-text`). */
  gainFrom: number | null;
  /** Center lit in `brand-soft` during the aura close (fades in and out, H21). */
  centerLit: boolean;
  /**
   * Draw-in time of a segment that gets filled in this frame (the step of the count, H21:
   * `animacion_cierre_aura.html` draws each segment in 90 ms). 0: segments appear at once.
   */
  fillMs: number;
  /** The number fades out before it jumps to the final aura and fades back in after (H21). */
  numberFading: boolean;
  /**
   * The full ring drains after the aura close: segments retract one by one, from the last to the
   * first (H21). Drawn over an already empty ring, in the colors it had (`gainFrom`).
   */
  draining: boolean;
  /** Aura close pulses started so far: 0 or 1 (one close, even across several auras). */
  closes: number;
  /** The result block is on screen. */
  blockVisible: boolean;
  /** Figure counted so far on the block (never beyond the net: the prize is not in it). */
  shown: number;
  /** Count finished: gained segments are `brand`, the final lines show, the result is announced. */
  settled: boolean;
  /** An aura was completed: "Completaste tu Nª aura" replaces the progress lines. */
  completed: boolean;
  /** The prize block is on screen (H20). */
  prizeVisible: boolean;
  /** The achievements block is on screen (H20). */
  achievementsVisible: boolean;
  /** "Continuar" is on screen. */
  dock: boolean;
};

export type MatchEndFrame = { atMs: number; view: MatchEndView };

type SequenceInput = Pick<MatchEnd, 'net' | 'before' | 'after' | 'pulsosPerAura' | 'timings'> &
  Partial<Pick<MatchEnd, 'prize' | 'prizeIncludedInBalance' | 'achievements'>>;

/** An aura was completed on the way up (the server sent a higher aura after). */
export const crossedAura = ({ before, after }: Pick<MatchEnd, 'before' | 'after'>): boolean => after.aura > before.aura;

/** The server sent at least one achievement. */
export const hasAchievements = (achievements: MatchEnd['achievements'] | undefined): boolean =>
  !!achievements &&
  (achievements.bestDay !== null || achievements.biggestRisk !== null || achievements.correctAnswers !== null);

/** The ring has to move up (gain, or a prize larger than the loss). Compares server values only. */
const ringGoesUp = (before: AuraBalance, after: AuraBalance) =>
  after.aura > before.aura || (after.aura === before.aura && after.progress > before.progress);

/** The end state: what reduced motion shows at once and where the sequence lands. */
export function finalMatchEndView(input: SequenceInput): MatchEndView {
  const crossed = crossedAura(input);
  return {
    aura: input.after.aura,
    filled: input.after.progress,
    gainFrom: null,
    centerLit: false,
    fillMs: 0,
    numberFading: false,
    draining: false,
    closes: crossed ? 1 : 0,
    blockVisible: true,
    shown: input.net,
    settled: true,
    completed: crossed,
    prizeVisible: !!input.prize,
    achievementsVisible: hasAchievements(input.achievements),
    dock: true,
  };
}

/**
 * The end state for an aura close that already played (H21: one close per balance change):
 * "Completaste tu Nª aura" stays, but no pulse or vibration is requested again.
 */
export function settledWithoutClose(input: SequenceInput): MatchEndView {
  return { ...finalMatchEndView(input), closes: 0 };
}

/** Time per step, shortened when a large net would make the count longer than the cap. */
const stepMs = (baseMs: number, steps: number, maxCountMs: number) =>
  steps > 0 ? Math.min(baseMs, maxCountMs / steps) : baseMs;

/**
 * The sequence of `animacion_fin_partida.html`, with the ring rules of H21 (N6, PO 23/11/2026)
 * and the prize of H20:
 * - wait, then the block appears with a neutral "0";
 * - gain: one segment in `brand-text` per step; the block counts +1 up to the net and stops there
 *   ("Ganaste +N" is the net without the prize, PO 25/11/2026); when the ring goes past the net,
 *   those segments are the prize and the prize block appears;
 * - on reaching a full ring a single aura close (H21: center lit, one pulse, soft vibration), the
 *   number fades and jumps to the final aura, the run jumps 25 per aura skipped in between (PO
 *   25/11/2026), the ring drains from the last segment to the first and the rest fills one by one;
 * - loss: the block counts down; then the ring and number change at once, never in `coral` or red
 *   (PO 25/11/2026); if a prize in the balance takes the ring up, the prize block appears and the
 *   ring fills up as a gain (provisional, pending PO);
 * - then gained segments turn `brand` and the final lines show (a prize outside the balance appears
 *   here); the achievements follow, and "Continuar" appears last.
 * Frames are full snapshots in time order; the last one equals `finalMatchEndView`.
 */
export function buildMatchEndTimeline(input: SequenceInput): MatchEndFrame[] {
  const { net, before, after, pulsosPerAura, timings } = input;
  const prizeInRing = !!input.prize && input.prizeIncludedInBalance === true;
  const frames: MatchEndFrame[] = [];
  let at = 0;
  let view: MatchEndView = {
    aura: before.aura,
    filled: before.progress,
    gainFrom: null,
    centerLit: false,
    fillMs: 0,
    numberFading: false,
    draining: false,
    closes: 0,
    blockVisible: false,
    shown: 0,
    settled: false,
    completed: false,
    prizeVisible: false,
    achievementsVisible: false,
    dock: false,
  };
  const push = (changes: Partial<MatchEndView>) => {
    view = { ...view, ...changes };
    frames.push({ atMs: Math.round(at), view });
  };

  /**
   * Fills the ring from `before` to `after`. `advanced` counts the Pulsos moved so far; the
   * block shows it up to `cap` (the net) and the prize appears once the ring goes past it.
   */
  const gainRun = (cap: number) => {
    const crossed = crossedAura(input);
    const firstSteps = crossed ? pulsosPerAura - before.progress : Math.max(after.progress - before.progress, 0);
    const restSteps = crossed ? after.progress : 0;
    const step = stepMs(timings.gainStepMs, firstSteps + restSteps, timings.maxCountMs);
    let advanced = 0;
    const counted = (): Partial<MatchEndView> => ({
      shown: cap >= 0 ? Math.min(advanced, cap) : view.shown,
      prizeVisible: view.prizeVisible || (prizeInRing && advanced > Math.max(cap, 0)),
    });

    for (let i = 1; i <= firstSteps; i += 1) {
      advanced += 1;
      push({ filled: before.progress + i, gainFrom: before.progress, fillMs: step, ...counted() });
      at += step;
    }
    if (!crossed) return;
    // H21 (`animacion_cierre_aura.html`): the full ring holds, the center lights up with a single
    // pulse and a soft vibration, the number fades out, jumps to the final aura and fades back in
    // while the ring drains; then the rest fills up.
    at += timings.closeHoldMs;
    push({ centerLit: true, closes: 1, fillMs: 0 });
    at += timings.pulseMs;
    push({ numberFading: true });
    at += timings.numberSwapMs;
    advanced += (after.aura - before.aura - 1) * pulsosPerAura;
    push({ aura: after.aura, numberFading: false, ...counted() });
    push({ filled: 0, centerLit: false, draining: true });
    at += timings.emptyMs;
    for (let i = 1; i <= restSteps; i += 1) {
      advanced += 1;
      push({ filled: i, gainFrom: 0, fillMs: step, draining: false, ...counted() });
      at += step;
    }
  };

  push({});
  at += timings.introMs;
  push({ blockVisible: true });
  at += timings.blockAppearMs;

  const up = ringGoesUp(before, after);
  if (net >= 0) {
    if (up) gainRun(net);
  } else {
    const steps = Math.abs(net);
    const step = stepMs(timings.lossStepMs, steps, timings.maxCountMs);
    for (let i = 1; i <= steps; i += 1) {
      push({ shown: -i });
      at += step;
    }
    if (up && prizeInRing) {
      // The prize is larger than the loss: it appears, then the ring goes up.
      push({ prizeVisible: true });
      gainRun(net);
    } else {
      // No emptying animation: ring and number take the final balance at once.
      push({ aura: after.aura, filled: after.progress, fillMs: 0 });
    }
  }

  at += timings.settleMs;
  const end = finalMatchEndView(input);
  push({ ...end, achievementsVisible: false, dock: false });
  if (end.achievementsVisible) {
    at += timings.extrasGapMs;
    push({ achievementsVisible: true });
  }
  at += timings.dockDelayMs;
  push({ dock: true });
  return frames;
}
