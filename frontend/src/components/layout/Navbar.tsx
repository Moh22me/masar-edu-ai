"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BarChart3,
  BrainCircuit,
  ClipboardCheck,
  Languages,
  LayoutDashboard,
  ListChecks,
  LogIn,
  LogOut,
  Menu,
  QrCode,
  Sparkles,
  X,
  type LucideIcon,
} from "lucide-react";
import { MasarLogo } from "@/components/ui";
import { ThemeToggle } from "@/features/theme/ThemeToggle";
import { NAV_ROUTES } from "@/config/navigation";
import { useAuth } from "@/features/auth/AuthContext";
import { canAccessRoles } from "@/features/auth/rbac";
import { useLanguage } from "@/i18n/LanguageContext";
import { cn } from "@/lib/cn";
import type { UserRole } from "@/types/api";

const ROUTE_ICONS: Record<string, LucideIcon> = {
  home: LayoutDashboard,
  risk: Activity,
  interventions: ClipboardCheck,
  advisor: BrainCircuit,
  admin: BarChart3,
  attendance: QrCode,
  quizzes: ListChecks,
  "ai-lab": Sparkles,
};

function initials(name: string): string {
  const parts = name.replace(/^(Dr\.|Prof\.)\s+/i, "").split(/\s+/).filter(Boolean);
  return (parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "");
}

export function Navbar() {
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuth();
  const { locale, toggleLocale, t, tr } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const visibleRoutes = NAV_ROUTES.filter((route) => {
    if (!isAuthenticated) {
      return true;
    }
    return canAccessRoles(user?.role, route.allowedRoles);
  });

  const getRouteLabel = (routeId: string, fallback: string): string => {
    switch (routeId) {
      case "home":
        return t.nav.home;
      case "risk":
        return t.nav.risk;
      case "interventions":
        return t.nav.interventions;
      case "advisor":
        return t.nav.advisor;
      case "admin":
        return t.nav.admin;
      case "attendance":
        return t.nav.attendance ?? fallback;
      case "quizzes":
        return t.nav.quizzes ?? fallback;
      case "ai-lab":
        return t.nav.aiLab ?? fallback;
      default:
        return fallback;
    }
  };

  const getRoleLabel = (role: UserRole): string => t.roles[role];

  const isRouteActive = (href: string): boolean =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-50 border-b border-masar-border/80 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl 2xl:max-w-[1680px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 xl:max-w-[86rem]">
        {/* Brand + primary nav travel together so the bar never splits its own edges */}
        <div className="flex min-w-0 items-center gap-3 xl:gap-5">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5 rounded-xl focus-visible:outline-none"
        >
          <MasarLogo size="md" />
          <span className="flex flex-col text-start leading-none">
            <span className="font-heading text-[15px] font-bold tracking-tight text-masar-text transition-colors group-hover:text-masar-primary">
              Masar <span className="teal-gradient-text">EDU</span>
            </span>
            <span className="mt-1 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-masar-faint">
              {t.nav.brandSub}
            </span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label={tr("Primary navigation")}
          className="hidden min-w-0 items-center gap-0 overflow-x-auto rounded-full border border-masar-border/80 bg-masar-card-elevated/60 p-1 [scrollbar-width:none] lg:flex"
        >
          {visibleRoutes.map((route) => {
            const isActive = isRouteActive(route.href);
            const Icon = ROUTE_ICONS[route.id];

            return (
              <Link
                key={route.id}
                href={route.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "group relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[13px] font-semibold transition-all xl:px-3",
                  isActive
                    ? "teal-gradient-bg text-white"
                    : "text-masar-muted hover:bg-white hover:text-masar-text hover:shadow-xs",
                )}
              >
                {Icon ? (
                  <Icon
                    className={cn(
                      "h-3.5 w-3.5 transition-colors",
                      isActive ? "text-white/90" : "text-masar-faint group-hover:text-masar-primary",
                    )}
                    aria-hidden="true"
                  />
                ) : null}
                <span>{getRouteLabel(route.id, route.label)}</span>
              </Link>
            );
          })}
        </nav>
        </div>

        {/* Desktop controls */}
        <div className="hidden shrink-0 items-center gap-2 md:flex">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label={locale === "en" ? tr("Switch to Arabic") : tr("Switch to English")}
            className="inline-flex items-center gap-1.5 rounded-full border border-masar-border bg-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-masar-text transition-colors hover:border-masar-primary/50 hover:text-masar-primary"
          >
            <Languages className="h-3.5 w-3.5 text-masar-primary" aria-hidden="true" />
            <span>{locale === "en" ? "AR" : "EN"}</span>
          </button>

          <ThemeToggle />

          {isAuthenticated && user ? (
            <div className="flex items-center gap-1.5">
              <Link
                href="/login"
                title={t.nav.switchRole}
                className="flex items-center gap-2 rounded-full border border-masar-border bg-white py-1 pe-1 ps-1.5 transition-colors hover:border-masar-primary/50"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-masar-primary to-masar-cyan text-[11px] font-bold uppercase text-white">
                  {initials(user.full_name)}
                </span>
                <span className="hidden max-w-[130px] truncate text-xs font-semibold text-masar-text xl:block">
                  {tr(user.full_name)}
                </span>
                <span className="rounded-full bg-masar-ink px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                  {getRoleLabel(user.role)}
                </span>
              </Link>

              <button
                type="button"
                onClick={logout}
                aria-label={t.nav.signOut}
                title={t.nav.signOut}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-masar-border bg-white text-masar-muted transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="teal-gradient-bg inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold"
            >
              <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.nav.openPortal}</span>
            </Link>
          )}
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label={locale === "en" ? tr("Switch to Arabic") : tr("Switch to English")}
            className="inline-flex items-center gap-1 rounded-full border border-masar-border bg-white px-2.5 py-1.5 text-[11px] font-bold uppercase text-masar-text"
          >
            <Languages className="h-3.5 w-3.5 text-masar-primary" aria-hidden="true" />
            <span>{locale === "en" ? "AR" : "EN"}</span>
          </button>

          <ThemeToggle />

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={tr("Toggle navigation menu")}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-masar-border bg-white text-masar-text"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileMenuOpen ? (
        <div className="animate-masar-fade border-t border-masar-border bg-white/98 px-4 pb-5 pt-3 shadow-xl md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {visibleRoutes.map((route) => {
              const isActive = isRouteActive(route.href);
              const Icon = ROUTE_ICONS[route.id];

              return (
                <Link
                  key={route.id}
                  href={route.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition-colors",
                    isActive
                      ? "bg-gradient-to-r from-teal-50 to-cyan-50 text-masar-primary ring-1 ring-masar-primary/20"
                      : "text-masar-muted hover:bg-masar-card-elevated hover:text-masar-text",
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    {Icon ? (
                      <Icon
                        className={cn("h-4 w-4", isActive ? "text-masar-primary" : "text-masar-faint")}
                        aria-hidden="true"
                      />
                    ) : null}
                    {getRouteLabel(route.id, route.label)}
                  </span>
                  {isActive ? (
                    <span className="h-1.5 w-1.5 rounded-full bg-masar-primary" aria-hidden="true" />
                  ) : null}
                </Link>
              );
            })}
          </nav>

          <div className="mt-3 border-t border-masar-border pt-3">
            {isAuthenticated && user ? (
              <div className="flex items-center justify-between gap-3 rounded-2xl bg-masar-card-elevated/70 p-3">
                <Link href="/login" className="min-w-0 text-start">
                  <p className="truncate text-sm font-semibold text-masar-text">{tr(user.full_name)}</p>
                  <p className="text-xs font-medium text-masar-primary">
                    {getRoleLabel(user.role)} · {t.nav.switchRole}
                  </p>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex items-center gap-1.5 rounded-full border border-masar-border bg-white px-3 py-2 text-xs font-semibold text-masar-text"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.nav.signOut}</span>
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="teal-gradient-bg flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>{t.nav.openPortal}</span>
              </Link>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
