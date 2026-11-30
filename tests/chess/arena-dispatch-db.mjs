import { PGlite } from '../../work/achievement-db-test/node_modules/@electric-sql/pglite/dist/index.js';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const db=new PGlite();
try {
 await db.exec(`create role service_role;create role anon;
 create table internal_arena_tournaments(id uuid primary key,experience_version int,pairings_paused boolean,ends_at timestamptz,status text,starts_at timestamptz);
 create table internal_arena_entries(id uuid default gen_random_uuid(),tournament_id uuid,student_id uuid,status text,queue_enabled boolean,current_game_id uuid,last_seen_at timestamptz,queue_entered_at timestamptz default now());
 create table checks(kind text,student_id uuid);
 create table test_config(ready boolean,match boolean);insert into test_config values(true,true);
 create function arena_student_ready(uuid,uuid) returns boolean language plpgsql as $$begin insert into public.checks values('ready',$2);return (select ready from public.test_config);end$$;
 create function match_internal_arena_student(uuid,uuid,text,text) returns jsonb language plpgsql as $$begin insert into public.checks values('human',$2);return jsonb_build_object('status',case when (select match from public.test_config) then 'matched' else 'waiting' end);end$$;
 create function match_internal_arena_bot(uuid,uuid,text,text) returns jsonb language plpgsql as $$begin insert into public.checks values('bot',$2);return '{"status":"matched"}';end$$;
 create function pair_arena_waiting_students(uuid) returns jsonb language sql as $$select '{}'::jsonb$$;
 revoke all on function pair_arena_waiting_students(uuid) from public;grant execute on function pair_arena_waiting_students(uuid) to service_role;
 insert into internal_arena_tournaments values('11111111-1111-4111-8111-111111111111',1,false,now()+interval '1 hour','active',now()-interval '1 minute');
 insert into internal_arena_entries(tournament_id,student_id,status,queue_enabled,last_seen_at,current_game_id) values
 ('11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222222','waiting',true,now(),null),
 ('11111111-1111-4111-8111-111111111111',gen_random_uuid(),'waiting',true,now()-interval '1 minute',null),
 ('11111111-1111-4111-8111-111111111111',gen_random_uuid(),'playing',true,now(),gen_random_uuid()),
 ('11111111-1111-4111-8111-111111111111',gen_random_uuid(),'waiting',false,now(),null),
 ('11111111-1111-4111-8111-111111111111',null,'waiting',true,now(),null);`);
 await db.exec(readFileSync('supabase/migrations/20261130190301_arena_dispatch_timeout_fix.sql','utf8'));
 const dispatch=()=>db.query("select pair_arena_waiting_students('11111111-1111-4111-8111-111111111111')");
 await dispatch();assert.deepEqual((await db.query('select kind from checks')).rows.map(x=>x.kind),['ready','human']);
 await db.exec('truncate checks;update test_config set match=false');await dispatch();assert.deepEqual((await db.query('select kind from checks')).rows.map(x=>x.kind),['ready','human','bot']);
 await db.exec('truncate checks;update test_config set ready=false');await dispatch();assert.deepEqual((await db.query('select kind from checks')).rows.map(x=>x.kind),['ready']);
 await db.exec("truncate checks;update internal_arena_tournaments set pairings_paused=true");await dispatch();assert.equal((await db.query('select * from checks')).rows.length,0);
 await db.exec("update internal_arena_tournaments set pairings_paused=false,ends_at=now()-interval '1 minute'");await dispatch();assert.equal((await db.query('select * from checks')).rows.length,0);
 assert.equal((await db.query("select has_function_privilege('anon','pair_arena_waiting_students(uuid)','execute') allowed")).rows[0].allowed,false);
 console.log('Arena SQL passed: fresh human only, bot fallback, readiness recheck, paused/finished no-op, privileges preserved.');
} finally { await db.close(); }
