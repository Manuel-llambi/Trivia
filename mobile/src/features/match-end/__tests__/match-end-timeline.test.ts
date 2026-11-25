import { describe, expect, it } from '@jest/globals';

import type { AuraBalance } from '../match-end-source';
import { buildMatchEndTimeline, finalMatchEndView, type MatchEndFrame } from '../match-end-timeline';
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
