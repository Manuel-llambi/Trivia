/**
 * Copy of the end-of-match screen (H19). Pure formatting of server values: no Pulsos math.
 * Texts from `Fin de partida/Gana.png`, `animacion_fin_partida.html` and the H19 map.
 */

export const MATCH_END_CHIP = 'Partida terminada';
export const MATCH_END_CONTINUE = 'Continuar';
export const AURA_CAPTION = 'Aura';

/** "Quedaste 2º de 4 jugadores"; a shared place adds "(empate)" (provisional, N7 still open). */
export function formatMatchEndPosition(position: number, playerCount: number, shared: boolean): string {
  const players = playerCount === 1 ? 'jugador' : 'jugadores';
  return `Quedaste ${position}º de ${playerCount} ${players}${shared ? ' (empate)' : ''}`;
}

export type ProgressLines =
  /** "22 de 25 pulsos" (the count bigger) and "para tu 2ª aura" below. */
  | { kind: 'progress'; count: string; rest: string; caption: string }
  /** After an aura close (H21, N6): "Completaste tu 2ª aura" and "Seguís desde 4 de 25 pulsos". */
  | { kind: 'completed'; title: string; caption: string };

/**
 * Lines under the ring. While the sequence runs they follow the ring; once it settles after an
 * aura close they become the completion message, in the same place.
 */
export function formatProgressLines(
  aura: number,
  progress: number,
  pulsosPerAura: number,
  completed: boolean,
): ProgressLines {
  if (completed) {
    return {
      kind: 'completed',
      title: `Completaste tu ${aura}ª aura`,
      caption: `Seguís desde ${progress} de ${pulsosPerAura} pulsos`,
    };
  }
  return {
    kind: 'progress',
    count: String(progress),
    rest: `de ${pulsosPerAura} pulsos`,
    caption: `para tu ${aura + 1}ª aura`,
  };
}

export type ResultTone = 'gain' | 'loss' | 'neutral';

export type ResultBlock = {
  /** "Ganaste" / "Perdiste"; none for a net of 0. */
  label: string | null;
  value: string;
  tone: ResultTone;
};

/**
 * The result block. `shown` is the figure counted so far by the sequence; it starts at a neutral
 * "0" (never "+0" or "-0", PO 23/11/2026) and takes sign and color with the first step. A net of
 * 0 ends in "Sin cambios", without label, sign or color (provisional, no reference).
 */
export function formatResultBlock(net: number, shown: number, settled: boolean): ResultBlock {
  const label = net > 0 ? 'Ganaste' : net < 0 ? 'Perdiste' : null;
  if (net === 0 && settled) return { label: null, value: 'Sin cambios', tone: 'neutral' };
  if (shown === 0) return { label, value: '0', tone: 'neutral' };
  if (shown > 0) return { label, value: `+${shown}`, tone: 'gain' };
  return { label, value: `-${Math.abs(shown)}`, tone: 'loss' };
}

const pulsos = (n: number) => `${n} ${n === 1 ? 'pulso' : 'pulsos'}`;
const auras = (n: number) => `${n} ${n === 1 ? 'aura' : 'auras'}`;

/** Accessible name of the ring: "Tu aura: 1, 22 de 25 pulsos" (DS AuraRing). */
export function formatRingLabel(aura: number, progress: number, pulsosPerAura: number): string {
  return `Tu aura: ${aura}, ${progress} de ${pulsosPerAura} pulsos`;
}

/** Spoken label of the result block, with the figure in words. */
export function formatResultBlockLabel(net: number): string {
  if (net === 0) return 'Sin cambios en tus pulsos';
  return `${net > 0 ? 'Ganaste' : 'Perdiste'} ${pulsos(Math.abs(net))}`;
}

/**
 * The single announcement of the screen, at the end of the sequence (N6; H21 adds none):
 * "Ganaste 6 pulsos. Ahora tenés 1 aura y 22 de 25 pulsos."
 */
export function formatMatchEndAnnouncement(net: number, after: { aura: number; progress: number }, pulsosPerAura: number): string {
  return `${formatResultBlockLabel(net)}. Ahora tenés ${auras(after.aura)} y ${after.progress} de ${pulsosPerAura} pulsos.`;
}
