import { mockSessionServerError } from '@/features/auth/mock-session-server';
import { mockExpulsionFor } from '@/features/expulsion/mock-expulsion-registry';
import {
  isMockFastMode,
  MOCK_FAST_MODE_SCENARIO,
  type MockFastModeScenario,
  mockFastProgress,
} from '@/features/fast-mode/mock-fast-mode';
import { sessionStatusFor } from '@/features/session-start/mock-session-registry';

import type { HomeMatch, MatchCardData, MatchCardsSource, PlayedTodayCardData } from './match-cards-source';

/**
 * Temporary mock adapter until the Supabase backend exists.
 * Tweak these constants to preview each state in Expo Go:
 * - MOCK_SCENARIO: which cards the "server" returns (see buildScenario below).
 *   H2: winning, losing, fresh, out, closing, multiple, empty.
 *   H3: reference (Dashboard/Todas.png), played-only ("Te toca" empty), opens-soon (a played
 *   card becomes playable after 15 s), mixed (playable + Cerrada + Fuera + played).
 *   H18: an expulsion recorded in the shared registry (question mock `bust`, Match detail
 *   `out-unseen` or `expelled-after-session`) turns that match's card into "Fuera de la
 *   partida" (0, "sin pulsos", "Quedaste Nº", "Ver ranking"); the home reloads when it comes
 *   back into view.
 *   H22: missed (like `reference`, but today's window of "Trivia de los viernes" already closed
 *   without playing: chip "Cerrada", bag and net untouched, the notice "Esta sesión cerró sin
 *   jugarse. No se movieron pulsos." and `neutral` "Ver ranking"; only in "Todas"). `closing`
 *   and `mixed` show the same notice once their card is closed. A session started before the
 *   close (recorded in the shared session registry, H16) is not a missed one: the card turns
 *   "Cerrada" without the notice, like the Match detail.
 *   H23: with `MOCK_FAST_MODE_SCENARIO = 'on'` (in `mock-fast-mode.ts`), "Trivia de los viernes"
 *   is a quick match in any scenario: "MODO RÁPIDO" chip and "Sesión 3 de 5". Once its session
 *   is played, it comes back as a compact "Jugada hoy" card (also in "Te toca") with
 *   `brand` "Descubrir tema" instead of "Abre…"; after session 5, without the button.
 * - MOCK_DELAY_MS: how long the loading skeleton stays on screen.
 * - MOCK_FAIL: true to show the error block (tap "Reintentar").
 * - MOCK_FAIL_FIRST_ATTEMPTS: fail only the first N calls, so retry succeeds afterwards.
 * - H13: the account session scenario (`MOCK_SESSION_SCENARIO` in `mock-session-source.ts`) can make
 *   every call answer "session closed" or fail with no connection.
 */
export type MockScenario =
  | 'winning'
  | 'losing'
  | 'fresh'
  | 'out'
  | 'closing'
  | 'multiple'
  | 'empty'
  | 'reference'
  | 'played-only'
  | 'opens-soon'
  | 'mixed'
  | 'missed';

export const MOCK_SCENARIO: MockScenario = 'reference';
export const MOCK_DELAY_MS = 800;
export const MOCK_FAIL = false;
export const MOCK_FAIL_FIRST_ATTEMPTS = 0;

const HOUR_MS = 60 * 60 * 1000;
/** Closing window for the `closing` scenario, so the countdown can be seen reaching 0. */
const CLOSING_SOON_MS = 15 * 1000;
/** Next opening for the `opens-soon` scenario, so a played card can be seen turning playable. */
const OPENS_SOON_MS = 15 * 1000;

/** Values from the reference screen (Dashboard/Todas.png) and the DS MatchCard table. */
const winning = (closesAtMs: number): MatchCardData => ({
  id: 'match-viernes',
  title: 'Trivia de los viernes',
  playerCount: 8,
  avatars: [
    { initials: 'L', tone: 'sky' },
    { initials: 'J', tone: 'coral' },
    { initials: 'A', tone: 'sun' },
  ],
  day: 3,
  totalDays: 5,
  closesAt: new Date(closesAtMs).toISOString(),
  bag: 62,
  net: 12,
  standing: { kind: 'ranked', position: 2 },
  status: 'playable',
});

/** Next local midnight, so the compact cards read "Abre mañana 00:00" like the reference. */
const nextLocalMidnight = (ms: number) => {
  const date = new Date(ms);
  date.setHours(24, 0, 0, 0);
  return date.getTime();
};

/** Compact "Jugada hoy" cards from the reference. Correct answers are cumulative (not "6 de 7"). */
const laburoPlayed = (opensAtMs: number): PlayedTodayCardData => ({
  id: 'match-laburo-played',
  title: 'Los del laburo',
  avatars: [
    { initials: 'J', tone: 'coral' },
    { initials: 'A', tone: 'sun' },
    { initials: 'S', tone: 'violet' },
  ],
  day: 2,
  totalDays: 5,
  standing: { kind: 'ranked', position: 2 },
  correctAnswers: 11,
  nextSessionOpensAt: new Date(opensAtMs).toISOString(),
  status: 'played-today',
});

const penaPlayed = (opensAtMs: number): PlayedTodayCardData => ({
  id: 'match-pena-played',
  title: 'Trivia de la peña',
  avatars: [
    { initials: 'M', tone: 'brand' },
    { initials: 'M', tone: 'sky' },
    { initials: 'F', tone: 'sun' },
  ],
  day: 2,
  totalDays: 5,
  standing: { kind: 'ranked', position: 1 },
  correctAnswers: 13,
  nextSessionOpensAt: new Date(opensAtMs).toISOString(),
  status: 'played-today',
});

/**
 * The card of a match the player was expelled from (H18): bag 0, the frozen position, `out`
 * (priority over `closed`, N4). A compact "Jugada hoy" card becomes a full card again, since
 * "Fuera de la partida" only lives in the "Todas" tab as a full card (N4).
 */
const expelled = (card: HomeMatch, finalPosition: number): MatchCardData => {
  const full: MatchCardData =
    card.status === 'played-today'
      ? { ...reopened(card), day: card.day, closesAt: card.nextSessionOpensAt }
      : card;
  return { ...full, bag: 0, net: -50, standing: { kind: 'ranked', position: finalPosition }, status: 'out' };
};

/**
 * What the mock "server" returns once a played card's next session opens: the same match,
 * one day later, playable again (H3 edge case "cambio de día con la app abierta").
 */
const reopened = (card: PlayedTodayCardData): MatchCardData => {
  const opensAtMs = Date.parse(card.nextSessionOpensAt);
  return {
    id: card.id,
    title: card.title,
    playerCount: 6,
    avatars: card.avatars,
    day: card.day + 1,
    totalDays: card.totalDays,
    closesAt: new Date(opensAtMs + 24 * HOUR_MS).toISOString(),
    bag: 55,
    net: 5,
    standing: card.standing,
    status: 'playable',
  };
};

/** Cumulative correct answers of the quick match once a session is played (mock figure). */
const FAST_MODE_CORRECT_ANSWERS = 20;

/**
 * H23: the mock server's view of a quick match. While a session is to be played (or being
 * played) it is the full card of that session; once the player finished it, the compact
 * "Jugada hoy" card of that session, with the next one ready unless it was the last.
 */
const withFastMode = (card: MatchCardData): HomeMatch => {
  const progress = mockFastProgress(card.id);
  if (!progress.played || card.status === 'out') {
    return { ...card, day: progress.session, totalDays: progress.totalSessions, fastMode: true };
  }
  return {
    id: card.id,
    title: card.title,
    avatars: card.avatars,
    day: progress.session,
    totalDays: progress.totalSessions,
    standing: card.standing,
    correctAnswers: FAST_MODE_CORRECT_ANSWERS,
    // Not shown in quick mode (no opening to wait for).
    nextSessionOpensAt: card.closesAt,
    status: 'played-today',
    fastMode: true,
    nextSessionReady: progress.nextSessionReady,
  };
};

function buildScenario(scenario: MockScenario, createdAt: number): HomeMatch[] {
  const later = createdAt + 16 * HOUR_MS + 20 * 60 * 1000 + 23 * 1000;
  const midnight = nextLocalMidnight(createdAt);
  switch (scenario) {
    case 'reference':
      return [winning(later), laburoPlayed(midnight), penaPlayed(midnight)];
    case 'missed':
      return [{ ...winning(createdAt - HOUR_MS), status: 'closed' }, laburoPlayed(midnight), penaPlayed(midnight)];
    case 'played-only':
      return [laburoPlayed(midnight), penaPlayed(createdAt + 3 * HOUR_MS + 20 * 60 * 1000)];
    case 'opens-soon':
      return [winning(later), laburoPlayed(createdAt + OPENS_SOON_MS)];
    case 'mixed':
      return [
        winning(later),
        {
          ...winning(createdAt - HOUR_MS),
          id: 'match-cerrada',
          title: 'Los primos',
          status: 'closed',
          bag: 50,
          net: 0,
        },
        {
          ...winning(later),
          id: 'match-out',
          title: 'Trivia del club',
          bag: 0,
          net: -50,
          standing: { kind: 'ranked', position: 4 },
          status: 'out',
        },
        laburoPlayed(midnight),
      ];
    case 'winning':
      return [winning(later)];
    case 'losing':
      return [{ ...winning(later), bag: 42, net: -8 }];
    case 'fresh':
      return [{ ...winning(later), day: 1, bag: 50, net: 0, standing: { kind: 'all-even' } }];
    case 'out':
      return [{ ...winning(later), bag: 0, net: -50, standing: { kind: 'ranked', position: 4 }, status: 'out' }];
    case 'closing':
      return [{ ...winning(createdAt + CLOSING_SOON_MS) }];
    case 'multiple':
      return [
        winning(later),
        {
          ...winning(later + 2 * HOUR_MS),
          id: 'match-laburo',
          title: 'Los del laburo',
          playerCount: 6,
          avatars: [
            { initials: 'J', tone: 'coral' },
            { initials: 'A', tone: 'sun' },
            { initials: 'S', tone: 'violet' },
          ],
          day: 2,
          bag: 45,
          net: -5,
          standing: { kind: 'ranked', position: 2 },
        },
      ];
    case 'empty':
      return [];
  }
}

type MockOptions = {
  scenario?: MockScenario;
  delayMs?: number;
  fail?: boolean;
  failFirstAttempts?: number;
  fastModeScenario?: MockFastModeScenario;
};

/**
 * Mock "server" decisions for one card at `now`: an expulsion (H18) reports `out`; a played card
 * whose next session opened is playable again; a window past its close reports `closed` (`out`
 * keeps priority), flagged `sessionStarted` when today's session was started (H16, the same
 * registry the Match detail reads), so it is not shown as a missed session (H22).
 */
function reportCard(card: HomeMatch, now: number): HomeMatch {
  const expulsion = mockExpulsionFor(card.id);
  if (expulsion) return expelled(card, expulsion.finalPosition);
  if (card.status === 'played-today') {
    return Date.parse(card.nextSessionOpensAt) <= now ? reopened(card) : card;
  }
  const closed = card.status === 'closed' || (card.status === 'playable' && Date.parse(card.closesAt) <= now);
  if (!closed) return card;
  return sessionStatusFor(card.id) ? { ...card, status: 'closed', sessionStarted: true } : { ...card, status: 'closed' };
}

export function createMockMatchCardsSource({
  scenario = MOCK_SCENARIO,
  delayMs = MOCK_DELAY_MS,
  fail = MOCK_FAIL,
  failFirstAttempts = MOCK_FAIL_FIRST_ATTEMPTS,
  fastModeScenario = MOCK_FAST_MODE_SCENARIO,
}: MockOptions = {}): MatchCardsSource {
  let attempts = 0;
  const cards = buildScenario(scenario, Date.now());

  return {
    getMatchCards: () =>
      new Promise((resolve, reject) => {
        attempts += 1;
        const shouldFail = fail || attempts <= failFirstAttempts;
        setTimeout(() => {
          const sessionError = mockSessionServerError();
          if (sessionError) {
            reject(sessionError);
            return;
          }
          if (shouldFail) {
            reject(new Error('Mock match cards source failure'));
            return;
          }
          const now = Date.now();
          resolve(
            cards.map((card): HomeMatch => {
              const reported = reportCard(card, now);
              // Quick mode (H23) also numbers an expelled match's card by session, like the
              // Match detail.
              return reported.status !== 'played-today' && isMockFastMode(card.id, fastModeScenario)
                ? withFastMode(reported)
                : reported;
            }),
          );
        }, delayMs);
      }),
  };
}

export const mockMatchCardsSource = createMockMatchCardsSource();
