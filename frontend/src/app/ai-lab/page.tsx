"use client";

import { useState } from "react";
import { ExternalLink, Loader2, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { GlassCard, IllustrativeBadge, SectionHeader } from "@/components/ui";
import { useLanguage } from "@/i18n/LanguageContext";

const AI_DEMO_URL = "https://masar-ai-demo-mhq8hzehhmvkpenszrspuj.streamlit.app";

const CAPABILITIES = [
  { icon: Zap, tone: "from-rose-500 to-pink-500" },
  { icon: Sparkles, tone: "from-emerald-500 to-teal-500" },
  { icon: ShieldCheck, tone: "from-violet-500 to-indigo-500" },
];

export default function AiLabPage() {
  const { tr } = useLanguage();
  const { t } = useLanguage();
  const [isFrameLoaded, setIsFrameLoaded] = useState(false);

  const capabilities = t.landing.modules.slice(0, 3);

  return (
    <main className="mx-auto flex w-full max-w-7xl 2xl:max-w-[1680px] flex-col gap-7 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <section className="ink-shell animate-masar-fade px-6 py-8 sm:px-10 sm:py-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeader
            eyebrow={t.aiLab.eyebrow}
            title={t.aiLab.title}
            highlight={t.aiLab.highlight}
            subtitle={t.aiLab.subtitle}
          />
          <a
            href={AI_DEMO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur transition-colors hover:border-white/40 hover:bg-white/15 lg:self-end"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            <span>{t.aiLab.openCta}</span>
          </a>
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-3">
        {capabilities.map((cap, index) => {
          const Icon = CAPABILITIES[index]?.icon ?? Sparkles;
          const tone = CAPABILITIES[index]?.tone ?? "from-teal-500 to-cyan-500";
          return (
            <GlassCard key={cap.id} padding="sm" className="flex items-start gap-3">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${tone} text-white shadow-sm`}
                aria-hidden="true"
              >
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0 space-y-0.5">
                <p className="truncate text-[13px] font-bold text-masar-text">{tr(cap.title)}</p>
                <p className="line-clamp-2 text-[11px] leading-relaxed text-masar-muted">
                  {cap.tag}
                </p>
              </div>
            </GlassCard>
          );
        })}
      </div>

      <div className="flex flex-col gap-2 rounded-2xl border border-masar-border bg-white/80 p-4 text-sm text-masar-muted sm:flex-row sm:items-center sm:justify-between">
        <span className="flex items-start gap-2 leading-relaxed">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-masar-primary" aria-hidden="true" />
          {t.aiLab.note}
        </span>
        <IllustrativeBadge variant="synthetic" />
      </div>

      <div className="relative overflow-hidden rounded-3xl border border-masar-border bg-white shadow-sm">
        {!isFrameLoaded ? (
          <div className="absolute inset-x-0 top-0 z-10 flex items-center gap-3 border-b border-masar-border bg-white/95 px-5 py-3 backdrop-blur">
            <Loader2 className="h-4 w-4 animate-spin text-masar-primary" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-masar-text">{t.aiLab.loadingTitle}</p>
              <p className="truncate text-[11px] text-masar-muted">{t.aiLab.loadingBody}</p>
            </div>
          </div>
        ) : null}

        <iframe
          src={`${AI_DEMO_URL}?embed=true`}
          title={tr("Masar AI Lab")}
          onLoad={() => setIsFrameLoaded(true)}
          allow="clipboard-write"
          className="h-[82vh] min-h-[520px] w-full bg-white"
        />
      </div>
    </main>
  );
}
