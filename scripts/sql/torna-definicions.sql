-- Només després de concurrencia.down.sql, si s'ha perdut una funció, una política o un permís d'abans. Torna les definicions desades a la còpia, que OBREN l'escriptura directa.
-- Amb la migració aplicada s'hi nega: reobriria els permisos que la migració tanca. Aleshores, les definicions bones són les del repositori.
begin;
do $$ declare x text; begin if to_regclass('copia.defs') is null then raise exception 'FALTA_LA_COPIA'; end if; if exists (select 1 from pg_trigger where tgname = 'goal_guarda') then raise exception 'MIGRACIO_APLICADA'; end if;
  for x in select s from copia.defs order by o, s loop execute x; end loop; end $$;
commit;
