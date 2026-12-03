import {
  ApiError,
  USE_MOCKS,
  apiRequest,
  simulateMockDelay,
} from "@/services/apiClient";
import {
  DEFAULT_MASAR_COURSES,
  computePreviewHaversineMeters,
  mockAttendanceRecords,
  mockAttendanceSessions,
} from "@/services/mocks/attendanceMock";
import type {
  AttendanceOverviewResponse,
  AttendanceRecord,
  AttendanceSession,
  AttendanceSessionQrResponse,
  CourseItem,
  CreateAttendanceSessionRequest,
  ReviewAttendanceRequest,
  ReviewAttendanceResponse,
  ScanAttendanceRequest,
  ScanAttendanceResponse,
} from "@/types/api";

function buildPreviewQrToken(sessionId: string, intervalSeconds: number): {
  readonly qrToken: string;
  readonly expiresAt: number;
  readonly ttlSeconds: number;
} {
  const ttlSeconds = intervalSeconds + 5;
  const expiresAt = Math.floor(Date.now() / 1000) + ttlSeconds;
  const nonce = Math.random().toString(36).slice(2, 10);
  return {
    qrToken: `masar-qr.${sessionId}.${expiresAt}.${nonce}`,
    expiresAt,
    ttlSeconds,
  };
}

export async function getAssignedCourses(): Promise<readonly CourseItem[]> {
  if (USE_MOCKS) {
    await simulateMockDelay(120);
    return DEFAULT_MASAR_COURSES;
  }

  try {
    return await apiRequest<CourseItem[]>("/api/courses");
  } catch (err: unknown) {
    if (err instanceof ApiError && err.status === 404) {
      return DEFAULT_MASAR_COURSES;
    }
    throw err;
  }
}

export async function getAttendanceOverview(): Promise<AttendanceOverviewResponse> {
  if (USE_MOCKS) {
    await simulateMockDelay(160);
    return {
      sessions: [...mockAttendanceSessions],
      my_records: mockAttendanceRecords.filter((r) => r.student_id === "stu-2023-0412"),
    };
  }

  try {
    return await apiRequest<AttendanceOverviewResponse>("/api/attendance/sessions");
  } catch (err: unknown) {
    if (err instanceof ApiError && err.status === 404) {
      return { sessions: [], my_records: [] };
    }
    throw err;
  }
}

export async function createAttendanceSession(
  payload: CreateAttendanceSessionRequest,
): Promise<AttendanceSessionQrResponse> {
  if (USE_MOCKS) {
    await simulateMockDelay(200);
    if (payload.radius_meters < 50 || payload.radius_meters > 80) {
      throw new ApiError(422, "Geofence radius must be between 50 and 80 meters.");
    }
    if (payload.qr_interval_seconds < 10 || payload.qr_interval_seconds > 20) {
      throw new ApiError(422, "QR refresh interval must be between 10 and 20 seconds.");
    }

    const course =
      DEFAULT_MASAR_COURSES.find((c) => c.id === payload.course_id) ??
      DEFAULT_MASAR_COURSES[0];
    const id = `att-ses-${Date.now().toString(36)}`;
    const session: AttendanceSession = {
      id,
      course_id: course.id,
      course_code: course.code,
      course_name: course.name,
      lecturer_id: "lec-209",
      center_lat: payload.center_lat,
      center_lng: payload.center_lng,
      radius_meters: payload.radius_meters,
      qr_interval_seconds: payload.qr_interval_seconds,
      status: "active",
      created_at: new Date().toISOString(),
      closed_at: null,
      present_count: 0,
      provisional_count: 0,
      absent_count: 0,
    };
    mockAttendanceSessions.unshift(session);
    const qr = buildPreviewQrToken(id, payload.qr_interval_seconds);

    return {
      session,
      qr_token: qr.qrToken,
      expires_at: qr.expiresAt,
      ttl_seconds: qr.ttlSeconds,
      records: [],
      provisional_records: [],
    };
  }

  return apiRequest<AttendanceSessionQrResponse, CreateAttendanceSessionRequest>(
    "/api/attendance/session",
    {
      method: "POST",
      body: payload,
    },
  );
}

export async function getSessionQr(
  sessionId: string,
): Promise<AttendanceSessionQrResponse> {
  if (USE_MOCKS) {
    await simulateMockDelay(120);
    const session = mockAttendanceSessions.find((s) => s.id === sessionId);
    if (!session) {
      throw new ApiError(404, "Attendance session not found.");
    }
    const records = mockAttendanceRecords.filter((r) => r.session_id === sessionId);
    const provisionalRecords = records.filter((r) => r.status === "Provisional");

    if (session.status !== "active") {
      return {
        session,
        qr_token: null,
        expires_at: null,
        ttl_seconds: 0,
        records,
        provisional_records: provisionalRecords,
      };
    }

    const qr = buildPreviewQrToken(session.id, session.qr_interval_seconds);
    return {
      session,
      qr_token: qr.qrToken,
      expires_at: qr.expiresAt,
      ttl_seconds: qr.ttlSeconds,
      records,
      provisional_records: provisionalRecords,
    };
  }

  return apiRequest<AttendanceSessionQrResponse>(
    `/api/attendance/session/${encodeURIComponent(sessionId)}/qr`,
  );
}

export async function closeAttendanceSession(
  sessionId: string,
): Promise<AttendanceSessionQrResponse> {
  if (USE_MOCKS) {
    await simulateMockDelay(150);
    const idx = mockAttendanceSessions.findIndex((s) => s.id === sessionId);
    if (idx === -1) {
      throw new ApiError(404, "Attendance session not found.");
    }
    const updated: AttendanceSession = {
      ...mockAttendanceSessions[idx],
      status: "closed",
      closed_at: new Date().toISOString(),
    };
    mockAttendanceSessions[idx] = updated;
    const records = mockAttendanceRecords.filter((r) => r.session_id === sessionId);
    return {
      session: updated,
      qr_token: null,
      expires_at: null,
      ttl_seconds: 0,
      records,
      provisional_records: records.filter((r) => r.status === "Provisional"),
    };
  }

  return apiRequest<AttendanceSessionQrResponse>(
    `/api/attendance/session/${encodeURIComponent(sessionId)}/close`,
    { method: "POST" },
  );
}

export async function scanAttendance(
  payload: ScanAttendanceRequest,
): Promise<ScanAttendanceResponse> {
  if (USE_MOCKS) {
    await simulateMockDelay(200);
    const parts = payload.qr_token.trim().split(".");
    const session =
      (parts[0] === "masar-qr" && parts[1]
        ? mockAttendanceSessions.find((s) => s.id === parts[1])
        : undefined) ?? mockAttendanceSessions.find((s) => s.status === "active");

    if (!session || session.status !== "active") {
      throw new ApiError(400, "No active attendance session matched this QR token.");
    }
    if (parts[0] === "masar-qr" && parts[2] && Number(parts[2]) < Math.floor(Date.now() / 1000)) {
      throw new ApiError(400, "QR token has expired. Please scan the latest QR code.");
    }

    let distanceMeters: number | null = null;
    let status: AttendanceRecord["status"] = "Provisional";
    let message = "Marked Provisional: location permission denied or unavailable.";

    if (
      payload.location_permission === "granted" &&
      payload.latitude !== undefined &&
      payload.longitude !== undefined
    ) {
      distanceMeters = computePreviewHaversineMeters(
        session.center_lat,
        session.center_lng,
        payload.latitude,
        payload.longitude,
      );
      if (distanceMeters <= session.radius_meters) {
        status = "Present";
        message = `Checked in within ${session.radius_meters}m geofence (${distanceMeters}m away).`;
      } else {
        status = "Provisional";
        message = `Marked Provisional: distance ${distanceMeters}m exceeds ${session.radius_meters}m limit.`;
      }
    }

    const record: AttendanceRecord = {
      id: `att-rec-${Date.now().toString(36)}`,
      session_id: session.id,
      student_id: "stu-2023-0412",
      student_name: "Youssef El-Sayed",
      student_email: "youssef.elsayed@fci.zu.edu.eg",
      course_id: session.course_id,
      course_code: session.course_code,
      course_name: session.course_name,
      status,
      distance_meters: distanceMeters,
      location_permission: payload.location_permission,
      review_note: null,
      reviewed_by: null,
      reviewed_at: null,
      scanned_at: new Date().toISOString(),
    };
    mockAttendanceRecords.unshift(record);

    return {
      record,
      message,
      radius_meters: session.radius_meters,
      updated_risk: null,
    };
  }

  return apiRequest<ScanAttendanceResponse, ScanAttendanceRequest>(
    "/api/attendance/scan",
    {
      method: "POST",
      body: payload,
    },
  );
}

export async function reviewAttendanceRecord(
  recordId: string,
  payload: ReviewAttendanceRequest,
): Promise<ReviewAttendanceResponse> {
  if (USE_MOCKS) {
    await simulateMockDelay(180);
    const idx = mockAttendanceRecords.findIndex((r) => r.id === recordId);
    if (idx === -1) {
      throw new ApiError(404, "Attendance record not found.");
    }
    const existing = mockAttendanceRecords[idx];
    if (existing.status !== "Provisional") {
      throw new ApiError(400, "Only Provisional attendance records can be reviewed.");
    }

    const newStatus: AttendanceRecord["status"] =
      payload.decision === "confirm" ? "Present" : "Absent";
    const updated: AttendanceRecord = {
      ...existing,
      status: newStatus,
      review_note: payload.note ?? null,
      reviewed_by: "lec-209",
      reviewed_at: new Date().toISOString(),
    };
    mockAttendanceRecords[idx] = updated;

    return {
      record: updated,
      message: `Provisional record marked as ${newStatus}.`,
      updated_risk: null,
    };
  }

  return apiRequest<ReviewAttendanceResponse, ReviewAttendanceRequest>(
    `/api/attendance/${encodeURIComponent(recordId)}/review`,
    {
      method: "POST",
      body: payload,
    },
  );
}
