"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Html5Qrcode } from "html5-qrcode";
import {
  AlertCircle,
  Camera,
  CameraOff,
  CheckCircle2,
  MapPin,
  Send,
} from "lucide-react";
import { DataStateWrapper, GlassCard } from "@/components/ui";
import {
  getAttendanceOverview,
  scanAttendance,
} from "@/services/endpoints/attendanceService";
import type {
  AttendanceRecord,
  LocationPermissionState,
  ScanAttendanceResponse,
} from "@/types/api";
import { AttendanceStatusBadge } from "./AttendanceStatusBadge";
import { useLanguage } from "@/i18n/LanguageContext";

const QR_READER_ELEMENT_ID = "masar-student-qr-reader";

interface GeoCaptureResult {
  readonly latitude?: number;
  readonly longitude?: number;
  readonly permission: LocationPermissionState;
  readonly label: string;
}

function captureStudentGeolocation(): Promise<GeoCaptureResult> {
  return new Promise((resolve) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      resolve({
        permission: "unavailable",
        label: "Browser geolocation unavailable (will record as Provisional).",
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          permission: "granted",
          label: `Location verified (${position.coords.latitude.toFixed(5)}, ${position.coords.longitude.toFixed(5)}).`,
        });
      },
      (geoErr) => {
        const denied = geoErr.code === geoErr.PERMISSION_DENIED;
        resolve({
          permission: denied ? "denied" : "unavailable",
          label: denied
            ? "Location permission denied (will record as Provisional)."
            : "Location signal unavailable (will record as Provisional).",
        });
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 },
    );
  });
}

export function StudentScannerPanel() {
  const { tr } = useLanguage();
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const isSubmittingRef = useRef<boolean>(false);

  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manualToken, setManualToken] = useState<string>("");
  const [geoStatus, setGeoStatus] = useState<string>(
    "Geolocation will be checked automatically when you scan.",
  );

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<ScanAttendanceResponse | null>(null);

  const [history, setHistory] = useState<readonly AttendanceRecord[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState<boolean>(true);
  const [historyError, setHistoryError] = useState<string | null>(null);

  const loadHistory = useCallback(async () => {
    setIsLoadingHistory(true);
    setHistoryError(null);
    try {
      const overview = await getAttendanceOverview();
      setHistory(overview.my_records);
    } catch (err: unknown) {
      setHistoryError(
        err instanceof Error ? err.message : "Failed to load your attendance history.",
      );
    } finally {
      setIsLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  const stopCamera = useCallback(async () => {
    const instance = scannerRef.current;
    if (!instance) {
      setIsCameraActive(false);
      return;
    }
    try {
      if (instance.isScanning) {
        await instance.stop();
      }
      instance.clear();
    } catch {
      // Ignore cleanup errors
    } finally {
      scannerRef.current = null;
      setIsCameraActive(false);
    }
  }, []);

  useEffect(() => {
    return () => {
      void stopCamera();
    };
  }, [stopCamera]);

  const submitScannedToken = useCallback(
    async (rawToken: string) => {
      const trimmed = rawToken.trim();
      if (!trimmed || isSubmittingRef.current) {
        return;
      }

      isSubmittingRef.current = true;
      setIsSubmitting(true);
      setScanError(null);

      try {
        const geo = await captureStudentGeolocation();
        setGeoStatus(geo.label);

        const response = await scanAttendance({
          qr_token: trimmed,
          latitude: geo.latitude,
          longitude: geo.longitude,
          location_permission: geo.permission,
        });

        setScanResult(response);
        setManualToken("");
        await stopCamera();
        await loadHistory();
      } catch (err: unknown) {
        setScanError(
          err instanceof Error ? err.message : "Unable to record attendance from QR scan.",
        );
      } finally {
        isSubmittingRef.current = false;
        setIsSubmitting(false);
      }
    },
    [loadHistory, stopCamera],
  );

  const handleStartCamera = async () => {
    setCameraError(null);
    setScanError(null);

    try {
      await stopCamera();
      const html5QrCode = new Html5Qrcode(QR_READER_ELEMENT_ID);
      scannerRef.current = html5QrCode;
      setIsCameraActive(true);

      await html5QrCode.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        (decodedText) => {
          void submitScannedToken(decodedText);
        },
        () => {
          // Per-frame scan misses are expected; ignore
        },
      );
    } catch (err: unknown) {
      setIsCameraActive(false);
      setCameraError(
        err instanceof Error
          ? err.message
          : "Camera unavailable or permission denied. You can paste a QR token below.",
      );
    }
  };

  const handleManualSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!manualToken.trim()) {
      setScanError("Please enter or scan a valid QR token.");
      return;
    }
    await submitScannedToken(manualToken);
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: html5-qrcode Camera Scanner */}
        <GlassCard padding="lg" className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-xl font-semibold text-masar-text">{tr("Scan Lecture QR Code")}</h2>
              <p className="mt-1 text-sm text-masar-muted">
                Scan the lecturer&apos;s live QR code. Your browser location is verified on the server.
              </p>
            </div>

            {isCameraActive ? (
              <button
                type="button"
                onClick={() => void stopCamera()}
                className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                <CameraOff className="h-4 w-4" aria-hidden="true" />
                <span>{tr("Stop Camera")}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleStartCamera()}
                disabled={isSubmitting}
                className="teal-gradient-bg inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold text-white disabled:opacity-60"
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
                <span>{tr("Start QR Scanner")}</span>
              </button>
            )}
          </div>

          <div className="overflow-hidden rounded-2xl border border-masar-border bg-masar-card-elevated p-3">
            <div id={QR_READER_ELEMENT_ID} className="mx-auto max-w-sm" />
            {!isCameraActive ? (
              <div className="flex flex-col items-center justify-center py-10 text-center text-sm text-masar-muted">
                <Camera className="mb-2 h-8 w-8 opacity-60" aria-hidden="true" />
                <span>Click &ldquo;Start QR Scanner&rdquo; to activate your camera.</span>
              </div>
            ) : null}
          </div>

          {cameraError ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{cameraError}</span>
            </div>
          ) : null}

          <div className="flex items-center gap-2 rounded-xl border border-masar-border bg-white px-3.5 py-2.5 text-xs text-masar-muted">
            <MapPin className="h-4 w-4 shrink-0 text-masar-primary" aria-hidden="true" />
            <span>{geoStatus}</span>
          </div>

          {/* Fallback Token Form */}
          <form onSubmit={handleManualSubmit} className="space-y-2 border-t border-masar-border pt-4">
            <label
              htmlFor="manual-qr-token"
              className="block text-xs font-semibold text-masar-muted"
            >{tr("Or submit a scanned QR token directly")}</label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="manual-qr-token"
                type="text"
                value={manualToken}
                onChange={(e) => setManualToken(e.target.value)}
                placeholder={tr("Paste live QR token...")}
                className="flex-1 rounded-xl border border-masar-border bg-white px-3.5 py-2 text-sm text-masar-text focus:border-masar-primary focus:outline-none"
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-masar-primary px-4 py-2 text-sm font-semibold text-white hover:bg-masar-primary/90 disabled:opacity-60"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>{isSubmitting ? "Submitting..." : "Check In"}</span>
              </button>
            </div>
          </form>
        </GlassCard>

        {/* Right: Attendance Result Card */}
        <GlassCard padding="lg" className="lg:col-span-5 space-y-4">
          <h3 className="font-heading text-lg font-semibold text-masar-text">{tr("Attendance Verification Result")}</h3>

          {scanError ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <div className="space-y-1">
                <p className="font-semibold">{tr("Check-in Rejected")}</p>
                <p>{scanError}</p>
              </div>
            </div>
          ) : null}

          {scanResult ? (
            <div className="space-y-4 rounded-2xl border border-masar-border bg-masar-card-elevated p-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-masar-muted">
                    {scanResult.record.course_code}
                  </p>
                  <p className="font-heading text-base font-bold text-masar-text">
                    {scanResult.record.course_name}
                  </p>
                </div>
                <AttendanceStatusBadge status={scanResult.record.status} />
              </div>

              <div className="flex items-start gap-2 text-sm text-masar-text">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-masar-primary"
                  aria-hidden="true"
                />
                <span>{scanResult.message}</span>
              </div>

              <dl className="grid grid-cols-2 gap-3 border-t border-masar-border pt-3 text-xs">
                <div>
                  <dt className="text-masar-muted">{tr("Geofence Limit")}</dt>
                  <dd className="font-semibold text-masar-text">{scanResult.radius_meters} m</dd>
                </div>
                <div>
                  <dt className="text-masar-muted">{tr("Server Distance")}</dt>
                  <dd className="font-semibold text-masar-text">
                    {scanResult.record.distance_meters !== null
                      ? `${scanResult.record.distance_meters} m`
                      : "Unavailable"}
                  </dd>
                </div>
                {scanResult.updated_risk ? (
                  <>
                    <div>
                      <dt className="text-masar-muted">{tr("Attendance Rate")}</dt>
                      <dd className="font-semibold text-masar-text">
                        {scanResult.updated_risk.attendance_rate}%
                      </dd>
                    </div>
                    <div>
                      <dt className="text-masar-muted">{tr("Updated Risk Score")}</dt>
                      <dd className="font-semibold text-masar-primary">
                        {scanResult.updated_risk.risk_score} ({scanResult.updated_risk.risk_level})
                      </dd>
                    </div>
                  </>
                ) : null}
              </dl>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-masar-border bg-masar-card-elevated px-4 py-10 text-center text-sm text-masar-muted">{tr("Scan a dynamic lecture QR code to verify your attendance inside the geofence.")}</div>
          )}
        </GlassCard>
      </div>

      {/* Student Attendance History */}
      <GlassCard padding="lg" className="space-y-4">
        <h3 className="font-heading text-lg font-semibold text-masar-text">{tr("My Attendance History")}</h3>
        <DataStateWrapper
          isLoading={isLoadingHistory}
          isEmpty={history.length === 0}
          error={historyError}
          onRetry={() => void loadHistory()}
          emptyTitle="No attendance scans recorded yet"
          emptyDescription="Once you scan a course QR code, your Present and Provisional check-ins will appear here."
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-start text-sm">
              <thead>
                <tr className="border-b border-masar-border text-xs uppercase tracking-wider text-masar-muted">
                  <th className="py-3 pe-4 font-semibold">{tr("Course")}</th>
                  <th className="py-3 pe-4 font-semibold">{tr("Status")}</th>
                  <th className="py-3 pe-4 font-semibold">{tr("Distance")}</th>
                  <th className="py-3 font-semibold">{tr("Recorded At")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-masar-border/70">
                {history.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 pe-4 font-semibold text-masar-text">
                      {item.course_code} — {tr(item.course_name)}
                    </td>
                    <td className="py-3 pe-4">
                      <AttendanceStatusBadge status={item.status} />
                    </td>
                    <td className="py-3 pe-4 text-masar-text">
                      {item.distance_meters !== null ? `${item.distance_meters} m` : "—"}
                    </td>
                    <td className="py-3 text-xs text-masar-muted">
                      {new Date(item.scanned_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DataStateWrapper>
      </GlassCard>
    </div>
  );
}
