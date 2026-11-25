import {
  isMockFastMode,
  MOCK_FAST_MODE_SCENARIO,
  type MockFastModeScenario,
  mockFastNextSession,
  mockTopicRevealKey,
} from '@/features/fast-mode/mock-fast-mode';

import type { Topic, TopicRevealResult, TopicRevealSource, TopicRevealStatus } from './topic-reveal-source';

/**
 * Temporary mock adapter until the Supabase backend exists. It ignores the match id for
 * the topic (it only echoes it back) but remembers, while the app runs, which matches
 * already revealed their topic, so leaving and coming back shows it without spinning.
 * Tweak these constants to preview each state of the screen in Expo Go:
 * - MOCK_TOPIC_SCENARIO:
 *   reference (hidden topic that settles on "Geografía", like `Topic Reel/Default.png`),
 *   revealed (the topic was already revealed: the screen opens on it, no spin),
 *   long-name (a long topic name, to check wrapping inside the reel window).
 * - MOCK_TOPIC_DELAY_MS: how long the entry skeleton and the disabled button stay on screen.
 * - MOCK_TOPIC_FAIL: true to fail the entry load (error block, tap "Reintentar").
 * - MOCK_TOPIC_FAIL_FIRST_ATTEMPTS: fail only the first N entry loads.
 * - MOCK_TOPIC_REVEAL_FAIL: true to fail every "Descubrir tema" (error block above the button).
 * - MOCK_TOPIC_REVEAL_FAIL_FIRST_ATTEMPTS: fail only the first N reveals, so "Reintentar" works.
 * Quick mode (H23, `MOCK_FAST_MODE_SCENARIO` in `mock-fast-mode.ts`): the reveal is remembered
 * per session, so each session of the quick match spins again, and the topic changes per
 * session (FAST_MODE_TOPICS) so the sessions can be told apart.
 */
export type MockTopicScenario = 'reference' | 'revealed' | 'long-name';

export const MOCK_TOPIC_SCENARIO: MockTopicScenario = 'reference';
export const MOCK_TOPIC_DELAY_MS = 600;
export const MOCK_TOPIC_FAIL = false;
export const MOCK_TOPIC_FAIL_FIRST_ATTEMPTS = 0;
export const MOCK_TOPIC_REVEAL_FAIL = false;
export const MOCK_TOPIC_REVEAL_FAIL_FIRST_ATTEMPTS = 0;

const TOPICS: Record<MockTopicScenario, Topic> = {
  reference: { id: 'geografia', name: 'Geografía' },
  revealed: { id: 'historia', name: 'Historia' },
  'long-name': { id: 'historia-arg', name: 'Historia argentina del siglo XX' },
};

/** Mock topics of the quick match, by session number (1 to 5). */
const FAST_MODE_TOPICS: readonly Topic[] = [
  { id: 'musica', name: 'Música' },
  { id: 'ciencia', name: 'Ciencia' },
  { id: 'geografia', name: 'Geografía' },
  { id: 'historia', name: 'Historia' },
  { id: 'deportes', name: 'Deportes' },
];

// Decorative names, taken from the reel prototype (`animacion_sorteo_tema.html`).
const REEL_TOPICS = [
  'Historia argentina',
  'Fórmula 1',
  'Música de los 80',
  'Literatura',
  'Cocina',
  'Arte',
  'Tecnología',
  'Animales',
  'Ciencia',
  'Fútbol mundial',
];

type MockOptions = {
  scenario?: MockTopicScenario;
  delayMs?: number;
  fail?: boolean;
  failFirstAttempts?: number;
  revealFail?: boolean;
  revealFailFirstAttempts?: number;
  fastModeScenario?: MockFastModeScenario;
};

export function createMockTopicRevealSource({
  scenario = MOCK_TOPIC_SCENARIO,
  delayMs = MOCK_TOPIC_DELAY_MS,
  fail = MOCK_TOPIC_FAIL,
  failFirstAttempts = MOCK_TOPIC_FAIL_FIRST_ATTEMPTS,
  revealFail = MOCK_TOPIC_REVEAL_FAIL,
  revealFailFirstAttempts = MOCK_TOPIC_REVEAL_FAIL_FIRST_ATTEMPTS,
  fastModeScenario = MOCK_FAST_MODE_SCENARIO,
}: MockOptions = {}): TopicRevealSource {
  const scenarioTopic = TOPICS[scenario];
  const revealKey = (matchId: string) => mockTopicRevealKey(matchId, fastModeScenario);
  const topicFor = (matchId: string): Topic =>
    isMockFastMode(matchId, fastModeScenario)
      ? (FAST_MODE_TOPICS[(mockFastNextSession(matchId) - 1) % FAST_MODE_TOPICS.length] ?? scenarioTopic)
      : scenarioTopic;
  const revealedMatches = new Set<string>();
  let loadAttempts = 0;
  let revealAttempts = 0;

  const later = <T>(shouldFail: boolean, value: () => T, message: string) =>
    new Promise<T>((resolve, reject) => {
      setTimeout(() => {
        if (shouldFail) {
          reject(new Error(message));
          return;
        }
        resolve(value());
      }, delayMs);
    });

  return {
    getTopicRevealStatus: (matchId) => {
      loadAttempts += 1;
      return later<TopicRevealStatus>(
        fail || loadAttempts <= failFirstAttempts,
        () =>
          scenario === 'revealed' || revealedMatches.has(revealKey(matchId))
            ? { matchId, revealed: true, topic: topicFor(matchId) }
            : { matchId, revealed: false },
        'Mock topic reveal status failure',
      );
    },
    revealTopic: (matchId) => {
      revealAttempts += 1;
      return later<TopicRevealResult>(
        revealFail || revealAttempts <= revealFailFirstAttempts,
        () => {
          revealedMatches.add(revealKey(matchId));
          return { matchId, topic: topicFor(matchId), reelTopics: REEL_TOPICS };
        },
        'Mock topic reveal failure',
      );
    },
  };
}

export const mockTopicRevealSource = createMockTopicRevealSource();
