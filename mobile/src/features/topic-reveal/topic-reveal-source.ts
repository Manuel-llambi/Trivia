/**
 * Port for "Descubrir el tema del día" (H6). Server-shaped: the server picks the topic of
 * the session when it builds it (only among topics with enough unseen questions for every
 * player of the match), the same for all players. The app never draws, seeds or picks a
 * topic: it only asks for it and reveals it. The topic is not sent before the player taps
 * "Descubrir tema", and the server remembers that it was revealed (one reveal per session).
 */

export type Topic = {
  id: string;
  /** Display name, e.g. "Geografía". */
  name: string;
};

/** What the screen needs on entry: whether today's topic was already revealed. */
export type TopicRevealStatus =
  | { matchId: string; revealed: false }
  | { matchId: string; revealed: true; topic: Topic };

/** Answer to "Descubrir tema": the final topic plus the decorative names for the reel. */
export type TopicRevealResult = {
  matchId: string;
  topic: Topic;
  /**
   * Names that pass through the reel before it settles. Decorative only, no product
   * value; sent by the server so the app does not keep its own topic list.
   */
  reelTopics: string[];
};

export interface TopicRevealSource {
  getTopicRevealStatus(matchId: string): Promise<TopicRevealStatus>;
  /** Marks today's topic as revealed for this player and returns it. Idempotent. */
  revealTopic(matchId: string): Promise<TopicRevealResult>;
}
