-- Uses the existing seasonal completion trigger and XP-to-coins ledger.
-- Stage disabled; enable after the matching app/artwork deployment is ready.
insert into public.badges(id,name,description,category,tier,xp_value,unlock_requirement,visual_theme,art_image_url,final_image_url,generation_status)
values('e7261225-0000-4000-8000-000000000001','Jingle Bell Grandmaster',
 'Completed the 2026 Jingle Bell Bot Hunt. Five festive rivals, one very merry victory.',
 'Boss Achievements','A',0,
 'Beat all five Christmas bots without hints or takebacks by December 31, 2026 at 11:59 PM Pacific. Awarded with 500 XP and 500 coins; no extra badge XP.',
 'Golden snowflake medallion, red chess king, jingle bells, and holly.',
 '/badges/seasonal/jingle-bell-grandmaster.webp','/badges/seasonal/jingle-bell-grandmaster.webp','selected')
on conflict(id) do nothing;

insert into public.academy_quests(id,title,description,type,status,is_live,xp_reward,badge_reward_id,category,source,condition_type,time_window,required_count,approval_required,is_active,is_repeatable)
values('christmas-2026-bot-quest','Jingle Bell Bot Hunt',
 'Automatically active for every student. Beat Sir Crumbs-a-Lot, Elf Esteem, Sleighoncé, Blizzard of Blunders, and Santa Claws in Play without hints or takebacks by December 31, 2026 at 11:59 PM Pacific. Earn 500 XP, 500 coins, and the Jingle Bell Grandmaster badge once.',
 'boss','available',false,500,'e7261225-0000-4000-8000-000000000001','Seasonal','internal_games','manual','custom',5,false,false,false)
on conflict(id) do nothing;

insert into public.seasonal_bot_hunts(quest_id,starts_at,ends_at,bot_ids,completion_prefix,badge_id)
values('christmas-2026-bot-quest','2026-12-07T00:00:00+07:00','2027-01-01T00:00:00-08:00',
 array['christmas-2026-gingerbread','christmas-2026-elf','christmas-2026-reindeer','christmas-2026-snowman','christmas-2026-santa'],
 'seasonal:christmas-2026:','e7261225-0000-4000-8000-000000000001')
on conflict(quest_id) do nothing;
