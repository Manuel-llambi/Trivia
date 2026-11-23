/**
 * Port for the home header data. Server-shaped: every value is computed by the server
 * (from the Pulsos ledger and the rules config); the app only renders it.
 */
export type HomeHeaderData = {
  nickname: string;
  /** Avatar initials, delivered by the server (e.g. "MA"). */
  initials: string;
  /** Current aura: floor(free Pulsos / pulsosPerAura), computed server-side. */
  aura: number;
  /** Pulsos toward the next aura (filled ring segments), computed server-side. */
  progress: number;
  /** Pulsos per aura, from the server rules config. */
  pulsosPerAura: number;
};

export interface HomeHeaderSource {
  getHomeHeader(): Promise<HomeHeaderData>;
}
