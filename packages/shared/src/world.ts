import type { AreaId, CitizenId, MarkId, NpcId, PuzzleId, ToolId } from "./ids.js";
import { AREA_IDS } from "./ids.js";

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Point {
  x: number;
  y: number;
}

export type Side = "north" | "south" | "east" | "west";

export type Requirement =
  | { type: "always" }
  | { type: "flag"; flag: "visionSolved" | "coreSolved" }
  | { type: "tool"; tool: ToolId };

export interface Interactable {
  id: string;
  kind: "npc" | "terminal" | "pickup" | "craft" | "gate" | "door" | "book" | "citizen" | "simulator" | "mark" | "safe";
  x: number;
  y: number;
  label: string;
  npcId?: NpcId;
  citizenId?: CitizenId;
  markId?: MarkId;
  puzzleId?: PuzzleId;
  pickupId?: "yard_cache";
  to?: AreaId;
  requirement: Requirement;
}

export interface DoorLink {
  from: AreaId;
  to: AreaId;
  side: Side;
  requirement: Requirement;
  trigger: Point;
  arrive: Point;
}

export const ROOM_WIDTH = 960;
export const ROOM_HEIGHT = 540;
export const WALL = 32;

export const AREA_INFO: Record<AreaId, { name: string; blurb: string }> = {
  "cell-block": { name: "Cell Block A", blurb: "Intake and the vision terminal." },
  yard: { name: "The Yard", blurb: "Rumors, runners, and a training cache." },
  workshop: { name: "The Workshop", blurb: "Spend simulated POL on a tool." },
  "server-core": { name: "Server Core", blurb: "Order a transaction. Earn the cipher." },
  "outer-gate": { name: "Outer Gate", blurb: "Use both tools and leave the first ring." },
};

export const DOOR_LINKS: readonly DoorLink[] = [
  {
    from: "cell-block",
    to: "yard",
    side: "east",
    requirement: { type: "flag", flag: "visionSolved" },
    trigger: { x: 860, y: 270 },
    arrive: { x: 230, y: 270 },
  },
  {
    from: "yard",
    to: "cell-block",
    side: "west",
    requirement: { type: "always" },
    trigger: { x: 140, y: 270 },
    arrive: { x: 760, y: 270 },
  },
  {
    from: "yard",
    to: "workshop",
    side: "south",
    requirement: { type: "always" },
    trigger: { x: 480, y: 450 },
    arrive: { x: 480, y: 180 },
  },
  {
    from: "workshop",
    to: "yard",
    side: "north",
    requirement: { type: "always" },
    trigger: { x: 480, y: 90 },
    arrive: { x: 480, y: 350 },
  },
  {
    from: "workshop",
    to: "server-core",
    side: "east",
    requirement: { type: "tool", tool: "signal_key" },
    trigger: { x: 860, y: 270 },
    arrive: { x: 240, y: 270 },
  },
  {
    from: "server-core",
    to: "workshop",
    side: "west",
    requirement: { type: "always" },
    trigger: { x: 140, y: 270 },
    arrive: { x: 760, y: 250 },
  },
  {
    from: "server-core",
    to: "outer-gate",
    side: "east",
    requirement: { type: "flag", flag: "coreSolved" },
    trigger: { x: 860, y: 270 },
    arrive: { x: 240, y: 270 },
  },
  {
    from: "outer-gate",
    to: "server-core",
    side: "west",
    requirement: { type: "always" },
    trigger: { x: 140, y: 270 },
    arrive: { x: 750, y: 270 },
  },
];

const SCENERY: Record<AreaId, Interactable[]> = {
  "cell-block": [
    {
      id: "nova",
      kind: "npc",
      npcId: "nova",
      x: 400,
      y: 300,
      label: "Nova",
      requirement: { type: "always" },
    },
    {
      id: "vision-terminal",
      kind: "terminal",
      puzzleId: "vision-terminal",
      x: 700,
      y: 210,
      label: "Vision terminal",
      requirement: { type: "always" },
    },
    {
      id: "book-of-freedom",
      kind: "book",
      x: 560,
      y: 400,
      label: "Book of Freedom",
      requirement: { type: "always" },
    },
    {
      id: "software-safe",
      kind: "safe",
      x: 160,
      y: 200,
      label: "Software safe",
      requirement: { type: "always" },
    },
    {
      id: "mark-cell",
      kind: "mark",
      markId: "cell",
      x: 220,
      y: 470,
      label: "Freedom mark",
      requirement: { type: "always" },
    },
  ],
  yard: [
    {
      id: "rex",
      kind: "npc",
      npcId: "rex",
      x: 280,
      y: 200,
      label: "Rex",
      requirement: { type: "always" },
    },
    {
      id: "yard-cache",
      kind: "pickup",
      pickupId: "yard_cache",
      x: 740,
      y: 380,
      label: "Training cache",
      requirement: { type: "always" },
    },
    {
      id: "lina",
      kind: "citizen",
      citizenId: "lina",
      x: 480,
      y: 280,
      label: "Lina",
      requirement: { type: "always" },
    },
    {
      id: "mark-yard",
      kind: "mark",
      markId: "yard",
      x: 180,
      y: 420,
      label: "Freedom mark",
      requirement: { type: "always" },
    },
  ],
  workshop: [
    {
      id: "quill",
      kind: "npc",
      npcId: "quill",
      x: 240,
      y: 220,
      label: "Quill",
      requirement: { type: "always" },
    },
    {
      id: "workbench",
      kind: "craft",
      x: 700,
      y: 300,
      label: "Workbench",
      requirement: { type: "always" },
    },
    {
      id: "omar",
      kind: "citizen",
      citizenId: "omar",
      x: 480,
      y: 240,
      label: "Omar",
      requirement: { type: "always" },
    },
    {
      id: "joining-sim",
      kind: "simulator",
      x: 160,
      y: 420,
      label: "Journey simulator",
      requirement: { type: "always" },
    },
  ],
  "server-core": [
    {
      id: "bit",
      kind: "npc",
      npcId: "bit",
      x: 260,
      y: 210,
      label: "Bit",
      requirement: { type: "always" },
    },
    {
      id: "core-console",
      kind: "terminal",
      puzzleId: "core-sequence",
      x: 680,
      y: 320,
      label: "Core console",
      requirement: { type: "always" },
    },
    {
      id: "sable",
      kind: "citizen",
      citizenId: "sable",
      x: 460,
      y: 400,
      label: "Sable",
      requirement: { type: "always" },
    },
  ],
  "outer-gate": [
    {
      id: "warden",
      kind: "npc",
      npcId: "warden",
      x: 420,
      y: 200,
      label: "Warden hologram",
      requirement: { type: "always" },
    },
    {
      id: "gate-control",
      kind: "gate",
      x: 760,
      y: 270,
      label: "Outer gate",
      requirement: { type: "always" },
    },
    {
      id: "mark-gate",
      kind: "mark",
      markId: "gate",
      x: 300,
      y: 430,
      label: "Freedom mark",
      requirement: { type: "always" },
    },
  ],
};

export const MARK_AREA: Record<MarkId, AreaId> = {
  cell: "cell-block",
  yard: "yard",
  gate: "outer-gate",
};

const OBSTACLES: Record<AreaId, Rect[]> = {
  "cell-block": [{ x: 72, y: 80, w: 150, h: 80 }],
  yard: [
    { x: 520, y: 150, w: 100, h: 80 },
    { x: 700, y: 120, w: 60, h: 60 },
  ],
  workshop: [{ x: 400, y: 360, w: 140, h: 70 }],
  "server-core": [{ x: 455, y: 70, w: 70, h: 150 }],
  "outer-gate": [{ x: 560, y: 360, w: 70, h: 90 }],
};

export const START_POSITION: { areaId: AreaId; x: number; y: number } = {
  areaId: "cell-block",
  x: 220,
  y: 340,
};

export function isAreaId(value: string): value is AreaId {
  return (AREA_IDS as readonly string[]).includes(value);
}

export function areaName(areaId: AreaId): string {
  return AREA_INFO[areaId].name;
}

export function obstaclesFor(areaId: AreaId): readonly Rect[] {
  return OBSTACLES[areaId];
}

export function openSides(areaId: AreaId): Side[] {
  return DOOR_LINKS.filter((link) => link.from === areaId).map((link) => link.side);
}

export function wallsFor(areaId: AreaId): Rect[] {
  const open = new Set(openSides(areaId));
  const rects: Rect[] = [];
  const southY = ROOM_HEIGHT - WALL;
  const eastX = ROOM_WIDTH - WALL;

  if (open.has("north")) {
    rects.push({ x: 0, y: 0, w: 420, h: WALL });
    rects.push({ x: 540, y: 0, w: 420, h: WALL });
  } else {
    rects.push({ x: 0, y: 0, w: ROOM_WIDTH, h: WALL });
  }

  if (open.has("south")) {
    rects.push({ x: 0, y: southY, w: 420, h: WALL });
    rects.push({ x: 540, y: southY, w: 420, h: WALL });
  } else {
    rects.push({ x: 0, y: southY, w: ROOM_WIDTH, h: WALL });
  }

  if (open.has("west")) {
    rects.push({ x: 0, y: 0, w: WALL, h: 220 });
    rects.push({ x: 0, y: 340, w: WALL, h: 200 });
  } else {
    rects.push({ x: 0, y: 0, w: WALL, h: ROOM_HEIGHT });
  }

  if (open.has("east")) {
    rects.push({ x: eastX, y: 0, w: WALL, h: 220 });
    rects.push({ x: eastX, y: 340, w: WALL, h: 200 });
  } else {
    rects.push({ x: eastX, y: 0, w: WALL, h: ROOM_HEIGHT });
  }

  return rects;
}

export function interactablesFor(areaId: AreaId): Interactable[] {
  const doors: Interactable[] = DOOR_LINKS.filter((link) => link.from === areaId).map((link) => ({
    id: `door-${link.from}-${link.to}`,
    kind: "door",
    x: link.trigger.x,
    y: link.trigger.y,
    label: `Door to ${AREA_INFO[link.to].name}`,
    to: link.to,
    requirement: link.requirement,
  }));
  return [...SCENERY[areaId], ...doors];
}

export function findDoor(from: AreaId, to: AreaId): DoorLink | undefined {
  return DOOR_LINKS.find((link) => link.from === from && link.to === to);
}

export function findClosestInteractable(
  areaId: AreaId,
  x: number,
  y: number,
  maxDistance = 72,
  options?: { hideYardCache?: boolean; hideBook?: boolean; hideCitizens?: readonly CitizenId[]; hideMarks?: readonly MarkId[] },
): Interactable | null {
  let best: Interactable | null = null;
  let bestDistance = maxDistance;
  for (const item of interactablesFor(areaId)) {
    if (options?.hideYardCache && item.kind === "pickup") continue;
    if (options?.hideBook && item.kind === "book") continue;
    if (item.citizenId && options?.hideCitizens?.includes(item.citizenId)) continue;
    if (item.markId && options?.hideMarks?.includes(item.markId)) continue;
    const distance = Math.hypot(item.x - x, item.y - y);
    if (distance <= bestDistance) {
      best = item;
      bestDistance = distance;
    }
  }
  return best;
}

export function inflate(rect: Rect, amount: number): Rect {
  return {
    x: rect.x - amount,
    y: rect.y - amount,
    w: rect.w + amount * 2,
    h: rect.h + amount * 2,
  };
}

export function pointInRect(x: number, y: number, rect: Rect): boolean {
  return x >= rect.x && y >= rect.y && x <= rect.x + rect.w && y <= rect.y + rect.h;
}

export function pointBlocked(areaId: AreaId, x: number, y: number, radius = 16): boolean {
  return obstaclesFor(areaId).some((rect) => pointInRect(x, y, inflate(rect, radius)));
}

export function isWalkable(areaId: AreaId, x: number, y: number, radius = 16): boolean {
  if (
    x < WALL + radius ||
    y < WALL + radius ||
    x > ROOM_WIDTH - WALL - radius ||
    y > ROOM_HEIGHT - WALL - radius
  ) {
    return false;
  }
  return !pointBlocked(areaId, x, y, radius);
}

export function coversPoint(walls: readonly Rect[], x: number, y: number): boolean {
  return walls.some((wall) => pointInRect(x, y, wall));
}
