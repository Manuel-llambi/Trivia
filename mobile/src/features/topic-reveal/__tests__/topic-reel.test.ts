import { describe, expect, it } from '@jest/globals';

import {
  buildReelRows,
  formatTopicAnnouncement,
  getPrimaryAction,
  getReelOffset,
  IDLE_ROW_LABEL,
  REEL_FILLER_ROWS,
  REEL_ROW_HEIGHT,
  showsConfidenceSection,
  type RevealPhase,
} from '../topic-reel';

describe('buildReelRows', () => {
  const names = ['Historia', 'Ciencia', 'Arte'];

  it('starts on the idle label and always ends on the server topic', () => {
    const rows = buildReelRows(names, 'Geografía');
    expect(rows[0]).toBe(IDLE_ROW_LABEL);
    expect(rows[rows.length - 1]).toBe('Geografía');
    expect(rows).toHaveLength(REEL_FILLER_ROWS + 2);
  });

  it('cycles the decorative names in order', () => {
    expect(buildReelRows(names, 'Geografía', 4)).toEqual([IDLE_ROW_LABEL, 'Historia', 'Ciencia', 'Arte', 'Historia', 'Geografía']);
  });

  it('never shows the final topic among the decorative rows', () => {
    const rows = buildReelRows(['Geografía', 'Historia'], 'Geografía', 5);
    expect(rows.slice(1, -1)).toEqual(['Historia', 'Historia', 'Historia', 'Historia', 'Historia']);
  });

  it('falls back to idle + final when there are no decorative names', () => {
    expect(buildReelRows([], 'Geografía')).toEqual([IDLE_ROW_LABEL, 'Geografía']);
    expect(buildReelRows(['Geografía'], 'Geografía')).toEqual([IDLE_ROW_LABEL, 'Geografía']);
  });
});

describe('getReelOffset', () => {
  it('moves the strip so the last row sits in the window', () => {
    expect(getReelOffset(30)).toBe(-29 * REEL_ROW_HEIGHT);
    expect(getReelOffset(2, 100)).toBe(-100);
  });

  it('does not move a single row', () => {
    expect(getReelOffset(1)).toBe(0);
    expect(getReelOffset(0)).toBe(0);
  });
});

describe('getPrimaryAction', () => {
  it('offers "Descubrir tema" only when idle', () => {
    expect(getPrimaryAction('idle')).toEqual({ kind: 'discover', label: 'Descubrir tema', disabled: false });
  });

  it('keeps "Descubrir tema" disabled while waiting, failing or spinning', () => {
    const waiting: RevealPhase[] = ['loading', 'requesting', 'request-error', 'spinning', 'settling'];
    for (const phase of waiting) {
      expect(getPrimaryAction(phase)).toEqual({ kind: 'discover', label: 'Descubrir tema', disabled: true });
    }
  });

  it('switches to "Jugar la sesión" once revealed', () => {
    expect(getPrimaryAction('ready')).toEqual({ kind: 'play', label: 'Jugar la sesión', disabled: false });
  });

  it('has no main button when the entry load failed', () => {
    expect(getPrimaryAction('load-error')).toBeNull();
  });
});

describe('showsConfidenceSection', () => {
  it('shows the section only after the reel settled', () => {
    expect(showsConfidenceSection('settling')).toBe(true);
    expect(showsConfidenceSection('ready')).toBe(true);
    expect(showsConfidenceSection('spinning')).toBe(false);
    expect(showsConfidenceSection('idle')).toBe(false);
  });
});

describe('formatTopicAnnouncement', () => {
  it('names the topic of the day', () => {
    expect(formatTopicAnnouncement('Geografía')).toBe('Tema del día: Geografía');
  });
});
