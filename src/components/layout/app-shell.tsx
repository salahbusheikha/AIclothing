"use client";

import { MotionConfig, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { DataProvider, useData } from "@/lib/data/store";
import { Toaster } from "@/components/ui/toast";

const SECTIONS = [
  { href: "/wardrobe", label: "Wardrobe" },
  { href: "/studio", label: "Studio" },
  { href: "/outfits", label: "Lookbook" },
] as const;

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Always-visible indication of where data lives. Demo data must never be mistaken for a real account. */
function ModeLabel() {
  const { mode, status } = useData();
  if (status === "loading") return <span className="eyebrow text-faint">Loading</span>;
  return (
    <Link
      href="/account"
      className={`eyebrow whitespace-nowrap ${mode === "demo" ? "text-accent" : "text-muted"} hover:text-ink`}
      title={mode === "demo" ? "Demo data is stored in this browser only" : "Synced to your account"}
    >
      {mode === "demo" ? "Demo wardrobe" : "Your wardrobe"}
    </Link>
  );
}

function DesktopNav({ pathname }: { pathname: string }) {
  return (
    <header className="border-line/70 bg-paper/90 sticky top-0 z-40 hidden border-b backdrop-blur md:block">
      <div className="mx-auto grid h-16 max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center px-10">
        <Link href="/" className="font-serif text-2xl tracking-tight">
          FitCheck
        </Link>
        <nav aria-label="Primary" className="flex items-center gap-10">
          {SECTIONS.map((s) => {
            const active = isActive(pathname, s.href);
            return (
              <Link
                key={s.href}
                href={s.href}
                aria-current={active ? "page" : undefined}
                className={`relative py-1 text-sm transition-colors ${active ? "text-ink" : "text-muted hover:text-ink"}`}
              >
                {s.label}
                {active && (
                  <motion.span layoutId="nav-underline" className="bg-ink absolute inset-x-0 -bottom-0.5 h-px" />
                )}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center justify-end gap-7">
          <ModeLabel />
          <Link href="/wardrobe/new" className="text-sm underline-offset-4 hover:underline">
            Add piece
          </Link>
          <Link
            href="/account"
            className={`text-sm ${isActive(pathname, "/account") ? "text-ink" : "text-muted hover:text-ink"}`}
          >
            Account
          </Link>
        </div>
      </div>
    </header>
  );
}

function MobileNav({ pathname }: { pathname: string }) {
  return (
    <>
      <header className="border-line/70 bg-paper/90 sticky top-0 z-40 border-b backdrop-blur md:hidden">
        <div className="flex h-12 items-center justify-between px-5">
          <Link href="/" className="font-serif text-xl tracking-tight">
            FitCheck
          </Link>
          <ModeLabel />
        </div>
      </header>
      <nav
        aria-label="Primary"
        className="pb-safe border-line/70 bg-paper/95 fixed inset-x-0 bottom-0 z-40 border-t backdrop-blur md:hidden"
      >
        <div className="grid h-14 grid-cols-[1fr_1fr_1fr_auto] items-stretch">
          {SECTIONS.map((s) => {
            const active = isActive(pathname, s.href);
            return (
              <Link
                key={s.href}
                href={s.href}
                aria-current={active ? "page" : undefined}
                className={`relative flex items-center justify-center text-[13px] ${active ? "text-ink" : "text-muted"}`}
              >
                {s.label}
                {active && <motion.span layoutId="nav-underline-m" className="bg-ink absolute inset-x-6 top-0 h-px" />}
              </Link>
            );
          })}
          <Link
            href="/wardrobe/new"
            aria-label="Add a piece"
            className="border-line/70 flex w-16 items-center justify-center border-l font-serif text-3xl leading-none"
          >
            +
          </Link>
        </div>
      </nav>
    </>
  );
}

/** Navigation with the active section highlighted. Reads the URL, so it streams in under Suspense. */
function Navigation() {
  const pathname = usePathname();
  return (
    <>
      <DesktopNav pathname={pathname} />
      <MobileNav pathname={pathname} />
    </>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <DataProvider>
        <Suspense
          fallback={
            <>
              <DesktopNav pathname="" />
              <MobileNav pathname="" />
            </>
          }
        >
          <Navigation />
        </Suspense>
        <main className="mx-auto w-full max-w-[1440px] px-5 pb-28 md:px-10 md:pb-20">{children}</main>
        <Toaster />
      </DataProvider>
    </MotionConfig>
  );
}
