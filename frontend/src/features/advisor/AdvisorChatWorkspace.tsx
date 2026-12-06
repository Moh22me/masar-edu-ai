"use client";

import { useRef, useState, type FormEvent } from "react";
import {
  AlertOctagon,
  Bot,
  Loader2,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";
import { GlassCard } from "@/components/ui";
import { useAuth } from "@/features/auth/AuthContext";
import { useLanguage } from "@/i18n/LanguageContext";
import { sendAdvisorMessage } from "@/services/endpoints/advisorService";
import type { AdvisorChatResponse } from "@/types/api";
import { AdvisorCapabilitiesSidebar } from "./AdvisorCapabilitiesSidebar";
import { AdvisorMessageCard } from "./AdvisorMessageCard";

interface ChatThreadMessage {
  readonly id: string;
  readonly role: "user" | "assistant";
  readonly text?: string;
  readonly response?: AdvisorChatResponse;
}

const SUGGESTED_PROMPTS = [
  "What if I fail CS 301 - Algorithms?",
  "Can I register for Algorithms next term?",
  "Can I register with a GPA under 2.0?",
  "What is the campus parking policy?",
] as const;

const WELCOME_MESSAGE: ChatThreadMessage = {
  id: "welcome-msg",
  role: "assistant",
  response: {
    id: "welcome-response",
    answer:
      "Welcome to **Masar Academic Advisor**. Ask me about course prerequisites, GPA probation rules, or simulate **\"What if I fail CS 301 - Algorithms?\"**. Every answer cites verified university bylaws—and if a policy is not in our official documents, I will direct you to **Student Affairs**.",
    sources: [
      {
        document_title: "FCI Zagazig Credit-Hour Bylaw PDF",
        page_number: 1,
        section: "Academic Advising & Student Guide",
        excerpt:
          "Official credit-hour regulations governing course registration, prerequisites, and academic standing.",
      },
    ],
    refused: false,
    impact_summary: null,
    timestamp: "2026-11-27T09:00:00Z",
  },
};

export function AdvisorChatWorkspace() {
  const { tr, locale } = useLanguage();
  const { user } = useAuth();
  const { t } = useLanguage();
  const scopedStudentId = user?.role === "student" ? user.id : "stu-2023-0412";
  const scopedLabel =
    user?.role === "student"
      ? `${tr("Scoped to your student profile")} (${tr(user.full_name)})`
      : tr("Previewing student profile (Youssef El-Sayed · Level 4)");

  const [messages, setMessages] = useState<readonly ChatThreadMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState<string>("");
  const [isSending, setIsSending] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFailedQuestion, setLastFailedQuestion] = useState<string | null>(null);
  const threadEndRef = useRef<HTMLDivElement | null>(null);
  const messageCounterRef = useRef<number>(1);

  const scrollToBottom = () => {
    setTimeout(() => {
      threadEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 40);
  };

  const askQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || isSending) {
      return;
    }

    setError(null);
    setLastFailedQuestion(null);
    setInput("");

    messageCounterRef.current += 1;
    const userMessage: ChatThreadMessage = {
      id: `user-${messageCounterRef.current}`,
      role: "user",
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsSending(true);
    scrollToBottom();

    try {
      const response = await sendAdvisorMessage({
        student_id: scopedStudentId,
        question: trimmed,
      }, locale);

      const assistantMessage: ChatThreadMessage = {
        id: response.id,
        role: "assistant",
        response,
      };
      setMessages((prev) => [...prev, assistantMessage]);
      scrollToBottom();
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to reach the AI Academic Advisor. Please retry.",
      );
      setLastFailedQuestion(trimmed);
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await askQuestion(input);
  };

  const handleRetry = async () => {
    if (!lastFailedQuestion) return;
    const retryPrompt = lastFailedQuestion;
    setError(null);
    setLastFailedQuestion(null);
    setIsSending(true);

    try {
      const response = await sendAdvisorMessage({
        student_id: scopedStudentId,
        question: retryPrompt,
      }, locale);
      setMessages((prev) => [
        ...prev,
        { id: response.id, role: "assistant", response },
      ]);
      scrollToBottom();
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to reach the AI Academic Advisor. Please retry.",
      );
      setLastFailedQuestion(retryPrompt);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section
      id="advisor-chat"
      aria-label={tr("AI Academic Advisor chat workspace")}
      className="scroll-mt-24 grid gap-6 lg:grid-cols-12"
    >
      {/* Main Chat Window (8 columns) */}
      <GlassCard
        padding="none"
        className="flex min-h-[580px] flex-col overflow-hidden lg:col-span-8"
      >
        {/* Chat Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-masar-border bg-masar-bg/70 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-masar-primary/35 bg-masar-primary/15 text-masar-primary">
              <Bot className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="text-start">
              <div className="flex items-center gap-2">
                <h2 className="font-heading text-sm font-bold text-masar-text">{tr("Masar Advisor")}</h2>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-risk-low/35 bg-risk-low/15 px-2 py-0.5 text-[11px] font-medium text-risk-low">
                  <span className="h-1.5 w-1.5 rounded-full bg-risk-low" aria-hidden="true" />
                  <span>{t.advisor.online}</span>
                </span>
              </div>
              <p className="text-xs text-masar-muted">{scopedLabel}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setMessages([WELCOME_MESSAGE]);
              setError(null);
              setLastFailedQuestion(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-masar-border bg-masar-card px-3 py-1.5 text-xs font-medium text-masar-muted transition-colors hover:border-masar-primary/45 hover:text-masar-text"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.advisor.reset}</span>
          </button>
        </div>

        {/* Scrollable Message Thread */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5 max-h-[520px]">
          {messages.map((msg) => {
            if (msg.role === "user") {
              return (
                <div key={msg.id} className="flex justify-end gap-2.5">
                  <div className="max-w-[85%] rounded-2xl border border-masar-primary/35 bg-masar-primary/15 px-4 py-3 text-sm text-masar-text text-start">
                    {tr(msg.text ?? "")}
                  </div>
                  <div
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-masar-border bg-masar-card text-masar-cyan"
                    aria-hidden="true"
                  >
                    <User className="h-4 w-4" />
                  </div>
                </div>
              );
            }

            return (
              <div key={msg.id} className="flex items-start gap-2.5">
                <div
                  className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-masar-primary/35 bg-masar-primary/15 text-masar-primary"
                  aria-hidden="true"
                >
                  <Bot className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  {msg.response ? (
                    <AdvisorMessageCard
                      response={msg.response}
                      onFollowUpClick={(prompt) => void askQuestion(prompt)}
                    />
                  ) : null}
                </div>
              </div>
            );
          })}

          {/* Typing / Loading State */}
          {isSending ? (
            <div className="flex items-center gap-2.5" aria-live="polite">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-masar-primary/35 bg-masar-primary/15 text-masar-primary">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              </div>
              <div className="rounded-2xl border border-masar-border bg-masar-card/80 px-4 py-2.5 text-xs text-masar-muted">{tr("Searching approved university bylaws and prerequisite graph...")}</div>
            </div>
          ) : null}

          {/* Retryable Error State */}
          {error ? (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-risk-high/35 bg-risk-high/10 p-3.5 text-xs text-risk-high"
            >
              <div className="flex items-center gap-2">
                <AlertOctagon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
              {lastFailedQuestion ? (
                <button
                  type="button"
                  onClick={() => void handleRetry()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-masar-primary/40 bg-masar-primary/15 px-3 py-1 font-semibold text-masar-primary hover:bg-masar-primary/25"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tr("Retry")}</span>
                </button>
              ) : null}
            </div>
          ) : null}

          <div ref={threadEndRef} />
        </div>

        {/* Suggested Prompts + Input Bar */}
        <div className="space-y-3 border-t border-masar-border bg-masar-bg/75 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-masar-muted">
              <Sparkles className="h-3 w-3 text-masar-primary" aria-hidden="true" />
              <span>{t.advisor.tryAsking}</span>
            </span>
            {SUGGESTED_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={isSending}
                onClick={() => void askQuestion(prompt)}
                className="rounded-full border border-masar-border bg-masar-card/90 px-3 py-1 text-xs text-masar-text transition-colors hover:border-masar-primary/50 hover:text-masar-primary disabled:opacity-50"
              >
                {tr(prompt)}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2.5">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isSending}
              placeholder={t.advisor.placeholder}
              aria-label={t.advisor.placeholder}
              className="flex-1 rounded-xl border border-masar-border bg-masar-card/80 px-4 py-2.5 text-sm text-masar-text placeholder:text-masar-muted/65 focus:border-masar-primary focus:outline-none focus:ring-2 focus:ring-masar-primary/30 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isSending || !input.trim()}
              className="teal-gradient-bg inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-masar-primary disabled:opacity-50"
            >
              <Send className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              <span>{t.advisor.send}</span>
            </button>
          </form>
        </div>
      </GlassCard>

      {/* Right Sidebar (4 columns) */}
      <div className="lg:col-span-4">
        <AdvisorCapabilitiesSidebar />
      </div>
    </section>
  );
}
