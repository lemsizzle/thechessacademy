import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createSeasonalTestDatabase } from '../fixtures/seasonal-db.mjs';
const db = await createSeasonalTestDatabase();
const student = '10000000-0000-4000-8000-000000000001';
const quest = 'christmas-2026-bot-quest', badge = 'e7261225-0000-4000-8000-000000000001';
const ids = ['gingerbread','elf','reindeer','snowman','santa'].map(id => 'christmas-2026-' + id);
async function win(bot, values = {}) {
  const row = {player_id:student,opponent_id:bot,opponent_type:'computer',result:'win',takeback_count:0,hints_used:0,initial_fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',moves:'[{"from":"e2","to":"e4"}]',started_at:'2026-12-07T10:00:00+07:00',completed_at:'2026-12-07T10:05:00+07:00',created_at:'2026-12-07T10:05:00+07:00',...values};
  const keys = Object.keys(row);
  await db.query(`insert into internal_chess_games(${keys.join(',')}) values(${keys.map((_, i) => '$' + (i + 1)).join(',')})`,Object.values(row));
}
async function progress() { return (await db.query('select seasonal_bot_hunt_progress($1,$2) p',[student,quest])).rows[0].p; }
try {
  // Reapplying seed cannot disable an active event or erase historical hunts.
  await db.exec(readFileSync('supabase/migrations/20261207000000_christmas_bot_hunt.sql','utf8'));
  assert.equal((await db.query('select count(*)::int n from seasonal_bot_hunts')).rows[0].n,2);
  assert.equal((await progress()).enabled,true);
  await db.query('insert into students(id) values($1)',[student]);
  await db.exec('set role service_role;');
  for (const values of [{hints_used:1},{takeback_count:1},{result:'loss'},{result:'draw'},{moves:'[]'},{initial_fen:'custom'},{started_at:'2026-12-06T10:00:00+07:00'},{created_at:'2027-01-01T00:00:00-08:00'},{completed_at:'2027-01-01T00:00:00-08:00'}]) await win(ids[0],values);
  assert.deepEqual((await progress()).defeatedBotIds,[]);
  for (const id of ids.slice(0,4)) await win(id);
  await win(ids[0]);
  assert.equal((await progress()).defeatedBotIds.length,4);
  assert.equal((await progress()).completed,false);
  await win(ids[4],{started_at:'2026-12-31T23:55:00-08:00',completed_at:'2026-12-31T23:59:59-08:00',created_at:'2026-12-31T23:59:59-08:00'});
  assert.equal((await progress()).completed,true);
  for (const id of ids) await win(id);
  assert.equal((await db.query('select total_xp from students where id=$1',[student])).rows[0].total_xp,500);
  assert.equal((await db.query('select academy_coins from student_wallets where student_id=$1',[student])).rows[0].academy_coins,500);
  assert.equal((await db.query('select count(*)::int n from student_badges where student_id=$1 and badge_id=$2',[student,badge])).rows[0].n,1);
  assert.equal((await db.query('select count(*)::int n from xp_events where student_id=$1',[student])).rows[0].n,1);
  assert.equal((await db.query("select count(*)::int n from quest_completion_events where quest_id<>'christmas-2026-bot-quest'")).rows[0].n,0);
  console.log('PASS Christmas SQL: eligible distinct wins, no assistance, deadline, automatic 500 XP + coins + badge, idempotency, preserved prior hunts.');
} finally { await db.close(); }
