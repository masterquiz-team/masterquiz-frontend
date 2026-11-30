import type { Difficulty } from "./difficulty";

export type PlayerQuestion = { id: number; text: string };
export type PlayerQuiz = {
  id: number;
  title: string;
  difficulty: Difficulty;
  categoryId: number;
  listOfQuestions: PlayerQuestion[];
};
export type PlayerAttempt = {
  id: number;
  quizId: number;
  startedAt: string;
  finishedAt: string | null;
  status: "IN_PROGRESS" | "FINISHED";
};

export type RecordedAnswer = {
  id?: number;
  quizAttemptId: number;
  answerId: number;
  correctAnswer: boolean;
  // Present only when the backend fills these fields in answer history.
  reveal?: AnswerReveal;
};
export type AnswerReveal = {
  questionId: number;
  correctAnswerIds: number[];
  feedback: string | null;
};
export type SubmittedAnswer = RecordedAnswer & AnswerReveal;
export type PlayerOption = { id: number; text: string; questionId: number };
export type GameQuestion = {
  id: number;
  text: string;
  index: number;
  options: PlayerOption[];
};
export type GameReview = {
  answerId: number;
  correct: boolean;
  pointsEarned: number;
  correctOptionIds: number[];
  explanation: string | null;
};
export type GameResultAnswer = {
  correctAnswers: string[];
  questionId: number;
  questionText: string;
  answerText: string | null;
  outcome: "correct" | "wrong" | "skipped";
};
type GameBase = {
  attempt: PlayerAttempt;
  category: { id: number; name: string };
  difficulty: Difficulty;
  title: string;
  total: number;
  answered: number;
  score: number;
  timer: { deadline: string; serverNow: string };
};
export type GameView = GameBase &
  (
    | { phase: "question"; question: GameQuestion }
    | {
        phase: "feedback";
        question: GameQuestion;
        review: GameReview;
        nextQuestion?: GameQuestion;
      }
    | { phase: "ready-to-finish" }
    | { phase: "timed-out" }
    | {
        phase: "finished";
        results: GameResultAnswer[];
        summary: {
          correct: number;
          answered: number;
          total: number;
          pointsEarned: number;
          maxPoints: number;
          elapsedSeconds: number;
          durationSeconds: number;
        };
      }
  );
export type GamePhase<P extends GameView["phase"]> = Extract<
  GameView,
  { phase: P }
>;

// UI-only gameplay types.
export type GameplayOption = { id: number; label: string };
export type AnswerFeedback = {
  optionId: number;
  outcome: "correct" | "incorrect";
};
export type GameFailure = { status: number; message: string; code?: string };
