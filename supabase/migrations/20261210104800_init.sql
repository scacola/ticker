create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 1 and 24),
  type_name text not null,
  type_emoji text not null,
  risk_score int not null check (risk_score between 0 and 100),
  roast text not null,
  bio text not null,
  holdings jsonb not null default '[]',
  is_seed boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.likes (
  liker_id uuid not null references public.profiles(id) on delete cascade,
  likee_id uuid not null references public.profiles(id) on delete cascade,
  liked boolean not null,
  created_at timestamptz not null default now(),
  primary key (liker_id, likee_id),
  check (liker_id <> likee_id)
);

create table public.matches (
  id uuid primary key default gen_random_uuid(),
  a uuid not null references public.profiles(id) on delete cascade,
  b uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  check (a < b),
  unique (a, b)
);

alter table public.profiles enable row level security;
alter table public.likes enable row level security;
alter table public.matches enable row level security;

create or replace function public.my_profile_id() returns uuid
language sql stable security definer set search_path = public as $$
  select id from public.profiles where user_id = auth.uid()
$$;

create policy "profiles readable by signed-in users" on public.profiles
  for select to authenticated using (true);
create policy "users insert own profile" on public.profiles
  for insert to authenticated with check (user_id = auth.uid() and is_seed = false);
create policy "users update own profile" on public.profiles
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid() and is_seed = false);

create policy "users read own likes" on public.likes
  for select to authenticated using (liker_id = public.my_profile_id());
create policy "users insert own likes" on public.likes
  for insert to authenticated with check (liker_id = public.my_profile_id());
create policy "users update own likes" on public.likes
  for update to authenticated using (liker_id = public.my_profile_id());

create policy "users read own matches" on public.matches
  for select to authenticated using (public.my_profile_id() in (a, b));

create or replace function public.handle_like() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not new.liked then return new; end if;
  if (select is_seed from public.profiles where id = new.likee_id) then
    insert into public.likes (liker_id, likee_id, liked)
      values (new.likee_id, new.liker_id, true) on conflict do nothing;
  end if;
  if exists (select 1 from public.likes where liker_id = new.likee_id and likee_id = new.liker_id and liked) then
    insert into public.matches (a, b)
      values (least(new.liker_id, new.likee_id), greatest(new.liker_id, new.likee_id))
      on conflict do nothing;
  end if;
  return new;
end $$;

create trigger on_like after insert or update of liked on public.likes
  for each row execute function public.handle_like();

alter publication supabase_realtime add table public.matches;

insert into public.profiles (nickname, type_name, type_emoji, risk_score, roast, bio, holdings, is_seed) values
('Jiwoo', 'Diamond Hands Degen', '💎', 94, 'Your portfolio has the risk management of a toddler with a flamethrower.', 'Will hold you like I hold TSLA: through every -40% day.', '[{"ticker":"TSLA","weight":45},{"ticker":"COIN","weight":25},{"ticker":"MSTR","weight":20},{"ticker":"GME","weight":10}]', true),
('Minseo', 'Index Fund Monk', '🧘', 18, 'You have the emotional range of an S&P 500 chart in 1995.', 'Looking for someone to compound with. Long-term only.', '[{"ticker":"VOO","weight":60},{"ticker":"VTI","weight":25},{"ticker":"BND","weight":15}]', true),
('Daniel', 'AI Hype Rider', '🤖', 82, 'You bought NVDA because a podcast said "compute" 47 times.', 'Ask me about GPUs. Actually, please don''t.', '[{"ticker":"NVDA","weight":50},{"ticker":"AMD","weight":20},{"ticker":"PLTR","weight":20},{"ticker":"SMCI","weight":10}]', true),
('Seoyeon', 'Dividend Grandma', '🍵', 22, 'Your idea of excitement is a 0.3% dividend hike.', 'Reliable, consistent, pays out quarterly. Just like my love.', '[{"ticker":"KO","weight":30},{"ticker":"JNJ","weight":25},{"ticker":"PG","weight":25},{"ticker":"O","weight":20}]', true),
('Hyunwoo', 'Big Tech Loyalist', '🍎', 55, 'Five stocks, all of them on your phone''s home screen.', 'I like things that just work. Like Apple. And maybe us?', '[{"ticker":"AAPL","weight":30},{"ticker":"MSFT","weight":25},{"ticker":"GOOGL","weight":20},{"ticker":"AMZN","weight":15},{"ticker":"META","weight":10}]', true),
('Yuna', 'Crypto Night Owl', '🦉', 97, 'You check charts at 3am and call it "self-care".', 'Swipe right if you can handle volatility. Emotionally and financially.', '[{"ticker":"COIN","weight":40},{"ticker":"MSTR","weight":35},{"ticker":"IBIT","weight":25}]', true),
('Jaehyun', 'Samsung Patriot', '🇰🇷', 40, 'Your entire thesis is "it''s Samsung though".', 'Loyal to my country, my stocks, and hopefully you.', '[{"ticker":"005930.KS","weight":60},{"ticker":"000660.KS","weight":25},{"ticker":"NVDA","weight":15}]', true),
('Sora', 'ESG Idealist', '🌱', 45, 'You''d rather lose money than lose your values. And you do.', 'Green portfolio, green flags only.', '[{"ticker":"ICLN","weight":40},{"ticker":"ENPH","weight":25},{"ticker":"TSLA","weight":20},{"ticker":"NEE","weight":15}]', true),
('Ethan', 'Value Investor Dad', '👔', 30, 'You quote Buffett at parties. Nobody asked.', 'Buy what you understand. I''m trying to understand you.', '[{"ticker":"BRK.B","weight":40},{"ticker":"JPM","weight":20},{"ticker":"KO","weight":20},{"ticker":"AAPL","weight":20}]', true),
('Haeun', 'Meme Stock Romantic', '🚀', 89, 'You treat earnings reports like horoscopes.', 'Looking for my player 2. Bring your own rocket emoji.', '[{"ticker":"GME","weight":35},{"ticker":"AMC","weight":25},{"ticker":"PLTR","weight":25},{"ticker":"TSLA","weight":15}]', true),
('Chris', 'Cash Gang Bear', '🐻', 8, 'You''ve been "waiting for the crash" since 2019.', 'Cautious with money, all-in with feelings.', '[{"ticker":"SGOV","weight":70},{"ticker":"GLD","weight":20},{"ticker":"BND","weight":10}]', true),
('Nari', 'Growth Chaser', '📈', 70, 'You confuse "high P/E" with "high potential" every single time.', 'Here for the upside. Let''s grow together.', '[{"ticker":"SHOP","weight":25},{"ticker":"NVDA","weight":25},{"ticker":"CRWD","weight":25},{"ticker":"NET","weight":25}]', true);
