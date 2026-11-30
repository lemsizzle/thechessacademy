// Exercises the real queue hook with isolated responses; never contacts accounts.
import { createRoot } from "react-dom/client";
import { useArenaQueue } from "../../chess/hooks/useArenaQueue";
let offline = false, matched = false;
window.fetch = async (_url, options) => {
  if (offline) throw new DOMException("signal timed out", "TimeoutError");
  const action = JSON.parse(options.body).action;
  return Response.json({ queue: { status: matched ? "matched" : action === "pause" ? "joined" : "waiting", gameId: matched ? "22222222-2222-4222-8222-222222222222" : null,
    queueEnabled: action !== "pause", tournamentStatus: "active", finalizing: false, pairingsPaused: false, serverTime: new Date().toISOString() } });
};
function Fixture() {
  const { queue, pending, error, update } = useArenaQueue("11111111-1111-4111-8111-111111111111");
  return <section className="space-y-4 p-4 text-white"><h1 className="text-xl font-black">Tournament connection check</h1>
    <p role="status">{queue?.status ?? "Connecting"}</p>{error && <p role="alert">{error}</p>}
    <div className="flex flex-wrap gap-3">{[
      ["Simulate slow connection", () => { offline = true; void update(); }],
      ["Reconnect", () => { offline = false; void update(); }],
      ["Pause queue", () => void update("pause")],
      ["Join queue", () => void update("join")],
      ["Match next game", () => { matched = true; void update(); }]
    ].map(([label, action]) => <button key={label} className="rounded border p-3" disabled={pending} onClick={action}>{label}</button>)}</div>
  </section>;
}
createRoot(document.getElementById("root")).render(<Fixture />);
