import type { MatchEnd } from './match-end-source';

/**
 * Everything the end-of-match screen draws at one moment of the sequence. Built only from the
 * server's two balances, net and timings: the app animates between them, it decides nothing.
 */
export type MatchEndView = {
  /** Number in the center of the ring. */
  aura: number;
  /** Filled segments. */
  filled: number;
  /** Segments from this index up to `filled` are drawn as just gained (`brand-text`). */
  gainFrom: number | null;
  /** Center lit in `brand-soft` during the aura close. */
  centerLit: boolean;
  /** Aura close pulses started so far: 0 or 1 (one close, even across several auras). */
  closes: number;
  /** The result block is on screen. */
  blockVisible: boolean;
  /** Figure counted so far on the block. */
  shown: number;
  /** Count finished: gained segments are `brand`, the final lines show, the result is announced. */
  settled: boolean;
  /** An aura was completed: "Completaste tu Nª aura" replaces the progress lines. */
  completed: boolean;
  /** "Continuar" is on screen. */
  dock: boolean;
};

export type MatchEndFrame = { atMs: number; view: MatchEndView };

type SequenceInput = Pick<MatchEnd, 'net' | 'before' | 'after' | 'pulsosPerAura' | 'timings'>;

/** An aura was completed on the way up (the server sent a higher aura after). */
export const crossedAura = ({ before, after }: Pick<MatchEnd, 'before' | 'after'>): boolean => after.aura > before.aura;

/** The end state: what reduced motion shows at once and where the sequence lands. */
export function finalMatchEndView(input: SequenceInput): MatchEndView {
  const crossed = crossedAura(input);
  return {
    aura: input.after.aura,
    filled: input.after.progress,
    gainFrom: null,
    centerLit: false,
    closes: crossed ? 1 : 0,
    blockVisible: true,
    shown: input.net,
    settled: true,
    completed: crossed,
    dock: true,
  };
}

/** Time per step, shortened when a large net would make the count longer than the cap. */
const stepMs = (baseMs: number, steps: number, maxCountMs: number) =>
  steps > 0 ? Math.min(baseMs, maxCountMs / steps) : baseMs;

/**
 * The sequence of `animacion_fin_partida.html`, with the ring rules of H21 (N6, PO 23/11/2026):
 * - wait, then the block appears with a neutral "0";
 * - gain: one segment in `brand-text` and +1 on the block per step; on reaching a full ring a
 *   single aura close (center lit, one pulse, soft vibration), the number jumps to the final aura,
 *   the block jumps 25 per aura skipped in between (PO 25/11/2026), the ring empties and the rest
 *   fills segment by segment;
 * - loss: the block counts down; ring and number change at once when it ends, never in `coral`
 *   or red (PO 25/11/2026);
 * - then gained segments turn `brand` and the final lines show; "Continuar" appears last.
 * Frames are full snapshots in time order; the last one equals `finalMatchEndView`.
 */
export function buildMatchEndTimeline(input: SequenceInput): MatchEndFrame[] {
  const { net, before, after, pulsosPerAura, timings } = input;
  const frames: MatchEndFrame[] = [];
  let at = 0;
  let view: MatchEndView = {
    aura: before.aura,
    filled: before.progress,
    gainFrom: null,
    centerLit: false,
    closes: 0,
    blockVisible: false,
    shown: 0,
    settled: false,
    completed: false,
    dock: false,
  };
  const push = (changes: Partial<MatchEndView>) => {
    view = { ...view, ...changes };
    frames.push({ atMs: Math.round(at), view });
  };

  push({});
  at += timings.introMs;
  push({ blockVisible: true });
  at += timings.blockAppearMs;

  const crossed = crossedAura(input);
  if (net > 0) {
    const firstSteps = crossed ? pulsosPerAura - before.progress : Math.max(after.progress - before.progress, 0);
    const restSteps = crossed ? after.progress : 0;
    const step = stepMs(timings.gainStepMs, firstSteps + restSteps, timings.maxCountMs);

    for (let i = 1; i <= firstSteps; i += 1) {
      push({ filled: before.progress + i, gainFrom: before.progress, shown: view.shown + 1 });
      at += step;
    }
    if (crossed) {
      at += timings.closeHoldMs;
      push({ centerLit: true, closes: 1 });
      at += timings.pulseMs + timings.numberSwapMs;
      const skipped = after.aura - before.aura - 1;
      push({ aura: after.aura, shown: view.shown + skipped * pulsosPerAura });
      push({ filled: 0, gainFrom: null, centerLit: false });
      at += timings.emptyMs;
      for (let i = 1; i <= restSteps; i += 1) {
        push({ filled: i, gainFrom: 0, shown: view.shown + 1 });
        at += step;
      }
    }
  } else if (net < 0) {
    const steps = Math.abs(net);
    const step = stepMs(timings.lossStepMs, steps, timings.maxCountMs);
    for (let i = 1; i <= steps; i += 1) {
      push({ shown: -i });
      at += step;
    }
    // No emptying animation: ring and number take the final balance at once.
    push({ aura: after.aura, filled: after.progress });
  }

  at += timings.settleMs;
  const end = finalMatchEndView(input);
  push({ ...end, dock: false });
  at += timings.dockDelayMs;
  push({ dock: true });
  return frames;
}
