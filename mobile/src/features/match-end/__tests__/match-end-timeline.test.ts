import { describe, expect, it } from '@jest/globals';

import type { AuraBalance, MatchEndAchievements, MatchEndPrize } from '../match-end-source';
import { buildMatchEndTimeline, finalMatchEndView, settledWithoutClose, type MatchEndFrame } from '../match-end-timeline';
import { MOCK_MATCH_END_TIMINGS as TIMINGS } from '../mock-match-end-source';

const input = (net: number, before: AuraBalance, after: AuraBalance) => ({
  net,
  before,
  after,
  pulsosPerAura: 25,
  timings: TIMINGS,
});

const last = (frames: MatchEndFrame[]) => frames[frames.length - 1];
const pulses = (frames: MatchEndFrame[]) =>
  frames.filter((frame, i) => i > 0 && frame.view.closes > frames[i - 1].view.closes).length;

describe('start', () => {
  it('starts at the starting point with the block hidden, then shows a neutral 0', () => {
    const frames = buildMatchEndTimeline(input(6, { aura: 1, progress: 16 }, { aura: 1, progress: 22 }));
    expect(frames[0]).toMatchObject({ atMs: 0, view: { aura: 1, filled: 16, blockVisible: false, shown: 0 } });
    expect(frames[1]).toMatchObject({ atMs: 900, view: { blockVisible: true, shown: 0 } });
  });

  it('keeps frames in time order', () => {
    const frames = buildMatchEndTimeline(input(40, { aura: 1, progress: 20 }, { aura: 3, progress: 10 }));
    frames.forEach((frame, i) => {
      if (i > 0) expect(frame.atMs).toBeGreaterThanOrEqual(frames[i - 1].atMs);
    });
  });
});

describe('gain', () => {
  const frames = buildMatchEndTimeline(input(6, { aura: 1, progress: 16 }, { aura: 1, progress: 22 }));

  it('fills one segment and counts +1 per step, drawn as gained', () => {
    const counting = frames.filter((f) => f.view.gainFrom !== null);
    expect(counting.map((f) => f.view.shown)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(counting.map((f) => f.view.filled)).toEqual([17, 18, 19, 20, 21, 22]);
    expect(counting.every((f) => f.view.gainFrom === 16)).toBe(true);
    expect(counting[1].atMs - counting[0].atMs).toBe(95);
  });

  it('settles, then shows "Continuar" 500 ms later', () => {
    const settled = frames.find((f) => f.view.settled)!;
    expect(settled.view).toMatchObject({ gainFrom: null, dock: false, completed: false });
    expect(last(frames).atMs - settled.atMs).toBe(500);
    expect(last(frames).view).toEqual(finalMatchEndView(input(6, { aura: 1, progress: 16 }, { aura: 1, progress: 22 })));
  });

  it('has no aura close', () => {
    expect(pulses(frames)).toBe(0);
  });
});

describe('aura close', () => {
  it('fills the ring, pulses once, jumps the number and fills the rest', () => {
    const frames = buildMatchEndTimeline(input(9, { aura: 1, progress: 20 }, { aura: 2, progress: 4 }));
    expect(pulses(frames)).toBe(1);
    const close = frames.find((f) => f.view.centerLit)!;
    expect(close.view).toMatchObject({ filled: 25, aura: 1, shown: 5 });
    const jump = frames.find((f) => f.view.aura === 2)!;
    expect(jump.atMs - close.atMs).toBe(600 + 150);
    expect(jump.view.shown).toBe(5);
    const end = last(frames).view;
    expect(end).toMatchObject({ aura: 2, filled: 4, shown: 9, completed: true, closes: 1 });
  });

  it('closes once across several auras and jumps 25 per aura in between', () => {
    const frames = buildMatchEndTimeline(input(40, { aura: 1, progress: 20 }, { aura: 3, progress: 10 }));
    expect(pulses(frames)).toBe(1);
    const jump = frames.find((f) => f.view.aura === 3)!;
    expect(jump.view.shown).toBe(5 + 25);
    const rest = frames.filter((f) => f.view.gainFrom === 0);
    expect(rest.map((f) => f.view.filled)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(last(frames).view).toMatchObject({ aura: 3, filled: 10, shown: 40, completed: true });
  });

  it('stays on an empty ring when nothing is left over', () => {
    const frames = buildMatchEndTimeline(input(5, { aura: 1, progress: 20 }, { aura: 2, progress: 0 }));
    expect(last(frames).view).toMatchObject({ aura: 2, filled: 0, completed: true, closes: 1 });
  });
});

describe('loss', () => {
  it('counts down on the block and changes ring and number at once at the end', () => {
    const frames = buildMatchEndTimeline(input(-5, { aura: 2, progress: 3 }, { aura: 1, progress: 23 }));
    const counting = frames.filter((f) => f.view.shown < 0 && !f.view.settled);
    expect(counting.map((f) => f.view.shown)).toEqual([-1, -2, -3, -4, -5, -5]);
    // The ring never moves while counting.
    expect(counting.slice(0, 5).every((f) => f.view.filled === 3 && f.view.aura === 2)).toBe(true);
    expect(counting[5].view).toMatchObject({ aura: 1, filled: 23 });
    expect(frames.some((f) => f.view.gainFrom !== null)).toBe(false);
    expect(pulses(frames)).toBe(0);
    expect(last(frames).view).toMatchObject({ completed: false, shown: -5 });
  });

  it('caps a large count to the configured maximum', () => {
    const frames = buildMatchEndTimeline(input(-50, { aura: 3, progress: 5 }, { aura: 1, progress: 5 }));
    const counting = frames.filter((f) => f.view.shown < 0 && !f.view.settled);
    const first = counting[0].atMs;
    const lastStep = counting[49].atMs;
    expect(lastStep - first).toBeLessThanOrEqual(2500);
    expect(counting[1].atMs - counting[0].atMs).toBe(50);
  });
});

describe('even', () => {
  it('shows the block and settles without moving the ring', () => {
    const frames = buildMatchEndTimeline(input(0, { aura: 1, progress: 16 }, { aura: 1, progress: 16 }));
    expect(frames.every((f) => f.view.filled === 16 && f.view.shown === 0)).toBe(true);
    expect(last(frames).view).toMatchObject({ settled: true, dock: true });
  });
});

const ACHIEVEMENTS: MatchEndAchievements = {
  bestDay: { day: 3, net: 22 },
  biggestRisk: { amount: 15 },
  correctAnswers: { correct: 24, total: 35 },
};
const NO_ACHIEVEMENTS: MatchEndAchievements = { bestDay: null, biggestRisk: null, correctAnswers: null };
const PRIZE: MatchEndPrize = { amount: 150, splitAmong: 1 };

const withPrize = (net: number, before: AuraBalance, after: AuraBalance, prizeIncludedInBalance = true) => ({
  ...input(net, before, after),
  prize: PRIZE,
  prizeIncludedInBalance,
  achievements: NO_ACHIEVEMENTS,
});

describe('prize in the balance (H20)', () => {
  // 41 free + 6 + 150 = 197: 7 auras and 22.
  const frames = buildMatchEndTimeline(withPrize(6, { aura: 1, progress: 16 }, { aura: 7, progress: 22 }));

  it('counts the block only up to the net, never the prize', () => {
    expect(Math.max(...frames.map((f) => f.view.shown))).toBe(6);
    expect(last(frames).view.shown).toBe(6);
  });

  it('shows the prize block when the ring goes past the net', () => {
    const index = frames.findIndex((f) => f.view.prizeVisible);
    expect(frames[index].view).toMatchObject({ filled: 23, shown: 6 });
    expect(frames[index - 1].view).toMatchObject({ filled: 22, prizeVisible: false });
  });

  it('closes once even across six auras and lands on the final balance', () => {
    expect(pulses(frames)).toBe(1);
    expect(last(frames).view).toMatchObject({ aura: 7, filled: 22, completed: true, prizeVisible: true });
  });
});

describe('prize outside the balance (H20)', () => {
  it('appears when the count settles and leaves the ring alone', () => {
    const frames = buildMatchEndTimeline(withPrize(6, { aura: 1, progress: 16 }, { aura: 1, progress: 22 }, false));
    expect(frames.find((f) => f.view.prizeVisible)!.view.settled).toBe(true);
    expect(Math.max(...frames.map((f) => f.view.filled))).toBe(22);
  });
});

describe('1st with a loss and the prize (H20)', () => {
  it('counts the loss first, then the prize appears and the ring goes up', () => {
    // 41 free - 3 + 150 = 188: 7 auras and 13.
    const frames = buildMatchEndTimeline(withPrize(-3, { aura: 1, progress: 16 }, { aura: 7, progress: 13 }));
    const firstPrize = frames.findIndex((f) => f.view.prizeVisible);
    const countDone = frames.findIndex((f) => f.view.shown === -3);
    expect(countDone).toBeLessThan(firstPrize);
    // The ring never moves while the loss is counted.
    expect(frames.slice(0, firstPrize).every((f) => f.view.filled === 16 && f.view.aura === 1)).toBe(true);
    expect(frames.every((f) => f.view.shown >= -3 && f.view.shown <= 0)).toBe(true);
    expect(pulses(frames)).toBe(1);
    expect(last(frames).view).toMatchObject({ aura: 7, filled: 13, shown: -3, completed: true });
  });
});

describe('achievements (H20)', () => {
  const base = input(6, { aura: 1, progress: 16 }, { aura: 1, progress: 22 });

  it('appear after the result settles and before "Continuar"', () => {
    const frames = buildMatchEndTimeline({ ...base, achievements: ACHIEVEMENTS });
    const settled = frames.find((f) => f.view.settled)!;
    const shown = frames.find((f) => f.view.achievementsVisible)!;
    expect(settled.view.achievementsVisible).toBe(false);
    expect(shown.atMs - settled.atMs).toBe(300);
    expect(last(frames).atMs - shown.atMs).toBe(500);
    expect(last(frames).view).toMatchObject({ achievementsVisible: true, dock: true });
  });

  it('are skipped when the server sends none', () => {
    const frames = buildMatchEndTimeline({ ...base, achievements: NO_ACHIEVEMENTS });
    expect(frames.some((f) => f.view.achievementsVisible)).toBe(false);
  });
});

describe('aura close transitions (H21)', () => {
  // `cierre_light.png`: 20 of 25, +5 closes the aura and the ring starts from zero.
  const exact = input(5, { aura: 1, progress: 20 }, { aura: 2, progress: 0 });
  const frames = buildMatchEndTimeline(exact);
  const at = (predicate: (frame: MatchEndFrame) => boolean) => frames.find(predicate)!;

  it('draws each missing segment in during its step, and nothing at the start', () => {
    expect(frames[0].view.fillMs).toBe(0);
    const filling = frames.filter((f) => f.view.fillMs > 0);
    expect(filling.map((f) => f.view.filled)).toEqual([21, 22, 23, 24, 25]);
    expect(filling.every((f) => f.view.fillMs === 95 && f.view.gainFrom === 20)).toBe(true);
  });

  it('holds the full ring, then lights the center with the single pulse', () => {
    const full = at((f) => f.view.filled === 25);
    const close = at((f) => f.view.centerLit);
    expect(close.atMs - full.atMs).toBe(95 + 200);
    expect(close.view).toMatchObject({ closes: 1, fillMs: 0, aura: 1, numberFading: false });
  });

  it('fades the number out after the pulse and back in when it jumps', () => {
    const close = at((f) => f.view.centerLit);
    const fading = at((f) => f.view.numberFading);
    expect(fading.atMs - close.atMs).toBe(600);
    expect(fading.view.aura).toBe(1);
    const jump = at((f) => f.view.aura === 2);
    expect(jump.atMs - fading.atMs).toBe(150);
    expect(jump.view.numberFading).toBe(false);
  });

  it('drains the full ring in its colors as the number jumps, with the center going off', () => {
    const jump = at((f) => f.view.aura === 2);
    const drain = at((f) => f.view.draining);
    expect(drain.atMs).toBe(jump.atMs);
    expect(drain.view).toMatchObject({ filled: 0, centerLit: false, gainFrom: 20 });
  });

  it('settles on an empty ring 500 ms after the drain starts', () => {
    const drain = at((f) => f.view.draining);
    const settled = at((f) => f.view.settled);
    expect(settled.atMs - drain.atMs).toBe(500 + 400);
    expect(settled.view).toMatchObject({ aura: 2, filled: 0, draining: false, completed: true });
  });

  it('stops draining before the rest fills up', () => {
    const rest = buildMatchEndTimeline(input(9, { aura: 1, progress: 20 }, { aura: 2, progress: 4 }));
    const drain = rest.find((f) => f.view.draining)!;
    const first = rest.find((f) => f.view.gainFrom === 0 && f.view.filled === 1)!;
    expect(first.atMs - drain.atMs).toBe(500);
    expect(first.view).toMatchObject({ draining: false, fillMs: 95 });
  });

  it('runs the transitions once even across several auras', () => {
    const multi = buildMatchEndTimeline(input(40, { aura: 1, progress: 20 }, { aura: 3, progress: 10 }));
    const starts = (flag: (v: MatchEndFrame['view']) => boolean) =>
      multi.filter((f, i) => i > 0 && flag(f.view) && !flag(multi[i - 1].view)).length;
    expect(starts((v) => v.centerLit)).toBe(1);
    expect(starts((v) => v.numberFading)).toBe(1);
    expect(starts((v) => v.draining)).toBe(1);
  });

  it('never drains, fades or lights the center on a loss', () => {
    const loss = buildMatchEndTimeline(input(-5, { aura: 2, progress: 3 }, { aura: 1, progress: 23 }));
    expect(loss.some((f) => f.view.draining || f.view.numberFading || f.view.centerLit || f.view.fillMs > 0)).toBe(false);
  });

  it('shows the final state with no transitions pending', () => {
    expect(finalMatchEndView(exact)).toMatchObject({ fillMs: 0, numberFading: false, draining: false, centerLit: false });
  });

  it('keeps the completion message but asks for no pulse once the close played', () => {
    expect(settledWithoutClose(exact)).toMatchObject({ closes: 0, completed: true, aura: 2, filled: 0, dock: true });
  });
});
