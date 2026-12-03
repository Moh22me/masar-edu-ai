"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Lock, LogIn } from "lucide-react";
import { GlassCard } from "@/components/ui";
import { useAuth } from "@/features/auth/AuthContext";
import { canAccessRoles } from "@/features/auth/rbac";
import { useLanguage } from "@/i18n/LanguageContext";
import type { UserRole } from "@/types/api";

export interface RoleGuardProps {
  readonly allowedRoles?: readonly UserRole[];
  readonly requireAuth?: boolean;
  readonly children: ReactNode;
  readonly fallback?: ReactNode;
}

export function RoleGuard({
  allowedRoles,
  requireAuth = true,
  children,
  fallback,
}: RoleGuardProps) {
  const { user, isAuthenticated, isHydrated } = useAuth();
  const { t } = useLanguage();

  if (!isHydrated) {
    return (
      <GlassCard padding="md" className="space-y-3" aria-busy="true">
        <div className="h-5 w-1/4 animate-pulse rounded-lg bg-masar-border/80" />
        <div className="h-12 w-full animate-pulse rounded-xl bg-masar-border/50" />
      </GlassCard>
    );
  }

  const needsLogin = (requireAuth || (allowedRoles && allowedRoles.length > 0)) && !isAuthenticated;
  if (needsLogin) {
    if (fallback) {
      return <>{fallback}</>;
    }
    return (
      <GlassCard padding="lg" className="animate-masar-fade mx-auto max-w-xl text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-masar-primary/30 bg-masar-primary/10 text-masar-primary">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="font-heading text-lg font-semibold text-masar-text">
          {t.roles.guardSignInTitle}
        </h2>
        <p className="mt-2 text-sm text-masar-muted">{t.roles.guardSignInBody}</p>
        <div className="mt-5 flex justify-center">
          <Link
            href="/login"
            className="teal-gradient-bg inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold text-white"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>{t.roles.guardSignInCta}</span>
          </Link>
        </div>
      </GlassCard>
    );
  }

  if (!canAccessRoles(user?.role, allowedRoles)) {
    if (fallback) {
      return <>{fallback}</>;
    }
    const allowedLabels = (allowedRoles ?? []).map((role) => t.roles[role]).join(", ");

    return (
      <GlassCard
        padding="lg"
        className="animate-masar-fade mx-auto max-w-xl border-risk-medium/35 text-center"
      >
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-risk-medium/35 bg-risk-medium/15 text-risk-medium">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="font-heading text-lg font-semibold text-masar-text">
          {t.roles.guardRestrictedTitle}
        </h2>
        <p className="mt-2 text-sm text-masar-muted">
          {t.roles.guardRestrictedBodyPrefix}{" "}
          <strong className="text-masar-text">
            {user ? t.roles[user.role] : "—"}
          </strong>
          . {t.roles.guardRestrictedBodySuffix}{" "}
          <strong className="text-masar-primary">{allowedLabels}</strong>.
        </p>
        <div className="mt-5 flex justify-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-xl border border-masar-primary/40 bg-masar-primary/15 px-5 py-2.5 text-sm font-semibold text-masar-primary transition-colors hover:bg-masar-primary/25"
          >
            <span>{t.roles.guardRestrictedCta}</span>
          </Link>
        </div>
      </GlassCard>
    );
  }

  return <>{children}</>;
}
