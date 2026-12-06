import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Footer, Navbar } from "@/components/layout";
import { AuthProvider } from "@/features/auth/AuthContext";
import { LanguageProvider } from "@/i18n/LanguageContext";
import { THEME_INIT_SCRIPT, ThemeProvider } from "@/features/theme/ThemeProvider";
import "./fonts.css";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Masar EDU AI — Academic Early-Warning & Student Success",
    template: "%s · Masar EDU AI",
  },
  applicationName: "Masar EDU AI",
  description:
    "Detect struggling university students early, quantify academic impact, guide advisor-approved interventions, and deliver regulation-grounded academic advising.",
};

interface RootLayoutProps {
  readonly children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html
      lang="en"
      dir="ltr"
      className="dark font-sans"
      data-theme="dark"
      suppressHydrationWarning
    >
      <head>
        <meta name="theme-color" content="#070d17" />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col bg-transparent text-masar-text font-sans antialiased">
        <div className="masar-brain-field" aria-hidden="true" />
        <ThemeProvider>
          <LanguageProvider>
            <AuthProvider>
              <Navbar />
              <div className="flex-1">{children}</div>
              <Footer />
            </AuthProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
