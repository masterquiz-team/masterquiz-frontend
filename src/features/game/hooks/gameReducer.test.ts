import { describe, expect, it } from "vitest";
import type { GameView } from "../types";
import { gameReducer, initGameState, type GameState } from "./gameReducer";

const game = (phase: GameView["phase"]) => ({ phase }) as GameView;
const failure = { status: 500, message: "Server error" };

function state(overrides: Partial<GameState> = {}): GameState {
  return {
    ...initGameState({ game: game("question"), error: null }),
    ...overrides,
  };
}

describe("initGameState", () => {
  it("starts idle with the server-rendered game and error", () => {
    const initial = game("question");
    expect(initGameState({ game: initial, error: failure })).toEqual({
      game: initial,
      error: failure,
      selected: null,
      pending: false,
      transition: 0,
      recoveryTarget: null,
    });
  });
});

describe("gameReducer", () => {
  it("stores the selected answer", () => {
    expect(gameReducer(state(), { type: "answer-selected", index: 2 })).toEqual(
      state({ selected: 2 }),
    );
  });

  it("clears the previous error when a request starts", () => {
    const next = gameReducer(state({ error: failure, selected: 1 }), {
      type: "request-started",
    });
    expect(next).toEqual(state({ pending: true, selected: 1 }));
  });

  it("replaces the game and resets the selection on success", () => {
    const updated = game("feedback");
    const next = gameReducer(
      state({ pending: true, selected: 3, transition: 4 }),
      { type: "request-succeeded", game: updated },
    );
    expect(next).toEqual(state({ game: updated, transition: 5 }));
  });

  it("advances locally, preserving base fields and the countdown timer reference", () => {
    const base = {
      attempt: {
        id: 1,
        quizId: 2,
        startedAt: "2026-10-27T10:00:00",
        finishedAt: null,
        status: "IN_PROGRESS" as const,
      },
      category: { id: 3, name: "Science" },
      difficulty: "easy" as const,
      title: "Quiz",
      total: 10,
      answered: 1,
      score: 10,
      timer: {
        deadline: "2026-10-27T10:05:00Z",
        serverNow: "2026-10-27T10:01:00Z",
      },
    };
    const question = {
      id: 4,
      text: "Next?",
      index: 1,
      options: [
        { id: 5, text: "A", questionId: 4 },
        { id: 6, text: "B", questionId: 4 },
      ],
    };
    const feedback: GameView = {
      ...base,
      phase: "feedback",
      question: { ...question, index: 0 },
      nextQuestion: question,
      review: {
        answerId: 5,
        correct: true,
        pointsEarned: 10,
        correctOptionIds: [5],
        explanation: null,
      },
    };
    const current = state({
      game: feedback,
      selected: 5,
      error: failure,
      pending: true,
      transition: 4,
    });
    const next = gameReducer(current, { type: "question-advanced" });
    expect(next).toEqual(
      state({
        game: { ...base, phase: "question", question },
        transition: 5,
      }),
    );
    expect(next.game?.timer).toBe(feedback.timer);
    expect(next.game).not.toHaveProperty("review");
    expect(next.game).not.toHaveProperty("nextQuestion");
  });

  it.each([
    null,
    ...(
      [
        "question",
        "feedback",
        "ready-to-finish",
        "timed-out",
        "finished",
      ] as const
    ).map(game),
  ])(
    "does not advance without feedback containing a next question: %j",
    (game) => {
      const current = state({
        game,
        selected: 2,
        error: failure,
        transition: 3,
      });
      expect(gameReducer(current, { type: "question-advanced" })).toBe(current);
    },
  );

  it("keeps the game and selection when a request fails", () => {
    const current = state({ pending: true, selected: 3, transition: 1 });
    const next = gameReducer(current, {
      type: "request-failed",
      error: failure,
    });
    expect(next).toEqual(
      state({ game: current.game, selected: 3, error: failure, transition: 2 }),
    );
  });

  it("remembers where to send a player whose attempt was lost", () => {
    const target = { categoryId: 7, difficulty: "hard" as const };
    expect(
      gameReducer(state(), { type: "recovery-found", target }).recoveryTarget,
    ).toBe(target);
  });
});
