"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Check, Copy, QrCode, RefreshCw } from "lucide-react";
import { GlassCard } from "@/components/ui";
import { useLanguage } from "@/i18n/LanguageContext";

export interface QrCodeDisplayProps {
  readonly qrToken: string | null;
  readonly intervalSeconds: number;
  readonly isActive: boolean;
  readonly onManualRefresh: () => void;
  readonly isRefreshing: boolean;
}

export function QrCodeDisplay({
  qrToken,
  intervalSeconds,
  isActive,
  onManualRefresh,
  isRefreshing,
}: QrCodeDisplayProps) {
  const { tr } = useLanguage();
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(intervalSeconds);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    setSecondsLeft(intervalSeconds);
    if (!qrToken || !isActive) {
      setDataUrl(null);
      return;
    }

    let cancelled = false;
    QRCode.toDataURL(qrToken, {
      width: 240,
      margin: 2,
      color: {
        dark: "#111827",
        light: "#ffffff",
      },
    })
      .then((url) => {
        if (!cancelled) {
          setDataUrl(url);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setDataUrl(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [qrToken, intervalSeconds, isActive]);

  useEffect(() => {
    if (!isActive || !qrToken) {
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? intervalSeconds : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isActive, qrToken, intervalSeconds]);

  const handleCopyToken = async () => {
    if (!qrToken || typeof navigator === "undefined" || !navigator.clipboard) {
      return;
    }
    try {
      await navigator.clipboard.writeText(qrToken);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const progressPercent = Math.max(
    0,
    Math.min(100, Math.round((secondsLeft / Math.max(1, intervalSeconds)) * 100)),
  );

  return (
    <GlassCard padding="md" className="flex flex-col items-center gap-4 text-center">
      <div className="flex w-full items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-masar-primary">
          <QrCode className="h-4 w-4" aria-hidden="true" />
          <span>{tr("Dynamic Attendance QR")}</span>
        </span>
        {isActive ? (
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
            {tr("Rotates every")} {intervalSeconds}s
          </span>
        ) : (
          <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">{tr("Session Closed")}</span>
        )}
      </div>

      {isActive && dataUrl ? (
        <div className="rounded-2xl border border-masar-border bg-white p-3 shadow-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={dataUrl}
            alt="Live rotating attendance QR code"
            className="h-56 w-56 rounded-lg object-contain"
          />
        </div>
      ) : (
        <div className="flex h-60 w-60 flex-col items-center justify-center rounded-2xl border border-dashed border-masar-border bg-masar-card-elevated px-4 text-sm text-masar-muted">
          <QrCode className="mb-2 h-8 w-8 opacity-60" aria-hidden="true" />
          <span>{isActive ? "Generating QR code..." : "Session closed — QR inactive"}</span>
        </div>
      )}

      {isActive && qrToken ? (
        <div className="w-full space-y-2">
          <div className="flex items-center justify-between text-xs text-masar-muted">
            <span>{tr("Next refresh in")} {secondsLeft}s</span>
            <button
              type="button"
              onClick={onManualRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1 font-semibold text-masar-primary hover:underline disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>{tr("Refresh now")}</span>
            </button>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-masar-card-elevated">
            <div
              className="h-full rounded-full bg-masar-primary transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between gap-2 rounded-xl border border-masar-border bg-masar-card-elevated px-3 py-2 text-start">
            <code className="truncate text-[11px] text-masar-muted">{qrToken}</code>
            <button
              type="button"
              onClick={handleCopyToken}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-masar-border bg-white px-2 py-1 text-[11px] font-semibold text-masar-text hover:border-masar-primary"
              aria-label={tr("Copy current QR token")}
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                  <span>{tr("Copied")}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  <span>{tr("Copy")}</span>
                </>
              )}
            </button>
          </div>
        </div>
      ) : null}
    </GlassCard>
  );
}
