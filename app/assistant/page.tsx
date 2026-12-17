"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  FormEvent,
  KeyboardEvent,
} from "react";
import ReactMarkdown from "react-markdown";
import { Italiana } from "next/font/google";
import {
  ArrowUp,
  ArrowUpRight,
  Plus,
  MessageSquare,
  Scale,
  ShieldCheck,
  Menu,
  X,
  Loader2,
  AlertCircle,
  Clock3,
  LockKeyhole,
  Sparkles,
} from "lucide-react";

const display = Italiana({ subsets: ["latin"], weight: "400" });

interface Message {
  role: "user" | "assistant";
  content: string;
  createdAt?: string;
}

interface ConversationSummary {
  _id: string;
  title: string;
  category?: string;
  status: "active" | "closed";
  createdAt: string;
  updatedAt: string;
  messageCount: number;
  lastMessage: string;
}

interface ActionTask {
  title: string;
  description: string;
  completed: boolean;
}

interface CaseDraft {
  title: string;
  category: string;
  summary: string;
  urgency: "emergency" | "urgent" | "normal";
  actionPlan: ActionTask[];
}

const createSessionId = () => {
  return `law-ease-${crypto.randomUUID()}`;
};

const suggestions = [
  {
    title: "Understand my rights",
    description: "I want to understand my legal rights in a situation.",
    prompt: "I want to understand my legal rights. Can you help me?",
  },
  {
    title: "A workplace issue",
    description: "I'm facing a problem with my employer.",
    prompt:
      "I'm facing a workplace-related legal issue. Can you help me understand my options?",
  },
  {
    title: "A consumer complaint",
    description: "I have an issue with a product or service.",
    prompt:
      "I have a consumer-related problem and want to understand what I can do.",
  },
  {
    title: "Prepare my next steps",
    description: "I need help figuring out what to do next.",
    prompt:
      "I need help understanding the next steps in a personal legal situation.",
  },
];

const fieldCls =
  "w-full rounded-2xl bg-white px-4 py-3 text-sm text-[#141414] shadow-[0_4px_14px_rgba(0,0,0,0.05)] outline-none ring-1 ring-black/[0.06] transition placeholder:text-neutral-400 focus:ring-2 focus:ring-black/20";

export default function AssistantPage() {
  const [sessionId, setSessionId] = useState("");
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<
    string | null
  >(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [isInitializing, setIsInitializing] = useState(true);
  const [conversationClosed, setConversationClosed] = useState(false);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [caseDraft, setCaseDraft] = useState<CaseDraft | null>(null);
  const [showCaseModal, setShowCaseModal] = useState(false);
  const [generatingDraft, setGeneratingDraft] = useState(false);
  const [savingCase, setSavingCase] = useState(false);
  const [caseError, setCaseError] = useState("");
  const [caseSuccess, setCaseSuccess] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const fetchHistory = useCallback(async (currentSessionId: string) => {
    try {
      setLoadingHistory(true);

      const response = await fetch(
        `/api/chat?sessionId=${encodeURIComponent(currentSessionId)}`,
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load conversations");
      }

      setConversations(result.data || []);
    } catch (err) {
      console.error("Conversation history error:", err);
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    let storedSessionId = localStorage.getItem("law-ease-session-id");

    if (!storedSessionId) {
      storedSessionId = createSessionId();
      localStorage.setItem("law-ease-session-id", storedSessionId);
    }

    setSessionId(storedSessionId);
    fetchHistory(storedSessionId);
    setIsInitializing(false);
  }, [fetchHistory]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const prepareCaseDraft = async () => {
    if (!sessionId || !activeConversationId || generatingDraft) return;

    setGeneratingDraft(true);
    setCaseError("");
    setCaseSuccess("");

    try {
      const response = await fetch("/api/cases/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          conversationId: activeConversationId,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to generate case draft");
      }

      setCaseDraft(result.data);
      setShowCaseModal(true);
    } catch (err) {
      setCaseError(
        err instanceof Error ? err.message : "Unable to generate case draft",
      );
    } finally {
      setGeneratingDraft(false);
    }
  };

  const saveCase = async () => {
    if (!sessionId || !caseDraft || savingCase) return;

    setSavingCase(true);
    setCaseError("");

    try {
      const response = await fetch("/api/cases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          ...caseDraft,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to save case");
      }

      setShowCaseModal(false);
      setCaseDraft(null);
      setCaseSuccess("Your case has been created successfully.");
    } catch (err) {
      setCaseError(err instanceof Error ? err.message : "Unable to save case");
    } finally {
      setSavingCase(false);
    }
  };

  const startNewConversation = () => {
    setActiveConversationId(null);
    setMessages([]);
    setInput("");
    setError("");
    setConversationClosed(false);
    setSidebarOpen(false);
    textareaRef.current?.focus();
  };

  const openConversation = async (conversationId: string) => {
    if (!sessionId) return;

    setError("");
    setLoadingHistory(true);
    setSidebarOpen(false);

    try {
      const response = await fetch(
        `/api/chat?sessionId=${encodeURIComponent(sessionId)}&conversationId=${encodeURIComponent(conversationId)}`,
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to open conversation");
      }

      const conversation = result.data;

      setActiveConversationId(conversation._id);
      setMessages(
        (conversation.messages || []).map((message: Message) => ({
          role: message.role,
          content: message.content,
          createdAt: message.createdAt,
        })),
      );
      setConversationClosed(conversation.status === "closed");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to open conversation",
      );
    } finally {
      setLoadingHistory(false);
    }
  };

const sendMessage = async (event: FormEvent<HTMLFormElement>) => {
  event.preventDefault();

  const message = input.trim();

  if (!message || loading || !sessionId || conversationClosed) return;

  // Show the user's message immediately
  const optimisticMessage: Message = {
    role: "user",
    content: message,
    createdAt: new Date().toISOString(),
  };

  setMessages((previous) => [...previous, optimisticMessage]);
  setInput("");
  setError("");
  setLoading(true);

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        sessionId,
        message,
        ...(activeConversationId
          ? { conversationId: activeConversationId }
          : {}),
      }),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      if (result.conversationClosed) {
        setConversationClosed(true);
      }

      throw new Error(result.message || "Unable to send your message");
    }

    const data = result.data;

    setActiveConversationId(data.conversationId);

    // User message is already shown, so only add the assistant reply
    setMessages((previous) => [
      ...previous,
      {
        role: "assistant",
        content: data.answer,
        createdAt: new Date().toISOString(),
      },
    ]);

    if (data.conversationClosed) {
      setConversationClosed(true);
    }

    await fetchHistory(sessionId);
  } catch (err) {
    // Roll back the optimistic message and restore the input
    setMessages((previous) =>
      previous.filter((item) => item !== optimisticMessage),
    );
    setInput(message);
    setError(
      err instanceof Error
        ? err.message
        : "Something went wrong. Please try again.",
    );
  } finally {
    setLoading(false);
    textareaRef.current?.focus();
  }
};

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  };

  const formatDate = (date: string) => {
    const value = new Date(date);
    const now = new Date();

    if (value.toDateString() === now.toDateString()) {
      return "Today";
    }

    const yesterday = new Date();
    yesterday.setDate(now.getDate() - 1);

    if (value.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    }

    return value.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });
  };

  if (isInitializing) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white">
        <Loader2 className="h-7 w-7 animate-spin text-[#b0903d]" />
      </main>
    );
  }

  return (
    <main className="relative flex h-[100dvh] overflow-hidden bg-white text-[#141414]">
      <style>{`
        @keyframes fadeUp { from { opacity: 0; transform: translateY(22px); } to { opacity: 1; transform: none; } }
        @keyframes rise { from { transform: translateY(110%); } to { transform: translateY(0); } }
        @keyframes msgIn { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
        @keyframes backdropIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes modalIn { from { opacity: 0; transform: translateY(24px) scale(0.96); } to { opacity: 1; transform: none; } }
        @keyframes sidebarIn { from { transform: translateX(-100%); } to { transform: none; } }
        @media (prefers-reduced-motion: reduce) {
          * { animation-duration: 0.01ms !important; animation-delay: 0ms !important; }
        }
      `}</style>

      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="absolute inset-0 z-20 bg-black/40 backdrop-blur-sm lg:hidden"
          style={{ animation: "backdropIn 0.3s ease-out both" }}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? "flex" : "hidden"
        } absolute inset-y-0 left-0 z-30 w-[290px] flex-col border-r border-black/[0.06] bg-[#f6f6f4] lg:static lg:flex`}
        style={
          sidebarOpen
            ? { animation: "sidebarIn 0.45s cubic-bezier(0.22,1,0.36,1) both" }
            : undefined
        }
      >
        <div className="flex h-[76px] items-center justify-between border-b border-black/[0.06] px-6">
          <a href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-black text-white">
              <Scale size={19} />
            </div>
            <span className="text-[19px] font-bold tracking-tight">
              LAW<span className="text-[#b0903d]">EASE</span>
            </span>
          </a>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-full p-2 text-[#666] hover:bg-black/5 lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={19} />
          </button>
        </div>

        <div className="p-4">
          <button
            type="button"
            onClick={startNewConversation}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-black px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-[#222] active:scale-[0.99]"
          >
            <Plus size={17} />
            New conversation
          </button>
        </div>

        <div className="px-6 pb-2 pt-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9a8650]">
            Recent conversations
          </p>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
          {loadingHistory && conversations.length === 0 ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-5 w-5 animate-spin text-[#b0903d]" />
            </div>
          ) : conversations.length === 0 ? (
            <div className="px-3 py-8 text-center">
              <MessageSquare size={22} className="mx-auto mb-3 text-[#bbb]" />
              <p className="text-sm text-[#888]">
                Your conversations will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              {conversations.map((conversation, i) => (
                <button
                  key={conversation._id}
                  type="button"
                  onClick={() => openConversation(conversation._id)}
                  style={{
                    animation: `fadeUp 0.6s cubic-bezier(0.22,1,0.36,1) ${Math.min(i, 8) * 50}ms both`,
                  }}
                  className={`w-full rounded-2xl border px-3.5 py-3 text-left transition duration-300 ${
                    activeConversationId === conversation._id
                      ? "border-[#d9c58f] bg-white shadow-[0_8px_24px_rgba(60,80,110,0.08)]"
                      : "border-transparent hover:bg-white/70"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <MessageSquare
                      size={15}
                      className={`shrink-0 ${
                        activeConversationId === conversation._id
                          ? "text-[#b0903d]"
                          : "text-[#999]"
                      }`}
                    />
                    <span className="min-w-0 flex-1 truncate text-[13px] font-semibold">
                      {conversation.title || "New conversation"}
                    </span>
                    {conversation.status === "closed" && (
                      <LockKeyhole size={13} className="shrink-0 text-[#a33d32]" />
                    )}
                  </div>
                  <p className="mt-1.5 truncate pl-[23px] text-[11px] text-[#888]">
                    {conversation.lastMessage || "No messages yet"}
                  </p>
                  <p className="mt-1 pl-[23px] text-[10px] text-[#aaa]">
                    {formatDate(conversation.updatedAt)}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-black/[0.06] p-4">
          <div className="flex items-start gap-3 rounded-2xl bg-white p-3.5 shadow-[0_6px_18px_rgba(0,0,0,0.04)]">
            <ShieldCheck size={18} className="mt-0.5 shrink-0 text-[#b0903d]" />
            <div>
              <p className="text-xs font-semibold">Your privacy matters</p>
              <p className="mt-1 text-[11px] leading-relaxed text-[#888]">
                Your conversations are associated with this browser session.
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main chat area */}
      <section className="flex min-w-0 flex-1 flex-col bg-gradient-to-b from-[#eef2f6] via-white to-white">
        {/* Header */}
        <header className="flex h-[76px] shrink-0 items-center justify-between gap-3 border-b border-black/[0.06] bg-white/70 px-4 backdrop-blur-xl sm:px-7">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-full p-2 text-[#444] hover:bg-black/5 lg:hidden"
              aria-label="Open conversations"
            >
              <Menu size={20} />
            </button>

            <div>
              <h1 className="text-[15px] font-semibold">
                Personal Legal Assistant
              </h1>
              <div className="mt-1 flex items-center gap-1.5">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
                  <span className="relative h-1.5 w-1.5 rounded-full bg-emerald-500" />
                </span>
                <span className="text-[11px] text-[#888]">
                  Focused on legal situations in India
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {activeConversationId &&
              messages.some((message) => message.role === "user") &&
              !conversationClosed && (
                <button
                  type="button"
                  onClick={prepareCaseDraft}
                  disabled={generatingDraft || loading}
                  className="flex items-center gap-2 rounded-full bg-black px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#222] disabled:opacity-60"
                >
                  {generatingDraft ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Plus size={14} />
                  )}
                  <span className="hidden sm:inline">
                    {generatingDraft ? "Preparing..." : "Create case"}
                  </span>
                </button>
              )}

            <div className="hidden items-center gap-2 rounded-full border border-black/10 bg-white px-3.5 py-2 sm:flex">
              <ShieldCheck size={14} className="text-[#b0903d]" />
              <span className="text-[11px] font-medium text-[#666]">
                Private session
              </span>
            </div>
          </div>
        </header>

        {/* Messages */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto flex min-h-full w-full max-w-[850px] flex-col px-4 pb-8 pt-8 sm:px-8">
            {messages.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center py-10">
                <div
                  className="mb-7 flex h-[64px] w-[64px] items-center justify-center rounded-full bg-black text-[#d9c58f] shadow-[0_16px_40px_rgba(0,0,0,0.2)]"
                  style={{ animation: "fadeUp 0.8s cubic-bezier(0.22,1,0.36,1) 0.1s both" }}
                >
                  <Scale size={28} strokeWidth={1.6} />
                </div>

                <p
                  className="mb-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8a7035]"
                  style={{ animation: "fadeUp 0.8s cubic-bezier(0.22,1,0.36,1) 0.2s both" }}
                >
                  LawEase Personal Assistant
                </p>

                <h2
                  className={`${display.className} max-w-[640px] text-center text-[clamp(2rem,5vw,3.4rem)] uppercase leading-[1.05]`}
                >
                  <span className="block overflow-hidden pb-[0.1em]">
                    <span
                      className="block"
                      style={{ animation: "rise 1.1s cubic-bezier(0.22,1,0.36,1) 0.3s both" }}
                    >
                      Let&apos;s understand
                    </span>
                  </span>
                  <span className="block overflow-hidden pb-[0.1em]">
                    <span
                      className="block"
                      style={{ animation: "rise 1.1s cubic-bezier(0.22,1,0.36,1) 0.45s both" }}
                    >
                      your <span className="text-[#b0903d]">situation.</span>
                    </span>
                  </span>
                </h2>

                <p
                  className="mt-5 max-w-[440px] text-center text-sm leading-7 text-[#666]"
                  style={{ animation: "fadeUp 0.9s cubic-bezier(0.22,1,0.36,1) 0.7s both" }}
                >
                  Tell me what happened, what you&apos;re concerned about, and
                  what kind of help you&apos;re looking for. We&apos;ll work
                  through the next steps together.
                </p>

                <div className="mt-9 grid w-full max-w-[600px] grid-cols-1 gap-3 sm:grid-cols-2">
                  {suggestions.map((suggestion, i) => (
                    <button
                      key={suggestion.title}
                      type="button"
                      onClick={() => {
                        setInput(suggestion.prompt);
                        textareaRef.current?.focus();
                      }}
                      style={{
                        animation: `fadeUp 0.8s cubic-bezier(0.22,1,0.36,1) ${0.85 + i * 0.1}s both`,
                      }}
                      className="group rounded-[22px] border border-black/[0.07] bg-white p-4 text-left shadow-[0_6px_20px_rgba(60,80,110,0.05)] transition duration-500 hover:-translate-y-1 hover:border-[#d9c58f] hover:shadow-[0_18px_40px_rgba(60,80,110,0.1)]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[13px] font-semibold">
                          {suggestion.title}
                        </p>
                        <ArrowUpRight
                          size={15}
                          className="shrink-0 text-[#bbb] transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#b0903d]"
                        />
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#888]">
                        {suggestion.description}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-8">
                {messages.map((message, index) => (
                  <div
                    key={`${index}-${message.role}`}
                    style={{ animation: "msgIn 0.6s cubic-bezier(0.22,1,0.36,1) both" }}
                    className={`flex gap-3 sm:gap-4 ${
                      message.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    {message.role === "assistant" && (
                      <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black text-[#d9c58f]">
                        <Scale size={15} />
                      </div>
                    )}

                    <div
                      className={`max-w-[88%] sm:max-w-[80%] ${
                        message.role === "user"
                          ? "rounded-[22px] rounded-br-md bg-black px-5 py-3.5 text-white shadow-[0_10px_30px_rgba(0,0,0,0.12)]"
                          : "min-w-0 pt-1 text-[#2a2a2a]"
                      }`}
                    >
                      {message.role === "user" ? (
                        <p className="whitespace-pre-wrap text-sm leading-7">
                          {message.content}
                        </p>
                      ) : (
                        <div className="prose prose-sm max-w-none text-[14px] leading-7 prose-headings:font-semibold prose-headings:text-[#141414] prose-p:my-3 prose-p:text-[#444] prose-strong:text-[#141414] prose-li:my-1 prose-li:marker:text-[#b0903d] prose-ul:my-3 prose-ol:my-3 prose-a:text-[#7a6529]">
                          <ReactMarkdown>{message.content}</ReactMarkdown>
                        </div>
                      )}
                    </div>

                    {message.role === "user" && (
                      <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#d9c58f] bg-[#fbf8ee] text-[10px] font-bold text-[#7a6529]">
                        You
                      </div>
                    )}
                  </div>
                ))}

                {loading && (
                  <div
                    className="flex items-start gap-3 sm:gap-4"
                    style={{ animation: "msgIn 0.5s cubic-bezier(0.22,1,0.36,1) both" }}
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black text-[#d9c58f]">
                      <Scale size={15} />
                    </div>
                    <div className="flex items-center gap-3 pt-2 text-sm text-[#888]">
                      <span className="flex items-center gap-1">
                        {[0, 150, 300].map((d) => (
                          <span
                            key={d}
                            className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#b0903d]"
                            style={{ animationDelay: `${d}ms` }}
                          />
                        ))}
                      </span>
                      Thinking through your situation...
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
        </div>

        {caseSuccess && (
          <div className="mx-auto w-full max-w-[850px] px-4 sm:px-8">
            <div
              className="mb-3 flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900"
              style={{ animation: "fadeUp 0.5s cubic-bezier(0.22,1,0.36,1) both" }}
            >
              <span>{caseSuccess}</span>
              <button
                type="button"
                onClick={() => setCaseSuccess("")}
                aria-label="Dismiss confirmation"
              >
                <X size={15} />
              </button>
            </div>
          </div>
        )}

        {caseError && !showCaseModal && (
          <div className="mx-auto w-full max-w-[850px] px-4 sm:px-8">
            <div className="mb-3 rounded-2xl border border-[#eadbd1] bg-[#fbf3ed] px-4 py-3 text-xs text-[#8b5f4b]">
              {caseError}
            </div>
          </div>
        )}

        {/* Error / closed conversation */}
        {(error || conversationClosed) && (
          <div className="mx-auto w-full max-w-[850px] px-4 sm:px-8">
            <div
              className="mb-3 flex items-start gap-2 rounded-2xl border border-[#eadbd1] bg-[#fbf3ed] px-4 py-3 text-xs leading-relaxed text-[#8b5f4b]"
              style={{ animation: "fadeUp 0.5s cubic-bezier(0.22,1,0.36,1) both" }}
            >
              {conversationClosed ? (
                <LockKeyhole size={15} className="mt-0.5 shrink-0" />
              ) : (
                <AlertCircle size={15} className="mt-0.5 shrink-0" />
              )}
              <span>
                {conversationClosed
                  ? "This conversation is closed. You can start a new one to continue with a legal question."
                  : error}
              </span>
              {!conversationClosed && (
                <button
                  type="button"
                  onClick={() => setError("")}
                  className="ml-auto text-[#8b5f4b]"
                  aria-label="Dismiss error"
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Composer */}
        <div className="shrink-0 bg-white/80 px-4 pb-5 pt-3 backdrop-blur-xl sm:px-8">
          <div className="mx-auto max-w-[850px]">
            <form
              onSubmit={sendMessage}
              className="rounded-[28px] bg-white px-4 py-3 shadow-[0_12px_40px_rgba(0,0,0,0.09)] ring-1 ring-black/[0.05] transition focus-within:ring-2 focus-within:ring-black/20"
            >
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={
                  conversationClosed
                    ? "Start a new conversation to continue..."
                    : "Describe your situation..."
                }
                disabled={loading || conversationClosed}
                rows={2}
                className="max-h-36 min-h-[54px] w-full resize-none bg-transparent px-2 py-1.5 text-sm leading-6 outline-none placeholder:text-neutral-400 disabled:cursor-not-allowed"
              />

              <div className="flex items-center justify-between border-t border-black/[0.06] pt-2.5">
                <div className="flex items-center gap-1.5 pl-1 text-[10px] text-[#999]">
                  <Sparkles size={12} className="text-[#b0903d]" />
                  <span>Personalized guidance, not legal representation</span>
                </div>

                <button
                  type="submit"
                  disabled={!input.trim() || loading || conversationClosed}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-black text-white transition hover:bg-[#222] active:scale-95 disabled:cursor-not-allowed disabled:bg-neutral-300"
                  aria-label="Send message"
                >
                  {loading ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <ArrowUp size={19} />
                  )}
                </button>
              </div>
            </form>

            <div className="mt-3 flex items-center justify-center gap-1.5 text-center text-[10px] leading-5 text-[#aaa]">
              <Clock3 size={11} />
              <span>
                Avoid sharing passwords, financial credentials, or unnecessary
                sensitive personal information.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Case review modal */}
      {showCaseModal && caseDraft && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          style={{ animation: "backdropIn 0.3s ease-out both" }}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[28px] bg-white shadow-2xl"
            style={{ animation: "modalIn 0.5s cubic-bezier(0.22,1,0.36,1) both" }}
          >
            <div className="flex items-center justify-between border-b border-black/[0.06] px-6 py-5">
              <div>
                <h2
                  className={`${display.className} text-3xl uppercase leading-none`}
                >
                  Review your case
                </h2>
                <p className="mt-2 text-xs text-[#888]">
                  Check the AI-generated details before saving.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCaseModal(false)}
                className="rounded-full p-2 text-[#777] hover:bg-black/5"
                aria-label="Close modal"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-5 overflow-y-auto bg-[#fafafa] px-6 py-6">
              <div>
                <label className="mb-2 block text-xs font-semibold text-[#444]">
                  Case title
                </label>
                <input
                  value={caseDraft.title}
                  onChange={(e) =>
                    setCaseDraft({ ...caseDraft, title: e.target.value })
                  }
                  className={fieldCls}
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-[#444]">
                  Category
                </label>
                <input
                  value={caseDraft.category}
                  onChange={(e) =>
                    setCaseDraft({ ...caseDraft, category: e.target.value })
                  }
                  className={fieldCls}
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-[#444]">
                  Situation summary
                </label>
                <textarea
                  rows={5}
                  value={caseDraft.summary}
                  onChange={(e) =>
                    setCaseDraft({ ...caseDraft, summary: e.target.value })
                  }
                  className={`${fieldCls} resize-y leading-6`}
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-[#444]">
                  Urgency
                </label>
                <select
                  value={caseDraft.urgency}
                  onChange={(e) =>
                    setCaseDraft({
                      ...caseDraft,
                      urgency: e.target.value as CaseDraft["urgency"],
                    })
                  }
                  className={fieldCls}
                >
                  <option value="normal">Normal</option>
                  <option value="urgent">Urgent</option>
                  <option value="emergency">Emergency</option>
                </select>
              </div>

              <div>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold">
                    Suggested action plan
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setCaseDraft({
                        ...caseDraft,
                        actionPlan: [
                          ...caseDraft.actionPlan,
                          { title: "", description: "", completed: false },
                        ],
                      })
                    }
                    className="rounded-full border border-black/10 bg-white px-4 py-1.5 text-xs font-semibold transition hover:bg-black hover:text-white"
                  >
                    + Add task
                  </button>
                </div>

                <div className="space-y-3">
                  {caseDraft.actionPlan.map((task, index) => (
                    <div
                      key={index}
                      className="space-y-2.5 rounded-[22px] border border-black/[0.06] bg-white p-4 shadow-[0_6px_20px_rgba(60,80,110,0.04)]"
                      style={{ animation: "msgIn 0.5s cubic-bezier(0.22,1,0.36,1) both" }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold tracking-[0.12em] text-[#a38736]">
                          TASK {index + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setCaseDraft({
                              ...caseDraft,
                              actionPlan: caseDraft.actionPlan.filter(
                                (_, i) => i !== index,
                              ),
                            })
                          }
                          className="text-xs font-medium text-[#a33d32] hover:underline"
                        >
                          Remove
                        </button>
                      </div>

                      <input
                        value={task.title}
                        placeholder="Task title"
                        onChange={(e) =>
                          setCaseDraft({
                            ...caseDraft,
                            actionPlan: caseDraft.actionPlan.map((item, i) =>
                              i === index
                                ? { ...item, title: e.target.value }
                                : item,
                            ),
                          })
                        }
                        className="w-full rounded-xl border border-black/[0.08] bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-neutral-400 focus:border-black/30"
                      />

                      <textarea
                        rows={2}
                        value={task.description}
                        placeholder="What needs to be done?"
                        onChange={(e) =>
                          setCaseDraft({
                            ...caseDraft,
                            actionPlan: caseDraft.actionPlan.map((item, i) =>
                              i === index
                                ? { ...item, description: e.target.value }
                                : item,
                            ),
                          })
                        }
                        className="w-full resize-y rounded-xl border border-black/[0.08] bg-white px-3.5 py-2.5 text-xs leading-5 text-[#555] outline-none transition placeholder:text-neutral-400 focus:border-black/30"
                      />
                    </div>
                  ))}

                  {caseDraft.actionPlan.length === 0 && (
                    <p className="rounded-2xl bg-white p-5 text-center text-xs text-[#888]">
                      No tasks added yet.
                    </p>
                  )}
                </div>
              </div>

              {caseError && (
                <p className="rounded-xl bg-[#fbf0eb] px-4 py-2.5 text-xs text-[#a05e49]">
                  {caseError}
                </p>
              )}

              <p className="text-[11px] leading-relaxed text-[#999]">
                This is an AI-generated organizational draft, not a verified
                legal assessment. Review all details before saving.
              </p>
            </div>

            <div className="flex justify-end gap-3 border-t border-black/[0.06] bg-white px-6 py-4">
              <button
                type="button"
                onClick={() => setShowCaseModal(false)}
                className="rounded-full border border-black/10 px-6 py-3 text-xs font-semibold transition hover:bg-neutral-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveCase}
                disabled={
                  savingCase ||
                  !caseDraft.title.trim() ||
                  !caseDraft.category.trim() ||
                  caseDraft.summary.trim().length < 10 ||
                  caseDraft.actionPlan.some(
                    (task) => !task.title.trim() || !task.description.trim(),
                  )
                }
                className="flex items-center gap-2 rounded-full bg-black px-6 py-3 text-xs font-semibold text-white transition hover:bg-[#222] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {savingCase && <Loader2 size={14} className="animate-spin" />}
                {savingCase ? "Saving..." : "Approve and create case"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}