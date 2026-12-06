"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  KeyRound,
  LogOut,
  Mail,
  Shield,
  UserCheck,
  type LucideIcon,
} from "lucide-react";
import { GlassCard, IllustrativeBadge, MasarLogo } from "@/components/ui";
import { useLanguage } from "@/i18n/LanguageContext";
import { cn } from "@/lib/cn";
import { DEMO_USERS } from "@/services/mocks/authMock";
import type { UserRole } from "@/types/api";
import { useAuth } from "./AuthContext";
import { ALL_ROLES, ROLE_METADATA } from "./rbac";

const ROLE_ICONS: Record<UserRole, LucideIcon> = {
  student: GraduationCap,
  advisor: UserCheck,
  lecturer: BookOpen,
  admin: Shield,
};

const ROLE_TILES: Record<UserRole, string> = {
  student: "from-teal-500 to-cyan-500",
  advisor: "from-emerald-500 to-teal-500",
  lecturer: "from-indigo-500 to-sky-500",
  admin: "from-amber-500 to-orange-500",
};

export function LoginForm() {
  const { tr } = useLanguage();
  const { user, isAuthenticated, isMockMode, login, switchDemoRole, logout } = useAuth();
  const { t } = useLanguage();

  const [email, setEmail] = useState<string>("mona.abdelrahman@fci.zu.edu.eg");
  const [password, setPassword] = useState<string>("masar-demo-2026");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [activeSwitchingRole, setActiveSwitchingRole] = useState<UserRole | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);
    setIsSubmitting(true);

    try {
      const response = await login(email, password);
      setStatusMessage(
        `Signed in as ${response.user.full_name} (${ROLE_METADATA[response.user.role].label}).`,
      );
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to sign in. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickSwitch = async (role: UserRole) => {
    setErrorMessage(null);
    setStatusMessage(null);
    setActiveSwitchingRole(role);

    try {
      const response = await switchDemoRole(role);
      setEmail(response.user.email);
      setStatusMessage(
        `Switched active session to ${response.user.full_name} (${ROLE_METADATA[role].label}). Navbar and RoleGuard updated immediately.`,
      );
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to switch demo role.",
      );
    } finally {
      setActiveSwitchingRole(null);
    }
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-12">
      {/* Left: credential sign-in */}
      <GlassCard padding="lg" className="space-y-6 lg:col-span-5">
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="group flex items-center gap-2.5">
              <MasarLogo size="sm" />
              <h2 className="font-heading text-lg font-bold text-masar-text">
                {t.login.portalSignIn}
              </h2>
            </div>
            {isMockMode ? (
              <IllustrativeBadge variant="synthetic" label={tr("Mock JWT")} />
            ) : null}
          </div>
          <p className="text-sm leading-relaxed text-masar-muted">
            {tr("Authenticate via")}{" "}
            <code className="rounded-md bg-masar-card-elevated px-1.5 py-0.5 font-mono text-[11px] text-masar-cyan">
              POST /api/auth/login
            </code>{" "}
            {tr("to unlock role-scoped academic views.")}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="login-email"
              className="block text-[11px] font-bold uppercase tracking-[0.08em] text-masar-muted"
            >{tr("University Email")}</label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-masar-faint"
                aria-hidden="true"
              />
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@fci.zu.edu.eg"
                className="w-full rounded-2xl border border-masar-border bg-masar-bg/60 py-3 ps-10 pe-3.5 text-sm text-masar-text transition-colors placeholder:text-masar-faint focus:border-masar-primary focus:bg-white focus:outline-none focus:ring-4 focus:ring-masar-primary/12"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="login-password"
              className="block text-[11px] font-bold uppercase tracking-[0.08em] text-masar-muted"
            >{tr("Password")}</label>
            <div className="relative">
              <KeyRound
                className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-masar-faint"
                aria-hidden="true"
              />
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={tr("Enter password")}
                className="w-full rounded-2xl border border-masar-border bg-masar-bg/60 py-3 ps-10 pe-3.5 text-sm text-masar-text transition-colors placeholder:text-masar-faint focus:border-masar-primary focus:bg-white focus:outline-none focus:ring-4 focus:ring-masar-primary/12"
              />
            </div>
          </div>

          {errorMessage ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          ) : null}

          {statusMessage ? (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{statusMessage}</span>
            </div>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="teal-gradient-bg flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
          >
            <span>{isSubmitting ? t.login.signingIn : t.login.signInCta}</span>
            {!isSubmitting ? <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" /> : null}
          </button>
        </form>

        {isAuthenticated && user ? (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-masar-primary/20 bg-gradient-to-r from-teal-50 to-cyan-50/60 px-4 py-3">
            <div className="min-w-0 text-start">
              <p className="truncate text-xs font-semibold text-masar-text">
                {tr("Active")}: {tr(user.full_name)}
              </p>
              <p className="truncate text-[11px] text-masar-muted">
                {tr(ROLE_METADATA[user.role].label)} · {tr(user.department)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                logout();
                setStatusMessage("Signed out cleanly.");
              }}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-masar-border bg-white px-3 py-1.5 text-[11px] font-semibold text-masar-text transition-colors hover:border-rose-300 hover:text-rose-600"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tr("Sign Out")}</span>
            </button>
          </div>
        ) : null}
      </GlassCard>

      {/* Right: demo role switcher */}
      <GlassCard padding="lg" className="space-y-5 lg:col-span-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5 text-start">
            <h2 className="font-heading text-lg font-bold text-masar-text">
              {t.login.quickSwitchTitle}
            </h2>
            <p className="max-w-lg text-sm leading-relaxed text-masar-muted">
              {t.login.quickSwitchSubtitle}
            </p>
          </div>
          <IllustrativeBadge variant="synthetic" label={tr("4 RBAC Roles")} />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {ALL_ROLES.map((role) => {
            const meta = ROLE_METADATA[role];
            const demoUser = DEMO_USERS[role];
            const Icon = ROLE_ICONS[role];
            const isCurrent = user?.role === role;
            const isLoadingThis = activeSwitchingRole === role;

            return (
              <button
                key={role}
                type="button"
                disabled={!isMockMode || isLoadingThis}
                onClick={() => handleQuickSwitch(role)}
                className={cn(
                  "group relative flex flex-col gap-3 overflow-hidden rounded-2xl border p-4 text-start transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-masar-primary",
                  isCurrent
                    ? "border-masar-primary/50 bg-gradient-to-br from-teal-50/90 to-cyan-50/50 shadow-[0_0_0_1px_rgba(15,148,136,0.18)]"
                    : "border-masar-border bg-white hover:-translate-y-0.5 hover:border-masar-primary/40 hover:shadow-md",
                  !isMockMode && "cursor-not-allowed opacity-50",
                )}
              >
                <div className="flex w-full items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={cn(
                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm",
                        ROLE_TILES[role],
                      )}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-heading text-sm font-bold text-masar-text">{tr(meta.label)}</p>
                      <p className="truncate text-[11px] text-masar-muted">{tr(demoUser.full_name)}</p>
                    </div>
                  </div>

                  {isCurrent ? (
                    <span className="rounded-full bg-masar-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">{tr("Active")}</span>
                  ) : null}
                </div>

                <p className="line-clamp-2 text-[11.5px] leading-relaxed text-masar-muted">
                  {tr(meta.shortDescription)}
                </p>

                <div className="mt-auto w-full border-t border-masar-border/70 pt-2 text-[10.5px] font-medium text-masar-cyan">
                  {isLoadingThis ? tr("Switching session...") : `${tr("Access:")} ${tr(meta.accessSummary)}`}
                </div>
              </button>
            );
          })}
        </div>
      </GlassCard>
    </div>
  );
}
