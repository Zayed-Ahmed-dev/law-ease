import Link from "next/link";
import { Italiana } from "next/font/google";
import {
  ArrowRight,
  ArrowUpRight,
  Scale,
  ShieldCheck,
  BookOpen,
  MessageCircle,
  Handshake,
  FileText,
  Phone,
  ExternalLink,
} from "lucide-react";

import { getCurrentUser } from "@/lib/auth";
import LogoutButton from "@/components/auth/LogoutButton";
import Reveal from "@/components/landing/Reveal";
import Parallax from "@/components/landing/Parallax";
import NavShell from "@/components/landing/NavShell";

export const instant = false;

const display = Italiana({ subsets: ["latin"], weight: "400" });

const services = [
  {
    number: "01",
    icon: MessageCircle,
    title: "Personal Legal Assistant",
    description:
      "Explain your situation, understand your options and figure out what to do next with guided assistance.",
    label: "AI-powered guidance",
    href: "/assistant",
  },
  {
    number: "02",
    icon: BookOpen,
    title: "Know Your Rights",
    description:
      "Explore Indian laws, legal provisions and reliable information from official sources.",
    label: "Legal information",
    href: "https://www.indiacode.nic.in/",
    external: true,
  },
  {
    number: "03",
    icon: Handshake,
    title: "Find Legal Help",
    description:
      "Discover legal aid services, government support and organisations that can help.",
    label: "Legal support",
    href: "/sos",
  },
  {
    number: "04",
    icon: FileText,
    title: "Complaint & Grievances",
    description:
      "Find official portals for consumer complaints, cybercrime and government grievances.",
    label: "Official portals",
    href: "https://pgportal.gov.in/",
    external: true,
  },
];

const quickLinks = [
  {
    name: "Free legal aid",
    description: "National Legal Services Authority",
    href: "https://nalsa.gov.in/legal-aid/",
  },
  {
    name: "Consumer complaints",
    description: "National Consumer Helpline",
    href: "https://consumerhelpline.gov.in/",
  },
  {
    name: "Cybercrime reporting",
    description: "National Cyber Crime Portal",
    href: "https://cybercrime.gov.in/",
  },
  {
    name: "Court services",
    description: "eCourts Services",
    href: "https://services.ecourts.gov.in/",
  },
];

/* Pale marble columns, built in CSS */
const columnWidths = [
  120, 70, 150, 90, 130, 80, 170, 100, 140, 75, 160, 95, 125, 85, 150, 110,
];

function Columns() {
  return (
    <div className="absolute inset-y-0 left-1/2 flex -translate-x-1/2 items-stretch gap-3">
      {columnWidths.map((w, i) => {
        const back = i % 3 === 1;
        return (
          <div
            key={i}
            className="relative shrink-0"
            style={{ width: w, opacity: back ? 0.55 : 1 }}
          >
            {/* capital */}
            <div
              className="absolute left-1/2 top-[110px] h-7 -translate-x-1/2 rounded-sm bg-gradient-to-r from-[#b3c0cf] via-[#f4f8fb] to-[#aab8c8] shadow-[0_4px_10px_rgba(90,110,135,0.18)]"
              style={{ width: w * 1.16 }}
            />
            {/* shaft */}
            <div className="absolute inset-x-0 bottom-0 top-[136px] bg-gradient-to-r from-[#a7b6c7] via-[#f1f6fa] to-[#9fb0c2]">
              <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,rgba(110,130,158,0.2)_0_2px,transparent_2px_13px)]" />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default async function Home() {
  const user = await getCurrentUser();
  const firstName = user?.name?.trim().split(/\s+/)[0] ?? "";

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
        @keyframes popIn { from { opacity: 0; transform: translate(-50%, -50%) scale(0.5); } to { opacity: 1; transform: translate(-50%, -50%) scale(1); } }
        @keyframes columnsIn { from { opacity: 0; transform: translateY(70px); } to { opacity: 1; transform: none; } }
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

        <div className="hidden items-center gap-8 text-sm font-medium text-[#222] md:flex">
          <a href="#services" className="transition hover:text-[#b0903d]">
            What we offer
          </a>
          <a href="#resources" className="transition hover:text-[#b0903d]">
            Legal resources
          </a>
          <Link href="/sos" className="transition hover:text-[#a13f36]">
            Emergency support
          </Link>
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <span className="hidden text-sm font-medium text-[#666] xl:block">
                Welcome, {firstName}
              </span>
              <Link
                href="/cases"
                className="hidden rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-semibold transition hover:bg-neutral-50 sm:block"
              >
                My matters
              </Link>
              <Link
                href="/assistant"
                className="rounded-full bg-black px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#222]"
              >
                Assistant
              </Link>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-semibold transition hover:bg-neutral-50 sm:block"
              >
                Sign in
              </Link>
              <Link
                href="/login"
                className="rounded-full bg-black px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#222]"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </NavShell>

      {/* Hero: fits exactly one screen */}
      <section className="relative flex min-h-[100svh] flex-col overflow-hidden">
        {/* faint grid */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(0,0,0,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.045)_1px,transparent_1px)] bg-[size:110px_110px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />

        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 pb-20 pt-28 text-center sm:px-8">
          <p
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/80 px-4 py-1.5 text-[11px] font-semibold tracking-[0.18em] text-[#8a7035]"
            style={{ animation: "fadeUp 0.9s cubic-bezier(0.22,1,0.36,1) 0.25s both" }}
          >
            <ShieldCheck size={13} />
            {user
              ? `WELCOME BACK, ${firstName.toUpperCase()}`
              : "LEGAL HELP, MADE ACCESSIBLE"}
          </p>

          <h1
            className={`${display.className} max-w-5xl text-[clamp(2.3rem,min(6.4vw,9.5svh),5.6rem)] uppercase leading-[1] tracking-[0.01em] text-[#141414]`}
          >
            {user ? (
              <>
                <span className={lineMask}>
                  <span className="block" style={lineIn(0.35)}>
                    A little more clarity for
                  </span>
                </span>
                <span className={lineMask}>
                  <span className="block" style={lineIn(0.5)}>
                    your <span className="text-[#b0903d]">next step.</span>
                  </span>
                </span>
              </>
            ) : (
              <>
                <span className={lineMask}>
                  <span className="block" style={lineIn(0.35)}>
                    The law should be easier to
                  </span>
                </span>
                <span className={lineMask}>
                  <span className="block" style={lineIn(0.5)}>
                    <span className="text-[#b0903d]">understand.</span>
                  </span>
                </span>
              </>
            )}
          </h1>

          <p
            className="mt-[clamp(1rem,3svh,1.75rem)] max-w-xl text-[13px] leading-6 text-[#555] sm:text-[15px] sm:leading-7"
            style={{ animation: "fadeUp 1s cubic-bezier(0.22,1,0.36,1) 0.8s both" }}
          >
            {user
              ? "Continue exploring your legal options,organise your matters and find reliable resources whenever you need them."
              : "Understand your rights, find reliable legal resources and get guidance through difficult situations. A simpler starting point for navigating the Indian legal system."}
          </p>

          {!user && (
            <p
              className="mt-3 flex items-center gap-4 text-xs text-[#8a8a8a]"
              style={{ animation: "fadeUp 1s cubic-bezier(0.22,1,0.36,1) 0.95s both" }}
            >
              <span className="flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-[#b0903d]" />
                Guest access available
              </span>
              <span className="flex items-center gap-1.5">
                <span className="text-[#b0903d]">✓</span>
                Accounts optional
              </span>
            </p>
          )}
        </div>

        {/* Columns strip */}
        <div className="relative h-[30svh] min-h-[190px] shrink-0 overflow-hidden">
          <div style={{ animation: "columnsIn 1.4s cubic-bezier(0.22,1,0.36,1) 0.6s both" }} className="absolute inset-0">
            <Parallax className="absolute inset-x-0 -top-[130px] bottom-0">
              <Columns />
            </Parallax>
          </div>
          <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-white via-white/70 to-transparent" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_100%,rgba(255,255,255,0.65),transparent_65%)]" />
        </div>

        {/* Rotating badge with notch */}
        <div
          className="absolute left-1/2 z-20 bottom-[calc(30svh)] max-[600px]:bottom-[190px]"
          style={{
            animation: "popIn 1s cubic-bezier(0.22,1,0.36,1) 1.1s both",
            top: "auto",
          }}
        >
          <div className="absolute left-1/2 top-1/2 h-[170px] w-[170px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white" />
          <Link
            href="/assistant"
            aria-label="Talk to the legal assistant"
            className="group relative flex h-[120px] w-[120px] items-center justify-center rounded-full bg-white shadow-[0_10px_30px_rgba(0,0,0,0.08)]"
          >
            <svg
              viewBox="0 0 120 120"
              className="absolute inset-0 animate-[spin_18s_linear_infinite]"
              aria-hidden="true"
            >
              <defs>
                <path
                  id="badgeCircle"
                  d="M60,60 m-47,0 a47,47 0 1,1 94,0 a47,47 0 1,1 -94,0"
                />
              </defs>
              <text fontSize="9.5" fontWeight="600" fill="#141414" letterSpacing="1.5">
                <textPath
                  href="#badgeCircle"
                  textLength="290"
                  lengthAdjust="spacing"
                >
                  ASK THE ASSISTANT • ASK THE ASSISTANT •
                </textPath>
              </text>
            </svg>
            <ArrowUpRight
              size={34}
              strokeWidth={1.5}
              className="transition duration-500 group-hover:rotate-45 group-hover:text-[#b0903d]"
            />
          </Link>
        </div>
      </section>

      {/* Services */}
      <section
        id="services"
        className="relative bg-gradient-to-b from-[#eef2f6] via-white to-white px-5 pb-20 pt-24 sm:px-8 sm:pb-24"
      >
        <div className="mx-auto max-w-6xl">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold text-[#6b5a2c]">How we can help</p>
            <h2
              className={`${display.className} mt-3 text-4xl uppercase leading-[1.05] sm:text-5xl`}
            >
              Find the legal solution you need
            </h2>
            <p className="mt-5 text-sm leading-7 text-[#666]">
              Whether you need to understand a law, find professional support
              or figure out your next step, start here.
            </p>
          </Reveal>

          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((service, i) => {
              const Icon = service.icon;
              return (
                <Reveal key={service.number} delay={i * 110}>
                  <Link
                    href={service.href}
                    target={service.external ? "_blank" : undefined}
                    rel={service.external ? "noopener noreferrer" : undefined}
                    className="group flex h-full flex-col rounded-[28px] border border-black/[0.06] bg-white/80 p-6 shadow-[0_8px_30px_rgba(60,80,110,0.05)] backdrop-blur transition duration-500 hover:-translate-y-2 hover:border-[#d9c58f] hover:shadow-[0_24px_50px_rgba(60,80,110,0.12)]"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f3f0e6] text-[#7a6529] transition duration-500 group-hover:bg-black group-hover:text-white">
                        <Icon size={21} />
                      </div>
                      <span className="text-xs font-medium tracking-widest text-[#b5b5b5]">
                        {service.number}
                      </span>
                    </div>

                    <p className="mt-8 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#a38736]">
                      {service.label}
                    </p>

                    <div className="mt-2 flex items-start justify-between gap-3">
                      <h3 className="text-lg font-semibold leading-snug tracking-tight">
                        {service.title}
                      </h3>
                      {service.external ? (
                        <ExternalLink size={16} className="mt-1 shrink-0 text-[#999]" />
                      ) : (
                        <ArrowUpRight
                          size={18}
                          className="mt-1 shrink-0 text-[#999] transition duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-black"
                        />
                      )}
                    </div>

                    <p className="mt-3 text-sm leading-6 text-[#707070]">
                      {service.description}
                    </p>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Official resources */}
      <section id="resources" className="px-5 py-20 sm:px-8 sm:py-24">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <Reveal>
            <p className="text-sm font-semibold text-[#6b5a2c]">
              Reliable starting points
            </p>
            <h2
              className={`${display.className} mt-3 text-4xl uppercase leading-[1.05] sm:text-5xl`}
            >
              Start with the right source.
            </h2>
            <p className="mt-5 text-sm leading-7 text-[#666]">
              Legal information should come from reliable sources. We help
              bring important official Indian legal services within easier
              reach.
            </p>
            <a
              href="https://www.indiacode.nic.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-flex items-center gap-2 rounded-full border border-black/10 px-5 py-2.5 text-sm font-semibold transition hover:bg-black hover:text-white"
            >
              Explore India Code
              <ArrowUpRight size={16} />
            </a>
          </Reveal>

          <div className="divide-y divide-black/[0.08] border-y border-black/[0.08]">
            {quickLinks.map((item, index) => (
              <Reveal key={item.name} delay={index * 90} y={20}>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-4 py-6 transition-all duration-300 hover:px-3"
                >
                  <div className="flex items-center gap-5">
                    <span className="text-xs text-[#b0903d]">0{index + 1}</span>
                    <div>
                      <h3 className="text-base font-semibold">{item.name}</h3>
                      <p className="mt-1 text-xs text-[#888]">{item.description}</p>
                    </div>
                  </div>
                  <ArrowUpRight
                    size={18}
                    className="shrink-0 text-[#999] transition duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-black"
                  />
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Guest access */}
      {!user && (
        <section className="px-5 pb-20 sm:px-8">
          <Reveal>
            <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 rounded-[32px] bg-black p-8 text-white sm:p-12 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <p className="text-xs font-semibold tracking-[0.18em] text-[#d9c58f]">
                  NO ACCOUNT? NO PROBLEM.
                </p>
                <h2
                  className={`${display.className} mt-3 text-3xl uppercase leading-tight sm:text-4xl`}
                >
                  Get the help you need, without signing up first.
                </h2>
                <p className="mt-4 text-sm leading-7 text-white/60">
                  Start with guest access. Create an account later if you want
                  to save your conversations and organise your legal matters.
                </p>
              </div>

              <Link
                href="/assistant"
                className="inline-flex shrink-0 items-center gap-3 rounded-full bg-white px-7 py-4 text-sm font-semibold text-black transition hover:bg-[#f1e7c9]"
              >
                Continue as guest
                <ArrowRight size={17} />
              </Link>
            </div>
          </Reveal>
        </section>
      )}

      {/* Signed-in workspace */}
      {user && (
        <section className="px-5 pb-20 sm:px-8">
          <Reveal>
            <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 rounded-[32px] border border-black/[0.06] bg-gradient-to-br from-[#f6f6f6] to-[#ebe0c2] p-8 sm:p-12 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <p className="text-xs font-semibold tracking-[0.18em] text-[#8a7035]">
                  YOUR LAWEASE WORKSPACE
                </p>
                <h2
                  className={`${display.className} mt-3 text-3xl uppercase leading-tight sm:text-4xl`}
                >
                  Good to have you back, {firstName}.
                </h2>
                <p className="mt-4 text-sm leading-7 text-[#666]">
                  Continue your legal conversations or review the matters you
                  have organised.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/cases"
                  className="inline-flex items-center gap-3 rounded-full bg-black px-7 py-4 text-sm font-semibold text-white transition hover:bg-[#222]"
                >
                  My matters
                  <ArrowRight size={17} />
                </Link>
                <Link
                  href="/assistant"
                  className="inline-flex items-center gap-3 rounded-full border border-black/10 bg-white px-7 py-4 text-sm font-semibold transition hover:bg-neutral-50"
                >
                  Open assistant
                  <MessageCircle size={17} />
                </Link>
              </div>
            </div>
          </Reveal>
        </section>
      )}

      {/* SOS strip */}
      <section className="border-y border-[#f0d9d5] bg-[#fff7f4]">
        <Reveal y={16}>
          <div className="mx-auto flex max-w-6xl flex-col justify-between gap-5 px-5 py-7 sm:flex-row sm:items-center sm:px-8">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#f8e5e0] text-[#a44237]">
                <Phone size={20} />
              </div>
              <div>
                <h3 className="font-semibold text-[#783c35]">Need urgent assistance?</h3>
                <p className="mt-1 text-sm text-[#98736c]">
                  Access emergency numbers and support services without an account.
                </p>
              </div>
            </div>
            <Link
              href="/sos"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#a44237] hover:underline"
            >
              Open SOS centre
              <ArrowRight size={16} />
            </Link>
          </div>
        </Reveal>
      </section>

      {/* Footer */}
      <footer className="bg-white">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-7 px-5 py-10 sm:px-8 md:flex-row md:items-center">
          <div>
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-black text-white">
                <Scale size={17} />
              </div>
              <span className="text-lg font-bold tracking-tight">
                LAW<span className="text-[#b0903d]">EASE</span>
              </span>
            </Link>
            <p className="mt-3 text-xs text-[#999]">
              Making legal help easier to understand and access.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-7 gap-y-3 text-xs font-medium text-[#666]">
            {user ? (
              <Link href="/cases" className="hover:text-black">
                My matters
              </Link>
            ) : (
              <Link href="/login" className="hover:text-black">
                Sign in
              </Link>
            )}
            <Link href="/sos" className="hover:text-black">
              Emergency support
            </Link>
            <a href="#services" className="hover:text-black">
              Services
            </a>
            <a href="#resources" className="hover:text-black">
              Resources
            </a>
          </div>
        </div>

        <div className="border-t border-black/[0.06] py-5 text-center text-[11px] text-[#aaa]">
          LawEase is an information and guidance platform, not a substitute for a qualified lawyer.
        </div>
      </footer>
    </main>
  );
}