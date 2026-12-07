"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { pluralize } from "@/lib/domain/format";
import { useData, useDataStore } from "@/lib/data/store";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { PageHeader } from "@/components/ui/page-header";
import { Button, ButtonLink } from "@/components/ui/button";
import { ConfirmSheet, Sheet } from "@/components/ui/sheet";
import { TextInput } from "@/components/ui/field";
import { toast } from "@/components/ui/toast";
import { DataGate } from "@/components/layout/data-gate";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-line grid gap-4 border-t py-8 md:grid-cols-[14rem_1fr] md:gap-10">
      <h2 className="eyebrow text-muted pt-1">{title}</h2>
      <div className="max-w-xl text-[15px] leading-relaxed">{children}</div>
    </section>
  );
}

export function AccountView({ cloudAvailable }: { cloudAvailable: boolean }) {
  return (
    <DataGate placeholder={null}>
      <Account cloudAvailable={cloudAvailable} />
    </DataGate>
  );
}

function Account({ cloudAvailable }: { cloudAvailable: boolean }) {
  const { mode, account, items, outfits } = useData();
  const store = useDataStore();
  const router = useRouter();
  const [confirmReset, setConfirmReset] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteText, setDeleteText] = useState("");
  const [busy, setBusy] = useState(false);

  async function exportData() {
    try {
      const data = await store.exportData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `fitcheck-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      toast(error instanceof Error ? error.message : "Export failed.", "error");
    }
  }

  async function resetDemo() {
    setBusy(true);
    try {
      await store.resetDemo();
      toast("Demo wardrobe restored");
      setConfirmReset(false);
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not reset.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    await getBrowserSupabase()?.auth.signOut();
    router.push("/");
  }

  async function deleteAccount() {
    setBusy(true);
    try {
      const res = await fetch("/api/account/delete", { method: "POST" });
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? "Could not delete your account.");
      await getBrowserSupabase()?.auth.signOut();
      toast("Your account and data have been deleted");
      router.push("/");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not delete your account.", "error");
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader eyebrow={mode === "demo" ? "Demo mode" : (account?.email ?? "Signed in")} title="Account" />

      <Section title="Where your data lives">
        {mode === "demo" ? (
          <>
            <p>
              You’re exploring the <strong className="font-medium">demo wardrobe</strong>:{" "}
              {pluralize(items.length, "piece")} and {pluralize(outfits.length, "look")}. Everything you add or change
              is saved in this browser only. Nothing is sent to a server, and it won’t appear on other devices.
            </p>
            {cloudAvailable ? (
              <ButtonLink href="/auth/sign-in" className="mt-6">
                Sign in to start your own wardrobe
              </ButtonLink>
            ) : (
              <p className="text-muted mt-4 text-sm">
                Accounts are not enabled on this deployment yet. Connect a Supabase project to turn them on (see
                README).
              </p>
            )}
          </>
        ) : (
          <>
            <p>
              Signed in as <strong className="font-medium">{account?.email}</strong>. Your wardrobe is stored in your
              private account. Photos are kept in private storage and are only visible to you.
            </p>
            <Button variant="secondary" className="mt-6" onClick={() => void signOut()}>
              Sign out
            </Button>
          </>
        )}
      </Section>

      <Section title="Your data">
        <p>
          Download everything as a JSON file: pieces, outfits and their layouts
          {mode === "cloud" ? ", with links to your photos" : ""}.
        </p>
        <Button variant="quiet" onClick={() => void exportData()} className="mt-2">
          Export my data
        </Button>
      </Section>

      {mode === "demo" ? (
        <Section title="Reset">
          <p>Restore the original demo wardrobe and looks. Your demo changes and uploaded photos will be cleared.</p>
          <Button variant="quiet" onClick={() => setConfirmReset(true)} className="mt-2">
            Reset demo wardrobe
          </Button>
        </Section>
      ) : (
        <Section title="Delete account">
          <p>Permanently delete your account, every piece, every look and all photos. This cannot be undone.</p>
          <Button variant="danger" onClick={() => setDeleteOpen(true)} className="mt-2">
            Delete my account
          </Button>
        </Section>
      )}

      <Section title="About this preview">
        <p className="text-muted">
          FitCheck is in its first phase: wardrobe, Outfit Studio and Lookbook. Background removal, automatic tagging,
          recommendations and the AI stylist are planned for later phases and are not active.
        </p>
      </Section>

      <ConfirmSheet
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={() => void resetDemo()}
        busy={busy}
        title="Reset the demo?"
        description="Your demo edits will be replaced with the original wardrobe."
        confirmLabel="Reset"
      />

      <Sheet
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete your account?"
        description="Type DELETE to confirm. All pieces, looks and photos will be removed permanently."
      >
        <TextInput
          value={deleteText}
          onChange={(e) => setDeleteText(e.target.value)}
          aria-label="Type DELETE to confirm"
        />
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            disabled={deleteText !== "DELETE" || busy}
            onClick={() => void deleteAccount()}
            className="bg-danger text-paper h-11 px-5 text-sm font-medium disabled:opacity-40"
          >
            {busy ? "Deleting…" : "Delete everything"}
          </button>
        </div>
      </Sheet>
    </>
  );
}
