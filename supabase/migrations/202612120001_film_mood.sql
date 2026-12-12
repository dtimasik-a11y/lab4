begin;
create table public.film_options (
  kind text not null check (kind in ('genre','mood','company')),
  id text not null,
  label text not null check (length(trim(label)) between 1 and 80),
  position integer not null,
  primary key (kind,id)
);
insert into public.film_options values
 ('genre','drama','Драма',1), ('genre','comedy','Комедія',2),
 ('genre','fantasy','Фантастика',3), ('genre','romance','Романтика',4),
 ('genre','horror','Жахи',5), ('genre','thriller','Трилер',6),
 ('mood','happy','Веселий',1), ('mood','energetic','Енергійний',2),
 ('mood','sad','Сумний',3), ('mood','romantic','Романтичний',4),
 ('mood','calm','Спокійний',5), ('mood','motivated','Мотиваційний',6),
 ('company','solo','Самостійно',1), ('company','couple','Удвох',2),
 ('company','friends','З друзями',3), ('company','family','З родиною',4);

create table public.last_films (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  genre text not null,
  mood text not null,
  company text not null,
  movie jsonb not null check (jsonb_typeof(movie) = 'object' and
    movie ?& array['title','year','originalTitle','durationMinutes','reason','synopsis']),
  genre_kind text generated always as ('genre'::text) stored,
  mood_kind text generated always as ('mood'::text) stored,
  company_kind text generated always as ('company'::text) stored,
  foreign key (genre_kind,genre) references public.film_options(kind,id),
  foreign key (mood_kind,mood) references public.film_options(kind,id),
  foreign key (company_kind,company) references public.film_options(kind,id)
);
alter table public.film_options enable row level security;
alter table public.last_films enable row level security;
revoke all on public.film_options, public.last_films from anon, authenticated, public;
grant select on public.film_options to authenticated;
grant select,insert,update on public.last_films to authenticated;
create policy read_options on public.film_options for select to authenticated using (true);
create policy read_own on public.last_films for select to authenticated using ((select auth.uid()) = user_id);
create policy add_own on public.last_films for insert to authenticated with check ((select auth.uid()) = user_id);
create policy change_own on public.last_films for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
commit;
