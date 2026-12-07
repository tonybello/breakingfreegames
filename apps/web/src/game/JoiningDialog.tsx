import { JOINING_COPY, JOINING_PEOPLE, type JoiningPick, type PrisonBreakSave } from "@bfg/shared";
import { ghostButton, primaryButton } from "../styles";

export function JoiningDialog({
  save,
  error,
  onClose,
  onPick,
}: {
  save: PrisonBreakSave;
  error: string | null;
  onClose: () => void;
  onPick: (pick: JoiningPick) => void;
}) {
  const stage = save.joiningSim.stage;
  const body = stage === "idle" ? JOINING_COPY.idle : stage === "gifted" ? JOINING_COPY.gifted : stage === "switched" ? JOINING_COPY.switched : JOINING_COPY.complete;
  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/55 p-3 sm:items-center" role="dialog" aria-modal="true">
      <div className="max-h-[90%] w-full max-w-lg overflow-auto rounded-2xl border border-sand/30 bg-panel p-4">
        <p className="text-xs uppercase tracking-[0.16em] text-sand">Joining journey simulator</p>
        <h2 className="mt-1 text-xl text-white">A fictional training story</h2>
        <p className="mt-3 rounded-xl bg-magenta/15 p-3 text-sm text-mist">{JOINING_COPY.banner}</p>
        <p className="mt-4 text-sm leading-6 text-mist/85">{body}</p>
        {stage === "idle" && (
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {JOINING_PEOPLE.map((person) => (
              <button key={person.id} type="button" className="rounded-xl border border-white/10 p-3 text-left" onClick={() => onPick(person.id)}>
                <span className="block text-white">{person.name}</span>
                <span className="mt-1 block text-sm text-mist/75">{person.note}</span>
                <span className="mt-2 block text-xs uppercase tracking-wide text-sand">Choose as qualifying member</span>
              </button>
            ))}
          </div>
        )}
        <dl className="mt-4 space-y-1 text-sm">
          <div className="flex justify-between gap-3">
            <dt>Nia's story balance</dt>
            <dd className="font-mono text-sand">{save.joiningSim.newcomerPol} story POL</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt>Your simulated wallet</dt>
            <dd className="font-mono">{save.wallet.balance} POL</dd>
          </div>
        </dl>
        <p className="mt-3 text-xs text-mist/60">The story balance is not your balance. This screen cannot buy a book, transfer cryptocurrency, pay a commission, or activate a membership.</p>
        {error && <p className="mt-3 text-sm text-magenta">{error}</p>}
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className={ghostButton} onClick={onClose}>
            Close
          </button>
          {stage === "gifted" && (
            <button type="button" className={primaryButton} onClick={() => onPick("activation")}>
              Nia turns the Join Switch
            </button>
          )}
          {stage === "switched" && (
            <>
              <button type="button" className={ghostButton} onClick={() => onPick("purchase")}>
                The book purchase finishes it
              </button>
              <button type="button" className={primaryButton} onClick={() => onPick("activation")}>
                The Join Switch finishes it
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
