"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Italiana } from "next/font/google";
import {
  ArrowLeft,
  ArrowUpRight,
  AlertTriangle,
  Phone,
  ShieldAlert,
  ShieldCheck,
  Scale,
  HeartHandshake,
  Baby,
  Users,
  ShoppingBag,
  RefreshCw,
  Search,
  ExternalLink,
  Siren,
} from "lucide-react";

import Reveal from "@/components/landing/Reveal";
import NavShell from "@/components/landing/NavShell";

const display = Italiana({ subsets: ["latin"], weight: "400" });

interface Helpline {
  id: string;
  name: string;
  number: string;
  category: string;
  description: string;
  availabilityNote?: string;
  sourceName: string;
  sourceUrl: string;
}

const categoryDetails: Record<
  string,
  { label: string; icon: typeof Phone; color: string }
> = {
  legal: {
    label: "Legal assistance",
    icon: Scale,
    color: "bg-[#f3f0e6] text-[#7a6529]",
  },
  cybercrime: {
    label: "Cybercrime",
    icon: ShieldAlert,
    color: "bg-violet-50 text-violet-800",
  },
  women: {
    label: "Women support",
    icon: HeartHandshake,
    color: "bg-rose-50 text-rose-800",
  },
  children: {
    label: "Child protection",
    icon: Baby,
    color: "bg-amber-50 text-amber-800",
  },
  consumer: {
    label: "Consumer complaints",
    icon: ShoppingBag,
    color: "bg-sky-50 text-sky-800",
  },
  emergency: {
    label: "Emergency",
    icon: Siren,
    color: "bg-red-50 text-red-800",
  },
};

export default function SOSPage() {
  const [helplines, setHelplines] = useState<Helpline[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  useEffect(() => {
    async function loadHelplines() {
      try {
        const response = await fetch("/api/resources/helplines");
        if (!response.ok) throw new Error("Unable to load helplines.");

        const result = await response.json();
        if (!result.success || !Array.isArray(result.data)) {
          throw new Error("Invalid helpline response.");
        }

        setHelplines(result.data);
      } catch {
        setError(
          "We couldn't load the full directory. The emergency number below is still available."
        );
      } finally {
        setLoading(false);
      }
    }

    loadHelplines();
  }, []);

  const directory = useMemo(
    () => helplines.filter((item) => item.id !== "emergency-112"),
    [helplines]
  );

  const categories = useMemo(
    () => Array.from(new Set(directory.map((item) => item.category))),
    [directory]
  );

  const filteredHelplines = useMemo(() => {
    const query = search.trim().toLowerCase();

    return directory
      .filter(
        (item) => activeCategory === "all" || item.category === activeCategory
      )
      .filter((item) => {
        if (!query) return true;

        return [item.name, item.number, item.description, item.category].some(
          (value) => value.toLowerCase().includes(query)
        );
      });
  }, [directory, search, activeCategory]);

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
        @keyframes emergencyIn { from { opacity: 0; transform: translateY(40px) scale(0.97); } to { opacity: 1; transform: none; } }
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
            className="flex items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-semibold transition hover:bg-neutral-50"
          >
            <ArrowLeft size={15} />
            <span className="hidden sm:inline">Back to home</span>
            <span className="sm:hidden">Home</span>
          </Link>
          <a
            href="tel:112"
            className="flex items-center gap-2 rounded-full bg-[#a33d32] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#8f302b]"
          >
            <Phone size={14} />
            112
          </a>
        </div>
      </NavShell>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#eef2f6] via-white to-white">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(0,0,0,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.04)_1px,transparent_1px)] bg-[size:110px_110px] [mask-image:linear-gradient(to_bottom,black,transparent_90%)]" />

        <div className="relative mx-auto max-w-6xl px-5 pb-12 pt-32 sm:px-8 sm:pt-36">
          <div className="mx-auto max-w-3xl text-center">
            <p
              className="mb-5 inline-flex items-center gap-2 rounded-full border border-red-200 bg-white/80 px-4 py-1.5 text-[11px] font-semibold tracking-[0.18em] text-[#a33d32]"
              style={{ animation: "fadeUp 0.9s cubic-bezier(0.22,1,0.36,1) 0.2s both" }}
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-60" />
                <span className="relative h-2 w-2 rounded-full bg-red-600" />
              </span>
              EMERGENCY & SUPPORT CENTRE
            </p>

            <h1
              className={`${display.className} text-[clamp(2.4rem,6.2vw,4.8rem)] uppercase leading-[1] tracking-[0.01em]`}
            >
              <span className={lineMask}>
                <span className="block" style={lineIn(0.3)}>
                  Help is <span className="text-[#b0903d]">closer</span>
                </span>
              </span>
              <span className={lineMask}>
                <span className="block" style={lineIn(0.45)}>
                  than you think.
                </span>
              </span>
            </h1>

            <p
              className="mx-auto mt-6 max-w-xl text-sm leading-7 text-[#555] sm:text-[15px]"
              style={{ animation: "fadeUp 1s cubic-bezier(0.22,1,0.36,1) 0.75s both" }}
            >
              Find official emergency contacts, legal assistance and support
              services across India. You don&apos;t need an account to access
              help.
            </p>
          </div>

          {/* Immediate emergency */}
          <div
            className="relative mt-12 overflow-hidden rounded-[32px] bg-[#140d0c] p-7 text-white shadow-[0_30px_70px_rgba(120,30,25,0.25)] sm:p-10"
            style={{ animation: "emergencyIn 1.1s cubic-bezier(0.22,1,0.36,1) 0.9s both" }}
          >
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_85%_20%,rgba(190,60,48,0.55),transparent_55%)]" />
            <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute -right-2 -top-12 h-48 w-48 rounded-full border border-[#d9c58f]/20" />

            <div className="relative z-10 flex flex-col justify-between gap-8 md:flex-row md:items-center">
              <div className="max-w-xl">
                <div className="mb-4 flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-[#f0b4ac]">
                  <AlertTriangle size={15} />
                  IMMEDIATE DANGER?
                </div>

                <h2
                  className={`${display.className} text-3xl uppercase leading-[1.05] sm:text-4xl`}
                >
                  Call 112 for emergency assistance.
                </h2>

                <p className="mt-4 text-sm leading-6 text-white/70">
                  India&apos;s nationwide emergency response number for police,
                  fire and medical emergencies.
                </p>

                <p className="mt-3 text-xs text-white/50">
                  If someone is in immediate danger, call directly. Don&apos;t
                  wait for an online response.
                </p>
              </div>

              <div className="flex shrink-0 flex-col items-start gap-4 md:items-center">
                <span
                  className={`${display.className} text-7xl leading-none sm:text-8xl`}
                >
                  112
                </span>

                <div className="relative">
                  <span className="absolute inset-0 animate-ping rounded-full bg-white/30 [animation-duration:2.4s]" />
                  <a
                    href="tel:112"
                    className="relative inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-7 text-sm font-semibold text-[#8f302b] transition hover:bg-[#fbe9e6]"
                  >
                    <Phone size={17} />
                    Call emergency
                    <ArrowUpRight size={16} />
                  </a>
                </div>

                <a
                  href="https://www.mha.gov.in/emergency-response-support-system-erss"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-white/60 underline underline-offset-4 transition hover:text-white"
                >
                  Official information
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Directory */}
      <section className="mx-auto max-w-6xl px-5 pb-16 pt-10 sm:px-8 sm:pb-20">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="text-sm font-semibold text-[#6b5a2c]">
                Support directory
              </p>
              <h2
                className={`${display.className} mt-2 text-4xl uppercase leading-[1.05] sm:text-5xl`}
              >
                Find the right help
              </h2>
              <p className="mt-3 text-sm text-[#777]">
                Official helplines for different situations.
              </p>
            </div>

            <div className="relative w-full lg:max-w-xs">
              <Search
                size={17}
                className="absolute left-5 top-1/2 -translate-y-1/2 text-[#888]"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search helplines..."
                className="h-12 w-full rounded-full bg-white pl-12 pr-5 text-sm shadow-[0_6px_18px_rgba(0,0,0,0.07)] outline-none ring-1 ring-black/[0.05] transition placeholder:text-neutral-400 focus:ring-2 focus:ring-black/20"
              />
            </div>
          </div>
        </Reveal>

        {/* Category chips */}
        {categories.length > 1 && (
          <Reveal delay={100} y={16}>
            <div className="mt-7 flex flex-wrap gap-2">
              {["all", ...categories].map((cat) => {
                const active = activeCategory === cat;
                const label =
                  cat === "all"
                    ? "All"
                    : categoryDetails[cat]?.label ?? cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                      active
                        ? "border-black bg-black text-white"
                        : "border-black/10 bg-white text-[#444] hover:border-black/30"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </Reveal>
        )}

        {error && (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <AlertTriangle size={18} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        <div className="mt-8">
          {loading ? (
            <div className="flex items-center justify-center gap-3 rounded-[28px] border border-black/[0.06] bg-white py-20 text-sm text-[#777]">
              <RefreshCw size={17} className="animate-spin" />
              Loading support directory...
            </div>
          ) : filteredHelplines.length === 0 ? (
            <div className="rounded-[28px] border border-black/[0.06] bg-white px-5 py-16 text-center">
              <Users size={26} className="mx-auto text-[#aaa]" />
              <p className="mt-3 font-medium">No matching helplines found</p>
              <p className="mt-1 text-sm text-[#888]">
                Try another search term.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredHelplines.map((item, i) => {
                const details = categoryDetails[item.category] ?? {
                  label: item.category,
                  icon: Phone,
                  color: "bg-stone-100 text-stone-700",
                };
                const Icon = details.icon;

                return (
                  <Reveal key={item.id} delay={(i % 3) * 100} y={26}>
                    <article className="group flex h-full flex-col rounded-[28px] border border-black/[0.06] bg-white p-6 shadow-[0_8px_30px_rgba(60,80,110,0.05)] transition duration-500 hover:-translate-y-2 hover:border-[#d9c58f] hover:shadow-[0_24px_50px_rgba(60,80,110,0.12)]">
                      <div className="flex items-start justify-between gap-3">
                        <div
                          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${details.color}`}
                        >
                          <Icon size={21} />
                        </div>

                        <span className="rounded-full bg-[#f4f4f2] px-3 py-1 text-[11px] font-medium text-[#666]">
                          {details.label}
                        </span>
                      </div>

                      <h3 className="mt-6 text-lg font-semibold leading-snug tracking-tight">
                        {item.name}
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-[#707070]">
                        {item.description}
                      </p>

                      {item.availabilityNote && (
                        <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">
                          {item.availabilityNote}
                        </p>
                      )}

                      <div className="mt-auto flex items-end justify-between border-t border-black/[0.06] pt-5">
                        <div className="mt-5">
                          <p className="text-[11px] text-[#999]">
                            Helpline number
                          </p>
                          <p
                            className={`${display.className} mt-0.5 text-4xl leading-none`}
                          >
                            {item.number}
                          </p>
                        </div>

                        <a
                          href={`tel:${item.number}`}
                          className="inline-flex h-10 items-center gap-2 rounded-full bg-black px-5 text-xs font-semibold text-white transition hover:bg-[#222]"
                        >
                          <Phone size={14} />
                          Call
                        </a>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2">
                        <span className="text-[11px] text-[#999]">
                          Source: {item.sourceName}
                        </span>
                        <a
                          href={item.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Visit ${item.sourceName}`}
                          className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#7a6529] hover:text-black"
                        >
                          Official site
                          <ExternalLink size={13} />
                        </a>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          )}
        </div>

        {/* Note */}
        <Reveal className="mt-12">
          <section className="rounded-[28px] border border-black/[0.06] bg-gradient-to-br from-[#f6f6f6] to-[#efe6cc] p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-[#7a6529]">
                <ShieldCheck size={20} />
              </div>
              <div>
                <h3 className="font-semibold">A note about these services</h3>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-[#666]">
                  These contacts are listed from official sources. Availability
                  and service coverage may vary by state. Check the relevant
                  authority&apos;s website for current eligibility and
                  procedures. LawEase does not operate these helplines.
                </p>
              </div>
            </div>
          </section>
        </Reveal>
      </section>

      {/* Footer */}
      <footer className="border-t border-black/[0.06] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 py-8 text-xs text-[#999] sm:flex-row sm:px-8">
          <span>LawEase · Legal help, made accessible.</span>
          <Link href="/" className="font-semibold text-[#7a6529] hover:underline">
            Return to LawEase
          </Link>
        </div>
      </footer>
    </main>
  );
}