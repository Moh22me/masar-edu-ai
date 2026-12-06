/**
 * Masar EDU AI — Shared OpenAPI TypeScript Contracts
 * Matches the FastAPI backend schema for all in-scope modules.
 * Strict TypeScript: no `any`, and zero demographic bias fields (gender/nationality).
 */

/* ============================================================================
 * 1. Auth & RBAC
 * ========================================================================== */

export type UserRole = "student" | "advisor" | "lecturer" | "admin";

export interface AuthUser {
  readonly id: string;
  readonly full_name: string;
  readonly email: string;
  readonly role: UserRole;
  readonly department: string;
  readonly title: string;
}

export interface LoginRequest {
  readonly email: string;
  readonly password: string;
}

export interface LoginResponse {
  readonly access_token: string;
  readonly token_type: "bearer";
  readonly user: AuthUser;
}

/* ============================================================================
 * 2. Risk Prediction + Impact Engine
 * ========================================================================== */

export type RiskLevel = "high" | "medium" | "low";
export type RiskTrend = "improving" | "stable" | "worsening";

export interface ShapReason {
  readonly feature: string;
  readonly label: string;
  readonly impact_direction: "increases_risk" | "reduces_risk";
  readonly weight: number;
  readonly plain_explanation: string;
}

export interface ImpactDetails {
  readonly course_id: string;
  readonly course_code: string;
  readonly course_name: string;
  readonly impact_score: number;
  readonly is_once_a_year: boolean;
  readonly is_final_year_student: boolean;
  readonly final_year_multiplier: number;
  readonly blocked_courses: readonly string[];
  readonly expected_delay_semesters: number;
  readonly summary: string;
}

export interface StudentRiskItem {
  readonly student_id: string;
  readonly student_name: string;
  readonly academic_year: number;
  readonly is_final_year: boolean;
  readonly department: string;
  readonly course_id: string;
  readonly course_code: string;
  readonly course_name: string;
  readonly failure_probability: number; // 0-100 percentage
  readonly impact_score: number; // 0-100 score
  readonly priority_score: number; // 0-100 combined Priority = Probability x Impact
  readonly risk_level: RiskLevel;
  readonly trend: RiskTrend;
  readonly why_it_matters: string;
  readonly is_once_a_year: boolean;
  readonly top_shap_reasons: readonly ShapReason[];
  readonly last_updated: string;
}

export interface RiskHistoryPoint {
  readonly week: string;
  readonly failure_probability: number;
  readonly priority_score: number;
}

export interface StudentInsights {
  readonly student_id: string;
  readonly student_name: string;
  readonly course_code: string;
  readonly current_gpa: number;
  readonly credits_completed: number;
  readonly credits_remaining: number;
  readonly trend: RiskTrend;
  readonly history: readonly RiskHistoryPoint[];
  readonly top_shap_reasons: readonly ShapReason[];
  readonly assistive_notice: string;
}

/* ============================================================================
 * 3. Smart Intervention Workflow (Human-in-the-Loop)
 * ========================================================================== */

export type InterventionStatus = "pending" | "approved" | "done" | "rejected";
export type InterventionUrgency = "immediate_48h" | "within_1_week" | "monitor";

export interface AuditLogEntry {
  readonly id: string;
  readonly action: "created" | "approved" | "rejected" | "follow_up_checked" | "marked_done";
  readonly actor_name: string;
  readonly actor_role: UserRole | "system";
  readonly timestamp: string;
  readonly note?: string;
}

export interface InterventionCase {
  readonly id: string;
  readonly student_id: string;
  readonly student_name: string;
  readonly course_code: string;
  readonly course_name: string;
  readonly priority_score: number;
  readonly risk_level: RiskLevel;
  readonly urgency: InterventionUrgency;
  readonly recommended_action: string;
  readonly status: InterventionStatus;
  readonly student_notified: boolean;
  readonly risk_before: number;
  readonly risk_after: number | null;
  readonly rejection_reason: string | null;
  readonly audit_log: readonly AuditLogEntry[];
  readonly created_at: string;
  readonly updated_at: string;
}

export interface ApproveRequest {
  readonly advisor_note?: string;
}

export interface RejectRequest {
  readonly reason: string;
}

export interface InterventionActionResponse {
  readonly intervention: InterventionCase;
  readonly message: string;
}

/* ============================================================================
 * 4. AI Academic Advisor (RAG)
 * ========================================================================== */

export interface AdvisorChatRequest {
  readonly student_id: string;
  readonly question: string;
  readonly locale?: "en" | "ar";
}

export interface AdvisorSource {
  readonly document_title: string;
  readonly page_number: number;
  readonly section?: string;
  readonly excerpt: string;
}

export interface AdvisorImpactSummary {
  readonly course_code: string;
  readonly course_name: string;
  readonly is_once_a_year: boolean;
  readonly blocked_courses: readonly string[];
  readonly expected_graduation_delay: string;
  readonly suggested_next_term_plan: readonly string[];
}

export interface AdvisorChatResponse {
  readonly id: string;
  readonly answer: string;
  readonly sources: readonly AdvisorSource[];
  readonly refused: boolean;
  readonly refusal_escalation?: string;
  readonly impact_summary: AdvisorImpactSummary | null;
  readonly timestamp: string;
}

/* ============================================================================
 * 5. Admin Decision Dashboard
 * ========================================================================== */

export interface AdminKpiSummary {
  readonly active_students: number;
  readonly high_risk_count: number;
  readonly high_risk_percentage: number;
  readonly interventions_done_percentage: number;
  readonly unreviewed_cases_count: number;
}

export interface WeeklyRiskPoint {
  readonly week: string;
  readonly high_risk: number;
  readonly medium_risk: number;
}

export interface DepartmentRiskPoint {
  readonly department: string;
  readonly high: number;
  readonly medium: number;
  readonly low: number;
}

export interface CourseRiskPoint {
  readonly course_code: string;
  readonly course_name: string;
  readonly high_risk_students: number;
  readonly avg_priority_score: number;
}

export interface AdminHighImpactStudent {
  readonly masked_id: string;
  readonly cohort_label: string;
  readonly department: string;
  readonly course_code: string;
  readonly priority_score: number;
  readonly risk_level: RiskLevel;
  readonly impact_reason: string;
  readonly recommended_decision: string;
}

export interface AdminSuggestedDecision {
  readonly title: string;
  readonly description: string;
  readonly expected_impact_note: string;
  readonly is_illustrative: true;
}

export interface AdminSummaryResponse {
  readonly term: string;
  readonly available_terms: readonly string[];
  readonly kpis: AdminKpiSummary;
  readonly weekly_risk_trend: readonly WeeklyRiskPoint[];
  readonly department_risk_breakdown: readonly DepartmentRiskPoint[];
  readonly top_struggling_courses: readonly CourseRiskPoint[];
  readonly high_impact_students: readonly AdminHighImpactStudent[];
  readonly suggested_decision: AdminSuggestedDecision;
  readonly generated_at: string;
}

/* ============================================================================
 * 6. Courses & Feature 4 — QR Attendance + Geofence
 * ========================================================================== */

export interface CourseItem {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly department: string;
  readonly is_once_a_year: boolean;
  readonly enrolled_count: number;
}

export interface StudentRiskUpdateSnapshot {
  readonly student_id: string;
  readonly course_id: string;
  readonly risk_score: number;
  readonly failure_probability: number;
  readonly risk_level: RiskLevel;
  readonly attendance_rate: number;
  readonly quiz_average: number | null;
  readonly last_updated: string;
}

export type AttendanceStatus = "Present" | "Provisional" | "Absent";
export type AttendanceSessionStatus = "active" | "closed";
export type LocationPermissionState = "granted" | "denied" | "unavailable";

export interface AttendanceSession {
  readonly id: string;
  readonly course_id: string;
  readonly course_code: string;
  readonly course_name: string;
  readonly lecturer_id: string;
  readonly center_lat: number;
  readonly center_lng: number;
  readonly radius_meters: number;
  readonly qr_interval_seconds: number;
  readonly status: AttendanceSessionStatus;
  readonly created_at: string;
  readonly closed_at: string | null;
  readonly present_count?: number;
  readonly provisional_count?: number;
  readonly absent_count?: number;
}

export interface AttendanceRecord {
  readonly id: string;
  readonly session_id: string;
  readonly student_id: string;
  readonly student_name: string;
  readonly student_email: string;
  readonly course_id: string;
  readonly course_code: string;
  readonly course_name: string;
  readonly status: AttendanceStatus;
  readonly distance_meters: number | null;
  readonly location_permission: LocationPermissionState;
  readonly review_note: string | null;
  readonly reviewed_by: string | null;
  readonly reviewed_at: string | null;
  readonly scanned_at: string;
}

export interface CreateAttendanceSessionRequest {
  readonly course_id: string;
  readonly center_lat: number;
  readonly center_lng: number;
  readonly radius_meters: number;
  readonly qr_interval_seconds: number;
}

export interface AttendanceSessionQrResponse {
  readonly session: AttendanceSession;
  readonly qr_token: string | null;
  readonly expires_at: number | null;
  readonly ttl_seconds: number;
  readonly records: readonly AttendanceRecord[];
  readonly provisional_records: readonly AttendanceRecord[];
}

export interface AttendanceOverviewResponse {
  readonly sessions: readonly AttendanceSession[];
  readonly my_records: readonly AttendanceRecord[];
}

export interface ScanAttendanceRequest {
  readonly qr_token: string;
  readonly latitude?: number;
  readonly longitude?: number;
  readonly location_permission: LocationPermissionState;
}

export interface ScanAttendanceResponse {
  readonly record: AttendanceRecord;
  readonly message: string;
  readonly radius_meters: number;
  readonly updated_risk: StudentRiskUpdateSnapshot | null;
}

export interface ReviewAttendanceRequest {
  readonly decision: "confirm" | "reject";
  readonly note?: string;
}

export interface ReviewAttendanceResponse {
  readonly record: AttendanceRecord;
  readonly message: string;
  readonly updated_risk: StudentRiskUpdateSnapshot | null;
}

/* ============================================================================
 * 7. Feature 6 — MCQ Quiz
 * ========================================================================== */

export interface QuizOptionPublic {
  readonly id: string;
  readonly order_index: number;
  readonly text: string;
  readonly is_correct?: boolean;
}

export interface QuizQuestionPublic {
  readonly id: string;
  readonly order_index: number;
  readonly prompt: string;
  readonly points: number;
  readonly options: readonly QuizOptionPublic[];
}

export interface QuizSummary {
  readonly id: string;
  readonly course_id: string;
  readonly course_code: string;
  readonly course_name: string;
  readonly title: string;
  readonly description: string;
  readonly duration_minutes: number;
  readonly is_published: boolean;
  readonly available_until: string | null;
  readonly created_at?: string;
  readonly published_at: string | null;
  readonly question_count: number;
  readonly submission_count?: number;
  readonly has_submitted?: boolean;
  readonly my_score?: number | null;
  readonly my_max_score?: number | null;
  readonly my_percentage?: number | null;
  readonly my_submitted_at?: string | null;
}

export interface CreateQuizQuestionInput {
  readonly prompt: string;
  readonly points: number;
  readonly options: readonly string[];
  readonly correct_option_index: number;
}

export interface CreateQuizRequest {
  readonly course_id: string;
  readonly title: string;
  readonly description: string;
  readonly duration_minutes: number;
  readonly available_until?: string | null;
  readonly questions: readonly CreateQuizQuestionInput[];
}

export interface CreateQuizResponse {
  readonly quiz: QuizSummary & { readonly questions: readonly QuizQuestionPublic[] };
}

export interface PublishQuizResponse {
  readonly quiz: QuizSummary;
  readonly message: string;
}

export interface QuizAnswerBreakdown {
  readonly question_id: string;
  readonly prompt: string;
  readonly selected_option_id: string;
  readonly correct_option_id: string;
  readonly is_correct: boolean;
  readonly points_earned: number;
  readonly max_points: number;
}

export interface QuizSubmissionResult {
  readonly id: string;
  readonly score: number;
  readonly max_score: number;
  readonly percentage: number;
  readonly submitted_at: string;
  readonly breakdown: readonly QuizAnswerBreakdown[];
}

export interface QuizDetailResponse {
  readonly quiz: {
    readonly id: string;
    readonly course_id: string;
    readonly course_code: string;
    readonly course_name: string;
    readonly title: string;
    readonly description: string;
    readonly duration_minutes: number;
    readonly is_published: boolean;
    readonly available_until: string | null;
    readonly questions: readonly QuizQuestionPublic[];
  };
  readonly already_submitted?: boolean;
  readonly remaining_seconds?: number;
  readonly submission?: QuizSubmissionResult | null;
}

export interface SubmitQuizRequest {
  readonly answers: readonly {
    readonly question_id: string;
    readonly selected_option_id: string;
  }[];
}

export interface SubmitQuizResponse {
  readonly submission: QuizSubmissionResult;
  readonly updated_risk: StudentRiskUpdateSnapshot | null;
}

export interface QuizAnalyticsQuestionOption {
  readonly id: string;
  readonly text: string;
  readonly is_correct: boolean;
  readonly selected_count: number;
}

export interface QuizQuestionPerformance {
  readonly question_id: string;
  readonly order_index: number;
  readonly prompt: string;
  readonly points: number;
  readonly total_attempts: number;
  readonly correct_count: number;
  readonly accuracy_percentage: number;
  readonly options: readonly QuizAnalyticsQuestionOption[];
}

export interface QuizStudentResult {
  readonly submission_id: string;
  readonly student_id: string;
  readonly student_name: string;
  readonly student_email: string;
  readonly score: number;
  readonly max_score: number;
  readonly percentage: number;
  readonly submitted_at: string;
}

export interface QuizAnalyticsResponse {
  readonly quiz: {
    readonly id: string;
    readonly course_id: string;
    readonly course_code: string;
    readonly course_name: string;
    readonly title: string;
    readonly duration_minutes: number;
    readonly is_published: boolean;
  };
  readonly submission_count: number;
  readonly enrolled_count: number;
  readonly average_score: number;
  readonly average_percentage: number;
  readonly student_results: readonly QuizStudentResult[];
  readonly hardest_questions: readonly QuizQuestionPerformance[];
  readonly question_performance: readonly QuizQuestionPerformance[];
}
