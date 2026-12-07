import { useEffect, useState } from "react";
import { CITIZENS, LINA_PATH, OMAR_PARTS, type CitizenId, type OmarPart, type RescueAnswer, type SableCable } from "@bfg/shared";
import { ghostButton, primaryButton } from "../styles";
import { playCue, speakInstruction } from "./audio";

export function RescueDialog({
  citizenId,
  error,
  onClose,
  onSubmit,
}: {
  citizenId: CitizenId;
  error: string | null;
  onClose: () => void;
  onSubmit: (answer: RescueAnswer) => void;
}) {
  const citizen = CITIZENS[citizenId];
  const [line, setLine] = useState(0);
  const talking = line < citizen.lines.length;
  useEffect(() => {
    if (!talking) return;
    speakInstruction(`${citizen.name}. ${citizen.lines[line] ?? ""}`);
  }, [citizen.name, citizen.lines, line, talking]);
  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/55 p-3 sm:items-center" role="dialog" aria-modal="true">
      <div className="max-h-[90%] w-full max-w-lg overflow-auto rounded-2xl border border-white/10 bg-panel p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-cyan">{citizen.role}</p>
            <h2 className="text-xl text-white">{citizen.name}</h2>
          </div>
          <button type="button" className={ghostButton} onClick={onClose}>
            Close
          </button>
        </div>
        {talking ? (
          <>
            <p className="mt-4 text-sm leading-6 text-mist">{citizen.lines[line]}</p>
            <button type="button" className={`${primaryButton} mt-4`} onClick={() => setLine((current) => current + 1)}>
              {line === citizen.lines.length - 1 ? "Help them" : "Next"}
            </button>
          </>
        ) : (
          <div className={error ? "animate-shake" : ""}>
            {citizenId === "lina" && <LinaPath error={error} onSubmit={(tiles) => onSubmit({ citizenId: "lina", tiles })} />}
            {citizenId === "omar" && <OmarLamp error={error} onSubmit={(parts) => onSubmit({ citizenId: "omar", parts })} />}
            {citizenId === "sable" && <SableCables error={error} onSubmit={(cable) => onSubmit({ citizenId: "sable", cable })} />}
          </div>
        )}
      </div>
    </div>
  );
}

function LinaPath({ error, onSubmit }: { error: string | null; onSubmit: (tiles: number[]) => void }) {
  const [path, setPath] = useState<number[]>([]);
  const [alarm, setAlarm] = useState<number | null>(null);
  const numbers = new Map<number, number>(LINA_PATH.map((tile, index) => [tile, index + 1]));
  return (
    <div className="mt-4">
      <p className="text-sm text-mist/80">Lina watches the floor. Tap the numbered footprints in order. A red tile makes her flinch.</p>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {Array.from({ length: 9 }, (_, tile) => {
          const step = numbers.get(tile);
          const chosen = path.indexOf(tile);
          return (
            <button
              key={tile}
              type="button"
              className={`h-16 rounded-xl border text-sm font-semibold transition ${alarm === tile ? "animate-shake" : ""} ${
                chosen >= 0 ? "border-sand bg-sand/20 text-sand" : step ? "border-cyan/50 bg-cyan/15 text-cyan" : "border-magenta/40 bg-magenta/10 text-magenta"
              }`}
              onClick={() => {
                if (!step) playCue("failure");
                setAlarm(step ? null : tile);
                setPath((current) => [...current, tile].slice(0, 4));
              }}
            >
              {step ? `Footprint ${step}` : "Alarm"}
              {chosen >= 0 ? ` · ${chosen + 1}` : ""}
            </button>
          );
        })}
      </div>
      {error && <p className="mt-3 text-sm text-magenta">Lina pulls her foot back. {error}</p>}
      <div className="mt-4 flex gap-2">
        <button type="button" className={ghostButton} onClick={() => setPath([])}>
          Reset
        </button>
        <button type="button" className={primaryButton} disabled={path.length !== 4} onClick={() => onSubmit(path)}>
          Walk the path
        </button>
      </div>
    </div>
  );
}

function OmarLamp({ error, onSubmit }: { error: string | null; onSubmit: (parts: OmarPart[]) => void }) {
  const [parts, setParts] = useState<OmarPart[]>([]);
  const labels: Record<OmarPart, string> = { frame: "Frame", lens: "Lens", switch: "Switch" };
  return (
    <div className="mt-4">
      <p className="text-sm text-mist/80">Omar holds the pieces out. Fit the frame, then the lens, then the switch.</p>
      <div className="mx-auto mt-4 flex h-28 w-20 flex-col items-center justify-end rounded-t-full border-2 border-sand/70 bg-ink">
        <div className={`mb-3 h-8 w-8 rounded-full ${parts.includes("lens") ? "bg-sand shadow-[0_0_16px_#f5c16c]" : "bg-white/10"}`} />
        <div className={`mb-3 h-2 w-8 rounded ${parts.includes("switch") ? "bg-cyan" : "bg-white/10"}`} />
      </div>
      <p className="mt-2 text-center text-xs text-mist/60">{parts.includes("frame") ? "Frame is set." : "The frame is still empty."}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {OMAR_PARTS.map((part) => (
          <button key={part} type="button" className={ghostButton} disabled={parts.includes(part)} onClick={() => setParts((current) => [...current, part])}>
            {labels[part]}
          </button>
        ))}
      </div>
      {error && <p className="mt-3 text-sm text-magenta">Omar shakes his head. {error}</p>}
      <div className="mt-4 flex gap-2">
        <button type="button" className={ghostButton} onClick={() => setParts((current) => current.slice(0, -1))} disabled={parts.length === 0}>
          Undo
        </button>
        <button type="button" className={primaryButton} disabled={parts.length !== 3} onClick={() => onSubmit(parts)}>
          Light the lamp
        </button>
      </div>
    </div>
  );
}

function SableCables({ error, onSubmit }: { error: string | null; onSubmit: (cable: SableCable) => void }) {
  const cables: { id: SableCable; label: string; className: string }[] = [
    { id: "signed", label: "Waits for her signature", className: "bg-cyan" },
    { id: "auto", label: "Spends without asking", className: "bg-magenta" },
    { id: "idle", label: "Only shows a balance", className: "bg-sand" },
  ];
  return (
    <div className="mt-4">
      <p className="text-sm text-mist/80">Sable points at the rack. Cut the cable that spends without a signature.</p>
      <div className="mt-4 flex items-end justify-around gap-3">
        {cables.map((cable) => (
          <button key={cable.id} type="button" className="flex w-24 flex-col items-center gap-2 text-xs text-mist" onClick={() => onSubmit(cable.id)}>
            <span className={`h-28 w-3 origin-top animate-sway rounded-full ${cable.className}`} />
            {cable.label}
          </button>
        ))}
      </div>
      {error && <p className="mt-3 text-sm text-magenta">Sable catches your hand. {error}</p>}
    </div>
  );
}
