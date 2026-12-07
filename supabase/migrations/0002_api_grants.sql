-- Explicit Data API privileges.
-- Newer Supabase projects no longer grant table privileges to the API roles automatically,
-- so without this every request fails with "permission denied" before Row Level Security runs.
-- Signed-in users get table access (RLS still limits them to their own rows); anonymous visitors get none.

grant usage on schema public to authenticated;

grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.items to authenticated;
grant select, insert, update, delete on public.outfits to authenticated;
grant select, insert, update, delete on public.outfit_items to authenticated;

revoke all on public.profiles, public.items, public.outfits, public.outfit_items from anon;
