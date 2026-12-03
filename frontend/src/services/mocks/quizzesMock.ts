import type {
  QuizAnalyticsResponse,
  QuizQuestionPublic,
  QuizSubmissionResult,
  QuizSummary,
} from "@/types/api";

export interface MockQuizStoreItem {
  summary: QuizSummary;
  questions: QuizQuestionPublic[];
  /** Kept private inside the mock service; never sent before submission. */
  answerKey: Record<string, string>;
  submissions: Array<{
    student_id: string;
    student_name: string;
    student_email: string;
    result: QuizSubmissionResult;
    answers: Record<string, string>;
  }>;
}

export const mockQuizzesStore: MockQuizStoreItem[] = [
  {
    summary: {
      id: "quiz-demo-cs301",
      course_id: "cs-301",
      course_code: "CS 301",
      course_name: "Algorithms",
      title: "Asymptotic Complexity & Divide-and-Conquer",
      description: "Quick 10-minute diagnostic check on Big-O and recurrence relations.",
      duration_minutes: 10,
      is_published: true,
      available_until: null,
      created_at: "2026-11-30T10:00:00Z",
      published_at: "2026-11-30T10:05:00Z",
      question_count: 2,
      submission_count: 1,
    },
    questions: [
      {
        id: "qst-demo-1",
        order_index: 0,
        prompt: "What is the worst-case time complexity of Merge Sort?",
        points: 2,
        options: [
          { id: "opt-demo-1a", order_index: 0, text: "O(n)" },
          { id: "opt-demo-1b", order_index: 1, text: "O(n log n)" },
          { id: "opt-demo-1c", order_index: 2, text: "O(n^2)" },
        ],
      },
      {
        id: "qst-demo-2",
        order_index: 1,
        prompt: "Which algorithm design paradigm does Dijkstra's shortest path use?",
        points: 2,
        options: [
          { id: "opt-demo-2a", order_index: 0, text: "Greedy" },
          { id: "opt-demo-2b", order_index: 1, text: "Backtracking" },
          { id: "opt-demo-2c", order_index: 2, text: "Brute Force" },
        ],
      },
    ],
    answerKey: {
      "qst-demo-1": "opt-demo-1b",
      "qst-demo-2": "opt-demo-2a",
    },
    submissions: [
      {
        student_id: "stu-2025-1108",
        student_name: "Mariam Hassan",
        student_email: "mariam.hassan@fci.zu.edu.eg",
        answers: {
          "qst-demo-1": "opt-demo-1b",
          "qst-demo-2": "opt-demo-2b",
        },
        result: {
          id: "sub-demo-1",
          score: 2,
          max_score: 4,
          percentage: 50,
          submitted_at: "2026-12-01T08:40:00Z",
          breakdown: [
            {
              question_id: "qst-demo-1",
              prompt: "What is the worst-case time complexity of Merge Sort?",
              selected_option_id: "opt-demo-1b",
              correct_option_id: "opt-demo-1b",
              is_correct: true,
              points_earned: 2,
              max_points: 2,
            },
            {
              question_id: "qst-demo-2",
              prompt: "Which algorithm design paradigm does Dijkstra's shortest path use?",
              selected_option_id: "opt-demo-2b",
              correct_option_id: "opt-demo-2a",
              is_correct: false,
              points_earned: 0,
              max_points: 2,
            },
          ],
        },
      },
    ],
  },
];

export function buildMockQuizAnalytics(item: MockQuizStoreItem): QuizAnalyticsResponse {
  const submissionCount = item.submissions.length;
  const averageScore =
    submissionCount > 0
      ? Math.round(
          (item.submissions.reduce((sum, s) => sum + s.result.score, 0) / submissionCount) * 100,
        ) / 100
      : 0;
  const averagePercentage =
    submissionCount > 0
      ? Math.round(
          (item.submissions.reduce((sum, s) => sum + s.result.percentage, 0) / submissionCount) *
            100,
        ) / 100
      : 0;

  const questionPerformance = item.questions.map((q) => {
    const correctOptId = item.answerKey[q.id];
    const attempts = item.submissions.length;
    const correctCount = item.submissions.filter(
      (s) => s.answers[q.id] === correctOptId,
    ).length;
    const accuracy =
      attempts > 0 ? Math.round((correctCount / attempts) * 10000) / 100 : 0;

    return {
      question_id: q.id,
      order_index: q.order_index,
      prompt: q.prompt,
      points: q.points,
      total_attempts: attempts,
      correct_count: correctCount,
      accuracy_percentage: accuracy,
      options: q.options.map((opt) => ({
        id: opt.id,
        text: opt.text,
        is_correct: opt.id === correctOptId,
        selected_count: item.submissions.filter((s) => s.answers[q.id] === opt.id).length,
      })),
    };
  });

  const hardestQuestions = [...questionPerformance].sort(
    (a, b) => a.accuracy_percentage - b.accuracy_percentage || a.order_index - b.order_index,
  );

  return {
    quiz: {
      id: item.summary.id,
      course_id: item.summary.course_id,
      course_code: item.summary.course_code,
      course_name: item.summary.course_name,
      title: item.summary.title,
      duration_minutes: item.summary.duration_minutes,
      is_published: item.summary.is_published,
    },
    submission_count: submissionCount,
    enrolled_count: 3,
    average_score: averageScore,
    average_percentage: averagePercentage,
    student_results: item.submissions.map((s) => ({
      submission_id: s.result.id,
      student_id: s.student_id,
      student_name: s.student_name,
      student_email: s.student_email,
      score: s.result.score,
      max_score: s.result.max_score,
      percentage: s.result.percentage,
      submitted_at: s.result.submitted_at,
    })),
    hardest_questions: hardestQuestions,
    question_performance: questionPerformance,
  };
}
