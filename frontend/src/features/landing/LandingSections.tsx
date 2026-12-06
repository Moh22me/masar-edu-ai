"use client";

import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BarChart3,
  BookCheck,
  BrainCircuit,
  CheckCircle2,
  ClipboardCheck,
  Database,
  Layers,
  LogIn,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { GlassCard, IllustrativeBadge, RiskBadge, SectionHeader } from "@/components/ui";
import { useLanguage } from "@/i18n/LanguageContext";

const PILLAR_ICONS: readonly LucideIcon[] = [Layers, Activity, ShieldCheck, BookCheck];

const PILLAR_ACCENTS: readonly string[] = [
  "from-teal-500/15 to-cyan-500/10 text-teal-700 ring-teal-200/70",
  "from-indigo-500/15 to-sky-500/10 text-indigo-600 ring-indigo-200/70",
  "from-emerald-500/15 to-teal-500/10 text-emerald-700 ring-emerald-200/70",
  "from-violet-500/15 to-fuchsia-500/10 text-violet-600 ring-violet-200/70",
];

const MODULE_META: Record<
  string,
  {
    readonly href: string;
    readonly icon: LucideIcon;
    readonly accent: string;
    readonly tile: string;
    readonly tagClass: string;
  }
> = {
  risk: {
    href: "/risk",
    icon: Activity,
    accent: "from-rose-500 via-pink-500 to-orange-400",
    tile: "from-rose-500 to-pink-500",
    tagClass: "border-rose-200/80 bg-rose-50 text-rose-700",
  },
  interventions: {
    href: "/interventions",
    icon: ClipboardCheck,
    accent: "from-emerald-500 via-teal-500 to-cyan-400",
    tile: "from-emerald-500 to-teal-500",
    tagClass: "border-emerald-200/80 bg-emerald-50 text-emerald-700",
  },
  advisor: {
    href: "/advisor",
    icon: BrainCircuit,
    accent: "from-violet-500 via-purple-500 to-indigo-400",
    tile: "from-violet-500 to-indigo-500",
    tagClass: "border-violet-200/80 bg-violet-50 text-violet-700",
  },
  admin: {
    href: "/admin",
    icon: BarChart3,
    accent: "from-amber-500 via-orange-500 to-yellow-400",
    tile: "from-amber-500 to-orange-500",
    tagClass: "border-amber-200/80 bg-amber-50 text-amber-800",
  },
};

const STEP_ICONS: readonly LucideIcon[] = [Database, Sparkles, CheckCircle2];

const HERO_ROWS = [
  { code: "CS 301", meta: "Year 4 · Once-a-year", score: 86, width: "86%", level: "high" as const },
  { code: "MA 201", meta: "Year 2 · Every term", score: 64, width: "64%", level: "medium" as const },
  { code: "CS 220", meta: "Year 3 · Prerequisite", score: 52, width: "52%", level: "medium" as const },
];

export function LandingHero() {
  const { tr } = useLanguage();
  const { t } = useLanguage();

  return (
    <section aria-label={tr("Platform hero")} className="ink-shell animate-masar-fade px-6 py-9 sm:px-10 sm:py-12 lg:px-14 lg:py-14">
      <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-6 xl:col-span-6">
          <span className="chip-ink">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-masar-pulse rounded-full bg-emerald-300" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-300" />
            </span>
            {t.landing.eyebrow}
          </span>

          <h1 className="mt-5 font-heading text-[2.15rem] font-bold leading-[1.06] text-white sm:text-[3rem] lg:text-[3.35rem]">
            {t.landing.title}{" "}
            <span className="bg-gradient-to-r from-teal-300 via-cyan-300 to-sky-300 bg-clip-text text-transparent">
              {t.landing.highlight}
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-slate-300/90 sm:text-base">
            {t.landing.subtitle}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="#modules"
              className="teal-gradient-bg inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white"
            >
              <span>{t.landing.exploreCta}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </a>

            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition-colors hover:border-white/40 hover:bg-white/10"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>{t.landing.portalCta}</span>
            </Link>
          </div>

          <dl className="mt-8 grid max-w-lg grid-cols-2 gap-x-6 gap-y-4 border-t border-white/10 pt-5">
            {t.landing.pillars.map((pillar) => (
              <div key={pillar.value} className="min-w-0">
                <dt className="font-heading text-[13px] font-bold leading-snug text-white">
                  {pillar.value}
                </dt>
                <dd className="mt-1 text-[11px] leading-snug text-slate-400">
                  {pillar.description}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Product preview panel */}
        <div className="lg:col-span-6 xl:col-span-6">
          <div className="relative mx-auto max-w-lg">
            <div className="ink-panel rounded-[1.6rem] p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-400/15 text-teal-300 ring-1 ring-teal-300/30">
                    <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-200">
                    {t.landing.formulaTitle}
                  </span>
                </div>
                <IllustrativeBadge variant="synthetic" label={t.landing.formulaBadge} />
              </div>

              <p className="mt-3 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 font-heading text-[13px] font-semibold leading-snug text-teal-200">
                {t.landing.formulaLine}
              </p>

              <div className="mt-3 space-y-2">
                {HERO_ROWS.map((row) => (
                  <div
                    key={row.code}
                    className="rounded-xl border border-white/10 bg-slate-950/30 px-3 py-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-[12px] font-semibold text-white">{row.code}</p>
                        <p className="truncate text-[10px] text-slate-400">{tr(row.meta)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-heading text-sm font-bold text-white">{row.score}</span>
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            row.level === "high" ? "bg-rose-400" : "bg-amber-400"
                          }`}
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                    <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/10">
                      <span
                        className={`block h-full rounded-full ${
                          row.level === "high"
                            ? "bg-gradient-to-r from-rose-400 to-pink-400"
                            : "bg-gradient-to-r from-amber-300 to-orange-400"
                        }`}
                        style={{ width: row.width }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5">
                <p className="text-[11px] leading-snug text-slate-300">{t.landing.formulaProof}</p>
                <RiskBadge level="high" size="sm" label={t.landing.highPriority} className="shrink-0" />
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}

export function SignalStrip() {
  const { tr } = useLanguage();
  const { t } = useLanguage();

  return (
    <section aria-label={tr("Core platform pillars")} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {t.landing.pillars.map((pillar, index) => {
        const Icon = PILLAR_ICONS[index] ?? Layers;
        const accent = PILLAR_ACCENTS[index] ?? PILLAR_ACCENTS[0];
        return (
          <GlassCard key={pillar.value} hoverable padding="md" className="group flex flex-col gap-3.5">
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ring-1 ${accent}`}
              aria-hidden="true"
            >
              <Icon className="h-5 w-5" />
            </div>
            <div className="space-y-1.5 text-start">
              <h2 className="font-heading text-[15px] font-bold leading-snug text-masar-text">
                {pillar.value}
              </h2>
              <p className="text-xs leading-relaxed text-masar-muted">{pillar.description}</p>
            </div>
          </GlassCard>
        );
      })}
    </section>
  );
}

export function PlatformModulesGrid() {
  const { t, tr } = useLanguage();

  return (
    <section id="modules" aria-label={tr("Platform modules")} className="scroll-mt-24 space-y-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <SectionHeader
          as="h2"
          eyebrow={t.landing.modulesEyebrow}
          title={t.landing.modulesTitle}
          highlight={t.landing.modulesHighlight}
          subtitle={t.landing.modulesSubtitle}
        />
        <Link
          href="/login"
          className="btn-outline inline-flex shrink-0 items-center gap-2 self-start rounded-full px-4 py-2 text-xs font-semibold sm:self-end"
        >
          <span>{t.landing.portalCta}</span>
          <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {t.landing.modules.map((mod) => {
          const meta = MODULE_META[mod.id] ?? {
            href: "/risk",
            icon: Activity,
            accent: "from-slate-400 to-slate-500",
            tile: "from-slate-600 to-slate-700",
            tagClass: "border-masar-border bg-masar-card-elevated text-masar-text",
          };
          const Icon = meta.icon;

          return (
            <GlassCard
              key={mod.id}
              hoverable
              padding="lg"
              className="group relative flex flex-col justify-between gap-6 overflow-hidden"
            >
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${meta.accent} opacity-80`}
              />

              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${meta.tile} text-white shadow-lg shadow-slate-900/10 transition-transform duration-300 group-hover:scale-105`}
                    aria-hidden="true"
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className={`rounded-full border px-3 py-1 text-[11px] font-bold ${meta.tagClass}`}>
                    {mod.tag}
                  </span>
                </div>

                <div className="space-y-2 text-start">
                  <h3 className="font-heading text-xl font-bold text-masar-text">{mod.title}</h3>
                  <p className="text-sm leading-relaxed text-masar-muted">{mod.description}</p>
                </div>

                <p className="flex items-start gap-2 rounded-2xl border border-masar-border/70 bg-masar-card-elevated/40 px-3.5 py-2.5 text-xs font-medium leading-relaxed text-masar-text text-start">
                  <CheckCircle2
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-masar-primary"
                    aria-hidden="true"
                  />
                  {mod.highlight}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-masar-border/70 pt-4">
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-masar-faint">
                  {t.landing.coreModuleLabel}
                </span>
                <Link
                  href={meta.href}
                  className="inline-flex items-center gap-1.5 rounded-full bg-masar-ink px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-masar-primary"
                >
                  <span>{t.landing.exploreModule}</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </GlassCard>
          );
        })}
      </div>
    </section>
  );
}

export function HowItWorksSection() {
  const { tr } = useLanguage();
  const { t } = useLanguage();

  return (
    <section aria-label={tr("How Masar EDU works")} className="space-y-7">
      <SectionHeader
        as="h2"
        eyebrow={t.landing.howEyebrow}
        title={t.landing.howTitle}
        highlight={t.landing.howHighlight}
        subtitle={t.landing.howSubtitle}
      />

      <div className="relative grid gap-5 md:grid-cols-3">
        <span
          aria-hidden="true"
          className="absolute inset-x-10 top-9 hidden h-px bg-gradient-to-r from-transparent via-masar-primary/30 to-transparent md:block"
        />
        {t.landing.steps.map((step, index) => {
          const Icon = STEP_ICONS[index] ?? Database;
          return (
            <GlassCard
              key={step.number}
              hoverable
              padding="md"
              className="relative flex flex-col gap-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-masar-primary/25 bg-white font-heading text-sm font-bold text-masar-primary shadow-sm">
                  {step.number}
                </div>
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-2xl bg-masar-card-elevated text-masar-text"
                  aria-hidden="true"
                >
                  <Icon className="h-4 w-4" />
                </div>
              </div>

              <div className="space-y-2 text-start">
                <h3 className="font-heading text-base font-bold text-masar-text">{tr(step.title)}</h3>
                <p className="text-sm leading-relaxed text-masar-muted">{tr(step.description)}</p>
              </div>
            </GlassCard>
          );
        })}
      </div>
    </section>
  );
}
