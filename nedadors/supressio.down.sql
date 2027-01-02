-- Desfà supressio.sql. El registre de suprimits NO s'esborra: sense ell, una còpia podria tornar dades que algú va demanar d'esborrar.
begin;
drop trigger suprimit_apunta on public.profiles;
drop function public.suprimits_que_hi_son(), public.suprimeix_nedador(text, text[]), public.apunta_suprimit(), public.empremta_clau(text);
commit;
