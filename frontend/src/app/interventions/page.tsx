"use client";

import { PageHeroBanner, RoleGuard } from "@/components/layout";
import { InterventionsValueAndFaq } from "@/features/interventions/InterventionsValueAndFaq";
import { InterventionsWorkspace } from "@/features/interventions/InterventionsWorkspace";
import { LifecycleSteps } from "@/features/interventions/LifecycleSteps";
import { useLanguage } from "@/i18n/LanguageContext";

export default function InterventionsPage() {
  return (
    <main className="mx-auto flex w-full max-w-7xl 2xl:max-w-[1680px] flex-col gap-10 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <PageHeroBanner pageKey="interventions" ctaHref="#case-board" />

      <LifecycleSteps />

      <RoleGuard allowedRoles={["advisor", "lecturer", "admin"]}>
        <InterventionsWorkspace />
      </RoleGuard>

      <InterventionsValueAndFaq />
    </main>
  );
}
