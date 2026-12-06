"use client";

import { PageHeroBanner, RoleGuard } from "@/components/layout";
import { AttendanceWorkspace } from "@/features/attendance/AttendanceWorkspace";
import { useLanguage } from "@/i18n/LanguageContext";

export default function AttendancePage() {
  return (
    <main className="mx-auto flex w-full max-w-7xl 2xl:max-w-[1680px] flex-col gap-10 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <PageHeroBanner pageKey="attendance" />

      <RoleGuard allowedRoles={["student", "lecturer"]}>
        <AttendanceWorkspace />
      </RoleGuard>
    </main>
  );
}
