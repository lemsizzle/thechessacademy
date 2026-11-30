import { describe, expect, it } from "vitest";
import { arenaConnectionError } from "@/chess/arena/connectionError";
describe("tournament connection feedback", () => {
  it("explains automatic recovery for browser timeouts and connection failures", () => {
    for (const error of [new DOMException("signal timed out", "TimeoutError"), new DOMException("aborted", "AbortError"), new TypeError("Failed to fetch")]) {
      expect(arenaConnectionError(error)).toBe("The tournament connection is slow. Reconnecting…");
    }
  });
  it("preserves actionable server errors", () => {
    expect(arenaConnectionError(new Error("Student log in required."))).toBe("Student log in required.");
  });
});
