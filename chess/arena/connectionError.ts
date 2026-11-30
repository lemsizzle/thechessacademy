export function arenaConnectionError(cause: unknown) {
  if (cause instanceof Error && (cause.name === "TimeoutError" || cause.name === "AbortError" || cause instanceof TypeError)) {
    return "The tournament connection is slow. Reconnecting…";
  }
  return cause instanceof Error ? cause.message : "Reconnecting to the Arena…";
}
