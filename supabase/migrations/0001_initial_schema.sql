-- FitCheck initial schema (Phase 1): profiles, items, outfits, outfit layouts, storage.
-- Apply with the Supabase CLI (`supabase db push`) or paste into the SQL editor.

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Profiles (1:1 with auth.users)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Items
-- ---------------------------------------------------------------------------
create table public.items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  category text not null check (category in ('top', 'bottom', 'dress', 'outerwear', 'shoes', 'bag', 'accessory')),
  subcategory text check (char_length(subcategory) <= 80),
  colors text[] not null default '{}' check (cardinality(colors) <= 3),
  brand text check (char_length(brand) <= 80),
  price_cents integer check (price_cents >= 0),
  currency char(3) not null default 'USD',
  purchased_on date,
  seasons text[] not null default '{}' check (seasons <@ array['spring', 'summer', 'autumn', 'winter']),
  tags text[] not null default '{}' check (cardinality(tags) <= 20),
  notes text check (char_length(notes) <= 2000),
  garment text,                      -- illustration shape when there is no photo
  image_path text,                   -- storage key: {user_id}/{item_id}/{uuid}.jpg (thumbnail: -thumb.jpg)
  image_aspect real check (image_aspect > 0),
  cutout_path text,                  -- Phase 2: background-removed PNG
  is_favorite boolean not null default false,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index items_user_created_idx on public.items (user_id, created_at desc);
create index items_user_category_idx on public.items (user_id, category);

create trigger items_updated_at before update on public.items
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Outfits
-- ---------------------------------------------------------------------------
create table public.outfits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  occasion text check (occasion in ('everyday', 'work', 'weekend', 'evening', 'travel', 'event')),
  seasons text[] not null default '{}' check (seasons <@ array['spring', 'summer', 'autumn', 'winter']),
  notes text check (char_length(notes) <= 2000),
  canvas_background text not null default 'paper',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index outfits_user_created_idx on public.outfits (user_id, created_at desc);

create trigger outfits_updated_at before update on public.outfits
  for each row execute function public.set_updated_at();

-- Layout of each piece on the outfit canvas, in normalised canvas units.
create table public.outfit_items (
  outfit_id uuid not null references public.outfits (id) on delete cascade,
  item_id uuid not null references public.items (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  x real not null check (x between -0.5 and 1.5),
  y real not null check (y between -0.5 and 1.5),
  width real not null check (width between 0.02 and 1.5),
  rotation real not null default 0 check (rotation between -180 and 180),
  z smallint not null default 0,
  primary key (outfit_id, item_id)
);

create index outfit_items_item_idx on public.outfit_items (item_id);
create index outfit_items_user_idx on public.outfit_items (user_id);

-- ---------------------------------------------------------------------------
-- Row Level Security: every row belongs to exactly one user.
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.items enable row level security;
alter table public.outfits enable row level security;
alter table public.outfit_items enable row level security;

create policy "Own profile" on public.profiles
  for all to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "Own items" on public.items
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Own outfits" on public.outfits
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Read own layouts" on public.outfit_items
  for select to authenticated
  using (user_id = (select auth.uid()));

-- Writes must reference an outfit AND an item owned by the caller.
create policy "Write own layouts" on public.outfit_items
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.outfits o where o.id = outfit_id and o.user_id = (select auth.uid()))
    and exists (select 1 from public.items i where i.id = item_id and i.user_id = (select auth.uid()))
  );

create policy "Update own layouts" on public.outfit_items
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Delete own layouts" on public.outfit_items
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- save_outfit: create or update an outfit and replace its layout in one transaction.
-- SECURITY INVOKER, so all RLS policies above still apply.
-- payload: { id?, name, occasion, seasons[], notes, pieces: [{ item_id, x, y, width, rotation, z }] }
-- ---------------------------------------------------------------------------
create or replace function public.save_outfit(payload jsonb)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_id uuid := nullif(payload ->> 'id', '')::uuid;
begin
  if v_user is null then
    raise exception 'Not signed in';
  end if;

  if v_id is null then
    insert into outfits (user_id, name, occasion, seasons, notes)
    values (
      v_user,
      payload ->> 'name',
      nullif(payload ->> 'occasion', ''),
      coalesce(array(select jsonb_array_elements_text(payload -> 'seasons')), '{}'),
      nullif(payload ->> 'notes', '')
    )
    returning id into v_id;
  else
    update outfits set
      name = payload ->> 'name',
      occasion = nullif(payload ->> 'occasion', ''),
      seasons = coalesce(array(select jsonb_array_elements_text(payload -> 'seasons')), '{}'),
      notes = nullif(payload ->> 'notes', '')
    where id = v_id and user_id = v_user;
    if not found then
      raise exception 'Outfit not found';
    end if;
    delete from outfit_items where outfit_id = v_id;
  end if;

  insert into outfit_items (outfit_id, item_id, user_id, x, y, width, rotation, z)
  select v_id, (p ->> 'item_id')::uuid, v_user,
         (p ->> 'x')::real, (p ->> 'y')::real, (p ->> 'width')::real,
         (p ->> 'rotation')::real, (p ->> 'z')::smallint
  from jsonb_array_elements(coalesce(payload -> 'pieces', '[]'::jsonb)) as p;

  return v_id;
end;
$$;

revoke all on function public.save_outfit(jsonb) from public, anon;
grant execute on function public.save_outfit(jsonb) to authenticated;

-- ---------------------------------------------------------------------------
-- Storage: private bucket, files namespaced by user id.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('wardrobe', 'wardrobe', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "Read own wardrobe files" on storage.objects
  for select to authenticated
  using (bucket_id = 'wardrobe' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Upload own wardrobe files" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'wardrobe' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Update own wardrobe files" on storage.objects
  for update to authenticated
  using (bucket_id = 'wardrobe' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Delete own wardrobe files" on storage.objects
  for delete to authenticated
  using (bucket_id = 'wardrobe' and (storage.foldername(name))[1] = (select auth.uid())::text);
