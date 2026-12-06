"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  Play,
  Send,
  XCircle,
} from "lucide-react";
import { DataStateWrapper, GlassCard } from "@/components/ui";
import {
  getQuizDetail,
  listQuizzes,
  submitQuiz,
} from "@/services/endpoints/quizzesService";
import type {

  QuizDetailResponse,
  QuizSubmissionResult,
  QuizSummary,
  StudentRiskUpdateSnapshot,
} from "@/types/api";

import { useLanguage } from "@/i18n/LanguageContext";
function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function StudentQuizPanel() {
  const { tr } = useLanguage();
  const [quizzes, setQuizzes] = useState<readonly QuizSummary[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [activeQuiz, setActiveQuiz] = useState<QuizDetailResponse | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [result, setResult] = useState<{
    readonly submission: QuizSubmissionResult;
    readonly updatedRisk: StudentRiskUpdateSnapshot | null;
  } | null>(null);

  const autoSubmittedRef = useRef<boolean>(false);

  const loadQuizzes = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const items = await listQuizzes();
      setQuizzes(items);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to load published quizzes.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadQuizzes();
  }, [loadQuizzes]);

  const handleOpenQuiz = async (quizId: string) => {
    setErrorMessage(null);
    setResult(null);
    setSelectedAnswers({});
    autoSubmittedRef.current = false;

    try {
      const detail = await getQuizDetail(quizId);
      setActiveQuiz(detail);
      if (detail.already_submitted && detail.submission) {
        setResult({ submission: detail.submission, updatedRisk: null });
        setSecondsLeft(0);
      } else {
        setSecondsLeft(detail.remaining_seconds ?? detail.quiz.duration_minutes * 60);
      }
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Unable to open quiz.");
    }
  };

  const performSubmit = useCallback(async () => {
    if (!activeQuiz || isSubmitting || result) {
      return;
    }

    const questions = activeQuiz.quiz.questions;
    const answers = questions
      .map((q) => ({
        question_id: q.id,
        selected_option_id: selectedAnswers[q.id] ?? "",
      }))
      .filter((a) => a.selected_option_id.length > 0);

    if (answers.length !== questions.length) {
      setErrorMessage("Please answer all questions before submitting.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const response = await submitQuiz(activeQuiz.quiz.id, { answers });
      setResult({
        submission: response.submission,
        updatedRisk: response.updated_risk,
      });
      await loadQuizzes();
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to submit quiz.");
    } finally {
      setIsSubmitting(false);
    }
  }, [activeQuiz, isSubmitting, loadQuizzes, result, selectedAnswers]);

  // Countdown timer while taking an active quiz
  useEffect(() => {
    if (!activeQuiz || result || activeQuiz.already_submitted) {
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeQuiz, result]);

  useEffect(() => {
    if (
      activeQuiz &&
      !result &&
      !activeQuiz.already_submitted &&
      secondsLeft === 0 &&
      !autoSubmittedRef.current
    ) {
      const allAnswered = activeQuiz.quiz.questions.every((q) => Boolean(selectedAnswers[q.id]));
      if (allAnswered) {
        autoSubmittedRef.current = true;
        void performSubmit();
      }
    }
  }, [activeQuiz, performSubmit, result, secondsLeft, selectedAnswers]);

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void performSubmit();
  };

  if (activeQuiz) {
    const questions = activeQuiz.quiz.questions;
    const answeredCount = questions.filter((q) => Boolean(selectedAnswers[q.id])).length;

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveQuiz(null);
              setResult(null);
              setErrorMessage(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-masar-border bg-white px-4 py-2 text-xs font-semibold text-masar-text hover:border-masar-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{tr("Back to Quizzes")}</span>
          </button>

          {!result ? (
            <div
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-bold ${
                secondsLeft <= 60
                  ? "border-rose-200 bg-rose-50 text-rose-700"
                  : "border-teal-200 bg-teal-50 text-masar-primary"
              }`}
            >
              <Clock className="h-4 w-4" aria-hidden="true" />
              <span>Time Remaining: {formatClock(secondsLeft)}</span>
            </div>
          ) : null}
        </div>

        {errorMessage ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        ) : null}

        {result ? (
          <GlassCard padding="lg" className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-masar-border pb-5">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-masar-primary">{tr("Server-Graded Final Result")}</span>
                <h2 className="font-heading text-2xl font-bold text-masar-text">
                  {activeQuiz.quiz.title}
                </h2>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3">
                <Award className="h-6 w-6 text-emerald-700" aria-hidden="true" />
                <div>
                  <p className="text-xs font-medium text-emerald-800">{tr("Final Score")}</p>
                  <p className="font-heading text-xl font-bold text-emerald-900">
                    {result.submission.score} / {result.submission.max_score} ({result.submission.percentage}%)
                  </p>
                </div>
              </div>
            </div>

            {result.updatedRisk ? (
              <div className="rounded-2xl border border-teal-200 bg-teal-50/70 px-4 py-3 text-sm text-masar-text">
                Academic risk profile updated — Course Quiz Average:{" "}
                <strong>{result.updatedRisk.quiz_average}%</strong> · Updated Risk Score:{" "}
                <strong>
                  {result.updatedRisk.risk_score} ({result.updatedRisk.risk_level})
                </strong>
              </div>
            ) : null}

            <div className="space-y-3">
              {result.submission.breakdown.map((item, idx) => (
                <div
                  key={item.question_id}
                  className={`rounded-2xl border p-4 space-y-1.5 ${
                    item.is_correct
                      ? "border-emerald-200 bg-emerald-50/40"
                      : "border-rose-200 bg-rose-50/40"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-masar-text">
                      Q{idx + 1}. {item.prompt}
                    </p>
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold">
                      {item.is_correct ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <XCircle className="h-4 w-4 text-rose-600" />
                      )}
                      <span>
                        {item.points_earned} / {item.max_points} pts
                      </span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        ) : (
          <form onSubmit={handleFormSubmit} className="space-y-5">
            <GlassCard padding="lg" className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-masar-primary">
                {activeQuiz.quiz.course_code} — {activeQuiz.quiz.course_name}
              </p>
              <h2 className="font-heading text-2xl font-bold text-masar-text">
                {activeQuiz.quiz.title}
              </h2>
              {activeQuiz.quiz.description ? (
                <p className="text-sm text-masar-muted">{activeQuiz.quiz.description}</p>
              ) : null}
              <p className="text-xs font-medium text-masar-muted">
                Progress: {answeredCount} of {questions.length} answered
              </p>
            </GlassCard>

            {questions.map((q, idx) => (
              <GlassCard key={q.id} padding="md" className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-heading text-base font-semibold text-masar-text">
                    Q{idx + 1}. {q.prompt}
                  </p>
                  <span className="shrink-0 rounded-full border border-masar-border bg-masar-card-elevated px-2.5 py-0.5 text-xs font-semibold text-masar-muted">
                    {q.points} pts
                  </span>
                </div>

                <div className="space-y-2">
                  {q.options.map((opt) => {
                    const isSelected = selectedAnswers[q.id] === opt.id;
                    return (
                      <label
                        key={opt.id}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition-colors ${
                          isSelected
                            ? "border-masar-primary bg-teal-50/70 font-semibold text-masar-text"
                            : "border-masar-border bg-white text-masar-text hover:bg-masar-card-elevated"
                        }`}
                      >
                        <input
                          type="radio"
                          name={`q-${q.id}`}
                          value={opt.id}
                          checked={isSelected}
                          onChange={() =>
                            setSelectedAnswers((prev) => ({ ...prev, [q.id]: opt.id }))
                          }
                          className="h-4 w-4 accent-masar-primary"
                        />
                        <span>{opt.text}</span>
                      </label>
                    );
                  })}
                </div>
              </GlassCard>
            ))}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting}
                className="teal-gradient-bg inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold text-white disabled:opacity-60"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>{isSubmitting ? "Grading on Server..." : "Submit Quiz Answers"}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    );
  }

  return (
    <DataStateWrapper
      isLoading={isLoading}
      isEmpty={quizzes.length === 0}
      error={errorMessage}
      onRetry={() => void loadQuizzes()}
      emptyTitle="No published quizzes available"
      emptyDescription="Published quizzes for your enrolled courses will appear here once your lecturer releases them."
    >
      <div className="grid gap-5 md:grid-cols-2">
        {quizzes.map((qz) => (
          <GlassCard key={qz.id} hoverable padding="lg" className="flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-masar-primary">
                  {qz.course_code} — {qz.course_name}
                </span>
                {qz.has_submitted ? (
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                    Submitted · {qz.my_percentage}%
                  </span>
                ) : (
                  <span className="rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-masar-primary">
                    {qz.duration_minutes} min
                  </span>
                )}
              </div>

              <h3 className="font-heading text-lg font-semibold text-masar-text">
                {qz.title}
              </h3>
              {qz.description ? (
                <p className="text-sm text-masar-muted">{qz.description}</p>
              ) : null}
              <p className="text-xs text-masar-muted">
                {qz.question_count} multiple-choice question(s)
                {qz.available_until
                  ? ` · Due ${new Date(qz.available_until).toLocaleString()}`
                  : ""}
              </p>
            </div>

            <div>
              <button
                type="button"
                onClick={() => void handleOpenQuiz(qz.id)}
                className="teal-gradient-bg inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold text-white"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{qz.has_submitted ? "View Result" : "Start Quiz"}</span>
              </button>
            </div>
          </GlassCard>
        ))}
      </div>
    </DataStateWrapper>
  );
}
