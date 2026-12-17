"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Italiana } from "next/font/google";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Clock3,
  Loader2,
  Scale,
  ShieldCheck,
  AlertCircle,
  Trash2,
  X,
} from "lucide-react";

import Reveal from "@/components/landing/Reveal";
import NavShell from "@/components/landing/NavShell";

const display = Italiana({ subsets: ["latin"], weight: "400" });

interface ActionTask {
  _id: string;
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

function CaseDetailContent() {
  const params = useParams();
  const router = useRouter();
  const caseId = params.id as string;

  const [legalCase, setLegalCase] = useState<LegalCase | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [updatingTask, setUpdatingTask] = useState<string | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [error, setError] = useState("");

  const fetchCase = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const sessionId = localStorage.getItem("law-ease-session-id");

      if (!sessionId) {
        throw new Error("Browser session not found.");
      }

      const response = await fetch(
        `/api/cases?sessionId=${encodeURIComponent(sessionId)}`,
        { cache: "no-store" }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load case");
      }

      const found = (result.data as LegalCase[]).find(
        (item) => item._id === caseId
      );

      if (!found) {
        throw new Error("Case not found.");
      }

      setLegalCase(found);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load case");
    } finally {
      setLoading(false);
    }
  }, [caseId]);

  useEffect(() => {
    fetchCase();
  }, [fetchCase]);

  const updateCase = async (payload: {
    status?: LegalCase["status"];
    taskId?: string;
    completed?: boolean;
  }) => {
    if (!legalCase || updatingStatus || updatingTask || deleting) {
      return;
    }

    const sessionId = localStorage.getItem("law-ease-session-id");

    if (!sessionId) {
      setError("Browser session not found.");
      return;
    }

    if (payload.taskId) {
      setUpdatingTask(payload.taskId);
    } else {
      setUpdatingStatus(true);
    }

    setError("");

    try {
      const response = await fetch("/api/cases", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          caseId: legalCase._id,
          ...payload,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to update case");
      }

      setLegalCase(result.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update case");
    } finally {
      setUpdatingTask(null);
      setUpdatingStatus(false);
    }
  };

  const deleteCase = async () => {
    if (!legalCase || deleting || updatingStatus || updatingTask) {
      return;
    }

    const sessionId = localStorage.getItem("law-ease-session-id");

    if (!sessionId) {
      setError("Browser session not found.");
      return;
    }

    setDeleting(true);
    setError("");

    try {
      const response = await fetch("/api/cases", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          caseId: legalCase._id,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to delete case");
      }

      router.push("/cases");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete case");
      setDeleting(false);
    }
  };

  const completedTasks =
    legalCase?.actionPlan.filter((task) => task.completed).length ?? 0;

  const totalTasks = legalCase?.actionPlan.length ?? 0;

  const progress = totalTasks
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;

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

  // Progress ring maths
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress / 100);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white">
        <Loader2 className="animate-spin text-[#b0903d]" size={28} />
      </main>
    );
  }

  if (error && !legalCase) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-white px-5 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-[#a33d32]">
          <AlertCircle size={26} />
        </div>
        <p className="mt-5 text-sm text-[#8b4a40]">{error}</p>
        <Link
          href="/cases"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-black px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#222]"
        >
          <ArrowLeft size={15} />
          Return to My Cases
        </Link>
      </main>
    );
  }

  if (!legalCase) return null;

  const lineMask = "block overflow-hidden pb-[0.1em]";

  return (
    <main className="min-h-screen overflow-x-hidden bg-white text-[#141414]">
      <style>{`
        @keyframes rise { from { transform: translateY(110%); } to { transform: translateY(0); } }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(22px); } to { opacity: 1; transform: none; } }
        @keyframes dropIn { from { opacity: 0; transform: translateY(-40px); } to { opacity: 1; transform: none; } }
        @keyframes backdropIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes modalIn { from { opacity: 0; transform: translateY(24px) scale(0.95); } to { opacity: 1; transform: none; } }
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

        <Link
          href="/cases"
          className="flex items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-semibold transition hover:bg-neutral-50"
        >
          <ArrowLeft size={15} />
          My Cases
        </Link>
      </NavShell>

      {/* Header */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#eef2f6] via-white to-white">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(0,0,0,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.04)_1px,transparent_1px)] bg-[size:110px_110px] [mask-image:linear-gradient(to_bottom,black,transparent_90%)]" />

        <div className="relative mx-auto max-w-5xl px-5 pb-10 pt-32 sm:px-8 sm:pt-36">
          <div
            className="flex flex-wrap items-center gap-2"
            style={{ animation: "fadeUp 0.9s cubic-bezier(0.22,1,0.36,1) 0.2s both" }}
          >
            <span
              className={`rounded-full border px-3.5 py-1.5 text-[11px] font-semibold capitalize ${urgencyStyle[legalCase.urgency]}`}
            >
              {legalCase.urgency} priority
            </span>
            <span
              className={`rounded-full border px-3.5 py-1.5 text-[11px] font-semibold capitalize ${statusStyle[legalCase.status]}`}
            >
              {legalCase.status}
            </span>
          </div>

          <h1
            className={`${display.className} mt-6 max-w-3xl text-[clamp(2rem,5vw,3.8rem)] uppercase leading-[1.04] tracking-[0.01em]`}
          >
            <span className={lineMask}>
              <span
                className="block"
                style={{ animation: "rise 1.1s cubic-bezier(0.22,1,0.36,1) 0.3s both" }}
              >
                {legalCase.title}
              </span>
            </span>
          </h1>

          <p
            className="mt-4 text-sm font-medium text-[#8a7035]"
            style={{ animation: "fadeUp 1s cubic-bezier(0.22,1,0.36,1) 0.6s both" }}
          >
            {legalCase.category}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-5 pb-16 sm:px-8">
        {error && (
          <div className="mb-5 rounded-2xl border border-[#eadbd1] bg-[#fbf3ed] p-4 text-xs text-[#8b5f4b]">
            {error}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[1.5fr_0.85fr]">
          {/* MAIN COLUMN */}
          <div className="space-y-6">
            <Reveal>
              <section className="rounded-[28px] border border-black/[0.06] bg-white p-6 shadow-[0_8px_30px_rgba(60,80,110,0.05)] sm:p-8">
                <p className="text-sm font-semibold text-[#6b5a2c]">
                  Situation summary
                </p>
                <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-[#555]">
                  {legalCase.summary}
                </p>
              </section>
            </Reveal>

            <Reveal delay={100}>
              <section className="rounded-[28px] border border-black/[0.06] bg-white p-6 shadow-[0_8px_30px_rgba(60,80,110,0.05)] sm:p-8">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <h2
                      className={`${display.className} text-3xl uppercase leading-none sm:text-4xl`}
                    >
                      Action plan
                    </h2>
                    <p className="mt-2 text-xs text-[#888]">
                      Work through these suggested next steps.
                    </p>
                  </div>

                  <span className={`${display.className} text-4xl leading-none text-[#b0903d]`}>
                    {progress}%
                  </span>
                </div>

                <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-[#eeeeea]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#b0903d] to-[#d9c58f] transition-all duration-700 ease-out"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <p className="mt-2 text-[11px] text-[#999]">
                  {completedTasks} of {totalTasks} tasks completed
                </p>

                {legalCase.status !== "active" && totalTasks > 0 && (
                  <p className="mt-4 rounded-xl bg-neutral-50 px-4 py-3 text-xs text-[#777]">
                    Set the case status back to Active to update tasks.
                  </p>
                )}

                <div className="mt-6 space-y-3">
                  {legalCase.actionPlan.map((task) => (
                    <button
                      key={task._id}
                      type="button"
                      disabled={
                        updatingTask !== null ||
                        updatingStatus ||
                        deleting ||
                        legalCase.status !== "active"
                      }
                      onClick={() =>
                        updateCase({
                          taskId: task._id,
                          completed: !task.completed,
                        })
                      }
                      className={`group flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition duration-300 disabled:cursor-not-allowed disabled:opacity-70 ${
                        task.completed
                          ? "border-[#e6d9ae] bg-[#fbf8ee]"
                          : "border-black/[0.07] bg-white hover:-translate-y-0.5 hover:border-[#d9c58f] hover:shadow-[0_10px_30px_rgba(60,80,110,0.08)]"
                      }`}
                    >
                      <span
                        className={`mt-0.5 transition ${
                          task.completed
                            ? "text-[#b0903d]"
                            : "text-[#bbb] group-hover:text-black"
                        }`}
                      >
                        {updatingTask === task._id ? (
                          <Loader2 size={20} className="animate-spin text-black" />
                        ) : task.completed ? (
                          <CheckCircle2 size={20} />
                        ) : (
                          <Circle size={20} />
                        )}
                      </span>

                      <span className="min-w-0 flex-1">
                        <span
                          className={`block text-sm font-semibold ${
                            task.completed
                              ? "text-[#999] line-through"
                              : "text-[#141414]"
                          }`}
                        >
                          {task.title}
                        </span>

                        <span className="mt-1 block text-xs leading-6 text-[#777]">
                          {task.description}
                        </span>
                      </span>
                    </button>
                  ))}

                  {totalTasks === 0 && (
                    <p className="rounded-2xl bg-neutral-50 p-6 text-center text-xs text-[#888]">
                      No action-plan tasks have been added to this case.
                    </p>
                  )}
                </div>
              </section>
            </Reveal>
          </div>

          {/* SIDEBAR */}
          <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <Reveal delay={150}>
              <section className="rounded-[28px] bg-black p-6 text-white sm:p-7">
                <div className="flex items-center gap-5">
                  <div className="relative h-[116px] w-[116px] shrink-0">
                    <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                      <circle
                        cx="60"
                        cy="60"
                        r={radius}
                        fill="none"
                        stroke="rgba(255,255,255,0.12)"
                        strokeWidth="6"
                      />
                      <circle
                        cx="60"
                        cy="60"
                        r={radius}
                        fill="none"
                        stroke="#d9c58f"
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={dashOffset}
                        className="transition-all duration-1000 ease-out"
                      />
                    </svg>
                    <span
                      className={`${display.className} absolute inset-0 flex items-center justify-center text-3xl`}
                    >
                      {progress}%
                    </span>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.16em] text-[#d9c58f]">
                      PROGRESS
                    </p>
                    <p className="mt-2 text-sm text-white/70">
                      {completedTasks} of {totalTasks} tasks done
                    </p>
                  </div>
                </div>
              </section>
            </Reveal>

            <Reveal delay={250}>
              <section className="rounded-[28px] border border-black/[0.06] bg-white p-6 shadow-[0_8px_30px_rgba(60,80,110,0.05)]">
                <h2 className="text-sm font-semibold">Case status</h2>
                <p className="mt-1 text-xs text-[#888]">
                  Mark this case as resolved or closed when you are done.
                </p>

                <select
                  value={legalCase.status}
                  disabled={updatingStatus || deleting}
                  onChange={(e) =>
                    updateCase({
                      status: e.target.value as LegalCase["status"],
                    })
                  }
                  className="mt-4 h-11 w-full rounded-full bg-white px-4 text-sm shadow-[0_6px_18px_rgba(0,0,0,0.07)] outline-none ring-1 ring-black/[0.05] transition focus:ring-2 focus:ring-black/20 disabled:opacity-50"
                >
                  <option value="active">Active</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>

                <div className="mt-6 border-t border-black/[0.06] pt-5">
                  <h2 className="text-sm font-semibold">Delete this case</h2>
                  <p className="mt-1 text-xs text-[#888]">
                    Permanently remove this case and its action plan.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowDeleteConfirm(true)}
                    disabled={deleting || updatingStatus || updatingTask !== null}
                    className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#ecd0ca] px-5 py-2.5 text-xs font-semibold text-[#a33d32] transition hover:bg-[#fbefec] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Trash2 size={14} />
                    Delete case
                  </button>
                </div>
              </section>
            </Reveal>

            <Reveal delay={350}>
              <div className="flex items-start gap-3 rounded-[22px] border border-black/[0.06] bg-[#fafafa] p-4">
                <Clock3 size={16} className="mt-0.5 shrink-0 text-[#b0903d]" />
                <p className="text-[11px] leading-5 text-[#777]">
                  Created {new Date(legalCase.createdAt).toLocaleDateString("en-IN")}
                  {" · "}Last updated{" "}
                  {new Date(legalCase.updatedAt).toLocaleDateString("en-IN")}
                </p>
              </div>
            </Reveal>
          </aside>
        </div>

        <Reveal className="mt-10">
          <div className="flex items-start justify-center gap-2 text-center">
            <ShieldCheck size={14} className="mt-0.5 shrink-0 text-[#b0903d]" />
            <p className="max-w-xl text-[11px] leading-5 text-[#999]">
              Action plans are organizational suggestions, not verified legal
              advice. Consult a qualified lawyer for advice about your
              situation.
            </p>
          </div>
        </Reveal>
      </div>

      {/* Delete confirmation */}
      {showDeleteConfirm && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 px-5 py-8 backdrop-blur-sm"
          style={{ animation: "backdropIn 0.3s ease-out both" }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
            className="w-full max-w-md rounded-[28px] bg-white p-6 shadow-2xl sm:p-8"
            style={{ animation: "modalIn 0.45s cubic-bezier(0.22,1,0.36,1) both" }}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fbefec] text-[#a33d32]">
                <Trash2 size={20} />
              </div>

              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={deleting}
                aria-label="Close confirmation"
                className="rounded-full p-2 text-[#888] transition hover:bg-neutral-100 disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            <h2
              id="delete-dialog-title"
              className={`${display.className} mt-5 text-3xl uppercase leading-tight`}
            >
              Delete this case?
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#666]">
              You are about to permanently delete:
            </p>

            <p className="mt-2 rounded-2xl bg-neutral-50 p-4 text-sm font-semibold">
              {legalCase.title}
            </p>

            <p className="mt-3 text-xs leading-5 text-[#a33d32]">
              This will also delete its action plan and task progress. This
              action cannot be undone.
            </p>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={deleting}
                className="rounded-full border border-black/10 px-6 py-3 text-xs font-semibold transition hover:bg-neutral-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={deleteCase}
                disabled={deleting}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#a33d32] px-6 py-3 text-xs font-semibold text-white transition hover:bg-[#8f302b] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={14} />
                    Delete permanently
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default function CaseDetailPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-white">
          <p className="text-sm text-[#b0903d]">Loading case details...</p>
        </main>
      }
    >
      <CaseDetailContent />
    </Suspense>
  );
}