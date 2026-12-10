alter table public.profiles
  add column gender text check (gender in ('man', 'woman')),
  add column interested_in text not null default 'everyone' check (interested_in in ('men', 'women', 'everyone'));

update public.profiles set gender = 'woman' where is_seed and nickname in ('Minseo', 'Seoyeon', 'Yuna', 'Sora', 'Haeun', 'Nari', 'Jiwoo');
update public.profiles set gender = 'man' where is_seed and nickname in ('Daniel', 'Hyunwoo', 'Jaehyun', 'Ethan', 'Chris');
