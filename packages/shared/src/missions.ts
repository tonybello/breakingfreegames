import { rescueCount } from "./citizens.js";
import type { AreaId } from "./ids.js";
import type { PrisonBreakSave } from "./profile.js";
import { areaName, DOOR_LINKS, interactablesFor } from "./world.js";

export type MissionId =
  | "wake-up"
  | "book"
  | "vision"
  | "software-safe"
  | "training-cache"
  | "power-of-two"
  | "signal-key"
  | "core-cipher"
  | "outer-gate"
  | "visionary";

export interface Mission {
  id: MissionId;
  title: string;
  objective: string;
  areaId: AreaId;
}

const MISSIONS: Record<MissionId, Mission> = {
  "wake-up": {
    id: "wake-up",
    title: "Wake up",
    objective: "Find Nova in Cell Block A and hear how this prison works.",
    areaId: "cell-block",
  },
  book: {
    id: "book",
    title: "Book of Freedom",
    objective: "Pick up the free book in this cell. It holds clues and does not cost anything.",
    areaId: "cell-block",
  },
  vision: {
    id: "vision",
    title: "See the system",
    objective: "Answer the vision terminal. The yard door opens when the lesson lands.",
    areaId: "cell-block",
  },
  "software-safe": {
    id: "software-safe",
    title: "Software safe",
    objective:
      "Copy the fictional private key into the software safe. Anyone who gets a private key controls that wallet. Also copy the wallet address. The address is the part you can share.",
    areaId: "cell-block",
  },
  "training-cache": {
    id: "training-cache",
    title: "Training drop",
    objective: "Collect the yard cache. It pays simulated POL once, and only inside this game.",
    areaId: "yard",
  },
  "power-of-two": {
    id: "power-of-two",
    title: "The Power of Two",
    objective: "Free two citizens. Lina is in the yard, Omar is in the workshop, and Sable is in the server core.",
    areaId: "yard",
  },
  "signal-key": {
    id: "signal-key",
    title: "Forge the Signal Key",
    objective: "Speak with Quill, then craft a Signal Key for 25 simulated POL.",
    areaId: "workshop",
  },
  "core-cipher": {
    id: "core-cipher",
    title: "Core cipher",
    objective: "Speak with Bit, then arrange the four steps of a transaction.",
    areaId: "server-core",
  },
  "outer-gate": {
    id: "outer-gate",
    title: "Break the gate",
    objective: "Carry the Signal Key and the Gate Cipher to the outer gate and activate it.",
    areaId: "outer-gate",
  },
  visionary: {
    id: "visionary",
    title: "Level 1 — Visionary",
    objective: "The Book of Freedom and at least 12 simulated POL earned this rank. It is not a membership level.",
    areaId: "outer-gate",
  },
};

export function getActiveMission(save: PrisonBreakSave): Mission {
  if (!save.flags.talkedToNova) return MISSIONS["wake-up"];
  if (!save.flags.bookFound && !save.flags.visionSolved) return MISSIONS.book;
  if (!save.flags.visionSolved) return MISSIONS.vision;
  if (!save.flags.walletSecured && !save.flags.gateOpen) return MISSIONS["software-safe"];
  if (!save.flags.yardCache) return MISSIONS["training-cache"];
  if (rescueCount(save) < 2) return MISSIONS["power-of-two"];
  if (!save.tools.includes("signal_key")) return MISSIONS["signal-key"];
  if (!save.flags.coreSolved) return MISSIONS["core-cipher"];
  if (!save.flags.gateOpen) return MISSIONS["outer-gate"];
  return MISSIONS.visionary;
}

export function rankLabel(save: PrisonBreakSave): string {
  if (save.educationalLevel === 1) return "Level 1 — Visionary";
  if (save.xp >= 80) return "Initiate";
  return "Intake";
}

export function locationLabel(save: PrisonBreakSave): string {
  return areaName(save.areaId);
}

const ROOM_CHAIN: AreaId[] = ["cell-block", "yard", "workshop", "server-core", "outer-gate"];

function pointOf(areaId: AreaId, id: string): { areaId: AreaId; x: number; y: number } | null {
  const item = interactablesFor(areaId).find((entry) => entry.id === id);
  return item ? { areaId, x: item.x, y: item.y } : null;
}

function missionSpot(save: PrisonBreakSave, id: MissionId): { areaId: AreaId; x: number; y: number } | null {
  if (id === "wake-up") return pointOf("cell-block", "nova");
  if (id === "book") return pointOf("cell-block", "book-of-freedom");
  if (id === "vision") return pointOf("cell-block", "vision-terminal");
  if (id === "software-safe") return pointOf("cell-block", "software-safe");
  if (id === "training-cache") return pointOf("yard", "yard-cache");
  if (id === "signal-key") return pointOf("workshop", "workbench");
  if (id === "core-cipher") return pointOf("server-core", "core-console");
  if (id === "outer-gate") return pointOf("outer-gate", "gate-control");
  if (id !== "power-of-two") return null;
  const options = [
    save.flags.rescuedLina ? null : pointOf("yard", "lina"),
    save.flags.rescuedOmar ? null : pointOf("workshop", "omar"),
    save.flags.rescuedSable ? null : pointOf("server-core", "sable"),
  ].filter((spot) => spot !== null);
  return options.find((spot) => spot.areaId === save.areaId) ?? options[0] ?? null;
}

/** Gold ring drawn once the free book is in the backpack. It points at the next step, or the door toward it. */
export function guideTarget(save: PrisonBreakSave): { x: number; y: number } | null {
  if (!save.flags.bookFound || save.flags.gateOpen) return null;
  const spot = missionSpot(save, getActiveMission(save).id);
  if (!spot) return null;
  if (spot.areaId === save.areaId) return { x: spot.x, y: spot.y };
  const from = ROOM_CHAIN.indexOf(save.areaId);
  const to = ROOM_CHAIN.indexOf(spot.areaId);
  if (from < 0 || to < 0 || from === to) return null;
  const step = ROOM_CHAIN[from + (to > from ? 1 : -1)];
  const door = DOOR_LINKS.find((link) => link.from === save.areaId && link.to === step);
  return door ? { x: door.trigger.x, y: door.trigger.y } : null;
}
