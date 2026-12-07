"use client";

import { useState, type FormEvent } from "react";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Field, TextInput } from "@/components/ui/field";

/** Passwordless email sign-in (magic link). */
export function SignInForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    setState("sending");
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) {
      setError(error.message);
      setState("error");
    } else {
      setState("sent");
    }
  }

  if (state === "sent") {
    return (
      <div className="text-ink-soft mt-6 text-[15px] leading-relaxed">
        <p>
          We’ve sent a sign-in link to <strong className="text-ink font-medium">{email}</strong>. Open it on this device
          to continue.
        </p>
        <button type="button" onClick={() => setState("idle")} className="mt-6 text-sm underline underline-offset-4">
          Use a different email
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-8 flex flex-col gap-8">
      <p className="text-ink-soft text-[15px] leading-relaxed">
        No password. We’ll email you a link that signs you in.
      </p>
      <Field label="Email" htmlFor="email">
        <TextInput
          id="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </Field>
      {error && <p className="text-danger text-sm">{error}</p>}
      <Button type="submit" disabled={state === "sending"}>
        {state === "sending" ? "Sending…" : "Email me a link"}
      </Button>
    </form>
  );
}
