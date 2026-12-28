-- Parts de producció que no són a nedadors/supabase.sql (migració «exercicis» del 2026-12-20),
-- reconstruïdes a partir de la còpia del 2026-12-21. I treu el que supabase.sql té però producció no.
drop function if exists public.coach_reset_password(uuid, text);
drop function if exists public.coach_delete_user(uuid);
drop policy if exists "notes: esborrar" on public.anon_notes;
create table if not exists public.exercises (
  id bigint generated always as identity primary key,
  cat text not null check (cat in ('mobilitat','estiraments','forca')),
  level text not null default 'tots' check (level in ('tots','petits','grans')),
  title text not null check (char_length(title) <= 80),
  steps text not null default '' check (char_length(steps) <= 3000),
  dose text check (char_length(dose) <= 200),
  water text check (char_length(water) <= 600),
  caution text check (char_length(caution) <= 400),
  video_url text check (char_length(video_url) <= 400),
  video_path text check (char_length(video_path) <= 300),
  sort int not null default 100,
  created_at timestamptz not null default now()
);
alter table public.exercises enable row level security;
insert into storage.buckets (id, name, public) values ('exercicis','exercicis',false) on conflict do nothing;
-- Permisos comprovats a producció el 2026-12-28.
create policy "exercicis: llegir" on public.exercises for select to authenticated using (true);
create policy "exercicis: entrenadors creen" on public.exercises for insert to authenticated with check (public.is_coach());
create policy "exercicis: entrenadors editen" on public.exercises for update to authenticated using (public.is_coach()) with check (public.is_coach());
create policy "videos exercicis: llegir" on storage.objects for select to authenticated using (bucket_id = 'exercicis');
create policy "videos exercicis: pujar" on storage.objects for insert to authenticated with check (bucket_id = 'exercicis' and public.is_coach());
