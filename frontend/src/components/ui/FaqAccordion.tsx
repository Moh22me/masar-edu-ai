"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";
import { GlassCard } from "./GlassCard";
import { useLanguage } from "@/i18n/LanguageContext";

export interface FaqItem {
  readonly id: string;
  readonly question: string;
  readonly answer: string;
}

export interface FaqAccordionProps {
  readonly items: readonly FaqItem[];
  readonly title?: string;
  readonly defaultOpenId?: string;
  readonly className?: string;
}

export function FaqAccordion({
  items,
  title,
  defaultOpenId,
  className,
}: FaqAccordionProps) {
  const { t, tr } = useLanguage();
  const heading = title ?? t.faq.title;
  const [openId, setOpenId] = useState<string | null>(defaultOpenId ?? null);

  const handleToggle = (id: string) => {
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <section className={cn("w-full space-y-4", className)} aria-label={heading}>
      {heading ? (
        <h2 className="font-heading text-xl font-semibold text-masar-text text-start">
          {heading}
        </h2>
      ) : null}

      <div className="space-y-3">
        {items.map((item) => {
          const isOpen = openId === item.id;
          const panelId = `faq-panel-${item.id}`;
          const buttonId = `faq-button-${item.id}`;

          return (
            <GlassCard key={item.id} padding="none" className="overflow-hidden">
              <button
                id={buttonId}
                type="button"
                onClick={() => handleToggle(item.id)}
                aria-expanded={isOpen}
                aria-controls={panelId}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-start transition-colors hover:bg-masar-card-elevated/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-masar-primary/60"
              >
                <span className="font-medium text-masar-text">{tr(item.question)}</span>
                <ChevronDown
                  className={cn(
                    "h-5 w-5 shrink-0 text-masar-primary transition-transform duration-200",
                    isOpen && "rotate-180",
                  )}
                  aria-hidden="true"
                />
              </button>

              {isOpen ? (
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className="border-t border-masar-border/80 px-5 py-4 text-sm leading-relaxed text-masar-muted text-start"
                >
                  {tr(item.answer)}
                </div>
              ) : null}
            </GlassCard>
          );
        })}
      </div>
    </section>
  );
}
