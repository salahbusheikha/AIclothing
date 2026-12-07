import type { Metadata } from "next";
import { AccountView } from "@/features/account/account-view";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Account" };

export default function AccountPage() {
  return <AccountView cloudAvailable={isSupabaseConfigured} />;
}
