import type { RescueAnswer } from "./citizens.js";
import { JOINING_PICKS, OMAR_PARTS, SABLE_CABLES } from "./citizens.js";
import type { JoiningPick } from "./citizens.js";
import type { AreaId, MarkId, NpcId, PuzzleId, ToolId } from "./ids.js";
import { AREA_IDS, CITIZEN_IDS, MARK_IDS, NPC_IDS, PUZZLE_IDS } from "./ids.js";
import type { CoreAnswer, VisionAnswer } from "./puzzles.js";
import { isCoreStepList } from "./puzzles.js";

export type Intent =
  | { type: "talk"; npcId: NpcId }
  | { type: "submit_puzzle"; puzzleId: "vision-terminal"; answer: VisionAnswer }
  | { type: "submit_puzzle"; puzzleId: "core-sequence"; answer: CoreAnswer }
  | { type: "collect"; pickupId: "yard_cache" }
  | { type: "craft"; toolId: "signal_key" }
  | { type: "take_book" }
  | { type: "secure_wallet"; privateKey: string; address: string }
  | { type: "rescue"; answer: RescueAnswer }
  | { type: "advance_joining_sim"; pick?: JoiningPick }
  | { type: "find_mark"; markId: MarkId }
  | { type: "practice_round"; answer: CoreAnswer }
  | { type: "activate_gate" }
  | { type: "travel"; to: AreaId }
  | { type: "sync_position"; areaId: AreaId; x: number; y: number };

const VISION_CUSTODY = ["password", "secret", "inmate-id"] as const;
const VISION_CONTROL = ["authorized", "any-npc", "marketplace"] as const;
const VISION_NATURE = ["real", "simulated", "membership"] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function includes<T extends string>(list: readonly T[], value: unknown): value is T {
  return typeof value === "string" && (list as readonly string[]).includes(value);
}

export function parseIntent(input: unknown): { ok: true; intent: Intent } | { ok: false; error: string } {
  if (!isRecord(input) || typeof input.type !== "string") {
    return { ok: false, error: "That action is not part of this game." };
  }

  switch (input.type) {
    case "talk":
      if (!includes(NPC_IDS, input.npcId)) return { ok: false, error: "Unknown person." };
      return { ok: true, intent: { type: "talk", npcId: input.npcId } };
    case "submit_puzzle":
      return parsePuzzle(input);
    case "collect":
      if (input.pickupId !== "yard_cache") return { ok: false, error: "Unknown cache." };
      return { ok: true, intent: { type: "collect", pickupId: "yard_cache" } };
    case "craft":
      if (input.toolId !== "signal_key") return { ok: false, error: "That tool cannot be crafted." };
      return { ok: true, intent: { type: "craft", toolId: "signal_key" } };
    case "take_book":
      return { ok: true, intent: { type: "take_book" } };
    case "secure_wallet":
      if (typeof input.privateKey !== "string" || typeof input.address !== "string") {
        return { ok: false, error: "Copy the fictional private key and the wallet address." };
      }
      if (input.privateKey.length > 80 || input.address.length > 80) {
        return { ok: false, error: "Copy the fictional private key and the wallet address." };
      }
      return { ok: true, intent: { type: "secure_wallet", privateKey: input.privateKey, address: input.address } };
    case "rescue":
      return parseRescue(input);
    case "advance_joining_sim":
      if (input.pick !== undefined && !includes(JOINING_PICKS, input.pick)) {
        return { ok: false, error: "That story choice is not part of the simulation." };
      }
      return { ok: true, intent: { type: "advance_joining_sim", pick: includes(JOINING_PICKS, input.pick) ? input.pick : undefined } };
    case "find_mark":
      if (!includes(MARK_IDS, input.markId)) return { ok: false, error: "That mark is not part of this game." };
      return { ok: true, intent: { type: "find_mark", markId: input.markId } };
    case "practice_round":
      if (!isRecord(input.answer) || !isCoreStepList(input.answer.order)) {
        return { ok: false, error: "That practice order is not part of this game." };
      }
      return { ok: true, intent: { type: "practice_round", answer: { order: input.answer.order } } };
    case "activate_gate":
      return { ok: true, intent: { type: "activate_gate" } };
    case "travel":
      if (!includes(AREA_IDS, input.to)) return { ok: false, error: "Unknown area." };
      return { ok: true, intent: { type: "travel", to: input.to } };
    case "sync_position":
      if (!includes(AREA_IDS, input.areaId) || !isFiniteNumber(input.x) || !isFiniteNumber(input.y)) {
        return { ok: false, error: "Position rejected." };
      }
      if (input.x < 0 || input.y < 0 || input.x > 960 || input.y > 540) {
        return { ok: false, error: "Position rejected." };
      }
      return { ok: true, intent: { type: "sync_position", areaId: input.areaId, x: input.x, y: input.y } };
    default:
      return { ok: false, error: "That action is not part of this game." };
  }
}

function parseRescue(input: Record<string, unknown>): { ok: true; intent: Intent } | { ok: false; error: string } {
  if (!isRecord(input.answer) || !includes(CITIZEN_IDS, input.answer.citizenId)) {
    return { ok: false, error: "That rescue is not part of this game." };
  }
  const citizenId = input.answer.citizenId;

  if (citizenId === "lina") {
    if (!Array.isArray(input.answer.tiles) || input.answer.tiles.length !== 4) {
      return { ok: false, error: "Walk all four footprints." };
    }
    if (!input.answer.tiles.every((tile) => typeof tile === "number" && Number.isInteger(tile) && tile >= 0 && tile <= 8)) {
      return { ok: false, error: "Walk all four footprints." };
    }
    const answer: RescueAnswer = { citizenId: "lina", tiles: [...input.answer.tiles] };
    return { ok: true, intent: { type: "rescue", answer } };
  }

  if (citizenId === "omar") {
    if (!Array.isArray(input.answer.parts) || input.answer.parts.length !== 3) {
      return { ok: false, error: "Fit all three lamp pieces." };
    }
    if (!input.answer.parts.every((part) => includes(OMAR_PARTS, part))) {
      return { ok: false, error: "Fit all three lamp pieces." };
    }
    const answer: RescueAnswer = { citizenId: "omar", parts: [input.answer.parts[0], input.answer.parts[1], input.answer.parts[2]] };
    return { ok: true, intent: { type: "rescue", answer } };
  }

  if (!includes(SABLE_CABLES, input.answer.cable)) return { ok: false, error: "Choose one cable." };
  const answer: RescueAnswer = { citizenId: "sable", cable: input.answer.cable };
  return { ok: true, intent: { type: "rescue", answer } };
}

function parsePuzzle(input: Record<string, unknown>): { ok: true; intent: Intent } | { ok: false; error: string } {
  if (!includes(PUZZLE_IDS, input.puzzleId)) return { ok: false, error: "Unknown puzzle." };
  if (!isRecord(input.answer)) return { ok: false, error: "The puzzle answer is incomplete." };

  if (input.puzzleId === "vision-terminal") {
    const custody = input.answer.custody;
    const control = input.answer.control;
    const nature = input.answer.nature;
    if (!includes(VISION_CUSTODY, custody) || !includes(VISION_CONTROL, control) || !includes(VISION_NATURE, nature)) {
      return { ok: false, error: "The puzzle answer is incomplete." };
    }
    const answer: VisionAnswer = { custody, control, nature };
    return { ok: true, intent: { type: "submit_puzzle", puzzleId: "vision-terminal", answer } };
  }

  if (!isCoreStepList(input.answer.order)) {
    return { ok: false, error: "Choose each transaction step once." };
  }
  return {
    ok: true,
    intent: { type: "submit_puzzle", puzzleId: "core-sequence", answer: { order: input.answer.order } },
  };
}

export type { PuzzleId, ToolId };
