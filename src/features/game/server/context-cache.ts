import "server-only";

import type { GameContext } from "./game-view";

type StaticContext = Pick<GameContext, "quiz" | "category" | "options">;
type Entry = {
  quizId: number;
  expiresAt: number;
  promise: Promise<StaticContext>;
  value?: StaticContext;
  correctTexts?: string[][];
};

export const CONTEXT_CACHE_TTL_MS = 30 * 60 * 1000;
export const CONTEXT_CACHE_MAX_ENTRIES = 500;

// Share across module instances in the same JS realm, never across processes.
const key = Symbol.for("masterquiz.game.context-cache");
const globals = globalThis as typeof globalThis & {
  [key]?: Map<number, Entry>;
};
const store = (globals[key] ??= new Map<number, Entry>());

function getEntry(attemptId: number) {
  const entry = store.get(attemptId);
  if (entry && entry.expiresAt <= Date.now()) {
    store.delete(attemptId);
    return undefined;
  }
  return entry;
}

export function getStaticContext(
  attemptId: number,
  quizId: number,
  build: () => Promise<StaticContext>,
): Promise<StaticContext> {
  const cached = getEntry(attemptId);
  if (cached?.quizId === quizId) return cached.promise;
  store.delete(attemptId);
  // Entries are always inserted fresh, so the oldest one also expires first.
  while (store.size >= CONTEXT_CACHE_MAX_ENTRIES)
    store.delete(store.keys().next().value!);

  const entry: Entry = {
    quizId,
    expiresAt: Date.now() + CONTEXT_CACHE_TTL_MS,
    promise: build(),
  };
  entry.promise = entry.promise.then(
    (value) => {
      entry.value = value;
      return value;
    },
    (error) => {
      // An older rejected build must not remove its replacement.
      if (store.get(attemptId) === entry) store.delete(attemptId);
      throw error;
    },
  );
  store.set(attemptId, entry);
  return entry.promise;
}

function matchingEntry(context: GameContext) {
  const entry = getEntry(context.attempt.id);
  return entry?.quizId === context.attempt.quizId &&
    entry.value?.quiz === context.quiz &&
    entry.value.options === context.options
    ? entry
    : undefined;
}

export function getCachedCorrectTexts(context: GameContext) {
  return matchingEntry(context)?.correctTexts;
}

export function cacheCorrectTexts(context: GameContext, texts: string[][]) {
  const entry = matchingEntry(context);
  if (entry) entry.correctTexts = texts;
}

export function resetContextCache() {
  store.clear();
}
