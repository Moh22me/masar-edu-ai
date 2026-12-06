import {
  HowItWorksSection,
  LandingHero,
  PlatformModulesGrid,
  SignalStrip,
} from "@/features/landing/LandingSections";

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-7xl 2xl:max-w-[1680px] flex-col gap-14 px-4 py-8 sm:gap-16 sm:px-6 sm:py-10 lg:px-8">
      <LandingHero />
      <SignalStrip />
      <PlatformModulesGrid />
      <HowItWorksSection />
    </main>
  );
}
