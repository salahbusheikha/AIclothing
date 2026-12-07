import type { Metadata } from "next";
import Link from "next/link";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col px-6 py-10">
      <Link href="/" className="font-serif text-2xl">
        FitCheck
      </Link>
      <div className="flex flex-1 flex-col justify-center py-16">
        <p className="eyebrow text-muted">Sign in</p>
        <h1 className="mt-3 font-serif text-5xl leading-[0.95]">Your wardrobe, kept.</h1>
        {isSupabaseConfigured ? (
          <SignInForm />
        ) : (
          <div className="text-ink-soft mt-6 text-[15px] leading-relaxed">
            <p>Accounts aren’t enabled on this deployment yet.</p>
            <p className="text-muted mt-3 text-sm">
              Add your Supabase URL and publishable key to <code>.env.local</code> to turn on sign-in. Until then, the
              full experience is available in the demo.
            </p>
            <Link href="/wardrobe" className="mt-8 inline-block text-sm underline underline-offset-4">
              Explore the demo
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
