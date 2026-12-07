import { useState } from "react";
import type { CoreStepId, PrisonBreakSave, VisionAnswer } from "@bfg/shared";
import { CORE_STEP_CHOICES, POL, PUZZLE_HINTS, VISION_QUESTIONS, bookClue, gradeCore, rescueCount } from "@bfg/shared";
import { ghostButton, primaryButton } from "../styles";
import { playCue } from "./audio";

export function PuzzleDialog({
  puzzleId,
  save,
  error,
  onClose,
  onVision,
  onCore,
  onPractice,
}: {
  puzzleId: "vision-terminal" | "core-sequence";
  save: PrisonBreakSave;
  error: string | null;
  onClose: () => void;
  onVision: (answer: VisionAnswer) => void;
  onCore: (order: CoreStepId[]) => void;
  onPractice: (order: CoreStepId[]) => void;
}) {
  const [hint, setHint] = useState(false);
  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/55 p-3 sm:items-center" role="dialog" aria-modal="true">
      <div className="max-h-[90%] w-full max-w-xl overflow-auto rounded-2xl border border-white/10 bg-panel p-4">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg text-white">{puzzleId === "vision-terminal" ? "Vision terminal" : "Core console"}</h2>
          <button type="button" className={ghostButton} onClick={onClose}>
            Close
          </button>
        </div>
        {puzzleId === "vision-terminal" ? (
          <VisionForm error={error} onSubmit={onVision} />
        ) : (
          <CoreForm error={error} practice={save.flags.coreSolved} cleared={save.flags.practiceCleared} onSubmit={onCore} onPractice={onPractice} />
        )}
        {save.flags.bookFound && (
          <p className="mt-3 rounded-xl bg-black/40 p-3 text-sm text-sand">Book of Freedom: {bookClue(save)}</p>
        )}
        <button type="button" className="mt-3 text-sm text-sand" onClick={() => setHint((value) => !value)}>
          {hint ? "Hide hint" : "Show hint"}
        </button>
        {hint && <p className="mt-2 text-sm text-mist/80">{PUZZLE_HINTS[puzzleId]}</p>}
      </div>
    </div>
  );
}

function VisionForm({ error, onSubmit }: { error: string | null; onSubmit: (answer: VisionAnswer) => void }) {
  const [answer, setAnswer] = useState<Partial<VisionAnswer>>({});
  const ready = VISION_QUESTIONS.every((question) => answer[question.id]);
  return (
    <form
      className="mt-4 space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (!ready) return;
        onSubmit(answer as VisionAnswer);
      }}
    >
      <p className="text-sm text-mist/80">
        POL on the right is play money for this game. Answer these three questions, then press Submit.
      </p>
      {VISION_QUESTIONS.map((question, index) => (
        <fieldset key={question.id}>
          <legend className="text-sm text-white">
            {index + 1}. {question.prompt}
          </legend>
          <div className="mt-2 space-y-1">
            {question.options.map((option) => (
              <label key={option.id} className="flex gap-2 text-sm text-logo">
                <input
                  type="radio"
                  name={question.id}
                  value={option.id}
                  onChange={() => setAnswer((current) => ({ ...current, [question.id]: option.id }))}
                />
                {option.label}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      {error && <p className="text-sm text-magenta">{error}</p>}
      <button className={primaryButton} type="submit" disabled={!ready}>
        Submit
      </button>
    </form>
  );
}

function CoreForm({
  error,
  practice,
  cleared,
  onSubmit,
  onPractice,
}: {
  error: string | null;
  practice: boolean;
  cleared: boolean;
  onSubmit: (order: CoreStepId[]) => void;
  onPractice: (order: CoreStepId[]) => void;
}) {
  const [order, setOrder] = useState<CoreStepId[]>([]);
  const [note, setNote] = useState<string | null>(null);
  const remaining = CORE_STEP_CHOICES.filter((step) => !order.includes(step.id));
  return (
    <div className="mt-4">
      <p className="text-sm text-mist/80">
        {practice
          ? "The real lesson is already recorded. Practise the order again. A correct replay pays no POL."
          : "Tap the steps in the order a transaction actually happens."}
      </p>
      <ol className="mt-3 space-y-1 text-sm">
        {order.map((id, index) => (
          <li key={id}>
            {index + 1}. {CORE_STEP_CHOICES.find((step) => step.id === id)?.label}
          </li>
        ))}
      </ol>
      <div className="mt-3 flex flex-wrap gap-2">
        {remaining.map((step) => (
          <button key={step.id} type="button" className={ghostButton} onClick={() => setOrder((current) => [...current, step.id])}>
            {step.label}
          </button>
        ))}
      </div>
      {note && <p className="mt-3 text-sm text-sand">{note}</p>}
      {error && <p className="mt-3 text-sm text-magenta">{error}</p>}
      <div className="mt-4 flex gap-2">
        <button type="button" className={ghostButton} onClick={() => setOrder((current) => current.slice(0, -1))} disabled={order.length === 0}>
          Undo
        </button>
        <button
          type="button"
          className={primaryButton}
          disabled={order.length !== 4}
          onClick={() => {
            if (!practice) {
              onSubmit(order);
              return;
            }
            if (!gradeCore({ order })) {
              setNote("That order still fails. Create, then sign, then broadcast, then confirm.");
              playCue("failure");
              return;
            }
            setNote(cleared ? "Correct. This replay pays no POL." : "Correct. The first clear practice records an achievement and pays no POL.");
            onPractice(order);
          }}
        >
          {practice ? "Check practice" : "Submit order"}
        </button>
      </div>
    </div>
  );
}

export function CraftDialog({
  save,
  error,
  onClose,
  onConfirm,
}: {
  save: PrisonBreakSave;
  error: string | null;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const owned = save.tools.includes("signal_key");
  const affordable = save.wallet.balance >= POL.signalKey;
  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/55 p-3 sm:items-center" role="dialog" aria-modal="true">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-panel p-4">
        <h2 className="text-lg text-white">Workbench</h2>
        <p className="mt-2 text-sm text-mist/80">
          The Signal Key costs {POL.signalKey} simulated POL. You have {save.wallet.balance}. Once crafted, the server door pulses. This spend stays inside the game.
        </p>
        {error && <p className="mt-2 text-sm text-magenta">{error}</p>}
        <div className="mt-4 flex gap-2">
          <button type="button" className={ghostButton} onClick={onClose}>
            Close
          </button>
          <button type="button" className={primaryButton} disabled={owned || !affordable} onClick={onConfirm}>
            {owned ? "Already crafted" : "Craft Signal Key"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function GateDialog({
  save,
  error,
  onClose,
  onConfirm,
}: {
  save: PrisonBreakSave;
  error: string | null;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const ready = save.tools.includes("signal_key") && save.tools.includes("gate_cipher") && rescueCount(save) >= 2;
  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/55 p-3 sm:items-center" role="dialog" aria-modal="true">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-panel p-4">
        <h2 className="text-lg text-white">Outer gate</h2>
        <p className="mt-2 text-sm text-mist/80">
          The gate checks for a Signal Key, a Gate Cipher, and two freed citizens ({rescueCount(save)} of 2). The cipher lights this gate. It does not check a bank, a membership, or a marketplace account.
        </p>
        {error && <p className="mt-2 text-sm text-magenta">{error}</p>}
        <div className="mt-4 flex gap-2">
          <button type="button" className={ghostButton} onClick={onClose}>
            Close
          </button>
          <button type="button" className={primaryButton} disabled={!ready || save.flags.gateOpen} onClick={onConfirm}>
            Activate gate
          </button>
        </div>
      </div>
    </div>
  );
}

export function EscapeDialog({ save, onClose }: { save: PrisonBreakSave; onClose: () => void }) {
  const freed = [
    save.flags.rescuedLina ? "Lina" : "",
    save.flags.rescuedOmar ? "Omar" : "",
    save.flags.rescuedSable ? "Sable" : "",
  ].filter(Boolean);
  const principles = [
    ["Educate", "Learn what a wallet is for."],
    ["Empower", "Carry tools you understand."],
    ["Elevate", "Bring someone else out."],
    ["Earn", "Simulated POL stays in the game."],
    ["Excel", "Leave the first ring as a Visionary."],
  ];
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/75 p-4" role="dialog" aria-modal="true">
      <div className="max-h-[92%] w-full max-w-lg overflow-auto rounded-2xl border border-sand/40 bg-panel p-6">
        <img src="/branding/mark.jpg" alt="" className="mx-auto h-24 w-24 animate-rise rounded-xl object-cover" />
        <p className="mt-4 text-center text-xs uppercase tracking-[0.2em] text-sand">The first ring opens</p>
        <div className="relative mt-3 h-20 overflow-hidden rounded-xl bg-ink">
          {freed.map((name, index) => (
            <span
              key={name}
              className="absolute top-6 animate-depart text-sm text-sand"
              style={{ left: `${8 + index * 24}%`, animationDelay: `${index * 0.4}s` }}
            >
              {name} runs free
            </span>
          ))}
        </div>
        <h2 className="mt-4 text-3xl text-white">Level 1 — Visionary</h2>
        <p className="mt-2 text-sm text-mist/80">
          {freed.length} {freed.length === 1 ? "citizen is" : "citizens are"} leaving with you. This rank belongs to Breaking Free World. It is not a membership level, and the {save.wallet.balance} POL in your pack is simulated.
        </p>
        <dl className="mt-4 grid grid-cols-3 gap-2 text-center text-sm">
          <div className="rounded-xl bg-black/40 p-2">
            <dt className="text-xs uppercase text-mist/60">XP</dt>
            <dd className="text-lg text-white">{save.xp}</dd>
          </div>
          <div className="rounded-xl bg-black/40 p-2">
            <dt className="text-xs uppercase text-mist/60">Rescued</dt>
            <dd className="text-lg text-white">{freed.length}</dd>
          </div>
          <div className="rounded-xl bg-black/40 p-2">
            <dt className="text-xs uppercase text-mist/60">Tools</dt>
            <dd className="text-lg text-white">{save.tools.length}</dd>
          </div>
        </dl>
        <ul className="mt-4 space-y-1 text-sm text-mist/80">
          {save.tools.map((tool) => (
            <li key={tool}>{tool.split("_").join(" ")}</li>
          ))}
        </ul>
        <ul className="mt-4 space-y-2">
          {principles.map(([title, line], index) => (
            <li key={title} className="animate-rise rounded-xl bg-black/30 px-3 py-2 text-sm" style={{ animationDelay: `${index * 0.12}s` }}>
              <span className="text-cyan">{title}.</span> <span className="text-mist/80">{line}</span>
            </li>
          ))}
        </ul>
        {save.flags.powerOfTwo && (
          <p className="mt-4 rounded-xl bg-black/40 p-3 text-sm text-sand">
            Power of Two is unlocked. The Freedom Beacon marks that lesson. It is not a referral reward.
          </p>
        )}
        <div className="mt-4 rounded-xl border border-white/10 p-3">
          <p className="text-xs uppercase tracking-[0.16em] text-cyan">Chapter 2 preview</p>
          <p className="mt-1 text-white">Level 2 — Contributor</p>
          <p className="text-sm text-mist/70">The Open Ledger. The next ring is still reserved.</p>
        </div>
        <button type="button" className={`${primaryButton} mt-5`} onClick={onClose} autoFocus>
          Keep exploring
        </button>
      </div>
    </div>
  );
}
