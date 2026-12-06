"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  LocateFixed,
  MapPin,
  Radio,
  ShieldAlert,
  Users,
  XCircle,
} from "lucide-react";
import { DataStateWrapper, GlassCard, StatCard } from "@/components/ui";
import {
  closeAttendanceSession,
  createAttendanceSession,
  getAssignedCourses,
  getAttendanceOverview,
  getSessionQr,
  reviewAttendanceRecord,
} from "@/services/endpoints/attendanceService";
import type {
  AttendanceRecord,
  AttendanceSession,
  CourseItem,
} from "@/types/api";
import { AttendanceStatusBadge } from "./AttendanceStatusBadge";
import { QrCodeDisplay } from "./QrCodeDisplay";
import { useLanguage } from "@/i18n/LanguageContext";

export function LecturerAttendancePanel() {
  const { tr } = useLanguage();
  const [courses, setCourses] = useState<readonly CourseItem[]>([]);
  const [sessions, setSessions] = useState<readonly AttendanceSession[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>("");
  const [centerLat, setCenterLat] = useState<string>("");
  const [centerLng, setCenterLng] = useState<string>("");
  const [radiusMeters, setRadiusMeters] = useState<number>(65);
  const [qrIntervalSeconds, setQrIntervalSeconds] = useState<number>(15);

  const [activeSession, setActiveSession] = useState<AttendanceSession | null>(null);
  const [qrToken, setQrToken] = useState<string | null>(null);
  const [records, setRecords] = useState<readonly AttendanceRecord[]>([]);
  const [provisionalRecords, setProvisionalRecords] = useState<readonly AttendanceRecord[]>([]);
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isCapturingGeo, setIsCapturingGeo] = useState<boolean>(false);
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [isRefreshingQr, setIsRefreshingQr] = useState<boolean>(false);
  const [reviewingId, setReviewingId] = useState<string | null>(null);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const loadInitialData = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [courseList, overview] = await Promise.all([
        getAssignedCourses(),
        getAttendanceOverview(),
      ]);
      setCourses(courseList);
      setSessions(overview.sessions);
      if (courseList.length > 0 && !selectedCourseId) {
        setSelectedCourseId(courseList[0].id);
      }
      const openOrLatest =
        overview.sessions.find((s) => s.status === "active") ?? overview.sessions[0] ?? null;
      if (openOrLatest) {
        const snapshot = await getSessionQr(openOrLatest.id);
        setActiveSession(snapshot.session);
        setQrToken(snapshot.qr_token);
        setRecords(snapshot.records);
        setProvisionalRecords(snapshot.provisional_records);
      }
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to load lecturer attendance workspace.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [selectedCourseId]);

  useEffect(() => {
    void loadInitialData();
  }, [loadInitialData]);

  const refreshActiveSession = useCallback(async (sessionId: string) => {
    setIsRefreshingQr(true);
    try {
      const snapshot = await getSessionQr(sessionId);
      setActiveSession(snapshot.session);
      setQrToken(snapshot.qr_token);
      setRecords(snapshot.records);
      setProvisionalRecords(snapshot.provisional_records);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to refresh QR token.");
    } finally {
      setIsRefreshingQr(false);
    }
  }, []);

  // Automatically rotate QR code every 10-20s while active
  useEffect(() => {
    if (!activeSession || activeSession.status !== "active") {
      return;
    }
    const intervalMs = activeSession.qr_interval_seconds * 1000;
    const timer = window.setInterval(() => {
      void refreshActiveSession(activeSession.id);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [activeSession, refreshActiveSession]);

  const handleCaptureLocation = () => {
    setErrorMessage(null);
    setStatusMessage(null);
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setErrorMessage("Browser Geolocation API is unavailable in this environment.");
      return;
    }
    setIsCapturingGeo(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCenterLat(position.coords.latitude.toFixed(6));
        setCenterLng(position.coords.longitude.toFixed(6));
        setStatusMessage("Lecturer lecture-hall location captured.");
        setIsCapturingGeo(false);
      },
      (geoError) => {
        setErrorMessage(
          geoError.code === geoError.PERMISSION_DENIED
            ? "Location permission denied. Allow location access or enter lecture coordinates."
            : "Unable to determine current coordinates. You can enter coordinates manually.",
        );
        setIsCapturingGeo(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
  };

  const handleOpenSession = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    if (!selectedCourseId) {
      setErrorMessage("Please select a course.");
      return;
    }
    const lat = Number.parseFloat(centerLat);
    const lng = Number.parseFloat(centerLng);
    if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
      setErrorMessage("Please capture or enter a valid latitude between -90 and 90.");
      return;
    }
    if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
      setErrorMessage("Please capture or enter a valid longitude between -180 and 180.");
      return;
    }
    if (radiusMeters < 50 || radiusMeters > 80) {
      setErrorMessage("Geofence radius must be between 50 and 80 meters.");
      return;
    }
    if (qrIntervalSeconds < 10 || qrIntervalSeconds > 20) {
      setErrorMessage("QR refresh interval must be between 10 and 20 seconds.");
      return;
    }

    setIsCreating(true);
    try {
      const response = await createAttendanceSession({
        course_id: selectedCourseId,
        center_lat: lat,
        center_lng: lng,
        radius_meters: radiusMeters,
        qr_interval_seconds: qrIntervalSeconds,
      });
      setActiveSession(response.session);
      setQrToken(response.qr_token);
      setRecords(response.records);
      setProvisionalRecords(response.provisional_records);
      setSessions((prev) => [response.session, ...prev]);
      setStatusMessage(
        `Opened attendance session for ${response.session.course_code} (${response.session.radius_meters}m geofence).`,
      );
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not open attendance session.",
      );
    } finally {
      setIsCreating(false);
    }
  };

  const handleCloseSession = async () => {
    if (!activeSession) return;
    setErrorMessage(null);
    try {
      const response = await closeAttendanceSession(activeSession.id);
      setActiveSession(response.session);
      setQrToken(null);
      setRecords(response.records);
      setProvisionalRecords(response.provisional_records);
      setSessions((prev) =>
        prev.map((s) => (s.id === response.session.id ? response.session : s)),
      );
      setStatusMessage("Attendance session closed.");
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to close session.");
    }
  };

  const handleReviewProvisional = async (
    recordId: string,
    decision: "confirm" | "reject",
  ) => {
    setErrorMessage(null);
    setStatusMessage(null);
    setReviewingId(recordId);
    try {
      const note = reviewNotes[recordId]?.trim() || undefined;
      const response = await reviewAttendanceRecord(recordId, { decision, note });
      setStatusMessage(
        `${response.message}${
          response.updated_risk
            ? ` Updated student risk score: ${response.updated_risk.risk_score}.`
            : ""
        }`,
      );
      if (activeSession) {
        await refreshActiveSession(activeSession.id);
      }
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to review provisional record.",
      );
    } finally {
      setReviewingId(null);
    }
  };

  const presentCount = records.filter((r) => r.status === "Present").length;
  const provisionalCount = provisionalRecords.length;
  const absentCount = records.filter((r) => r.status === "Absent").length;

  return (
    <DataStateWrapper
      isLoading={isLoading}
      error={errorMessage && !activeSession && courses.length === 0 ? errorMessage : null}
      onRetry={() => void loadInitialData()}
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

        {/* Top Row: Open Session Form + Live Dynamic QR */}
        <div className="grid gap-6 lg:grid-cols-12">
          <GlassCard padding="lg" className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-heading text-xl font-semibold text-masar-text">{tr("Open Geofenced Attendance Session")}</h2>
                <p className="mt-1 text-sm text-masar-muted">{tr("Capture your lecture-hall coordinates and rotate a short-lived QR token.")}</p>
              </div>
              {sessions.length > 0 ? (
                <select
                  aria-label={tr("Switch attendance session")}
                  value={activeSession?.id ?? ""}
                  onChange={(e) => {
                    if (e.target.value) {
                      void refreshActiveSession(e.target.value);
                    }
                  }}
                  className="rounded-xl border border-masar-border bg-white px-3 py-1.5 text-xs font-semibold text-masar-text focus:border-masar-primary focus:outline-none"
                >
                  {sessions.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.course_code} · {tr(s.status.toUpperCase())} · {s.created_at.slice(0, 16)}
                    </option>
                  ))}
                </select>
              ) : null}
            </div>

            <form onSubmit={handleOpenSession} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="att-course"
                    className="block text-xs font-semibold text-masar-muted"
                  >{tr("Course")}</label>
                  <select
                    id="att-course"
                    value={selectedCourseId}
                    onChange={(e) => setSelectedCourseId(e.target.value)}
                    className="w-full rounded-xl border border-masar-border bg-white px-3.5 py-2.5 text-sm text-masar-text focus:border-masar-primary focus:outline-none"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code} — {tr(c.name)} ({c.enrolled_count} {tr("enrolled")})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="att-interval"
                    className="block text-xs font-semibold text-masar-muted"
                  >
                    {tr("QR Refresh Interval")} ({qrIntervalSeconds}s)
                  </label>
                  <input
                    id="att-interval"
                    type="range"
                    min={10}
                    max={20}
                    step={1}
                    value={qrIntervalSeconds}
                    onChange={(e) => setQrIntervalSeconds(Number(e.target.value))}
                    className="mt-2 w-full accent-masar-primary"
                  />
                  <div className="flex justify-between text-[11px] text-masar-muted">
                    <span>10s</span>
                    <span>15s</span>
                    <span>20s</span>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="att-radius"
                    className="text-xs font-semibold text-masar-muted"
                  >
                    {tr("Geofence Radius")} ({radiusMeters} {tr("meters")})
                  </label>
                  <span className="text-xs font-medium text-masar-primary">{tr("Allowed: 50m – 80m")}</span>
                </div>
                <input
                  id="att-radius"
                  type="range"
                  min={50}
                  max={80}
                  step={5}
                  value={radiusMeters}
                  onChange={(e) => setRadiusMeters(Number(e.target.value))}
                  className="w-full accent-masar-primary"
                />
              </div>

              <div className="rounded-2xl border border-masar-border bg-masar-card-elevated p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-masar-text">
                    <MapPin className="h-4 w-4 text-masar-primary" aria-hidden="true" />
                    <span>{tr("Session Center Coordinates")}</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleCaptureLocation}
                    disabled={isCapturingGeo}
                    className="inline-flex items-center gap-1.5 rounded-full border border-masar-primary/40 bg-white px-3.5 py-1.5 text-xs font-semibold text-masar-primary transition-colors hover:bg-teal-50 disabled:opacity-50"
                  >
                    <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isCapturingGeo ? tr("Locating...") : tr("Capture Current Location")}</span>
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="center-lat"
                      className="block text-[11px] font-medium text-masar-muted"
                    >{tr("Latitude")}</label>
                    <input
                      id="center-lat"
                      type="number"
                      step="any"
                      required
                      value={centerLat}
                      onChange={(e) => setCenterLat(e.target.value)}
                      placeholder={tr("e.g. 30.585200")}
                      className="mt-1 w-full rounded-xl border border-masar-border bg-white px-3 py-2 text-sm text-masar-text focus:border-masar-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="center-lng"
                      className="block text-[11px] font-medium text-masar-muted"
                    >{tr("Longitude")}</label>
                    <input
                      id="center-lng"
                      type="number"
                      step="any"
                      required
                      value={centerLng}
                      onChange={(e) => setCenterLng(e.target.value)}
                      placeholder={tr("e.g. 31.502000")}
                      className="mt-1 w-full rounded-xl border border-masar-border bg-white px-3 py-2 text-sm text-masar-text focus:border-masar-primary focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={isCreating}
                  className="teal-gradient-bg inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
                >
                  <Radio className="h-4 w-4" aria-hidden="true" />
                  <span>{isCreating ? tr("Opening...") : tr("Open Attendance Session")}</span>
                </button>

                {activeSession && activeSession.status === "active" ? (
                  <button
                    type="button"
                    onClick={() => void handleCloseSession()}
                    className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-5 py-2.5 text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                  >
                    <XCircle className="h-4 w-4" aria-hidden="true" />
                    <span>{tr("Close Active Session")}</span>
                  </button>
                ) : null}
              </div>
            </form>
          </GlassCard>

          <div className="lg:col-span-5">
            <QrCodeDisplay
              qrToken={qrToken}
              intervalSeconds={activeSession?.qr_interval_seconds ?? qrIntervalSeconds}
              isActive={activeSession?.status === "active"}
              onManualRefresh={() => {
                if (activeSession) {
                  void refreshActiveSession(activeSession.id);
                }
              }}
              isRefreshing={isRefreshingQr}
            />
          </div>
        </div>

        {/* Session Metrics */}
        {activeSession ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                label={tr("Session Status")}
                value={activeSession.status === "active" ? tr("Active") : tr("Closed")}
                sublabel={`${activeSession.course_code} · ${activeSession.radius_meters} ${tr("m geofence")}`}
                icon={<Clock className="h-5 w-5" />}
              />
              <StatCard
                label={tr("Present")}
                value={presentCount}
                sublabel={tr("Verified inside geofence or confirmed")}
                icon={<CheckCircle2 className="h-5 w-5" />}
              />
              <StatCard
                label={tr("Provisional")}
                value={provisionalCount}
                sublabel={tr("Pending lecturer confirmation")}
                icon={<ShieldAlert className="h-5 w-5" />}
              />
              <StatCard
                label={tr("Total Scanned")}
                value={records.length}
                sublabel={`${absentCount} ${tr("rejected / absent")}`}
                icon={<Users className="h-5 w-5" />}
              />
            </div>

            {/* Provisional Review Queue */}
            <GlassCard padding="lg" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-heading text-lg font-semibold text-masar-text">{tr("Provisional Attendance Review Queue")}</h3>
                  <p className="text-sm text-masar-muted">
                    {tr("Students outside the")} {activeSession.radius_meters}{tr("m radius or without location permission require lecturer review.")}
                  </p>
                </div>
                <AttendanceStatusBadge status="Provisional" />
              </div>

              {provisionalRecords.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-masar-border bg-masar-card-elevated px-4 py-6 text-center text-sm text-masar-muted">{tr("No provisional attendance records awaiting review in this session.")}</p>
              ) : (
                <div className="space-y-3">
                  {provisionalRecords.map((rec) => (
                    <div
                      key={rec.id}
                      className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50/40 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-masar-text">
                            {tr(rec.student_name)}
                          </span>
                          <span className="text-xs text-masar-muted">
                            ({rec.student_email})
                          </span>
                        </div>
                        <p className="text-xs text-masar-muted">
                          {rec.distance_meters !== null
                            ? `${tr("Measured distance:")} ${rec.distance_meters}m ${tr("(radius limit:")} ${activeSession.radius_meters}m)`
                            : `${tr("Location permission:")} ${tr(rec.location_permission)}`}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={reviewNotes[rec.id] ?? ""}
                          onChange={(e) =>
                            setReviewNotes((prev) => ({
                              ...prev,
                              [rec.id]: e.target.value,
                            }))
                          }
                          placeholder={tr("Optional review note")}
                          className="rounded-xl border border-masar-border bg-white px-3 py-1.5 text-xs text-masar-text focus:border-masar-primary focus:outline-none"
                        />
                        <button
                          type="button"
                          disabled={reviewingId === rec.id}
                          onClick={() => void handleReviewProvisional(rec.id, "confirm")}
                          className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{tr("Confirm")}</span>
                        </button>
                        <button
                          type="button"
                          disabled={reviewingId === rec.id}
                          onClick={() => void handleReviewProvisional(rec.id, "reject")}
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                        >
                          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{tr("Reject")}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </GlassCard>

            {/* Full Attendance Records Table */}
            <GlassCard padding="lg" className="space-y-4">
              <h3 className="font-heading text-lg font-semibold text-masar-text">{tr("Student Attendance Records")}</h3>

              {records.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-masar-border bg-masar-card-elevated px-4 py-6 text-center text-sm text-masar-muted">{tr("No students have scanned into this session yet.")}</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] border-collapse text-start text-sm">
                    <thead>
                      <tr className="border-b border-masar-border text-xs uppercase tracking-wider text-masar-muted">
                        <th className="py-3 pe-4 font-semibold">{tr("Student")}</th>
                        <th className="py-3 pe-4 font-semibold">{tr("Status")}</th>
                        <th className="py-3 pe-4 font-semibold">{tr("Distance")}</th>
                        <th className="py-3 pe-4 font-semibold">{tr("Location")}</th>
                        <th className="py-3 font-semibold">{tr("Scanned At")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-masar-border/70">
                      {records.map((rec) => (
                        <tr key={rec.id} className="hover:bg-masar-card-elevated/50">
                          <td className="py-3 pe-4">
                            <p className="font-semibold text-masar-text">{tr(rec.student_name)}</p>
                            <p className="text-xs text-masar-muted">{rec.student_email}</p>
                          </td>
                          <td className="py-3 pe-4">
                            <AttendanceStatusBadge status={rec.status} />
                          </td>
                          <td className="py-3 pe-4 text-masar-text">
                            {rec.distance_meters !== null ? `${rec.distance_meters} m` : "—"}
                          </td>
                          <td className="py-3 pe-4 text-xs capitalize text-masar-muted">
                            {tr(rec.location_permission)}
                          </td>
                          <td className="py-3 text-xs text-masar-muted">
                            {new Date(rec.scanned_at).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </GlassCard>
          </>
        ) : (
          <GlassCard padding="lg" className="text-center text-sm text-masar-muted">{tr("Open an attendance session above to generate a rotating QR code and start tracking geofenced attendance.")}</GlassCard>
        )}
      </div>
    </DataStateWrapper>
  );
}
