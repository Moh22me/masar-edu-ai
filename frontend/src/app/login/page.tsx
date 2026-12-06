"use client";

import { PageHeroBanner } from "@/components/layout";
import { LoginForm } from "@/features/auth/LoginForm";
import { useLanguage } from "@/i18n/LanguageContext";

export default function LoginPage() {
  return (
    <main className="mx-auto flex w-full max-w-7xl 2xl:max-w-[1680px] flex-col gap-7 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <PageHeroBanner pageKey="login" />
      <LoginForm />
    </main>
  );
}
