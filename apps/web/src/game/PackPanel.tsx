import type { ToolId, UserProfile } from "@bfg/shared";
import { areaName, rankLabel } from "@bfg/shared";
import { AchievementList } from "./Hud";

const TOOL_NAMES: Record<ToolId, string> = {
  book_of_freedom: "Book of Freedom — gold ring on the next step",
  signal_key: "Signal Key — pulses the server door",
  gate_cipher: "Gate Cipher — lights the outer gate",
  freedom_beacon: "Freedom Beacon — pulses freedom marks",
};

export function PackPanel({ profile, onClose }: { profile: UserProfile; onClose?: () => void }) {
  const save = profile.save;
  const ledger = [...save.wallet.ledger].reverse();
  return (
    <div className="space-y-5 text-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xs uppercase tracking-[0.16em] text-cyan">Freedom backpack</h2>
          <p className="mt-1 text-mist/70">{areaName(save.areaId)} · {rankLabel(save)}</p>
        </div>
        {onClose && (
          <button type="button" className="text-sm text-mist/70" onClick={onClose}>
            Close
          </button>
        )}
      </div>
      <section>
        <p className="font-mono text-2xl text-sand">{save.wallet.balance} POL</p>
        <p className="text-mist/70">Simulated teaching balance. Asset {save.wallet.asset}. {save.xp} XP.</p>
        <dl className="mt-3 space-y-1 text-mist/70">
          <div className="flex justify-between gap-3"><dt>Real wallet</dt><dd>Not linked</dd></div>
          <div className="flex justify-between gap-3"><dt>Membership</dt><dd>Not linked</dd></div>
          <div className="flex justify-between gap-3"><dt>Marketplace</dt><dd>Not linked</dd></div>
        </dl>
      </section>
      <section>
        <h3 className="text-xs uppercase tracking-[0.16em] text-cyan">Tools</h3>
        <ul className="mt-2 space-y-1">
          {save.tools.length === 0 && <li className="text-mist/50">Empty.</li>}
          {save.tools.map((tool) => (
            <li key={tool}>{TOOL_NAMES[tool]}</li>
          ))}
        </ul>
        <p className="mt-2 text-mist/70">
          Book of Freedom: {save.flags.bookFound ? "In the backpack. Free, and not a purchase." : "Still in Cell Block A."}
        </p>
      </section>
      <section>
        <h3 className="text-xs uppercase tracking-[0.16em] text-cyan">Transaction history</h3>
        <ul className="mt-2 max-h-40 space-y-1 overflow-auto">
          {ledger.length === 0 && save.wallet.window.archivedCount === 0 && <li className="text-mist/50">No entries yet.</li>}
          {save.wallet.window.archivedCount > 0 && (
            <li className="text-mist/60">{save.wallet.window.archivedCount} earlier entries are stored with this save.</li>
          )}
          {ledger.map((entry) => (
            <li key={entry.id} className="flex justify-between gap-3">
              <span>{entry.reason}</span>
              <span className="font-mono">{entry.type === "earn" ? "+" : "−"}{entry.amount}</span>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h3 className="text-xs uppercase tracking-[0.16em] text-cyan">Achievements</h3>
        <div className="mt-2 max-h-48 overflow-auto">
          <AchievementList save={save} />
        </div>
      </section>
    </div>
  );
}
