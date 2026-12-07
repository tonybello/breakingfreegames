import type { RefObject } from "react";
import { Link } from "react-router-dom";
import type { PrisonBreakSave } from "@bfg/shared";
import { ACHIEVEMENTS, areaName, getActiveMission, rankLabel } from "@bfg/shared";

export function Hud({
  save,
  proximity,
  touch,
  saveStatus,
  positionRef,
  onBackpack,
  onHear,
}: {
  save: PrisonBreakSave;
  proximity: string;
  touch: boolean;
  saveStatus: string;
  positionRef: RefObject<HTMLSpanElement>;
  onBackpack: () => void;
  onHear: () => void;
}) {
  const mission = getActiveMission(save);
  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-3 text-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="max-w-[70%] rounded-xl bg-black/55 px-3 py-2">
          <div className="flex items-center gap-2">
            <p className="text-cyan">{mission.title}</p>
            <button type="button" className="pointer-events-auto rounded-full bg-cyan px-2 py-0.5 text-xs font-semibold text-ink" onClick={onHear}>
              Hear
            </button>
          </div>
          <p className="text-mist/80">{mission.objective}</p>
        </div>
        <div className="mr-16 flex flex-col items-end gap-2 sm:mr-20">
          <div className="rounded-xl bg-black/55 px-3 py-2 text-right">
            <p className="font-mono text-sand">{save.wallet.balance} POL</p>
            <p className="text-xs text-mist/80">{rankLabel(save)}</p>
          </div>
          <button type="button" className="pointer-events-auto rounded-full bg-sand px-3 py-1 text-sm font-semibold text-ink" onClick={onBackpack}>
            Backpack
          </button>
        </div>
      </div>
      <div className="flex items-end justify-between gap-3">
        <p className="rounded-full bg-black/55 px-3 py-1 text-xs text-mist/70">
          <span ref={positionRef}>
            {Math.round(save.x)}, {Math.round(save.y)}
          </span>
          {" · "}
          {saveStatus}
        </p>
        {proximity && (
          <p className="rounded-full bg-cyan px-3 py-1 font-semibold text-ink">
            {touch ? "Use" : "E"} — {proximity}
          </p>
        )}
      </div>
    </div>
  );
}

export function PhoneHud({
  save,
  proximity,
  soundOn,
  onBackpack,
  onHear,
  onToggleSound,
}: {
  save: PrisonBreakSave;
  proximity: string;
  soundOn: boolean;
  onBackpack: () => void;
  onHear: () => void;
  onToggleSound: () => void;
}) {
  const mission = getActiveMission(save);
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-10 bg-gradient-to-b from-black/75 to-transparent px-[max(0.75rem,env(safe-area-inset-left))] pb-3 pr-[max(0.75rem,env(safe-area-inset-right))] pt-[max(0.35rem,env(safe-area-inset-top))] text-xs">
      <div className="flex items-center gap-2">
        <p className="truncate font-semibold text-white">{areaName(save.areaId)}</p>
        <p className="truncate text-logo">{mission.title}</p>
        <button type="button" className="pointer-events-auto shrink-0 rounded-full bg-cyan px-2 py-0.5 font-semibold text-ink" onClick={onHear}>
          Hear
        </button>
        <span className="ml-auto shrink-0 font-mono text-sand">{save.wallet.balance} POL</span>
        <button type="button" className="pointer-events-auto shrink-0 rounded-full bg-sand px-2 py-0.5 font-semibold text-ink" onClick={onBackpack}>
          Bag
        </button>
        <button type="button" className="pointer-events-auto shrink-0 rounded-full border border-white/20 px-2 py-0.5 text-mist" onClick={onToggleSound}>
          {soundOn ? "Mute" : "Sound"}
        </button>
        <Link className="pointer-events-auto shrink-0 rounded-full border border-white/20 px-2 py-0.5 text-mist" to="/world">
          Map
        </Link>
      </div>
      {proximity && <p className="mx-auto mt-1 w-fit rounded-full bg-cyan px-3 py-0.5 font-semibold text-ink">Use — {proximity}</p>}
    </div>
  );
}

export function AchievementList({ save }: { save: PrisonBreakSave }) {
  return (
    <ul className="space-y-2">
      {(Object.keys(ACHIEVEMENTS) as (keyof typeof ACHIEVEMENTS)[]).map((id) => {
        const unlocked = save.achievements.includes(id);
        return (
          <li key={id} className={unlocked ? "text-mist" : "text-mist/40"}>
            <span className="block text-sm">{ACHIEVEMENTS[id].title}</span>
            <span className="block text-xs">{unlocked ? ACHIEVEMENTS[id].description : "Locked"}</span>
          </li>
        );
      })}
    </ul>
  );
}
