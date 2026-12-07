/**
 * Supabase configuration. When these variables are absent the app runs in demo mode only.
 * Supports both the newer "publishable key" and the legacy "anon key" variable names.
 */
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

/** Storage bucket holding item photos. Private; accessed through signed URLs. */
export const WARDROBE_BUCKET = "wardrobe";
