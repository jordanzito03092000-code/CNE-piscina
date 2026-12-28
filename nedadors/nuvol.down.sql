-- Desfà nuvol.sql. ATENCIÓ: esborra les fitxes sincronitzades del servidor; cada mòbil conserva les seves.
begin;
drop trigger sync_cleanup on public.profiles;
drop function public.sync_cleanup(), public.sync_push(text, text, jsonb, int), public.sync_pull(timestamptz);
drop table public.sync_docs;
commit;
