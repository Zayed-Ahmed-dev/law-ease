
"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Scale,
  Mail,
  LockKeyhole,
  UserRound,
  ChevronRight,
  Loader2,
} from "lucide-react";

const RIBBON_TEXT = "Justice Within Everyone's Reach";

function RibbonContent() {
  return (
    <div className="flex w-max animate-[ribbon_28s_linear_infinite] whitespace-nowrap">
      {Array.from({ length: 16 }).map((_, i) => (
        <span
          key={i}
          className="flex items-center gap-5 pr-5 text-[17px] font-medium text-[#1b1b1b]"
        >
          {RIBBON_TEXT}
          <span className="text-sm">✦</span>
        </span>
      ))}
    </div>
  );
}

export default function LoginPage() {
  const router = useRouter();

  const [mode, setMode] = useState<"login" | "signup">("signup");
  const [showPassword, setShowPassword] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"error" | "info">("info");
  const [loading, setLoading] = useState(false);
  const [exiting, setExiting] = useState(false);

  const isSignup = mode === "signup";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    setLoading(true);
    setMessage("");

    try {
      const endpoint = isSignup ? "/api/auth/register" : "/api/auth/login";
      const payload = isSignup ? { name, email, password } : { email, password };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setMessage(result.message || "Something went wrong. Please try again.");
        setMessageType("error");
        setLoading(false);
        return;
      }

      setExiting(true);
      await new Promise((resolve) => setTimeout(resolve, 1000));
      router.push("/");
      router.refresh();
    } catch {
      setMessage("Unable to connect to the server. Please try again.");
      setMessageType("error");
      setLoading(false);
    }
  }

  function switchMode() {
    setMode(isSignup ? "login" : "signup");
    setMessage("");
    setPassword("");
  }

  const fieldWrap =
    "flex h-[46px] w-full items-center overflow-hidden rounded-full bg-white shadow-[0_6px_18px_rgba(0,0,0,0.07)] ring-1 ring-black/[0.03] transition focus-within:ring-2 focus-within:ring-black/20";

  const iconCell =
    "flex h-full w-[54px] shrink-0 items-center justify-center text-[#222]";

  const inputCls =
    "h-full min-w-0 flex-1 border-l border-neutral-200/80 bg-transparent px-5 text-sm text-[#1a1a1a] outline-none placeholder:text-neutral-400 disabled:opacity-60";

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#f4f4f2] p-2 sm:h-screen sm:overflow-hidden sm:p-3">
      <style>{`
        @keyframes ribbon {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
      `}</style>

      <div className="mx-auto grid min-h-[calc(100vh-16px)] max-w-[1600px] gap-3 sm:h-[calc(100vh-24px)] sm:min-h-0 lg:grid-cols-2">

        {/* LEFT COLUMN */}
        <div
          className={`flex min-h-0 flex-col gap-2 transition-transform duration-[950ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
            exiting ? "-translate-x-[115%]" : "translate-x-0"
          }`}
        >
          {/* Form card */}
          <section className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto rounded-[26px] border border-[#d1d1d1] bg-gradient-to-br from-[#f6f6f6] via-[#efefef] to-[#d9cba8] px-5 py-4 shadow-[0_8px_28px_rgba(0,0,0,0.10)] sm:px-8 sm:py-3">
            <div className="w-full max-w-[400px] shrink-0">

              <Link href="/" className="mb-3 flex items-center justify-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-black text-white">
                  <Scale size={19} strokeWidth={1.8} />
                </div>
                <span className="text-2xl font-bold tracking-tight text-black">
                  LAW<span className="text-[#8a7646]">EASE</span>
                </span>
              </Link>

              <h1 className="text-center text-[30px] font-normal tracking-[-1px] text-[#161616] sm:text-[34px]">
                {isSignup ? "Welcome to LawEase" : "Welcome back"}
              </h1>

              <p className="mx-auto mt-2 max-w-[340px] text-center text-[13px] leading-5 text-[#5c5c5c]">
                {isSignup
                  ? "Create an account to keep your legal journey organised, secure and accessible."
                  : "Sign in to continue your conversations and access your saved legal matters."}
              </p>

              <form onSubmit={handleSubmit} className="mt-5 space-y-2.5">

                {isSignup && (
                  <div className={fieldWrap}>
                    <div className={iconCell}>
                      <UserRound size={19} strokeWidth={1.6} />
                    </div>
                    <input
                      type="text"
                      placeholder="Your name"
                      autoComplete="name"
                      required
                      minLength={2}
                      maxLength={80}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      disabled={loading}
                      className={inputCls}
                    />
                  </div>
                )}

                <div className={fieldWrap}>
                  <div className={iconCell}>
                    <Mail size={19} strokeWidth={1.6} />
                  </div>
                  <input
                    type="email"
                    placeholder="Email address"
                    autoComplete="email"
                    required
                    maxLength={254}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                    className={inputCls}
                  />
                </div>

                <div className={fieldWrap}>
                  <div className={iconCell}>
                    <LockKeyhole size={19} strokeWidth={1.6} />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Password"
                    autoComplete={isSignup ? "new-password" : "current-password"}
                    required
                    minLength={isSignup ? 8 : 1}
                    maxLength={72}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
                    className={inputCls}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={loading}
                    className="px-5 text-xs font-medium text-neutral-500 hover:text-black"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>

                {!isSignup && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setMessage(
                          "Password recovery is not available yet. Please contact support if you need help accessing your account."
                        );
                        setMessageType("info");
                      }}
                      className="text-xs font-medium text-neutral-600 hover:text-black"
                    >
                      Forgot password?
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex h-[46px] w-full items-center justify-center gap-2 rounded-full bg-black text-sm font-semibold text-white transition hover:bg-[#222] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-80"
                >
                  {loading ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      {exiting
                        ? "Welcome..."
                        : isSignup
                        ? "Creating account..."
                        : "Signing in..."}
                    </>
                  ) : isSignup ? (
                    "Sign Up"
                  ) : (
                    "Sign In"
                  )}
                </button>
              </form>

              {message && (
                <p
                  role="alert"
                  className={`mt-3 rounded-xl px-4 py-2.5 text-center text-xs leading-5 ${
                    messageType === "error"
                      ? "bg-[#fbefed] text-[#a34438]"
                      : "bg-white/70 text-[#4a4a4a]"
                  }`}
                >
                  {message}
                </p>
              )}

              <div className="my-3 h-px w-full bg-neutral-300/60" />

              <button
                type="button"
                disabled
                title="Google sign-in is not configured yet"
                className="flex h-[46px] w-full cursor-not-allowed items-center justify-center gap-3 rounded-full bg-white text-sm font-medium text-neutral-500 opacity-80 shadow-[0_6px_18px_rgba(0,0,0,0.05)]"
              >
                <svg viewBox="0 0 48 48" className="h-[19px] w-[19px]" aria-hidden="true">
                  <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11c-.5 2.5-1.9 4.6-4 6v5h6.5c3.8-3.5 6.1-8.6 6.1-14.7Z" />
                  <path fill="#34A853" d="M24 44c5.4 0 9.9-1.8 13.2-4.8l-6.5-5c-1.8 1.2-4 2-6.7 2-5.2 0-9.6-3.5-11.2-8.2H6.1v5.2A20 20 0 0 0 24 44Z" />
                  <path fill="#FBBC05" d="M12.8 28a12 12 0 0 1 0-7.6v-5.2H6.1a20 20 0 0 0 0 18Z" />
                  <path fill="#EA4335" d="M24 12.2c2.9 0 5.5 1 7.5 3l5.7-5.7C33.8 6.2 29.3 4 24 4A20 20 0 0 0 6.1 15.2l6.7 5.2c1.6-4.7 6-8.2 11.2-8.2Z" />
                </svg>
                Google sign-in unavailable
              </button>

              <p className="mt-3 text-center text-[13px] text-[#4a4a4a]">
                {isSignup ? "Already have an account?" : "New to LawEase?"}{" "}
                <button
                  type="button"
                  onClick={switchMode}
                  className="font-bold text-black hover:underline"
                >
                  {isSignup ? "Login" : "Create account"}
                </button>
              </p>

              <div className="mt-3 text-center">
                <Link
                  href="/"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-black/80 transition hover:text-black"
                >
                  Continue as guest
                  <ChevronRight size={16} />
                </Link>
                <p className="mt-1 text-xs text-neutral-500">
                  No account needed to get started.
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN (visual) */}
        <section
          className={`relative hidden min-h-0 overflow-hidden rounded-[32px] bg-[#cfcfcf] transition-transform duration-[950ms] ease-[cubic-bezier(0.76,0,0.24,1)] lg:block ${
            exiting ? "translate-x-[115%]" : "translate-x-0"
          }`}
        >
          {/* Background */}
          <Image
            src="/background.png"
            alt=""
            fill
            priority
            sizes="50vw"
            className="object-cover"
          />

          {/* Ribbon BEHIND statue */}
          <div className="absolute left-[-15%] top-[62%] z-10 w-[130%] -rotate-[4deg] overflow-hidden bg-white/45 py-3 backdrop-blur-md">
            <RibbonContent />
          </div>

          {/* Statue */}
          <div className="absolute inset-0 z-20">
            <Image
              src="/statue.png"
              alt="Statue of Lady Justice"
              fill
              priority
              sizes="50vw"
              className="object-contain object-top"
            />
          </div>

          {/* Ribbon IN FRONT of statue */}
          <div className="absolute left-[-15%] top-[72%] z-30 w-[130%] rotate-[5deg] overflow-hidden bg-white/45 py-3 backdrop-blur-md">
            <RibbonContent />
          </div>
        </section>
      </div>
    </main>
  );
}
