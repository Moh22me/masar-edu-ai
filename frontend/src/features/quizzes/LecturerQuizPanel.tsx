"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  Plus,
  Send,
  Trash2,
} from "lucide-react";
import { DataStateWrapper, GlassCard } from "@/components/ui";
import { getAssignedCourses } from "@/services/endpoints/attendanceService";
import {
  createQuiz,
  getQuizAnalytics,
  listQuizzes,
  publishQuiz,
} from "@/services/endpoints/quizzesService";
import type {
  CourseItem,
  QuizAnalyticsResponse,
  QuizSummary,
} from "@/types/api";
import { QuizAnalyticsPanel } from "./QuizAnalyticsPanel";
import { useLanguage } from "@/i18n/LanguageContext";

interface DraftQuestion {
  prompt: string;
  points: number;
  options: string[];
  correctIndex: number;
}

function createEmptyQuestion(): DraftQuestion {
  return {
    prompt: "",
    points: 1,
    options: ["", "", "", ""],
    correctIndex: 0,
  };
}

export function LecturerQuizPanel() {
  const { tr, locale } = useLanguage();
  const [courses, setCourses] = useState<readonly CourseItem[]>([]);
  const [quizzes, setQuizzes] = useState<readonly QuizSummary[]>([]);
  const [selectedAnalytics, setSelectedAnalytics] = useState<QuizAnalyticsResponse | null>(null);

  const [courseId, setCourseId] = useState<string>("");
  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [durationMinutes, setDurationMinutes] = useState<number>(15);
  const [availableUntil, setAvailableUntil] = useState<string>("");
  const [questions, setQuestions] = useState<DraftQuestion[]>([createEmptyQuestion()]);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [publishingId, setPublishingId] = useState<string | null>(null);
  const [loadingAnalyticsId, setLoadingAnalyticsId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const loadWorkspace = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [courseList, quizList] = await Promise.all([
        getAssignedCourses(),
        listQuizzes(),
      ]);
      setCourses(courseList);
      setQuizzes(quizList);
      if (courseList.length > 0 && !courseId) {
        setCourseId(courseList[0].id);
      }
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to load lecturer quiz workspace.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    void loadWorkspace();
  }, [loadWorkspace]);

  const updateQuestion = (index: number, patch: Partial<DraftQuestion>) => {
    setQuestions((prev) =>
      prev.map((q, idx) => (idx === index ? { ...q, ...patch } : q)),
    );
  };

  const updateOption = (qIndex: number, optIndex: number, value: string) => {
    setQuestions((prev) =>
      prev.map((q, idx) => {
        if (idx !== qIndex) return q;
        const nextOpts = q.options.map((o, i) => (i === optIndex ? value : o));
        return { ...q, options: nextOpts };
      }),
    );
  };

  const addOption = (qIndex: number) => {
    setQuestions((prev) =>
      prev.map((q, idx) => {
        if (idx !== qIndex || q.options.length >= 6) return q;
        return { ...q, options: [...q.options, ""] };
      }),
    );
  };

  const removeQuestion = (qIndex: number) => {
    setQuestions((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((_, idx) => idx !== qIndex);
    });
  };

  const handleCreateQuiz = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    if (!courseId) {
      setErrorMessage("Please select a course.");
      return;
    }
    if (title.trim().length < 3) {
      setErrorMessage("Quiz title must be at least 3 characters.");
      return;
    }
    if (durationMinutes < 1 || durationMinutes > 180) {
      setErrorMessage("Duration must be between 1 and 180 minutes.");
      return;
    }

    for (let i = 0; i < questions.length; i += 1) {
      const q = questions[i];
      if (q.prompt.trim().length < 3) {
        setErrorMessage(`Question ${i + 1} prompt must be at least 3 characters.`);
        return;
      }
      const cleanedOpts = q.options.map((o) => o.trim()).filter(Boolean);
      if (cleanedOpts.length < 2) {
        setErrorMessage(`Question ${i + 1} requires at least 2 non-empty options.`);
        return;
      }
      if (!q.options[q.correctIndex]?.trim()) {
        setErrorMessage(`Question ${i + 1} correct option cannot be empty.`);
        return;
      }
    }

    setIsCreating(true);
    try {
      const normalizedQuestions = questions.map((q) => {
        const indexed = q.options
          .map((text, idx) => ({ text: text.trim(), originalIdx: idx }))
          .filter((item) => item.text.length > 0);
        const mappedCorrect = indexed.findIndex(
          (item) => item.originalIdx === q.correctIndex,
        );
        return {
          prompt: q.prompt.trim(),
          points: q.points,
          options: indexed.map((item) => item.text),
          correct_option_index: mappedCorrect >= 0 ? mappedCorrect : 0,
        };
      });

      const deadlineIso = availableUntil
        ? new Date(availableUntil).toISOString()
        : null;

      const response = await createQuiz({
        course_id: courseId,
        title: title.trim(),
        description: description.trim(),
        duration_minutes: durationMinutes,
        available_until: deadlineIso,
        questions: normalizedQuestions,
      });

      setQuizzes((prev) => [response.quiz, ...prev]);
      setTitle("");
      setDescription("");
      setAvailableUntil("");
      setQuestions([createEmptyQuestion()]);
      setStatusMessage(
        `Created draft quiz "${response.quiz.title}". Click Publish to make it available to enrolled students.`,
      );
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to create quiz.");
    } finally {
      setIsCreating(false);
    }
  };

  const handlePublish = async (quizId: string) => {
    setErrorMessage(null);
    setStatusMessage(null);
    setPublishingId(quizId);
    try {
      const response = await publishQuiz(quizId);
      setQuizzes((prev) =>
        prev.map((q) => (q.id === quizId ? response.quiz : q)),
      );
      setStatusMessage(response.message);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to publish quiz.");
    } finally {
      setPublishingId(null);
    }
  };

  const handleLoadAnalytics = async (quizId: string) => {
    setErrorMessage(null);
    setLoadingAnalyticsId(quizId);
    try {
      const data = await getQuizAnalytics(quizId);
      setSelectedAnalytics(data);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to load quiz analytics.",
      );
    } finally {
      setLoadingAnalyticsId(null);
    }
  };

  return (
    <DataStateWrapper
      isLoading={isLoading}
      error={errorMessage && quizzes.length === 0 && courses.length === 0 ? errorMessage : null}
      onRetry={() => void loadWorkspace()}
    >
      <div className="space-y-6">
        {errorMessage ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        ) : null}

        {statusMessage ? (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{statusMessage}</span>
          </div>
        ) : null}

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Quiz Builder */}
          <GlassCard padding="lg" className="lg:col-span-7 space-y-5">
            <div>
              <h2 className="font-heading text-xl font-semibold text-masar-text">{tr("Create MCQ Quiz")}</h2>
              <p className="mt-1 text-sm text-masar-muted">{tr("Correct answers stay strictly on the server and are never sent to students before grading.")}</p>
            </div>

            <form onSubmit={handleCreateQuiz} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="quiz-course"
                    className="block text-xs font-semibold text-masar-muted"
                  >{tr("Course")}</label>
                  <select
                    id="quiz-course"
                    value={courseId}
                    onChange={(e) => setCourseId(e.target.value)}
                    className="w-full rounded-xl border border-masar-border bg-white px-3.5 py-2.5 text-sm text-masar-text focus:border-masar-primary focus:outline-none"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code} — {tr(c.name)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="quiz-duration"
                    className="block text-xs font-semibold text-masar-muted"
                  >{tr("Duration (minutes)")}</label>
                  <input
                    id="quiz-duration"
                    type="number"
                    min={1}
                    max={180}
                    required
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="w-full rounded-xl border border-masar-border bg-white px-3.5 py-2.5 text-sm text-masar-text focus:border-masar-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="quiz-title"
                    className="block text-xs font-semibold text-masar-muted"
                  >{tr("Quiz Title")}</label>
                  <input
                    id="quiz-title"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={tr("e.g. Week 6 Dynamic Programming Check")}
                    className="w-full rounded-xl border border-masar-border bg-white px-3.5 py-2.5 text-sm text-masar-text focus:border-masar-primary focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="quiz-deadline"
                    className="block text-xs font-semibold text-masar-muted"
                  >{tr("Submission Deadline (Optional)")}</label>
                  <div className="relative">
                    <input
                      id="quiz-deadline"
                      type="datetime-local"
                      value={availableUntil}
                      onChange={(e) => setAvailableUntil(e.target.value)}
                      className={`w-full rounded-xl border border-masar-border bg-white px-3.5 py-2.5 text-sm text-masar-text focus:border-masar-primary focus:outline-none${locale === "ar" && !availableUntil ? " text-transparent" : ""}`}
                    />
                    {locale === "ar" && !availableUntil ? (
                      <span className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-sm text-masar-muted">
                        {tr("day/month/year --:--")}
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="quiz-desc"
                  className="block text-xs font-semibold text-masar-muted"
                >{tr("Instructions (Optional)")}</label>
                <input
                  id="quiz-desc"
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={tr("Short instructions shown to students...")}
                  className="w-full rounded-xl border border-masar-border bg-white px-3.5 py-2 text-sm text-masar-text focus:border-masar-primary focus:outline-none"
                />
              </div>

              {/* Questions List */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-masar-muted">
                    {tr("Multiple-Choice Questions")} ({questions.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuestions((prev) => [...prev, createEmptyQuestion()])}
                    className="inline-flex items-center gap-1 rounded-full border border-masar-primary/40 bg-teal-50 px-3 py-1 text-xs font-semibold text-masar-primary hover:bg-teal-100"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{tr("Add Question")}</span>
                  </button>
                </div>

                {questions.map((q, qIdx) => (
                  <div
                    key={qIdx}
                    className="rounded-2xl border border-masar-border bg-masar-card-elevated p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-masar-text">
                        {tr("Question")} {qIdx + 1}
                      </span>
                      <div className="flex items-center gap-2">
                        <label className="text-xs text-masar-muted">{tr("Points:")}<input
                            type="number"
                            min={1}
                            max={100}
                            value={q.points}
                            onChange={(e) =>
                              updateQuestion(qIdx, { points: Number(e.target.value) || 1 })
                            }
                            className="ms-1.5 w-16 rounded-lg border border-masar-border bg-white px-2 py-1 text-xs text-masar-text"
                          />
                        </label>
                        {questions.length > 1 ? (
                          <button
                            type="button"
                            onClick={() => removeQuestion(qIdx)}
                            aria-label={`Remove question ${qIdx + 1}`}
                            className="rounded-lg p-1 text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        ) : null}
                      </div>
                    </div>

                    <input
                      type="text"
                      required
                      value={q.prompt}
                      onChange={(e) => updateQuestion(qIdx, { prompt: e.target.value })}
                      placeholder={tr("Enter question prompt...")}
                      className="w-full rounded-xl border border-masar-border bg-white px-3.5 py-2 text-sm text-masar-text focus:border-masar-primary focus:outline-none"
                    />

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[11px] text-masar-muted">
                        <span>{tr("Options (select the correct answer)")}</span>
                        {q.options.length < 6 ? (
                          <button
                            type="button"
                            onClick={() => addOption(qIdx)}
                            className="font-semibold text-masar-primary hover:underline"
                          >{tr("+ Add option")}</button>
                        ) : null}
                      </div>

                      {q.options.map((opt, optIdx) => (
                        <div key={optIdx} className="flex items-center gap-2">
                          <input
                            type="radio"
                            name={`correct-${qIdx}`}
                            checked={q.correctIndex === optIdx}
                            onChange={() => updateQuestion(qIdx, { correctIndex: optIdx })}
                            aria-label={`${tr("Mark option")} ${optIdx + 1} ${tr("as correct for question")} ${qIdx + 1}`}
                            className="h-4 w-4 accent-masar-primary"
                          />
                          <input
                            type="text"
                            value={opt}
                            onChange={(e) => updateOption(qIdx, optIdx, e.target.value)}
                            placeholder={`${tr("Option")} ${optIdx + 1}`}
                            className="flex-1 rounded-xl border border-masar-border bg-white px-3 py-1.5 text-sm text-masar-text focus:border-masar-primary focus:outline-none"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="submit"
                disabled={isCreating}
                className="teal-gradient-bg inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{isCreating ? tr("Saving Quiz...") : tr("Create Draft Quiz")}</span>
              </button>
            </form>
          </GlassCard>

          {/* Quiz List */}
          <GlassCard padding="lg" className="lg:col-span-5 space-y-4">
            <h3 className="font-heading text-lg font-semibold text-masar-text">{tr("Your Course Quizzes")}</h3>

            {quizzes.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-masar-border bg-masar-card-elevated px-4 py-8 text-center text-sm text-masar-muted">{tr("No quizzes created yet. Use the builder to create your first MCQ quiz.")}</p>
            ) : (
              <div className="space-y-3">
                {quizzes.map((qz) => (
                  <div
                    key={qz.id}
                    className="rounded-2xl border border-masar-border bg-masar-card-elevated p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-masar-primary">
                          {qz.course_code} · {qz.duration_minutes} {tr("min")} · {qz.question_count} {tr("Qs")}
                        </p>
                        <h4 className="font-heading text-base font-semibold text-masar-text">
                          {tr(qz.title)}
                        </h4>
                      </div>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          qz.is_published
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-slate-200 bg-white text-slate-600"
                        }`}
                      >
                        {qz.is_published ? tr("Published") : tr("Draft")}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="text-xs text-masar-muted">
                        {qz.submission_count ?? 0} {tr("submission(s)")}
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {!qz.is_published ? (
                          <button
                            type="button"
                            disabled={publishingId === qz.id}
                            onClick={() => void handlePublish(qz.id)}
                            className="inline-flex items-center gap-1 rounded-full bg-masar-primary px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-masar-primary/90 disabled:opacity-50"
                          >
                            <Send className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{publishingId === qz.id ? tr("Publishing...") : tr("Publish")}</span>
                          </button>
                        ) : null}

                        <button
                          type="button"
                          disabled={loadingAnalyticsId === qz.id}
                          onClick={() => void handleLoadAnalytics(qz.id)}
                          className="inline-flex items-center gap-1 rounded-full border border-masar-border bg-white px-3.5 py-1.5 text-xs font-semibold text-masar-text hover:border-masar-primary disabled:opacity-50"
                        >
                          <BarChart3 className="h-3.5 w-3.5 text-masar-primary" aria-hidden="true" />
                          <span>
                            {loadingAnalyticsId === qz.id ? tr("Loading...") : tr("Analytics")}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </div>

        {/* Selected Quiz Analytics */}
        {selectedAnalytics ? (
          <div className="space-y-3">
            <h2 className="font-heading text-xl font-semibold text-masar-text">
              Analytics — {selectedAnalytics.quiz.title}
            </h2>
            <QuizAnalyticsPanel analytics={selectedAnalytics} />
          </div>
        ) : null}
      </div>
    </DataStateWrapper>
  );
}
