"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Italiana } from "next/font/google";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Clock3,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Plus,
  ArrowRight,
  ArrowUpRight,
  RefreshCw,
  Scale,
  ShieldCheck,
} from "lucide-react";

import Reveal from "@/components/landing/Reveal";
import NavShell from "@/components/landing/NavShell";

const display = Italiana({ subsets: ["latin"], weight: "400" });

interface ActionTask {
  _id?: string;
  title: string;
  description: string;
  completed: boolean;
}

interface LegalCase {
  _id: string;
  title: string;
  category: string;
  summary: string;
  urgency: "emergency" | "urgent" | "normal";
  status: "active" | "resolved" | "closed";
  actionPlan: ActionTask[];
  createdAt: string;
  updatedAt: string;
}

function getSessionId() {
  return localStorage.getItem("law-ease-session-id");
}

/* Small count-up for the stat numbers */
function CountUp({ value }: { value: number }) {
  const [n, setN] = useState(0);

  useEffect(() => {
    if (
      value === 0 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setN(value);
      return;
    }

    let raf = 0;
    const start = performance.now();
    const duration = 1000;

    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return <>{n}</>;
}

export default function CasesPage() {
  const [cases, setCases] = useState<LegalCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<"all" | LegalCase["status"]>("all");

  const fetchCases = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const sessionId = getSessionId();

      if (!sessionId) {
        setCases([]);
        return;
      }

      const response = await fetch(
        `/api/cases?sessionId=${encodeURIComponent(sessionId)}`,
        { cache: "no-store" }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load cases");
      }

      setCases(result.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCases();
  }, [fetchCases]);

  const activeCases = cases.filter((item) => item.status === "active");
  const resolvedCases = cases.filter((item) => item.status === "resolved");

  const visibleCases = useMemo(
    () =>
      filter === "all" ? cases : cases.filter((item) => item.status === filter),
    [cases, filter]
  );

  const getProgress = (legalCase: LegalCase) => {
    const total = legalCase.actionPlan.length;
    if (!total) return 0;

    const completed = legalCase.actionPlan.filter(
      (task) => task.completed
    ).length;

    return Math.round((completed / total) * 100);
  };

  const urgencyStyle = {
    emergency: "bg-red-50 text-red-700 border-red-200",
    urgent: "bg-orange-50 text-orange-700 border-orange-200",
    normal: "bg-[#f6f1e2] text-[#7a6529] border-[#e6d9ae]",
  };

  const statusStyle = {
    active: "bg-black text-white border-black",
    resolved: "bg-emerald-50 text-emerald-800 border-emerald-200",
    closed: "bg-neutral-100 text-neutral-600 border-neutral-200",
  };

  const filters: { key: "all" | LegalCase["status"]; label: string }[] = [
    { key: "all", label: "All" },
    { key: "active", label: "Active" },
    { key: "resolved", label: "Resolved" },
    { key: "closed", label: "Closed" },
  ];

  const lineMask = "block overflow-hidden pb-[0.1em]";
  const lineIn = (delay: number) => ({
    animation: `rise 1.1s cubic-bezier(0.22,1,0.36,1) ${delay}s both`,
  });

  return (
    <main className="min-h-screen overflow-x-hidden bg-white text-[#141414]">
      <style>{`
        @keyframes rise { from { transform: translateY(110%); } to { transform: translateY(0); } }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(22px); } to { opacity: 1; transform: none; } }
        @keyframes dropIn { from { opacity: 0; transform: translateY(-40px); } to { opacity: 1; transform: none; } }
        @media (prefers-reduced-motion: reduce) {
          * { animation-duration: 0.01ms !important; animation-delay: 0ms !important; }
        }
      `}</style>

      {/* Navigation */}
      <NavShell>
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-black text-white">
            <Scale size={17} />
          </div>
          <span className="text-lg font-bold tracking-tight">
            LAW<span className="text-[#b0903d]">EASE</span>
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="hidden items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-semibold transition hover:bg-neutral-50 sm:flex"
          >
            <ArrowLeft size={15} />
            Home
          </Link>
          <Link
            href="/assistant"
            className="flex items-center gap-2 rounded-full bg-black px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#222]"
          >
            <Plus size={15} />
            New conversation
          </Link>
        </div>
      </NavShell>

      {/* Header */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#eef2f6] via-white to-white">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(0,0,0,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.04)_1px,transparent_1px)] bg-[size:110px_110px] [mask-image:linear-gradient(to_bottom,black,transparent_90%)]" />

        <div className="relative mx-auto max-w-6xl px-5 pb-10 pt-32 sm:px-8 sm:pt-36">
          <p
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/80 px-4 py-1.5 text-[11px] font-semibold tracking-[0.18em] text-[#8a7035]"
            style={{ animation: "fadeUp 0.9s cubic-bezier(0.22,1,0.36,1) 0.2s both" }}
          >
            <ShieldCheck size={13} />
            YOUR LEGAL WORKSPACE
          </p>

          <h1
            className={`${display.className} text-[clamp(2.6rem,6.4vw,5rem)] uppercase leading-[1] tracking-[0.01em]`}
          >
            <span className={lineMask}>
              <span className="block" style={lineIn(0.3)}>
                My <span className="text-[#b0903d]">cases</span>
              </span>
            </span>
          </h1>

          <p
            className="mt-5 max-w-lg text-sm leading-7 text-[#555] sm:text-[15px]"
            style={{ animation: "fadeUp 1s cubic-bezier(0.22,1,0.36,1) 0.6s both" }}
          >
            Keep track of your legal situations, organize your next steps, and
            monitor your progress.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Reveal>
            <div className="h-full rounded-[28px] bg-black p-6 text-white shadow-[0_20px_50px_rgba(0,0,0,0.15)]">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-[#d9c58f]">
                <BriefcaseBusiness size={19} />
              </div>
              <p className={`${display.className} mt-6 text-6xl leading-none`}>
                <CountUp value={cases.length} />
              </p>
              <p className="mt-2 text-xs text-white/60">Total cases</p>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="h-full rounded-[28px] border border-black/[0.06] bg-white p-6 shadow-[0_8px_30px_rgba(60,80,110,0.05)]">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f3f0e6] text-[#7a6529]">
                <Clock3 size={19} />
              </div>
              <p className={`${display.className} mt-6 text-6xl leading-none`}>
                <CountUp value={activeCases.length} />
              </p>
              <p className="mt-2 text-xs text-[#888]">Active cases</p>
            </div>
          </Reveal>

          <Reveal delay={200}>
            <div className="h-full rounded-[28px] border border-black/[0.06] bg-white p-6 shadow-[0_8px_30px_rgba(60,80,110,0.05)]">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                <CheckCircle2 size={19} />
              </div>
              <p className={`${display.className} mt-6 text-6xl leading-none`}>
                <CountUp value={resolvedCases.length} />
              </p>
              <p className="mt-2 text-xs text-[#888]">Resolved cases</p>
            </div>
          </Reveal>
        </div>

        {/* List heading */}
        <Reveal className="mt-14">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-semibold text-[#6b5a2c]">
                Saved situations
              </p>
              <h2
                className={`${display.className} mt-2 text-4xl uppercase leading-[1.05] sm:text-5xl`}
              >
                Your cases
              </h2>
              <p className="mt-3 text-sm text-[#777]">
                Your saved legal situations and action plans.
              </p>
            </div>

            <button
              type="button"
              onClick={fetchCases}
              className="inline-flex w-fit items-center gap-2 rounded-full border border-black/10 bg-white px-5 py-2.5 text-xs font-semibold transition hover:bg-neutral-50"
            >
              <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>

          {cases.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {filters.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setFilter(f.key)}
                  className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                    filter === f.key
                      ? "border-black bg-black text-white"
                      : "border-black/10 bg-white text-[#444] hover:border-black/30"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}
        </Reveal>

        <div className="mt-8">
          {loading ? (
            <div className="flex justify-center rounded-[28px] border border-black/[0.06] bg-white py-24">
              <Loader2 size={24} className="animate-spin text-[#b0903d]" />
            </div>
          ) : error ? (
            <div className="rounded-[28px] border border-[#eadbd1] bg-[#fbf3ed] p-6 text-sm text-[#8b5f4b]">
              <AlertCircle size={20} className="mb-2" />
              {error}
              <button onClick={fetchCases} className="ml-3 font-semibold underline">
                Try again
              </button>
            </div>
          ) : cases.length === 0 ? (
            <div className="rounded-[32px] border border-dashed border-black/15 bg-gradient-to-b from-[#fafafa] to-white px-6 py-20 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#f3f0e6] text-[#7a6529]">
                <BriefcaseBusiness size={28} />
              </div>
              <h3
                className={`${display.className} mt-6 text-3xl uppercase leading-tight`}
              >
                No cases yet
              </h3>
              <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-[#777]">
                When you create a case from a conversation with the Personal
                Legal Assistant, it will appear here.
              </p>
              <Link
                href="/assistant"
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-black px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#222]"
              >
                Start a conversation
                <ArrowRight size={15} />
              </Link>
            </div>
          ) : visibleCases.length === 0 ? (
            <div className="rounded-[28px] border border-black/[0.06] bg-white px-5 py-16 text-center">
              <p className="font-medium">No {filter} cases</p>
              <button
                type="button"
                onClick={() => setFilter("all")}
                className="mt-3 text-sm font-semibold text-[#7a6529] hover:underline"
              >
                Show all cases
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {visibleCases.map((legalCase, i) => {
                const progress = getProgress(legalCase);
                const done = legalCase.actionPlan.filter(
                  (task) => task.completed
                ).length;

                return (
                  <Reveal key={legalCase._id} delay={(i % 2) * 100} y={26}>
                    <article className="group flex h-full flex-col rounded-[28px] border border-black/[0.06] bg-white p-6 shadow-[0_8px_30px_rgba(60,80,110,0.05)] transition duration-500 hover:-translate-y-2 hover:border-[#d9c58f] hover:shadow-[0_24px_50px_rgba(60,80,110,0.12)] sm:p-7">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full border px-3 py-1 text-[10px] font-semibold capitalize ${urgencyStyle[legalCase.urgency]}`}
                        >
                          {legalCase.urgency}
                        </span>
                        <span
                          className={`rounded-full border px-3 py-1 text-[10px] font-semibold capitalize ${statusStyle[legalCase.status]}`}
                        >
                          {legalCase.status}
                        </span>
                      </div>

                      <h3 className="mt-5 text-xl font-semibold leading-snug tracking-tight">
                        {legalCase.title}
                      </h3>

                      <p className="mt-1 text-xs font-medium text-[#a38736]">
                        {legalCase.category}
                      </p>

                      <p className="mt-4 line-clamp-3 text-sm leading-6 text-[#707070]">
                        {legalCase.summary}
                      </p>

                      <div className="mt-auto pt-6">
                        <div className="mb-2 flex items-end justify-between">
                          <span className="text-[11px] text-[#888]">
                            Action plan progress
                          </span>
                          <span
                            className={`${display.className} text-2xl leading-none text-[#b0903d]`}
                          >
                            {progress}%
                          </span>
                        </div>

                        <div className="h-1.5 overflow-hidden rounded-full bg-[#eeeeea]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#b0903d] to-[#d9c58f] transition-all duration-700"
                            style={{ width: `${progress}%` }}
                          />
                        </div>

                        <p className="mt-2 text-[10px] text-[#999]">
                          {done} of {legalCase.actionPlan.length} tasks completed
                        </p>

                        <div className="mt-5 flex items-center justify-between border-t border-black/[0.06] pt-4">
                          <span className="text-[10px] text-[#999]">
                            Updated{" "}
                            {new Date(legalCase.updatedAt).toLocaleDateString(
                              "en-IN"
                            )}
                          </span>

                          <Link
                            href={`/cases/${legalCase._id}`}
                            className="inline-flex items-center gap-1.5 rounded-full bg-black px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#222]"
                          >
                            View case
                            <ArrowUpRight
                              size={14}
                              className="transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                            />
                          </Link>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          )}
        </div>

        <Reveal className="mt-12">
          <div className="flex items-start justify-center gap-2 text-center">
            <ShieldCheck size={14} className="mt-0.5 shrink-0 text-[#b0903d]" />
            <p className="max-w-xl text-[11px] leading-5 text-[#999]">
              LawEase helps organize legal information and personal next steps.
              It does not replace advice from a qualified lawyer.
            </p>
          </div>
        </Reveal>
      </div>
    </main>
  );
}