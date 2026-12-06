import { describe, expect, it, vi } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CHRISTMAS_HUNT as hunt, HALLOWEEN_HUNT, THANKSGIVING_HUNT, seasonalBotsVisible, seasonalQuestState } from "@/lib/quests/seasonalBotHunts";
import { BOT_DIFFICULTIES, personalizedSeasonalBots } from "@/chess/bots/difficulties";
import { getBotProgression } from "@/chess/bots/progression";
import { GameSetup } from "@/chess/components/GameSetup";
import { Chess } from "chess.js";
import { seasonalReductionsFromGames, type HalloweenLossRecord } from "@/chess/bots/halloweenAdaptation";

describe("Christmas visitors", () => {
  it("offers five unlocked, increasingly capable opponents with real artwork", () => {
    expect(hunt.bots.map(bot => bot.rating)).toEqual([400, 550, 700, 850, 1000]);
    const unlocked = getBotProgression([]).unlockedBotIds;
    for (const bot of hunt.bots) {
      expect(unlocked).toContain(bot.id);
      expect(BOT_DIFFICULTIES.find(candidate => candidate.id === bot.id)?.estimatedRating).toBe(bot.rating);
      expect(existsSync(`public${bot.portrait}`)).toBe(true);
      expect(personalizedSeasonalBots({ [bot.id]: 25 }).find(candidate => candidate.id === bot.id)?.estimatedRating).toBe(bot.rating - 25);
    }
    expect(existsSync(`public${hunt.badge!.image}`)).toBe(true);
  });
  it("opens on December 7 and includes all of December 31 Pacific", () => {
    expect(seasonalBotsVisible(hunt, Date.parse(hunt.startsAt) - 1)).toBe(false);
    expect(seasonalBotsVisible(hunt, Date.parse(hunt.startsAt))).toBe(true);
    expect(seasonalQuestState(hunt, false, Date.parse(hunt.endsAt) - 1)).toBe("active");
    expect(seasonalBotsVisible(hunt, Date.parse(hunt.endsAt))).toBe(false);
    expect(seasonalQuestState(hunt, true, Date.parse(hunt.endsAt))).toBe("completed");
    expect(seasonalBotsVisible(HALLOWEEN_HUNT, Date.parse(hunt.startsAt))).toBe(false);
    expect(seasonalBotsVisible(THANKSGIVING_HUNT, Date.parse(hunt.startsAt))).toBe(false);
  });
  it("keeps the reward definition and release migration aligned", () => {
    const sql = readFileSync("supabase/migrations/20261207000000_christmas_bot_hunt.sql", "utf8");
    for (const value of [hunt.id, hunt.startsAt, hunt.endsAt, hunt.completionPrefix, hunt.badge!.id, ...hunt.bots.map(bot => bot.id)]) expect(sql).toContain(value);
    expect(hunt.reward).toBe(500);
  });
  it("makes genuine Christmas losses gentler but rejects quick, assisted, and duplicate losses", () => {
    const chess = new Chess();
    "e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7 Qb8+ Nxb8 Rd8#".split(" ").forEach(san => chess.move(san));
    const game: HalloweenLossRecord = { id: "christmas-loss", opponent_id: hunt.bots[0].id, player_color: "black", result: "loss", result_reason: "checkmate", initial_fen: new Chess().fen(), pgn: chess.pgn(), takeback_count: 0, hints_used: 0, started_at: "2026-12-07T10:00:00Z", completed_at: "2026-12-07T10:05:00Z", created_at: "2026-12-07T10:05:00Z" };
    expect(seasonalReductionsFromGames([game])).toEqual({ [game.opponent_id]: 25 });
    for (const invalid of [{ hints_used: 1 }, { takeback_count: 1 }, { result_reason: "resignation" }, { started_at: game.completed_at }, { created_at: hunt.endsAt }]) expect(seasonalReductionsFromGames([{ ...game, ...invalid }])).toEqual({});
    expect(seasonalReductionsFromGames([game, { ...game, id: "duplicate", created_at: "2026-12-07T10:10:00Z" }])).toEqual({ [game.opponent_id]: 25 });
  });
  it("shows Christmas opponents without rating labels and hides retired visitors", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-07T12:00:00+07:00"));
    try {
      const html = renderToStaticMarkup(createElement(GameSetup, { unlockedBotIds: getBotProgression([]).unlockedBotIds, onStart: () => {} }));
      expect(html).toContain("Christmas visitors");
      for (const bot of hunt.bots) expect(html).toContain(bot.name);
      expect(html).not.toContain("Thanksgiving visitors");
      expect(html).not.toContain("Halloween visitors");
      expect(html).not.toMatch(/~(?:400|550|700|850|1000)/);
    } finally { vi.useRealTimers(); }
  });
});
