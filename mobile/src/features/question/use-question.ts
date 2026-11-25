import { useCallback, useEffect, useRef, useState } from 'react';

import type { ExpulsionNotice } from '../expulsion/expulsion-source';
import { runWithRetries } from '../session-start/session-start';
import type { StakeSelection } from '../topic-stakes/topic-stakes';

import {
  canSubmit,
  chooseOption,
  chooseStake,
  closeSession,
  expire as expireAnswer,
  fail,
  initialAnswerState,
  rejectStake,
  remainingMs,
  resolve,
  startSending,
  startWaiting,
  type AnswerState,
} from './question';
import { restoreAnswered } from './question-result';
import type { AnswerResult, QuestionPayload, QuestionSource } from './question-source';

export type QuestionLoad =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'closed' }
  | { status: 'complete' }
  /** Out of the match (H18): the sheet while unseen (`notice`), no more questions. */
  | { status: 'expelled'; notice: ExpulsionNotice | null }
  /** `deadline`: local clock time at which the server's visible time ends. */
  | { status: 'ready'; question: QuestionPayload; deadline: number };

let requestCounter = 0;

function newRequestId(questionId: string): string {
  requestCounter += 1;
  return `${questionId}-${Date.now()}-${requestCounter}`;
}

/**
 * The question on screen and the player's answer. Loads the current question from the server
 * (the timer deadline mirrors the time left the server sent), keeps the chosen option and
 * amount, and sends them on "Responder" with silent retries (R1) and one idempotency key per
 * answer, so a retry never answers twice. At 0 without an answer it asks the server for the
 * verdict, which arrives as expired. It never decides an outcome.
 */
export function useQuestion(source: QuestionSource, sessionId: string, now: () => number = Date.now) {
  const [load, setLoad] = useState<QuestionLoad>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [answer, setAnswerState] = useState<AnswerState>(() => initialAnswerState(0));
  const answerRef = useRef(answer);
  const loadRef = useRef(load);
  const mounted = useRef(true);
  const inFlight = useRef(false);
  const pendingKey = useRef<{ payload: string; requestId: string } | null>(null);
  /** Question the player moved on from ("Siguiente pregunta"); kept until a load succeeds. */
  const afterQuestion = useRef<string | undefined>(undefined);

  const setAnswer = useCallback((update: (state: AnswerState) => AnswerState) => {
    answerRef.current = update(answerRef.current);
    setAnswerState(answerRef.current);
  }, []);

  useEffect(() => {
    loadRef.current = load;
  }, [load]);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    source
      .getCurrentQuestion(sessionId, afterQuestion.current)
      .then((result) => {
        if (!active) return;
        afterQuestion.current = undefined;
        if (result.status === 'answered') {
          // Answered before (connection dropped): show the recorded result, send nothing.
          pendingKey.current = null;
          setAnswer(() => restoreAnswered(result.verdict));
          setLoad({ status: 'ready', question: result.question, deadline: now() + result.question.remainingMs });
        } else if (result.status === 'question') {
          // Every question starts with no option and an amount of 0.
          pendingKey.current = null;
          setAnswer(() => initialAnswerState(result.question.availablePulsos));
          setLoad({ status: 'ready', question: result.question, deadline: now() + result.question.remainingMs });
        } else if (result.status === 'expelled') {
          setLoad({ status: 'expelled', notice: result.notice });
        } else {
          setLoad({ status: result.status === 'session-closed' ? 'closed' : 'complete' });
        }
      })
      .catch(() => {
        if (active) setLoad({ status: 'error' });
      });
    return () => {
      active = false;
    };
    // `now` must be a stable clock (Date.now by default).
  }, [source, sessionId, attempt, now, setAnswer]);

  /** Reloads the current question: "Reintentar" after a load error. */
  const reload = useCallback(() => {
    setLoad({ status: 'loading' });
    setAttempt((n) => n + 1);
  }, []);

  /** "Siguiente pregunta": tells the server the player moved on and loads the next question. */
  const next = useCallback(() => {
    const current = loadRef.current;
    if (current.status === 'ready') afterQuestion.current = current.question.questionId;
    reload();
  }, [reload]);

  const handleResult = useCallback(
    (questionId: string, result: AnswerResult) => {
      const current = loadRef.current;
      if (!mounted.current || current.status !== 'ready' || current.question.questionId !== questionId) return;
      switch (result.status) {
        case 'resolved':
          // A definitive answer: a later send gets a new key.
          pendingKey.current = null;
          setAnswer((state) => resolve(state, result.verdict));
          break;
        case 'stake-rejected':
          pendingKey.current = null;
          setAnswer((state) => rejectStake(state, result.availablePulsos));
          break;
        case 'session-closed':
          pendingKey.current = null;
          setAnswer(closeSession);
          break;
      }
    },
    [setAnswer],
  );

  const sendAnswer = useCallback(
    (question: QuestionPayload, optionId: string, stake: number) => {
      if (inFlight.current) return;
      inFlight.current = true;
      const payload = JSON.stringify({ questionId: question.questionId, optionId, stake });
      const previous = pendingKey.current;
      const requestId = previous && previous.payload === payload ? previous.requestId : newRequestId(question.questionId);
      pendingKey.current = { payload, requestId };

      runWithRetries(() =>
        source.submitAnswer({ sessionId, questionId: question.questionId, optionId, stake, requestId }),
      )
        .then((result) => handleResult(question.questionId, result))
        .catch(() => {
          // Keep the key: "Reintentar" with the same answer is the same request.
          if (mounted.current) setAnswer(fail);
        })
        .finally(() => {
          inFlight.current = false;
        });
    },
    [source, sessionId, handleResult, setAnswer],
  );

  const fetchVerdict = useCallback(
    (question: QuestionPayload) => {
      if (inFlight.current) return;
      inFlight.current = true;
      runWithRetries(() => source.getVerdict(sessionId, question.questionId))
        .then((result) => handleResult(question.questionId, result))
        .catch(() => {
          if (mounted.current) setAnswer(fail);
        })
        .finally(() => {
          inFlight.current = false;
        });
    },
    [source, sessionId, handleResult, setAnswer],
  );

  const select = useCallback((optionId: string) => setAnswer((state) => chooseOption(state, optionId)), [setAnswer]);
  const selectStake = useCallback(
    (selection: StakeSelection) => setAnswer((state) => chooseStake(state, selection)),
    [setAnswer],
  );

  /** "Responder": freezes the timer at the tap and sends option and amount. */
  const submit = useCallback(() => {
    const current = loadRef.current;
    if (current.status !== 'ready') return;
    const state = answerRef.current;
    const msLeft = remainingMs(current.deadline, now());
    if (!canSubmit(state, msLeft) || state.optionId === null) return;
    setAnswer((s) => startSending(s, msLeft));
    sendAnswer(current.question, state.optionId, state.stake.amount);
  }, [now, sendAnswer, setAnswer]);

  /** The timer reached 0: without an answer, wait for the server verdict (expired). */
  const expire = useCallback(() => {
    const current = loadRef.current;
    if (current.status !== 'ready' || answerRef.current.phase !== 'choosing') return;
    setAnswer(expireAnswer);
    fetchVerdict(current.question);
  }, [fetchVerdict, setAnswer]);

  /** "Reintentar" of the error block: the same answer, or the verdict after 0. */
  const retry = useCallback(() => {
    const current = loadRef.current;
    const state = answerRef.current;
    if (current.status !== 'ready' || state.phase !== 'error') return;
    if (state.pending === 'verdict') {
      setAnswer(startWaiting);
      fetchVerdict(current.question);
      return;
    }
    if (state.optionId === null) return;
    setAnswer((s) => ({ ...s, phase: 'sending' }));
    sendAnswer(current.question, state.optionId, state.stake.amount);
  }, [fetchVerdict, sendAnswer, setAnswer]);

  return { load, answer, reload, next, select, selectStake, submit, expire, retry };
}
