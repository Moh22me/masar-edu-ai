import {
  ApiError,
  USE_MOCKS,
  apiRequest,
  simulateMockDelay,
} from "@/services/apiClient";
import { DEFAULT_MASAR_COURSES } from "@/services/mocks/attendanceMock";
import {
  buildMockQuizAnalytics,
  mockQuizzesStore,
  type MockQuizStoreItem,
} from "@/services/mocks/quizzesMock";
import type {
  CreateQuizRequest,
  CreateQuizResponse,
  PublishQuizResponse,
  QuizAnalyticsResponse,
  QuizAnswerBreakdown,
  QuizDetailResponse,
  QuizQuestionPublic,
  QuizSummary,
  SubmitQuizRequest,
  SubmitQuizResponse,
} from "@/types/api";

export async function listQuizzes(): Promise<readonly QuizSummary[]> {
  if (USE_MOCKS) {
    await simulateMockDelay(160);
    return mockQuizzesStore.map((item) => {
      const mySub = item.submissions.find((s) => s.student_id === "stu-2023-0412");
      return {
        ...item.summary,
        submission_count: item.submissions.length,
        has_submitted: Boolean(mySub),
        my_score: mySub?.result.score ?? null,
        my_max_score: mySub?.result.max_score ?? null,
        my_percentage: mySub?.result.percentage ?? null,
        my_submitted_at: mySub?.result.submitted_at ?? null,
      };
    });
  }

  try {
    return await apiRequest<QuizSummary[]>("/api/quizzes");
  } catch (err: unknown) {
    if (err instanceof ApiError && err.status === 404) {
      return [];
    }
    throw err;
  }
}

export async function getQuizDetail(quizId: string): Promise<QuizDetailResponse> {
  if (USE_MOCKS) {
    await simulateMockDelay(150);
    const item = mockQuizzesStore.find((q) => q.summary.id === quizId);
    if (!item) {
      throw new ApiError(404, "Quiz not found.");
    }
    if (!item.summary.is_published) {
      throw new ApiError(403, "This quiz has not been published yet.");
    }
    const existingSub = item.submissions.find((s) => s.student_id === "stu-2023-0412");

    return {
      quiz: {
        id: item.summary.id,
        course_id: item.summary.course_id,
        course_code: item.summary.course_code,
        course_name: item.summary.course_name,
        title: item.summary.title,
        description: item.summary.description,
        duration_minutes: item.summary.duration_minutes,
        is_published: item.summary.is_published,
        available_until: item.summary.available_until,
        // Correct answers are strictly omitted before submission
        questions: item.questions,
      },
      already_submitted: Boolean(existingSub),
      remaining_seconds: existingSub ? 0 : item.summary.duration_minutes * 60,
      submission: existingSub?.result ?? null,
    };
  }

  return apiRequest<QuizDetailResponse>(`/api/quizzes/${encodeURIComponent(quizId)}`);
}

export async function createQuiz(
  payload: CreateQuizRequest,
): Promise<CreateQuizResponse> {
  if (USE_MOCKS) {
    await simulateMockDelay(200);
    const course =
      DEFAULT_MASAR_COURSES.find((c) => c.id === payload.course_id) ??
      DEFAULT_MASAR_COURSES[0];
    const quizId = `quiz-${Date.now().toString(36)}`;
    const now = new Date().toISOString();

    const answerKey: Record<string, string> = {};
    const questions: QuizQuestionPublic[] = payload.questions.map((q, qIdx) => {
      const qId = `qst-${Date.now().toString(36)}-${qIdx}`;
      const options = q.options.map((optText, oIdx) => {
        const optId = `opt-${Date.now().toString(36)}-${qIdx}-${oIdx}`;
        if (oIdx === q.correct_option_index) {
          answerKey[qId] = optId;
        }
        return {
          id: optId,
          order_index: oIdx,
          text: optText,
        };
      });
      return {
        id: qId,
        order_index: qIdx,
        prompt: q.prompt,
        points: q.points,
        options,
      };
    });

    const summary: QuizSummary = {
      id: quizId,
      course_id: course.id,
      course_code: course.code,
      course_name: course.name,
      title: payload.title,
      description: payload.description,
      duration_minutes: payload.duration_minutes,
      is_published: false,
      available_until: payload.available_until ?? null,
      created_at: now,
      published_at: null,
      question_count: questions.length,
      submission_count: 0,
    };

    const storeItem: MockQuizStoreItem = {
      summary,
      questions,
      answerKey,
      submissions: [],
    };
    mockQuizzesStore.unshift(storeItem);

    return {
      quiz: {
        ...summary,
        questions,
      },
    };
  }

  return apiRequest<CreateQuizResponse, CreateQuizRequest>("/api/quizzes", {
    method: "POST",
    body: payload,
  });
}

export async function publishQuiz(quizId: string): Promise<PublishQuizResponse> {
  if (USE_MOCKS) {
    await simulateMockDelay(150);
    const item = mockQuizzesStore.find((q) => q.summary.id === quizId);
    if (!item) {
      throw new ApiError(404, "Quiz not found.");
    }
    item.summary = {
      ...item.summary,
      is_published: true,
      published_at: item.summary.published_at ?? new Date().toISOString(),
    };
    return {
      quiz: item.summary,
      message: "Quiz published to enrolled students.",
    };
  }

  return apiRequest<PublishQuizResponse>(
    `/api/quizzes/${encodeURIComponent(quizId)}/publish`,
    { method: "POST" },
  );
}

export async function submitQuiz(
  quizId: string,
  payload: SubmitQuizRequest,
): Promise<SubmitQuizResponse> {
  if (USE_MOCKS) {
    await simulateMockDelay(220);
    const item = mockQuizzesStore.find((q) => q.summary.id === quizId);
    if (!item) {
      throw new ApiError(404, "Quiz not found.");
    }
    if (!item.summary.is_published) {
      throw new ApiError(400, "Cannot submit an unpublished quiz.");
    }
    if (item.submissions.some((s) => s.student_id === "stu-2023-0412")) {
      throw new ApiError(409, "You have already submitted this quiz.");
    }

    const answerMap = new Map(
      payload.answers.map((a) => [a.question_id, a.selected_option_id]),
    );

    let score = 0;
    let maxScore = 0;
    const answersRecord: Record<string, string> = {};
    const breakdown: QuizAnswerBreakdown[] = item.questions.map((q) => {
      const selectedId = answerMap.get(q.id) ?? "";
      answersRecord[q.id] = selectedId;
      const correctId = item.answerKey[q.id];
      const isCorrect = selectedId === correctId;
      const earned = isCorrect ? q.points : 0;
      score += earned;
      maxScore += q.points;
      return {
        question_id: q.id,
        prompt: q.prompt,
        selected_option_id: selectedId,
        correct_option_id: correctId,
        is_correct: isCorrect,
        points_earned: earned,
        max_points: q.points,
      };
    });

    const percentage = maxScore > 0 ? Math.round((score / maxScore) * 10000) / 100 : 0;
    const result = {
      id: `sub-${Date.now().toString(36)}`,
      score,
      max_score: maxScore,
      percentage,
      submitted_at: new Date().toISOString(),
      breakdown,
    };

    item.submissions.push({
      student_id: "stu-2023-0412",
      student_name: "Youssef El-Sayed",
      student_email: "youssef.elsayed@fci.zu.edu.eg",
      answers: answersRecord,
      result,
    });
    item.summary = {
      ...item.summary,
      submission_count: item.submissions.length,
    };

    return {
      submission: result,
      updated_risk: null,
    };
  }

  return apiRequest<SubmitQuizResponse, SubmitQuizRequest>(
    `/api/quizzes/${encodeURIComponent(quizId)}/submit`,
    {
      method: "POST",
      body: payload,
    },
  );
}

export async function getQuizAnalytics(
  quizId: string,
): Promise<QuizAnalyticsResponse> {
  if (USE_MOCKS) {
    await simulateMockDelay(180);
    const item = mockQuizzesStore.find((q) => q.summary.id === quizId);
    if (!item) {
      throw new ApiError(404, "Quiz not found.");
    }
    return buildMockQuizAnalytics(item);
  }

  return apiRequest<QuizAnalyticsResponse>(
    `/api/quizzes/${encodeURIComponent(quizId)}/analytics`,
  );
}
