"use client";

import Link from "next/link";
import { Github, ShieldCheck, Sparkles } from "lucide-react";
import { IllustrativeBadge, MasarLogo } from "@/components/ui";
import { NAV_ROUTES } from "@/config/navigation";
import { useLanguage } from "@/i18n/LanguageContext";

export function Footer() {
  const { tr } = useLanguage();
  const { t } = useLanguage();

  const navLabel = (id: string, fallback: string): string => {
    const byId: Record<string, string | undefined> = {
      home: t.nav.home,
      risk: t.nav.risk,
      interventions: t.nav.interventions,
      advisor: t.nav.advisor,
      admin: t.nav.admin,
      attendance: t.nav.attendance,
      quizzes: t.nav.quizzes,
      "ai-lab": t.nav.aiLab,
    };
    return byId[id] ?? tr(fallback);
  };

  const links = NAV_ROUTES.filter((route) =>
    ["home", "risk", "advisor", "ai-lab"].includes(route.id),
  );

  return (
    <footer className="mt-16 border-t border-masar-border/80 bg-white/70">
      <div className="mx-auto max-w-7xl 2xl:max-w-[1680px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm space-y-3">
            <div className="group flex items-center gap-2.5">
              <MasarLogo size="sm" />
              <div className="leading-none">
                <p className="font-heading text-sm font-bold text-masar-text">
                  Masar <span className="teal-gradient-text">EDU</span>
                </p>
                <p className="mt-1 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-masar-faint">
                  {t.nav.brandSub}
                </p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-masar-muted">{t.footer.demoNotice}</p>
            <p className="flex items-start gap-2 text-xs leading-relaxed text-masar-faint">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-masar-primary/70" aria-hidden="true" />
              <span>{t.footer.assistiveNotice}</span>
            </p>
          </div>

          <nav aria-label={tr("Footer navigation")} className="flex flex-wrap gap-x-8 gap-y-2">
            {links.map((route) => (
              <Link
                key={route.id}
                href={route.href}
                className="text-xs font-semibold text-masar-muted transition-colors hover:text-masar-primary"
              >
                {navLabel(route.id, route.label)}
              </Link>
            ))}
          </nav>

          <div className="flex flex-col items-start gap-2">
            <IllustrativeBadge variant="synthetic" label={t.footer.badge} />
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-masar-faint">
              <Sparkles className="h-3.5 w-3.5 text-masar-primary/70" aria-hidden="true" />{tr("Risk × Impact decision engine")}</span>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-masar-faint">
              <Github className="h-3.5 w-3.5" aria-hidden="true" />{tr("Frontend · FastAPI backend · Streamlit AI demo")}</span>
          </div>
        </div>

        <div className="hairline my-6" />

        <div className="flex flex-col gap-2 text-[11px] text-masar-faint sm:flex-row sm:items-center sm:justify-between">
          <p>{tr("© 2026 Masar EDU AI — Faculty of Computers & Information demo build.")}</p>
          <p>{tr("Built for advisors, lecturers, students and faculty leadership.")}</p>
        </div>
      </div>
    </footer>
  );
}
