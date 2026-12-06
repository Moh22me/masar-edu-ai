"use client";

import { PageHeroBanner, RoleGuard } from "@/components/layout";
import { PriorityBoardWorkspace } from "@/features/risk/PriorityBoardWorkspace";
import { RiskExplainerAndFaq } from "@/features/risk/RiskExplainerAndFaq";
import { useLanguage } from "@/i18n/LanguageContext";

export default function RiskPage() {
  return (
    <main className="mx-auto flex w-full max-w-7xl 2xl:max-w-[1680px] flex-col gap-12 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <PageHeroBanner pageKey="risk" ctaHref="#priority-board" />

      <RoleGuard allowedRoles={["advisor", "lecturer", "admin"]}>
        <PriorityBoardWorkspace />
      </RoleGuard>

      <RiskExplainerAndFaq />
    </main>
  );
}
