# Christmas visitors — 2026

Five unlocked seasonal opponents: Sir Crumbs-a-Lot (400), Elf Esteem (550), Sleighoncé (700), Blizzard of Blunders (850), and Santa Claws (1000). Numbers calibrate the existing engine profiles and are not displayed on the cards or artwork. Funny character introductions appear when an opponent is selected.

Jingle Bell Bot Hunt follows the existing seasonal format: no activation, five distinct unassisted wins, 500 XP and 500 coins once, plus Jingle Bell Grandmaster (zero additional badge XP). The existing genuine-loss adaptation and farming safeguards apply. Previous holiday games, rewards, and badges remain intact.

Window: December 7, 2026 at midnight Bangkok through December 31, 2026 at 11:59 PM Pacific. Exclusive end: January 1, 2027 at 00:00 Pacific / 15:00 Bangkok. Visitors disappear at the deadline; completed history remains.

## Release

Apply only `supabase/migrations/20261207000000_christmas_bot_hunt.sql` after checking production migration history. It stages the quest disabled. Deploy the application and all six WebP assets, then enable:

```sql
update public.academy_quests
set is_active = true, is_live = true
where id = 'christmas-2026-bot-quest';
```

Check the authenticated seasonal-progress endpoint and five bot portraits plus the badge. Do not replay older migrations or alter previous quest records. No new tables, gameplay requests, polling, or engine worker are added.

## Verification

`tests/quests/christmas.test.ts` checks strength, assets, dates, unlocks, rendering, and loss safeguards. `node tests/quests/verify-christmas-db.mjs` checks actual reward SQL in isolated Postgres, including hints/takebacks, repeated wins, deadlines, idempotency, and preserved holiday definitions. The existing Thanksgiving SQL checks remain applicable.

Artwork was generated with the built-in image generator; prompts are recorded in `docs/christmas-art-prompts.json`. Final portraits live in `public/bots/christmas/`, with the badge in `public/badges/seasonal/jingle-bell-grandmaster.webp`.
