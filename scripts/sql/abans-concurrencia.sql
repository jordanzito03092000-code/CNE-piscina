-- Dades que ja hi havia abans de concurrencia.sql. Han de quedar iguals en aplicar-la i en desfer-la.
insert into public.swimmer_goals(swimmer_key,kind,title,steps,status) values('previ','proces','Previ','[{"t":"Un","n":"si","nd":"2026-12-01"},{"t":"Dos","e":true,"ed":"2026-12-02"}]','actiu'),('previ','proces','Amb false','[{"t":"Un","n":"mig","nd":"2026-12-01","e":false,"ed":"2026-12-03"},{"t":"Dos","e":true,"ed":"2026-12-02"}]','actiu'),('previ','proces','Sense passos','[]','arxivat');
insert into public.event_prefs(swimmer_key,ev,prefs) values('previ','antiga','{"100|Lliure":"v"}');
