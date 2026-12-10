create table public.messages (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now()
);
create index messages_match_created on public.messages (match_id, created_at);

alter table public.messages enable row level security;

create or replace function public.in_match(mid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.matches where id = mid and public.my_profile_id() in (a, b))
$$;

create policy "match members read messages" on public.messages
  for select to authenticated using (public.in_match(match_id));
create policy "match members send messages" on public.messages
  for insert to authenticated with check (sender_id = public.my_profile_id() and public.in_match(match_id));

alter publication supabase_realtime add table public.messages;
