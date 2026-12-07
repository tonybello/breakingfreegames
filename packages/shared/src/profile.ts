import type { AchievementId, AreaId, MarkId, ToolId } from "./ids.js";
import { emptyLedgerWindow, type SimulatedWallet } from "./economy.js";
import { START_POSITION } from "./world.js";

export interface JoiningSimulation {
  /** Story progress for a fictional newcomer. `newcomerPol` is never the player's balance. */
  stage: "idle" | "gifted" | "switched" | "complete";
  newcomerPol: number;
}

export interface PrisonFlags {
  talkedToNova: boolean;
  talkedToRex: boolean;
  talkedToQuill: boolean;
  talkedToBit: boolean;
  talkedToWarden: boolean;
  visionSolved: boolean;
  yardCache: boolean;
  coreSolved: boolean;
  gateOpen: boolean;
  visionaryAwarded: boolean;
  bookFound: boolean;
  rescuedLina: boolean;
  rescuedOmar: boolean;
  rescuedSable: boolean;
  powerOfTwo: boolean;
  joiningSimCompleted: boolean;
  practiceCleared: boolean;
  /** The fictional private key was copied into the software safe, and the fictional address was copied. */
  walletSecured: boolean;
}

/**
 * Educational progress for Prison Break.
 * `educationalLevel` is a game rank. It is not a Breaking Free membership tier.
 */
export interface PrisonBreakSave {
  gameId: "prison-break";
  schemaVersion: 1;
  status: "in_progress" | "complete";
  areaId: AreaId;
  x: number;
  y: number;
  flags: PrisonFlags;
  wallet: SimulatedWallet;
  xp: number;
  educationalLevel: 0 | 1;
  tools: ToolId[];
  achievements: AchievementId[];
  joiningSim: JoiningSimulation;
  /** Optional freedom marks. Missing on older saves, which means none were found. */
  marks: MarkId[];
  updatedAt: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string | null;
  createdAt: string;
  updatedAt: string;
  platform: "breaking-free-games";
  /** Accounts belong to this game platform's Firebase Auth project. */
  authSource: "firebase";
  /** Future Breaking Free member link. This version cannot set it. */
  memberLink: null;
  /** Future real-wallet link. This version stores no addresses and no keys. */
  realWalletLink: null;
  /** Future marketplace affiliate link. This version cannot set it. */
  affiliateLink: null;
  save: PrisonBreakSave;
}

export function emptyFlags(): PrisonFlags {
  return {
    talkedToNova: false,
    talkedToRex: false,
    talkedToQuill: false,
    talkedToBit: false,
    talkedToWarden: false,
    visionSolved: false,
    yardCache: false,
    coreSolved: false,
    gateOpen: false,
    visionaryAwarded: false,
    bookFound: false,
    rescuedLina: false,
    rescuedOmar: false,
    rescuedSable: false,
    powerOfTwo: false,
    joiningSimCompleted: false,
    practiceCleared: false,
    walletSecured: false,
  };
}

export function initialJoiningSim(): JoiningSimulation {
  return { stage: "idle", newcomerPol: 0 };
}

export function createInitialSave(now: string): PrisonBreakSave {
  return {
    gameId: "prison-break",
    schemaVersion: 1,
    status: "in_progress",
    areaId: START_POSITION.areaId,
    x: START_POSITION.x,
    y: START_POSITION.y,
    flags: emptyFlags(),
    wallet: {
      kind: "simulated",
      asset: "POL_SIM",
      balance: 0,
      ledger: [],
      window: emptyLedgerWindow(),
    },
    xp: 0,
    educationalLevel: 0,
    tools: [],
    achievements: [],
    joiningSim: initialJoiningSim(),
    marks: [],
    updatedAt: now,
  };
}

export function sanitizeDisplayName(input: string | null | undefined): string {
  const cleaned = (input ?? "").replace(/\s+/g, " ").trim().slice(0, 24);
  if (cleaned.length < 2) return "Guest Runner";
  return cleaned;
}

export function createProfile(input: {
  uid: string;
  displayName: string | null;
  email: string | null;
  now: string;
}): UserProfile {
  return {
    uid: input.uid,
    displayName: sanitizeDisplayName(input.displayName),
    email: input.email,
    createdAt: input.now,
    updatedAt: input.now,
    platform: "breaking-free-games",
    authSource: "firebase",
    memberLink: null,
    realWalletLink: null,
    affiliateLink: null,
    save: createInitialSave(input.now),
  };
}
