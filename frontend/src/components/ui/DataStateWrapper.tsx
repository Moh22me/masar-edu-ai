"use client";

import type { ReactNode } from "react";
import { AlertOctagon, Inbox, RefreshCw } from "lucide-react";
import { cn } from "@/lib/cn";
import { GlassCard } from "./GlassCard";
import { useLanguage } from "@/i18n/LanguageContext";

export interface DataStateWrapperProps {
  readonly isLoading?: boolean;
  readonly isEmpty?: boolean;
  readonly error?: string | null;
  readonly onRetry?: () => void;
  readonly loadingSkeleton?: ReactNode;
  readonly emptyTitle?: string;
  readonly emptyDescription?: string;
  readonly emptyAction?: ReactNode;
  readonly children: ReactNode;
  readonly className?: string;
}

function DefaultLoadingSkeleton() {
  return (
    <GlassCard padding="md" className="space-y-4" aria-busy="true" aria-label="Loading data">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 animate-pulse rounded-2xl bg-masar-card-elevated" />
        <div className="h-4 w-1/3 animate-pulse rounded-full bg-masar-card-elevated" />
      </div>
      <div className="space-y-2.5">
        <div className="h-11 w-full animate-pulse rounded-2xl bg-masar-card-elevated/80" />
        <div className="h-11 w-full animate-pulse rounded-2xl bg-masar-card-elevated/70" />
        <div className="h-11 w-4/5 animate-pulse rounded-2xl bg-masar-card-elevated/60" />
      </div>
    </GlassCard>
  );
}

export function DataStateWrapper({
  isLoading = false,
  isEmpty = false,
  error = null,
  onRetry,
  loadingSkeleton,
  emptyTitle = "No records available",
  emptyDescription = "There are currently no items matching this view.",
  emptyAction,
  children,
  className,
}: DataStateWrapperProps) {
  const { tr } = useLanguage();
  if (isLoading) {
    return (
      <div className={cn("w-full", className)}>
        {loadingSkeleton ?? <DefaultLoadingSkeleton />}
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn("w-full", className)} role="alert">
        <GlassCard padding="md" className="border-rose-200/80 bg-rose-50/60">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
                <AlertOctagon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="space-y-1 text-start">
                <p className="text-sm font-semibold text-masar-text">Unable to load data</p>
                <p className="text-sm text-masar-muted">{error}</p>
              </div>
            </div>

            {onRetry ? (
              <button
                type="button"
                onClick={onRetry}
                className="btn-outline inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>{tr("Retry")}</span>
              </button>
            ) : null}
          </div>
        </GlassCard>
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className={cn("w-full", className)}>
        <GlassCard padding="lg" className="flex flex-col items-center text-center">
          <div
            className="mb-4 flex h-14 w-14 items-center justify-center rounded-3xl bg-gradient-to-br from-teal-50 to-cyan-50 text-masar-primary ring-1 ring-teal-100"
            aria-hidden="true"
          >
            <Inbox className="h-6 w-6" />
          </div>
          <h3 className="font-heading text-base font-semibold text-masar-text">{emptyTitle}</h3>
          <p className="mt-1.5 max-w-md text-sm text-masar-muted">{emptyDescription}</p>
          {emptyAction ? <div className="mt-5">{emptyAction}</div> : null}
        </GlassCard>
      </div>
    );
  }

  return <div className={cn("w-full", className)}>{children}</div>;
}
