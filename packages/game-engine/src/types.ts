import type { AreaId, CitizenId, Intent, MarkId, NpcId, PrisonBreakSave, PuzzleId } from "@bfg/shared";

export type UiEvent =
  | { type: "dialogue"; npcId: NpcId }
  | { type: "puzzle"; puzzleId: PuzzleId }
  | { type: "craft" }
  | { type: "gate" }
  | { type: "book" }
  | { type: "safe" }
  | { type: "rescue"; citizenId: CitizenId }
  | { type: "simulator" }
  | { type: "mark"; markId: MarkId }
  | { type: "notice"; message: string };

export interface GameHooks {
  getState: () => PrisonBreakSave;
  onIntent: (intent: Intent) => void;
  onUi: (event: UiEvent) => void;
  onProximity: (label: string) => void;
  onPosition: (x: number, y: number) => void;
}

export type { AreaId };
