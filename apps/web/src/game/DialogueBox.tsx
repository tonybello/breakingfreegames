import { useEffect } from "react";
import type { NpcId } from "@bfg/shared";
import { DIALOGUE } from "@bfg/shared";
import { primaryButton } from "../styles";
import { speakInstruction } from "./audio";

export function DialogueBox({
  npcId,
  lines,
  index,
  onNext,
}: {
  npcId: NpcId;
  lines: readonly string[];
  index: number;
  onNext: () => void;
}) {
  const script = DIALOGUE[npcId];
  const line = lines[Math.min(index, lines.length - 1)] ?? "";
  const last = index >= lines.length - 1;
  useEffect(() => {
    speakInstruction(`${script.name}. ${line}`);
  }, [script.name, line]);
  return (
    <div className="absolute inset-x-3 bottom-3 rounded-2xl border border-cyan/30 bg-ink/95 p-4" role="dialog" aria-modal="true">
      <p className="text-sm text-cyan">
        {script.name} · {script.role}
      </p>
      <p className="mt-2 text-mist">{line}</p>
      <button type="button" className={`${primaryButton} mt-4`} onClick={onNext} autoFocus>
        {last ? "Close" : "Next"}
      </button>
    </div>
  );
}
