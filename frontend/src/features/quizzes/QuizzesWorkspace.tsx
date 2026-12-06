"use client";

import { IllustrativeBadge } from "@/components/ui";
import { useAuth } from "@/features/auth/AuthContext";
import { LecturerQuizPanel } from "./LecturerQuizPanel";
import { StudentQuizPanel } from "./StudentQuizPanel";
import { useLanguage } from "@/i18n/LanguageContext";

export function QuizzesWorkspace() {
  const { tr } = useLanguage();
  const { user, isMockMode } = useAuth();

  return (
    <div className="space-y-4">
      {isMockMode ? (
        <div className="flex justify-end">
          <IllustrativeBadge
            variant="synthetic"
            label={tr("Preview Mode · Connect Backend (NEXT_PUBLIC_USE_MOCKS=false) for Live Grading")}
          />
        </div>
      ) : null}

      {user?.role === "lecturer" ? <LecturerQuizPanel /> : <StudentQuizPanel />}
    </div>
  );
}
