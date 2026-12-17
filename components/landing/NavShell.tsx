"use client";

import { useEffect, useState, type ReactNode } from "react";

export default function NavShell({ children }: { children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-5"
      style={{ animation: "dropIn 1s cubic-bezier(0.22,1,0.36,1) 0.1s both" }}
    >
      <nav
        className={`mx-auto flex max-w-5xl items-center justify-between gap-4 rounded-full border px-4 py-2.5 transition-all duration-500 sm:px-6 ${
          scrolled
            ? "border-black/10 bg-white/90 shadow-[0_12px_40px_rgba(0,0,0,0.08)] backdrop-blur-xl"
            : "border-black/[0.06] bg-white/60 backdrop-blur-md"
        }`}
      >
        {children}
      </nav>
    </header>
  );
}