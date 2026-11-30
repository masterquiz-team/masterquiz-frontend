import "server-only";
import {
  ApiError,
  invalidContract,
  isRecord,
  jsonBody,
} from "@/lib/api/server";
import { getCategory } from "@/features/categories/server/api";
import {
  parsePlayerOptions,
  parseRevealedOptions,
  parsePlayerAttempt,
  parsePlayerQuiz,
  parseRecordedAnswer,
  parseSubmittedAnswer,
} from "./contracts";
import type { GameView, RecordedAnswer, SubmittedAnswer } from "../types";
import { getDifficulty, type Difficulty } from "../difficulty";
import {
  buildGameView as buildView,
  getAnsweredQuestions as answeredQuestions,
  GameStateError,
  type ContextOption,
  type GameContext,
} from "@/features/game/server/game-view";
import {
  attemptRequest,
  getQuizAttempt,
  startRandomQuizAttempt,
  quizRequest,
} from "./api";

import {
  cacheCorrectTexts,
  getCachedCorrectTexts,
  getStaticContext,
} from "./context-cache";

const NOT_ENOUGH_QUESTIONS =
  "Not enough questions for a random quiz at this difficulty yet. Choose another difficulty or a ready-made quiz.";

export async function getHistory(attemptId: number) {
  return attemptRequest(`/quiz-attempts/answers/${attemptId}`, (value) => {
    if (!Array.isArray(value)) invalidContract();
    const history = value.map(parseRecordedAnswer);
    if (
      history.some((a) => a.quizAttemptId !== attemptId) ||
      new Set(history.flatMap((a) => (a.id === undefined ? [] : [a.id])))
        .size !== history.filter((a) => a.id !== undefined).length
    )
      invalidContract();
    return history;
  });
}
export async function recordAnswer(attemptId: number, answerId: number) {
  return attemptRequest(
    "/quiz-attempts/answers/create",
    (value) => {
      const answer = parseSubmittedAnswer(value);
      if (answer.quizAttemptId !== attemptId || answer.answerId !== answerId)
        invalidContract();
      return answer;
    },
    jsonBody("POST", { quizAttemptId: attemptId, answerId }),
  );
}
export async function finishAttempt(attemptId: number) {
  return attemptRequest(
    `/quiz-attempts/${attemptId}/finish`,
    (value) => {
      const attempt = parsePlayerAttempt(value);
      if (
        attempt.id !== attemptId ||
        attempt.status !== "FINISHED" ||
        !attempt.finishedAt
      )
        invalidContract();
      return attempt;
    },
    { method: "PUT" },
  );
}

type PrivateQuiz = GameContext["quiz"];
export async function getPrivateQuiz(id: number): Promise<PrivateQuiz> {
  return quizRequest(`/quiz/${id}`, (value) => {
    const quiz = parsePlayerQuiz(value);
    if (
      quiz.id !== id ||
      quiz.listOfQuestions.length !==
        getDifficulty(quiz.difficulty)!.questionCount ||
      !isRecord(value) ||
      !Array.isArray(value.listOfQuestions)
    )
      invalidContract();
    const rawQuestions = value.listOfQuestions;
    return {
      ...quiz,
      // The backend list has no explicit order; sort so resume stays stable.
      listOfQuestions: quiz.listOfQuestions
        .map((q, index) => {
          const raw = rawQuestions[index];
          return {
            ...q,
            feedback:
              isRecord(raw) &&
              typeof raw.feedback === "string" &&
              raw.feedback.trim()
                ? raw.feedback
                : null,
          };
        })
        .sort((a, b) => a.id - b.id),
    };
  });
}
export async function getPlayerOptions(
  questionId: number,
): Promise<ContextOption[]> {
  return quizRequest(`/answers/question/${questionId}/quiz`, (value) =>
    parsePlayerOptions(value, questionId),
  );
}
async function getRevealedOptions(questionId: number) {
  return quizRequest(`/answers/question/${questionId}`, (value) =>
    parseRevealedOptions(value, questionId),
  );
}

// Convert pure domain failures to the existing BFF error contract.
function gameState<T>(work: () => T): T {
  try {
    return work();
  } catch (error) {
    if (error instanceof GameStateError)
      throw new ApiError(error.status, error.message);
    throw error;
  }
}
export const buildGameView = (
  context: GameContext,
  history: RecordedAnswer[],
) => gameState(() => buildView(context, history));
export const getAnsweredQuestions = (
  context: GameContext,
  history: RecordedAnswer[],
) => gameState(() => answeredQuestions(context, history));

// Cache quiz/category/options only; upstream checks the fresh attempt every time.
// Process-local, best effort: quiz edits (and corrected answer keys on the
// results screen) are not seen until the entry expires.
// Correctness never depends on a cache hit.
export async function loadGameContext(attemptId: number): Promise<GameContext> {
  const attempt = await getQuizAttempt(attemptId);
  const staticContext = await getStaticContext(
    attemptId,
    attempt.quizId,
    async () => {
      const quiz = await getPrivateQuiz(attempt.quizId);
      const [category, options] = await Promise.all([
        getCategory(quiz.categoryId),
        Promise.all(quiz.listOfQuestions.map((q) => getPlayerOptions(q.id))),
      ]);
      const value = { quiz, category, options };
      getAnsweredQuestions({ attempt, ...value }, []);
      return value;
    },
  );
  const context = { attempt, ...staticContext };
  getAnsweredQuestions(context, []);
  return context;
}

export async function reviewGame(
  context: GameContext,
  history: RecordedAnswer[],
  questionId: number,
  submission?: SubmittedAnswer,
): Promise<GameView> {
  const current = buildGameView(context, history);
  if (current.phase === "finished" || current.phase === "timed-out")
    return withCorrectAnswers(current, context);
  const index = context.quiz.listOfQuestions.findIndex(
    (q) => q.id === questionId,
  );
  const record = getAnsweredQuestions(context, history).get(index);
  if (!record)
    throw new ApiError(409, "Feedback is available only for a saved answer.");
  // History has no correct IDs/feedback yet (null fields). Use them when the
  // backend fills them; otherwise reveal options only after history proves
  // the submission.
  submission ??= record.reveal && { ...record, ...record.reveal };
  const options = submission?.correctAnswerIds.length
    ? undefined
    : await getRevealedOptions(questionId);
  const feedback = gameState(() =>
    buildView(context, history, { questionId, options, submission }),
  );
  return feedback.phase === "feedback" && current.phase === "question"
    ? { ...feedback, nextQuestion: current.question }
    : feedback;
}

// IDs and option text come exclusively from the ownership-checked server context.
// A failed reveal degrades only its row; summary and replay remain available.
export async function withCorrectAnswers(
  game: GameView,
  context: GameContext,
): Promise<GameView> {
  if (
    game.phase !== "finished" ||
    game.attempt.status !== "FINISHED" ||
    context.attempt.status !== "FINISHED"
  )
    return game;
  let complete = true;
  const cachedTexts = getCachedCorrectTexts(context);
  const texts =
    cachedTexts ??
    (await Promise.all(
      context.quiz.listOfQuestions.map(async (question, index) => {
        try {
          const revealed = await getRevealedOptions(question.id);
          const options = context.options[index];
          const correct = revealed.filter((option) => option.correct);
          if (
            !revealed.length ||
            revealed.length !== options.length ||
            new Set(revealed.map((option) => option.id)).size !==
              revealed.length ||
            !correct.length ||
            revealed.some(
              (option) => !options.some((player) => player.id === option.id),
            )
          )
            invalidContract();
          return correct.map(
            (option) => options.find((player) => player.id === option.id)!.text,
          );
        } catch (error) {
          // A dead session must not render a results page with silent holes.
          if (
            error instanceof ApiError &&
            (error.status === 401 || error.status === 403)
          )
            throw error;
          complete = false;
          console.error(
            `Correct answers unavailable for question ${question.id}`,
            error instanceof ApiError ? error.status : error,
          );
          return [];
        }
      }),
    ));
  if (!cachedTexts && complete) cacheCorrectTexts(context, texts);
  const byQuestion = new Map(
    context.quiz.listOfQuestions.map((question, index) => [
      question.id,
      texts[index],
    ]),
  );
  return {
    ...game,
    results: game.results.map((answer) => ({
      ...answer,
      correctAnswers: byQuestion.get(answer.questionId) ?? [],
    })),
  };
}

export async function loadGame(
  attemptId: number,
  reviewQuestionId?: number,
): Promise<GameView> {
  const [context, history] = await Promise.all([
    loadGameContext(attemptId),
    getHistory(attemptId),
  ]);
  return reviewQuestionId === undefined
    ? withCorrectAnswers(buildGameView(context, history), context)
    : reviewGame(context, history, reviewQuestionId);
}

export async function startGame(categoryId: number, difficulty: Difficulty) {
  const configuration = getDifficulty(difficulty);
  if (!configuration?.available)
    throw new ApiError(400, "This difficulty is unavailable.");
  const category = await getCategory(categoryId);
  if (category.id !== categoryId) invalidContract();
  try {
    const attempt = await startRandomQuizAttempt({
      // Backend requires 2–20 characters; the title is not shown to players.
      quizTitle: `${configuration.label} quiz`,
      category: category.name,
      difficulty: configuration.apiName,
    });
    const quiz = await quizRequest(`/quiz/${attempt.quizId}`, parsePlayerQuiz);
    if (
      quiz.id !== attempt.quizId ||
      quiz.categoryId !== categoryId ||
      quiz.difficulty !== difficulty
    )
      invalidContract();
    // Validate before returning the attempt so the client never saves a short quiz.
    if (quiz.listOfQuestions.length < configuration.questionCount)
      throw new ApiError(409, NOT_ENOUGH_QUESTIONS);
    return attempt;
  } catch (error) {
    // The backend answers 409 when a category/difficulty has too few questions.
    if (error instanceof ApiError && error.status === 409)
      throw new ApiError(409, NOT_ENOUGH_QUESTIONS);
    if (
      error instanceof ApiError &&
      (error.status === 400 || error.status === 404)
    )
      throw new ApiError(
        error.status,
        "A quiz could not be started for this category and difficulty yet.",
      );
    throw error;
  }
}

// Best-effort exclusion in this module's process only: not a distributed lock,
// not shared across workers, replicas, serverless instances or restarts. Saved
// history prevents sequential replays (including a lost response) from issuing
// another POST. Simultaneous requests on different processes still need backend
// uniqueness/transactional idempotency, which the current contract does not offer.
const activeMutations = new Set<number>();
export async function withAttemptMutation<T>(
  id: number,
  work: () => Promise<T>,
) {
  if (activeMutations.has(id))
    throw new ApiError(
      409,
      "A request for this attempt is already in progress. Reload saved progress.",
    );
  activeMutations.add(id);
  try {
    return await work();
  } finally {
    activeMutations.delete(id);
  }
}
