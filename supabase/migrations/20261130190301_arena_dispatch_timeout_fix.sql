-- Repeated lobby/presence requests must not queue behind another dispatcher.
-- Keep the existing tournament lock and pairing rules; skip redundant work.
create or replace function public.pair_arena_waiting_students(p_tournament_id uuid) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare t public.internal_arena_tournaments%rowtype; e record; result jsonb; code text; attempt integer;
begin
 select * into t from public.internal_arena_tournaments where id=p_tournament_id for update skip locked;
 if not found or t.experience_version<>1 or t.pairings_paused or t.ends_at<=now()
   or t.status not in ('scheduled','active') or t.starts_at>now() then return '{}'::jsonb; end if;
 update public.internal_arena_tournaments set status='active' where id=t.id and status='scheduled';
 -- These cheap predicates also make arena_ready_queue_idx usable. The full
 -- readiness check still runs below, immediately before attempting each match.
 for e in select student_id from public.internal_arena_entries
   where tournament_id=t.id and student_id is not null
     and status='waiting' and queue_enabled and current_game_id is null
     and last_seen_at>=statement_timestamp()-interval '20 seconds'
   order by queue_entered_at,id limit 100
 loop
   if not public.arena_student_ready(t.id,e.student_id) then continue; end if;
   for attempt in 1..8 loop
     begin
       code:=upper(substr(replace(gen_random_uuid()::text,'-',''),1,4));
       result:=public.match_internal_arena_student(t.id,e.student_id,code,'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
       if result->>'status'<>'matched' then
         result:=public.match_internal_arena_bot(t.id,e.student_id,code,'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
       end if;
       exit;
     exception when unique_violation then
       if attempt=8 then raise; end if;
     end;
   end loop;
 end loop;
 return '{}'::jsonb;
end;
$$;
