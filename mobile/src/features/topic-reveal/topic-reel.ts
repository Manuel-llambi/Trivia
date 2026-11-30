/**
 * Pure presentation logic of the topic reel (H6). Timings and sizes come from the reel
 * prototype `animacion_sorteo_tema.html` and the DS `.d-reel` styles. None of this decides
 * the topic: the final row is always the topic the server sent.
 */

/** Reel window and row height (DS `.d-reel`, 112px). */
export const REEL_ROW_HEIGHT = 112;
/** Decorative rows that pass before the final one (prototype: 28). */
export const REEL_FILLER_ROWS = 28;
/** Spin length; the DS asks for 2 to 3 s, the prototype settles at 2.5 s. */
export const REEL_SPIN_MS = 2500;
/** Long deceleration of the prototype: cubic-bezier(0.12, 0.7, 0.1, 1). */
export const REEL_EASING = [0.12, 0.7, 0.1, 1] as const;
/** After settling: the confidence section fades in 650 ms later, over 450 ms, rising 14px. */
export const SECTION_DELAY_MS = 650;
export const SECTION_FADE_MS = 450;
export const SECTION_SHIFT = 14;
/** After settling: the button becomes "Jugar la sesión" 1100 ms later. */
export const ACTION_DELAY_MS = 1100;

/** Reel row before spinning (`Topic Reel/Default-1.png`). */
export const IDLE_ROW_LABEL = 'Tema de hoy';

/**
 * Rows of the strip, top to bottom: the idle label, the decorative names and the final
 * topic last. The final name is left out of the decorative rows so the reel never seems
 * to stop on it before the end. With no decorative names it is just idle + final.
 */
export function buildReelRows(
  reelTopics: readonly string[],
  finalTopic: string,
  fillerCount: number = REEL_FILLER_ROWS,
): string[] {
  const names = reelTopics.filter((name) => name !== finalTopic);
  const fillers = names.length === 0 ? [] : Array.from({ length: fillerCount }, (_, i) => names[i % names.length]);
  return [IDLE_ROW_LABEL, ...fillers, finalTopic];
}

/** Vertical offset that leaves the last row inside the window. */
export function getReelOffset(rowCount: number, rowHeight: number = REEL_ROW_HEIGHT): number {
  return rowCount <= 1 ? 0 : -(rowCount - 1) * rowHeight;
}

/**
 * Screen phase:
 * - `loading`: asking the server whether the topic was already revealed.
 * - `load-error`: that request failed (error block, no main button).
 * - `idle`: "Tema de hoy", ready to tap "Descubrir tema".
 * - `requesting`: waiting for the topic; the reel does not move yet.
 * - `request-error`: the topic request failed (error block above the button).
 * - `spinning`: the reel is running.
 * - `settling`: the reel stopped; the section and the button follow shortly.
 * - `ready`: topic shown, confidence section visible, "Jugar la sesión" enabled.
 */
export type RevealPhase =
  | 'loading'
  | 'load-error'
  | 'idle'
  | 'requesting'
  | 'request-error'
  | 'spinning'
  | 'settling'
  | 'ready';

export type PrimaryAction = { kind: 'discover' | 'play'; label: string; disabled: boolean };

/**
 * The only `brand` button of the screen. While waiting for the server it keeps its label
 * and is disabled (DS "Carga y error"); while spinning it stays "Descubrir tema" disabled.
 */
export function getPrimaryAction(phase: RevealPhase): PrimaryAction | null {
  switch (phase) {
    case 'load-error':
      return null;
    case 'ready':
      return { kind: 'play', label: 'Jugar la sesión', disabled: false };
    case 'idle':
      return { kind: 'discover', label: 'Descubrir tema', disabled: false };
    default:
      return { kind: 'discover', label: 'Descubrir tema', disabled: true };
  }
}

/** Whether the confidence section (H8 to H10) is on screen. */
export function showsConfidenceSection(phase: RevealPhase): boolean {
  return phase === 'settling' || phase === 'ready';
}

/** Screen reader announcement once the reel settles, and the reel label afterwards. */
export function formatTopicAnnouncement(topicName: string): string {
  return `Tema del día: ${topicName}`;
}
