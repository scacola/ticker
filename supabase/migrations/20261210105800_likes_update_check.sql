drop policy "users update own likes" on public.likes;
create policy "users update own likes" on public.likes
  for update to authenticated
  using (liker_id = public.my_profile_id())
  with check (liker_id = public.my_profile_id());
