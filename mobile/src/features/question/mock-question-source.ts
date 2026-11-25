import { pendingMockExpulsion, recordMockExpulsion } from '../expulsion/mock-expulsion-registry';
import { matchIdForSession, recordSessionCompleted } from '../session-start/mock-session-registry';

import type {
  AnswerResult,
  CurrentQuestionResult,
  QuestionPayload,
  QuestionSource,
  QuestionVerdict,
  SubmitAnswerRequest,
} from './question-source';

/**
 * Temporary mock adapter until the Supabase backend exists. It plays the server: it keeps
 * the correct option to itself (never in a payload), runs the clock of each question from
 * the moment it delivers it, accepts answers that arrive up to 22 s after delivery, answers
 * the same request id with the first verdict and remembers each session in memory. Tweak
 * these constants in Expo Go:
 * - MOCK_QUESTION_SCENARIO:
 *   fresh (question 1 of 7, 57 Pulsos available),
 *   reference (starts at question 3 of 7 like `Pregunta/Elegida.png`; B, Amazonas, is right
 *     (H12), any other option is wrong (H13)),
 *   low-bag (7 available and 5 reserved on the topic: the 10 pill is disabled, "Otro" goes up
 *     to 7; risking the 7 and missing leaves 0 available with Pulsos reserved, which is not an
 *     expulsion: the session goes on with 0, H11 and H18),
 *   empty-bag (0 available with Pulsos reserved on the topic: only 0, "Otro" disabled),
 *   resume (the first question was delivered 14 s ago: it opens at 0:06, urgent at 0:05),
 *   answered (question 3 of 7 already answered right with 5 at 0:09, like
 *     `Pregunta/Respondida.png`: the connection dropped after answering and the screen opens
 *     on the recorded result, H12),
 *   answered-wrong (question 3 of 7 already answered wrong: A, Paraná, with 5 at 0:09; opens on
 *     "No era esa" with "-5 pulsos", H13; no reference image),
 *   answered-expired (question 3 of 7 was delivered 30 s ago and nothing reached the server:
 *     the server settles it as expired when the player comes back, so the screen opens on "Se
 *     terminó el tiempo" with "0 pulsos" and 57 available, H14 and H16; no reference image),
 *   last (starts at question 7 of 7: after its result "Siguiente pregunta" leaves the session),
 *   window-closes (the window closes before the first answer arrives: closed block),
 *   closed (the window is already closed when the screen opens: the missing questions count as
 *     wrong with no Pulsos, H16),
 *   bust (H18: question 3 of 7 with 5 available and nothing reserved on the topic; risk the 5
 *     and pick anything but B, Amazonas: the total bag reaches 0, the result shows "No era esa"
 *     with "-5 pulsos" and the button "Continuar"; tapping it opens the expulsion sheet, which
 *     closes to the Match detail with the player out of the match),
 *   answered-bust (H18: the same wrong answer was already recorded before the connection
 *     dropped; opens on the result with "Continuar", then the sheet).
 * An expulsion is recorded in the shared expulsion registry, so the Match detail and the home
 * card report the player out (refreshed when they come back into view) and the sheet is shown
 * once: entering the session again after closing it goes straight back to the Match detail.
 * Coming back (H16): the session lives in memory for the whole app run, so leaving with "Salir"
 * and entering again from the Match detail resumes it with the server clock: the question on
 * screen keeps running while away (back with time: the time left; back after 22 s: settled as
 * expired and shown first), and a question not delivered yet does not start until it is. After
 * the last question, "Siguiente pregunta" tells the server, which records the session as
 * complete (the Match detail then reports it as played today).
 * - MOCK_QUESTION_DELAY_MS / MOCK_QUESTION_FAIL / MOCK_QUESTION_FAIL_FIRST_ATTEMPTS: loading
 *   a question (skeleton, then the error block with "Reintentar").
 * - MOCK_ANSWER_DELAY_MS: how long "Responder" stays busy. Above the 2 s margin, an answer
 *   sent in the last seconds arrives after 22 s and counts as expired (H14).
 * - MOCK_ANSWER_FAIL / MOCK_ANSWER_FAIL_FIRST_ATTEMPTS: failures of the answer or verdict
 *   request. 1 or 2 are absorbed by the silent retries; 3 shows the error block once.
 */
export type MockQuestionScenario =
  | 'fresh'
  | 'reference'
  | 'low-bag'
  | 'empty-bag'
  | 'resume'
  | 'answered'
  | 'answered-wrong'
  | 'answered-expired'
  | 'last'
  | 'window-closes'
  | 'closed'
  | 'bust'
  | 'answered-bust';

export const MOCK_QUESTION_SCENARIO: MockQuestionScenario = 'fresh';
export const MOCK_QUESTION_DELAY_MS = 600;
export const MOCK_QUESTION_FAIL = false;
export const MOCK_QUESTION_FAIL_FIRST_ATTEMPTS = 0;
export const MOCK_ANSWER_DELAY_MS = 700;
export const MOCK_ANSWER_FAIL = false;
export const MOCK_ANSWER_FAIL_FIRST_ATTEMPTS = 0;

/** Configuration the server would read (MVP values). */
const VISIBLE_MS = 20_000;
const ACCEPTED_MS = 22_000;
const STAKE_PRESETS = [0, 1, 5, 10] as const;
const RESUME_ELAPSED_MS = 14_000;
/** `answered`: delivered 11 s before the answer, so it froze at 0:09 (reference). */
const ANSWERED_ELAPSED_MS = 11_000;
const ANSWERED_STAKE = 5;
/** `answered-wrong`: the option the player picked (A, Paraná). */
const ANSWERED_WRONG_OPTION = 'q3-a';
/** `answered-expired`: delivered 30 s ago, past the 22 s the server accepts. */
const EXPIRED_ELAPSED_MS = 30_000;
/**
 * H18: what the server would report with an expulsion. Fixed values (the mock does not compute
 * the reflection or the final position from the answers).
 */
const EXPELLED_FINAL_POSITION = 6;
const EXPELLED_REFLECTION = { riskiestCount: 3, bagSharePercent: 80 } as const;

/** Server-side question: the correct option and the explanation stay here. */
type ServerQuestion = {
  id: string;
  prompt: string;
  options: { id: string; text: string }[];
  correctOptionId: string;
  explanation: string;
};

const TOPIC = 'Geografía';

// Options are already in the order the server shuffled them.
const QUESTIONS: ServerQuestion[] = [
  {
    id: 'q1',
    prompt: '¿Cuál es la capital de Australia?',
    options: [
      { id: 'q1-a', text: 'Sídney' },
      { id: 'q1-b', text: 'Melbourne' },
      { id: 'q1-c', text: 'Canberra' },
      { id: 'q1-d', text: 'Perth' },
    ],
    correctOptionId: 'q1-c',
    explanation: 'Canberra se eligió como capital en 1908, como punto intermedio entre Sídney y Melbourne.',
  },
  {
    id: 'q2',
    prompt: '¿En qué país está el desierto de Atacama?',
    options: [
      { id: 'q2-a', text: 'Perú' },
      { id: 'q2-b', text: 'Chile' },
      { id: 'q2-c', text: 'Bolivia' },
      { id: 'q2-d', text: 'Argentina' },
    ],
    correctOptionId: 'q2-b',
    explanation: 'El Atacama está en el norte de Chile y es uno de los lugares más secos del planeta.',
  },
  {
    id: 'q3',
    prompt: '¿Cuál es el río más largo de Sudamérica?',
    options: [
      { id: 'q3-a', text: 'Paraná' },
      { id: 'q3-b', text: 'Amazonas' },
      { id: 'q3-c', text: 'Orinoco' },
      { id: 'q3-d', text: 'São Francisco' },
    ],
    correctOptionId: 'q3-b',
    explanation:
      'El Amazonas recorre unos 6.400 km desde los Andes peruanos hasta el Atlántico y es el río más caudaloso del mundo.',
  },
  {
    id: 'q4',
    prompt: '¿Cuál es el país más grande de África por superficie?',
    options: [
      { id: 'q4-a', text: 'Argelia' },
      { id: 'q4-b', text: 'Sudán' },
      { id: 'q4-c', text: 'República Democrática del Congo' },
      { id: 'q4-d', text: 'Libia' },
    ],
    correctOptionId: 'q4-a',
    explanation: 'Argelia pasó a ser el más grande en 2011, cuando Sudán del Sur se separó de Sudán.',
  },
  {
    id: 'q5',
    prompt: '¿Qué océano baña las costas de Portugal?',
    options: [
      { id: 'q5-a', text: 'Índico' },
      { id: 'q5-b', text: 'Pacífico' },
      { id: 'q5-c', text: 'Ártico' },
      { id: 'q5-d', text: 'Atlántico' },
    ],
    correctOptionId: 'q5-d',
    explanation: 'Portugal tiene toda su costa sobre el océano Atlántico, al oeste de la península ibérica.',
  },
  {
    id: 'q6',
    prompt: '¿Cuál es la montaña más alta de América?',
    options: [
      { id: 'q6-a', text: 'Aconcagua' },
      { id: 'q6-b', text: 'Denali' },
      { id: 'q6-c', text: 'Chimborazo' },
      { id: 'q6-d', text: 'Ojos del Salado' },
    ],
    correctOptionId: 'q6-a',
    explanation: 'El Aconcagua, en Mendoza, mide unos 6.960 metros y es la cumbre más alta fuera de Asia.',
  },
  {
    id: 'q7',
    prompt: '¿Qué país tiene más husos horarios en su territorio continental?',
    options: [
      { id: 'q7-a', text: 'Estados Unidos' },
      { id: 'q7-b', text: 'China' },
      { id: 'q7-c', text: 'Rusia' },
      { id: 'q7-d', text: 'Brasil' },
    ],
    correctOptionId: 'q7-c',
    explanation: 'Rusia abarca 11 husos horarios, de Kaliningrado a Kamchatka; China usa uno solo.',
  },
];

type SessionRecord = {
  index: number;
  /** Server clock time at which the current question was delivered. */
  deliveredAt: number | null;
  available: number;
  /** Pulsos reserved on today's topic: the total bag is `available + reserved` (H18). */
  reserved: number;
  /** A question emptied the total bag: no more questions for this player (H18). */
  expelled: boolean;
  /** Verdicts by question id (one answer per question). */
  verdicts: Map<string, QuestionVerdict>;
  /**
   * Verdict of the current question while the player has not moved on: the session stays on
   * it until "Siguiente pregunta" (`afterQuestionId`), so coming back shows the result.
   */
  onScreen: QuestionVerdict | null;
  closed: boolean;
};

type MockOptions = {
  scenario?: MockQuestionScenario;
  delayMs?: number;
  fail?: boolean;
  failFirstAttempts?: number;
  answerDelayMs?: number;
  answerFail?: boolean;
  answerFailFirstAttempts?: number;
  /** Server clock (tests inject a fake one). */
  now?: () => number;
};

function availableFor(scenario: MockQuestionScenario): number {
  if (scenario === 'low-bag') return 7;
  if (scenario === 'empty-bag') return 0;
  if (scenario === 'bust' || scenario === 'answered-bust') return 5;
  // 62 Pulsos with 5 reserved on "Ganar la sesión" (H8 and H10 references).
  return 57;
}

/** Reserved on today's topic: 5 on "Ganar la sesión", nothing in the bust scenarios. */
function reservedFor(scenario: MockQuestionScenario): number {
  return scenario === 'bust' || scenario === 'answered-bust' ? 0 : 5;
}

const STARTS_AT_THIRD: readonly MockQuestionScenario[] = [
  'reference',
  'answered',
  'answered-wrong',
  'answered-expired',
  'bust',
  'answered-bust',
];

export function createMockQuestionSource({
  scenario = MOCK_QUESTION_SCENARIO,
  delayMs = MOCK_QUESTION_DELAY_MS,
  fail = MOCK_QUESTION_FAIL,
  failFirstAttempts = MOCK_QUESTION_FAIL_FIRST_ATTEMPTS,
  answerDelayMs = MOCK_ANSWER_DELAY_MS,
  answerFail = MOCK_ANSWER_FAIL,
  answerFailFirstAttempts = MOCK_ANSWER_FAIL_FIRST_ATTEMPTS,
  now = Date.now,
}: MockOptions = {}): QuestionSource {
  const sessions = new Map<string, SessionRecord>();
  const byRequest = new Map<string, AnswerResult>();
  let loadAttempts = 0;
  let answerAttempts = 0;

  const sessionFor = (sessionId: string): SessionRecord => {
    let session = sessions.get(sessionId);
    if (!session) {
      session = {
        index: STARTS_AT_THIRD.includes(scenario) ? 2 : scenario === 'last' ? QUESTIONS.length - 1 : 0,
        deliveredAt: scenario === 'resume' ? now() - RESUME_ELAPSED_MS : null,
        available: availableFor(scenario),
        reserved: reservedFor(scenario),
        expelled: false,
        verdicts: new Map(),
        onScreen: null,
        closed: scenario === 'closed',
      };
      sessions.set(sessionId, session);
      if (scenario === 'answered' || scenario === 'answered-wrong' || scenario === 'answered-bust') {
        // Answered before the connection dropped, with 5 Pulsos at 0:09: B (correct) or A (wrong).
        session.deliveredAt = now() - ANSWERED_ELAPSED_MS;
        const question = QUESTIONS[session.index];
        const optionId = scenario === 'answered' ? question.correctOptionId : ANSWERED_WRONG_OPTION;
        settle(sessionId, session, question, optionId, ANSWERED_STAKE);
      }
      if (scenario === 'answered-expired') {
        // Delivered before leaving and never answered: settled as expired on the next load.
        session.deliveredAt = now() - EXPIRED_ELAPSED_MS;
      }
    }
    return session;
  };

  const payloadOf = (session: SessionRecord): QuestionPayload => {
    const question = QUESTIONS[session.index];
    if (session.deliveredAt === null) session.deliveredAt = now();
    return {
      questionId: question.id,
      number: session.index + 1,
      total: QUESTIONS.length,
      topicName: TOPIC,
      prompt: question.prompt,
      // Only id and text: the correct option never leaves the server before answering.
      options: question.options.map(({ id, text }) => ({ id, text })),
      visibleMs: VISIBLE_MS,
      remainingMs: Math.max(0, VISIBLE_MS - (now() - session.deliveredAt)),
      availablePulsos: session.available,
      stakePresets: STAKE_PRESETS,
    };
  };

  /**
   * Records the verdict and moves the bag (mirror of `settleQuestion`: correct pays double the
   * stake, so the net movement is +stake; wrong loses the stake, -stake). The session stays on the question until the player
   * moves on. A loss that leaves the total bag (available plus reserved) at 0 expels the player
   * (H18); 0 available with Pulsos reserved does not.
   */
  function settle(
    sessionId: string,
    session: SessionRecord,
    question: ServerQuestion,
    optionId: string | null,
    stake: number,
  ) {
    const outcome = optionId === null ? 'expired' : optionId === question.correctOptionId ? 'correct' : 'wrong';
    const movement = outcome === 'correct' ? stake : outcome === 'wrong' ? -stake : 0;
    session.available = Math.max(0, session.available + movement);
    const expelled = movement < 0 && session.available + session.reserved === 0;
    if (expelled) {
      session.expelled = true;
      recordMockExpulsion({
        matchId: matchIdForSession(sessionId),
        moment: 'mid-session',
        finalPosition: EXPELLED_FINAL_POSITION,
        reflection: EXPELLED_REFLECTION,
      });
    }
    const elapsed = session.deliveredAt === null ? VISIBLE_MS : now() - session.deliveredAt;
    const verdict: QuestionVerdict = {
      questionId: question.id,
      outcome,
      correctOptionId: question.correctOptionId,
      chosenOptionId: outcome === 'expired' ? null : optionId,
      answeredRemainingMs: outcome === 'expired' ? 0 : Math.max(0, VISIBLE_MS - elapsed),
      explanation: question.explanation,
      movement,
      availablePulsos: session.available,
      sessionComplete: session.index + 1 >= QUESTIONS.length,
      expelled,
    };
    session.verdicts.set(question.id, verdict);
    session.onScreen = verdict;
    return verdict;
  }

  /** "Siguiente pregunta": leaves the verdict and delivers the next question on the next load. */
  const moveOn = (session: SessionRecord, afterQuestionId: string | undefined) => {
    if (!afterQuestionId || session.onScreen?.questionId !== afterQuestionId) return;
    session.onScreen = null;
    // Expelled: the session is over for the player, there is no next question (H18).
    if (session.expelled) return;
    session.index += 1;
    session.deliveredAt = null;
  };

  const current = (session: SessionRecord): ServerQuestion | undefined => QUESTIONS[session.index];

  const answer = ({ sessionId, questionId, optionId, stake }: SubmitAnswerRequest): AnswerResult => {
    const session = sessionFor(sessionId);
    const known = session.verdicts.get(questionId);
    if (known) return { status: 'resolved', verdict: known };
    if (scenario === 'window-closes') session.closed = true;
    if (session.closed) return { status: 'session-closed' };
    const question = current(session);
    if (!question || question.id !== questionId || session.deliveredAt === null) {
      throw new Error('Mock: unknown question');
    }
    // Arrived after the accepted window: wrong with 0 Pulsos, the stake is not lost (H14).
    if (now() - session.deliveredAt > ACCEPTED_MS) {
      return { status: 'resolved', verdict: settle(sessionId, session, question, null, 0) };
    }
    if (!Number.isInteger(stake) || stake < 0 || stake > session.available) {
      return { status: 'stake-rejected', availablePulsos: session.available };
    }
    return { status: 'resolved', verdict: settle(sessionId, session, question, optionId, stake) };
  };

  const later = <T>(ms: number, shouldFail: boolean, work: () => T) =>
    new Promise<T>((done, reject) => {
      setTimeout(() => {
        if (shouldFail) {
          reject(new Error('Mock question failure'));
          return;
        }
        try {
          done(work());
        } catch (error) {
          reject(error);
        }
      }, ms);
    });

  const answerShouldFail = () => {
    answerAttempts += 1;
    return answerFail || answerAttempts <= answerFailFirstAttempts;
  };

  return {
    getCurrentQuestion: (sessionId, afterQuestionId) => {
      loadAttempts += 1;
      const shouldFail = fail || loadAttempts <= failFirstAttempts;
      return later<CurrentQuestionResult>(delayMs, shouldFail, () => {
        const session = sessionFor(sessionId);
        moveOn(session, afterQuestionId);
        if (session.onScreen) return { status: 'answered', question: payloadOf(session), verdict: session.onScreen };
        // Out of the match (H18): the sheet while unseen, no more questions and no Day summary.
        if (session.expelled) return { status: 'expelled', notice: pendingMockExpulsion(matchIdForSession(sessionId)) };
        if (session.closed) return { status: 'session-closed' };
        const question = current(session);
        if (!question) {
          recordSessionCompleted(sessionId);
          return { status: 'session-complete' };
        }
        // Back after the accepted window (H16): the question on screen is over, wrong with 0
        // Pulsos; a stake chosen without "Responder" never arrived, so nothing is lost.
        if (session.deliveredAt !== null && now() - session.deliveredAt > ACCEPTED_MS) {
          const verdict = settle(sessionId, session, question, null, 0);
          return { status: 'answered', question: payloadOf(session), verdict };
        }
        return { status: 'question', question: payloadOf(session) };
      });
    },

    submitAnswer: (request) =>
      later<AnswerResult>(answerDelayMs, answerShouldFail(), () => {
        const previous = byRequest.get(request.requestId);
        if (previous) return previous;
        const result = answer(request);
        byRequest.set(request.requestId, result);
        return result;
      }),

    getVerdict: (sessionId, questionId) => {
      const session = sessionFor(sessionId);
      const deliveredAt = session.deliveredAt ?? now();
      // The server answers once its accepted window is over.
      const wait = Math.max(0, deliveredAt + ACCEPTED_MS - now());
      return later<AnswerResult>(wait + answerDelayMs, answerShouldFail(), () => {
        const known = session.verdicts.get(questionId);
        if (known) return { status: 'resolved', verdict: known };
        if (scenario === 'window-closes') session.closed = true;
        if (session.closed) return { status: 'session-closed' };
        const question = current(session);
        if (!question || question.id !== questionId) throw new Error('Mock: unknown question');
        return { status: 'resolved', verdict: settle(sessionId, session, question, null, 0) };
      });
    },
  };
}

export const mockQuestionSource = createMockQuestionSource();
