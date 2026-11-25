import { router, Stack, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import {
  AccessibilityInfo,
  BackHandler,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnswerCard } from '@/components/ds/answer-card';
import { Button } from '@/components/ds/button';
import { ResultCard } from '@/components/ds/result-card';
import { ExpulsionSheet } from '@/components/expulsion/expulsion-sheet';
import { MatchDetailError } from '@/components/match-detail/match-detail-body';
import { LeaveSessionOverlay } from '@/components/question/leave-session-overlay';
import { QuestionHeader } from '@/components/question/question-header';
import { QuestionStake } from '@/components/question/question-stake';
import { QuestionTimer } from '@/components/question/question-timer';
import { mockExpulsionSource } from '@/features/expulsion/mock-expulsion-source';
import { mockQuestionSource } from '@/features/question/mock-question-source';
import {
  CONNECTION_ERROR_MESSAGE,
  formatOptionLabel,
  getFooterAction,
  isAnswerLocked,
  optionLetter,
  SESSION_CLOSED_MESSAGE,
  type AnswerState,
} from '@/features/question/question';
import {
  formatMovement,
  formatResultAnnouncement,
  formatResultOptionLabel,
  getOptionDisplay,
  namesCorrectOption,
  nextActionLabel,
  resultMark,
  resultNote,
  resultTitle,
  shownOutcome,
  showsResult,
  type ShownOutcome,
} from '@/features/question/question-result';
import type { QuestionPayload } from '@/features/question/question-source';
import { useQuestion } from '@/features/question/use-question';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import type { StakeSelection } from '@/features/topic-stakes/topic-stakes';
import { useTheme } from '@/theme';

/** Prompt measured on `Pregunta/Elegida.png` (~28px); no DS token at that size (provisional). */
const PROMPT_SIZE = 28;
const PROMPT_LINE = 34;

/**
 * Question screen (H11, DS template "Pregunta"). Container: wires the question port to the
 * header, the four `AnswerCard`, the per-question `ConfidenceControl` and the single `brand`
 * button. The server sends the question without the correct option, runs the clock and
 * resolves; the screen only shows the deadline, the choice and the preview.
 *
 * Correct verdict (H12, `Pregunta/Respondida.png`): the timer stays frozen, the correct option
 * says "Correcta", the others dim, the per-question confidence goes away and the `ResultCard`
 * shows "Acertaste", the movement and the explanation. Wrong verdict (H13, no reference image,
 * built like `Respondida.png`): the chosen option says "Incorrecta", the correct one "Correcta",
 * the other two dim, and the card says "No era esa" with the loss. Expired verdict (H14, no
 * reference image): the timer stays at 0, the correct option says "Correcta", the other three
 * dim and none shows as chosen; the card says "Se terminó el tiempo" with "0 pulsos" and "Cuenta
 * como error, no perdiste pulsos." before the explanation. "Siguiente pregunta" loads the next
 * question; after the last one it tells the server and opens the Day summary (H17).
 *
 * Leaving and coming back (H16): the close button and the system back button open "¿Salir de
 * la sesión?"; "Salir" goes back to the Match detail while the server clock keeps running. The
 * Match detail brings the player back here, and the screen shows whatever the server reports,
 * with no intermediate screen: the question on screen with its time left, a recorded result
 * (answered before the connection dropped, or expired while away), the next pending question,
 * or the closed block when the window closed. Nothing is resumed from a local clock.
 *
 * Expulsion (H18, N3): when the server says a result emptied the total bag, the button under
 * the result reads "Continuar" (provisional); tapping it tells the server, which ends the
 * session for the player and sends the expulsion sheet. No Day summary. The sheet closes to
 * the Match detail ("Ver ranking", the veil or the system back button) and is marked as seen,
 * so entering this session again goes straight back to the Match detail.
 */
export default function QuestionScreen() {
  const { sessionId, matchId } = useLocalSearchParams<{ sessionId: string; matchId?: string }>();
  const { load, answer, reload, next: loadNext, select, selectStake, submit, expire, retry } = useQuestion(
    mockQuestionSource,
    sessionId,
  );
  const [leaveOpen, setLeaveOpen] = useState(false);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const reducedMotion = useReducedMotion();

  const backToMatch = useCallback(
    (fallbackMatchId?: string) => {
      const target = matchId ?? fallbackMatchId;
      if (target) router.dismissTo({ pathname: '/match/[id]', params: { id: target } });
      else router.dismissTo('/');
    },
    [matchId],
  );

  // The system back button asks first, like the close button (the swipe back is disabled).
  // Not once the session is over: closed, complete or expelled (the sheet handles back).
  useEffect(() => {
    if (load.status === 'closed' || load.status === 'complete' || load.status === 'expelled') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      setLeaveOpen(true);
      return true;
    });
    return () => subscription.remove();
  }, [load.status]);

  // Nothing left to play (the server confirmed the last question, or the player came back to
  // a finished session): the Day summary (H17, N2) takes this screen's place, so going back
  // from it lands on the Match detail, never on a question.
  useEffect(() => {
    if (load.status !== 'complete') return;
    router.replace({ pathname: '/summary/[sessionId]', params: matchId ? { sessionId, matchId } : { sessionId } });
  }, [load.status, matchId, sessionId]);

  // Expelled with the sheet already seen (e.g. entering the session again): nothing to show here.
  const expelledAndSeen = load.status === 'expelled' && load.notice === null;
  useEffect(() => {
    if (expelledAndSeen) backToMatch();
  }, [expelledAndSeen, backToMatch]);

  const expulsion = load.status === 'expelled' ? load.notice : null;
  const closeExpulsion = () => {
    if (!expulsion) return;
    // Fire and forget: if it fails, the server keeps it unseen and the Match detail shows it again.
    mockExpulsionSource.markExpulsionSeen(expulsion.matchId).catch(() => undefined);
    backToMatch(expulsion.matchId);
  };

  const question = load.status === 'ready' ? load.question : null;
  const closed = load.status === 'closed' || (question !== null && answer.phase === 'closed');
  const block = getBlock(load.status, answer, closed);

  // Announces the error or closed block (iOS; Android reads the live region).
  const blockMessage = block?.message;
  useEffect(() => {
    if (blockMessage && Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(blockMessage);
  }, [blockMessage]);

  // Brings the result into view on short screens (instant with reduced motion).
  const resultShown = question !== null && showsResult(answer);
  useEffect(() => {
    if (resultShown) scrollRef.current?.scrollToEnd({ animated: !reducedMotion });
  }, [resultShown, reducedMotion]);

  const action = question ? getFooterAction(answer) : null;
  const onBlockAction = block?.action === 'back' ? () => backToMatch() : block?.action === 'reload' ? reload : retry;

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ gestureEnabled: false }} />
      <Screen
        scrollRef={scrollRef}
        header={
          <QuestionHeader
            position={question ? { number: question.number, total: question.total } : null}
            onClose={() => setLeaveOpen(true)}
            timer={
              question ? (
                <QuestionTimer
                  key={question.questionId}
                  deadline={load.status === 'ready' ? load.deadline : 0}
                  visibleMs={question.visibleMs}
                  frozenMs={answer.frozenMs}
                  onExpire={expire}
                />
              ) : null
            }
          />
        }
        footer={
          <>
            {block && (
              <View accessibilityLiveRegion="polite">
                <MatchDetailError message={block.message} actionLabel={block.actionLabel} onRetry={onBlockAction} />
              </View>
            )}
            {action?.kind === 'answer' && (
              <Button label="Responder" variant="brand" disabled={action.disabled} busy={action.busy} onPress={submit} />
            )}
            {/* After the 7th the server answers `session-complete` and the effect above opens the
                summary; after a result that emptied the bag it answers `expelled` (H18). */}
            {action?.kind === 'next' && (
              <Button label={nextActionLabel(answer.verdict)} variant="brand" onPress={loadNext} />
            )}
          </>
        }>
        {question ? (
          <QuestionBody
            key={question.questionId}
            question={question}
            answer={answer}
            onSelect={select}
            onSelectStake={selectStake}
          />
        ) : load.status === 'loading' ? (
          <QuestionSkeleton />
        ) : null}
      </Screen>
      <LeaveSessionOverlay
        visible={leaveOpen}
        onStay={() => setLeaveOpen(false)}
        onLeave={() => {
          setLeaveOpen(false);
          backToMatch();
        }}
      />
      <ExpulsionSheet notice={expulsion} onClose={closeExpulsion} />
    </View>
  );
}

type Block = { message: string; actionLabel: string; action: 'back' | 'reload' | 'retry' };

/** Error and closed blocks of the foot (DS "Carga y error", R1 and R6). */
function getBlock(loadStatus: string, answer: AnswerState, closed: boolean): Block | null {
  if (closed) return { message: SESSION_CLOSED_MESSAGE, actionLabel: 'Volver a la partida', action: 'back' };
  if (loadStatus === 'error') return { message: CONNECTION_ERROR_MESSAGE, actionLabel: 'Reintentar', action: 'reload' };
  if (loadStatus === 'ready' && answer.phase === 'error') {
    return { message: CONNECTION_ERROR_MESSAGE, actionLabel: 'Reintentar', action: 'retry' };
  }
  return null;
}

type QuestionBodyProps = {
  question: QuestionPayload;
  answer: AnswerState;
  onSelect: (optionId: string) => void;
  onSelectStake: (selection: StakeSelection) => void;
};

/**
 * Topic label, prompt, the four options and the per-question confidence; after the verdict
 * (correct, wrong or expired), the options settle and the `ResultCard` takes the place of the
 * confidence.
 */
function QuestionBody({ question, answer, onSelect, onSelectStake }: QuestionBodyProps) {
  const { colors, space, typography } = useTheme();
  const locked = isAnswerLocked(answer);
  const outcome = shownOutcome(answer);
  const correctIndex = answer.verdict
    ? question.options.findIndex((option) => option.id === answer.verdict?.correctOptionId)
    : -1;

  return (
    <>
      <View style={{ gap: space['space-2'] }}>
        <Text style={[typography.label, { color: colors['text-muted'] }]}>{question.topicName}</Text>
        <Text
          accessibilityRole="header"
          style={[typography.title, { fontSize: PROMPT_SIZE, lineHeight: PROMPT_LINE, color: colors.text }]}>
          {question.prompt}
        </Text>
      </View>
      <View style={{ gap: space['space-3'] }}>
        {question.options.map((option, index) => {
          const letter = optionLetter(index);
          const display = getOptionDisplay(answer, option.id);
          const settled = display === 'correct' || display === 'wrong' || display === 'dim';
          return (
            <AnswerCard
              key={option.id}
              letter={letter}
              text={option.text}
              state={display}
              mark={settled ? resultMark(display) : 'Elegida'}
              locked={locked}
              accessibilityLabel={
                settled
                  ? formatResultOptionLabel(letter, option.text, display)
                  : formatOptionLabel(letter, option.text, display === 'selected')
              }
              onPress={() => onSelect(option.id)}
            />
          );
        })}
      </View>
      {outcome && answer.verdict ? (
        <QuestionResult
          outcome={outcome}
          explanation={answer.verdict.explanation}
          movement={answer.verdict.movement}
          correctOption={
            namesCorrectOption(outcome) && correctIndex >= 0
              ? { letter: optionLetter(correctIndex), text: question.options[correctIndex].text }
              : undefined
          }
        />
      ) : (
        <QuestionStake
          presets={question.stakePresets}
          selection={answer.stake}
          available={answer.available}
          locked={locked}
          onSelect={onSelectStake}
        />
      )}
    </>
  );
}

type QuestionResultProps = {
  outcome: ShownOutcome;
  movement: number;
  explanation: string;
  /** Named in the announcement of a wrong or expired answer. */
  correctOption?: { letter: string; text: string };
};

/**
 * `ResultCard` of a verdict: "Acertaste", "No era esa" or "Se terminó el tiempo", the ledger
 * movement ("+5 pulsos", "-5 pulsos", "0 pulsos"), the time-over note and the explanation.
 */
function QuestionResult({ outcome, movement, explanation, correctOption }: QuestionResultProps) {
  const display = formatMovement(movement);
  const title = resultTitle(outcome);
  const note = resultNote(outcome);
  return (
    <ResultCard
      title={title}
      movement={display.text}
      tone={display.tone}
      note={note}
      explanation={explanation}
      announcement={formatResultAnnouncement(title, display, explanation, correctOption, note)}
    />
  );
}

/** DS "Carga y error": `surface-2` shapes of the prompt, the options and the pills, no spinner. */
function QuestionSkeleton() {
  const { colors, space, radius } = useTheme();
  const shape = (height: number, width: `${number}%` = '100%') => ({
    height,
    width,
    borderRadius: radius['radius-md'],
    backgroundColor: colors['surface-2'],
  });
  return (
    <View accessible accessibilityLabel="Cargando la pregunta" style={{ gap: space['space-3'] }}>
      <View style={shape(16, '30%')} />
      <View style={shape(68)} />
      {[0, 1, 2, 3].map((key) => (
        <View key={key} style={shape(68)} />
      ))}
    </View>
  );
}

type ScreenProps = {
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
  scrollRef: RefObject<ScrollViewInstance | null>;
};

function Screen({ header, footer, children, scrollRef }: ScreenProps) {
  const { colors, space, scheme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      {header}
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{
          paddingHorizontal: space['space-5'],
          paddingTop: space['space-6'],
          paddingBottom: space['space-6'],
          gap: space['space-6'],
        }}>
        {children}
      </ScrollView>
      {/* "Responder" anchored at the foot (reference); header and button stay fixed. */}
      <View
        style={{
          paddingHorizontal: space['space-5'],
          paddingTop: space['space-3'],
          paddingBottom: insets.bottom + space['space-5'],
          gap: space['space-4'],
          backgroundColor: colors.bg,
        }}>
        {footer}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
