import { beforeEach, expect, it, vi } from "vitest";
import {
  CONTEXT_CACHE_MAX_ENTRIES,
  getStaticContext,
  resetContextCache,
} from "./context-cache";
import type { GameContext } from "./game-view";

const value: Pick<GameContext, "quiz" | "category" | "options"> = {
  quiz: {
    id: 2,
    title: "Quiz",
    categoryId: 3,
    difficulty: "easy",
    listOfQuestions: [],
  },
  category: { id: 3, name: "Science" },
  options: [],
};
beforeEach(() => resetContextCache());

it("evicts the oldest entry at the size bound", async () => {
  const build = vi.fn(async () => value);
  for (let id = 0; id < CONTEXT_CACHE_MAX_ENTRIES; id++)
    await getStaticContext(id, 2, build);
  await getStaticContext(CONTEXT_CACHE_MAX_ENTRIES, 2, build);
  build.mockClear();
  await getStaticContext(1, 2, build);
  expect(build).not.toHaveBeenCalled();
  await getStaticContext(0, 2, build);
  expect(build).toHaveBeenCalledTimes(1);
});

it("keeps a newer entry when an older build for the same attempt fails", async () => {
  let failOld!: (error: Error) => void;
  const old = getStaticContext(
    1,
    2,
    () => new Promise((_, reject) => (failOld = reject)),
  );
  const build = vi.fn(async () => value);
  await getStaticContext(1, 9, build);
  failOld(new Error("Unavailable"));
  await expect(old).rejects.toThrow("Unavailable");
  await getStaticContext(1, 9, build);
  expect(build).toHaveBeenCalledTimes(1);
});

it("shares the store across module instances", async () => {
  const build = vi.fn(async () => value);
  await getStaticContext(1, 2, build);
  vi.resetModules();
  const other = await import("./context-cache");
  await other.getStaticContext(1, 2, build);
  expect(build).toHaveBeenCalledTimes(1);
  other.resetContextCache();
  await getStaticContext(1, 2, build);
  expect(build).toHaveBeenCalledTimes(2);
});
