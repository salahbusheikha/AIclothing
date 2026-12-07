import { NextResponse } from "next/server";
import { getAdminSupabase, getServerSupabase } from "@/lib/supabase/server";
import { WARDROBE_BUCKET, isSupabaseConfigured } from "@/lib/supabase/env";

/**
 * Deletes the signed-in user's photos and account (GDPR right to erasure).
 * Database rows are removed by ON DELETE CASCADE from auth.users.
 * Requires SUPABASE_SERVICE_ROLE_KEY on the server; it is never sent to the browser.
 */
export async function POST() {
  if (!isSupabaseConfigured) return NextResponse.json({ error: "Accounts are not enabled." }, { status: 400 });

  const supabase = await getServerSupabase();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });

  const admin = getAdminSupabase();
  if (!admin) {
    return NextResponse.json({ error: "Account deletion is not configured on this server." }, { status: 500 });
  }

  const userId = data.user.id;
  const bucket = admin.storage.from(WARDROBE_BUCKET);

  // Remove every object under {userId}/ (one folder per item).
  const { data: folders } = await bucket.list(userId, { limit: 1000 });
  for (const folder of folders ?? []) {
    const { data: files } = await bucket.list(`${userId}/${folder.name}`, { limit: 100 });
    const paths = (files ?? []).map((f) => `${userId}/${folder.name}/${f.name}`);
    if (paths.length) await bucket.remove(paths);
  }

  const { error: deleteError } = await admin.auth.admin.deleteUser(userId);
  if (deleteError) return NextResponse.json({ error: deleteError.message }, { status: 500 });

  return NextResponse.json({ ok: true });
}
