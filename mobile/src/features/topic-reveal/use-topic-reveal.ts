import { useCallback, useEffect, useRef, useState } from 'react';

import type { Topic, TopicRevealSource } from './topic-reveal-source';

export type RevealRequest = 'idle' | 'pending' | 'error';

export type TopicRevealState =
  | { status: 'loading' }
  | { status: 'load-error' }
  /** Topic not revealed yet: the reel rests on "Tema de hoy". */
  | { status: 'hidden'; request: RevealRequest }
  /**
   * Topic known. `animate` is true only right after this player tapped "Descubrir tema";
   * when the screen opens on an already revealed topic it shows it without spinning.
   */
  | { status: 'revealed'; topic: Topic; reelTopics: string[]; animate: boolean };

/**
 * Loads whether today's topic was revealed and reveals it on demand, through the given
 * port. The reel never spins before the server answers: while waiting, the state stays
 * `hidden` with a pending request, and a failure never invents a topic.
 */
export function useTopicReveal(source: TopicRevealSource, matchId: string) {
  const [state, setState] = useState<TopicRevealState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const mounted = useRef(true);
  const revealing = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    source
      .getTopicRevealStatus(matchId)
      .then((status) => {
        if (!active) return;
        setState(
          status.revealed
            ? { status: 'revealed', topic: status.topic, reelTopics: [], animate: false }
            : { status: 'hidden', request: 'idle' },
        );
      })
      .catch(() => {
        if (active) setState({ status: 'load-error' });
      });
    return () => {
      active = false;
    };
  }, [source, matchId, attempt]);

  const retryLoad = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((n) => n + 1);
  }, []);

  /** "Descubrir tema" and its "Reintentar": one request at a time. */
  const reveal = useCallback(() => {
    if (revealing.current) return;
    revealing.current = true;
    setState({ status: 'hidden', request: 'pending' });
    source
      .revealTopic(matchId)
      .then((result) => {
        if (mounted.current) {
          setState({ status: 'revealed', topic: result.topic, reelTopics: result.reelTopics, animate: true });
        }
      })
      .catch(() => {
        if (mounted.current) setState({ status: 'hidden', request: 'error' });
      })
      .finally(() => {
        revealing.current = false;
      });
  }, [source, matchId]);

  return { state, retryLoad, reveal };
}
