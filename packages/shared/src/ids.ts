export const FIREBASE_DEV_PROJECT_ID = "breaking-free-games-dev";

export const COLLECTIONS = {
  users: "users",
} as const;

export const ECONOMY_MODE = "simulated" as const;
export const SIMULATED_ASSET = "POL_SIM" as const;
export const PLATFORM_ID = "breaking-free-games" as const;

/** Whole simulated POL units. These are teaching tokens, not a chain balance. */
export const POL = {
  vision: 15,
  cache: 20,
  signalKey: 25,
  core: 10,
} as const;

export const XP = {
  talkNova: 10,
  talkRex: 10,
  talkQuill: 10,
  talkBit: 10,
  talkWarden: 10,
  vision: 50,
  cache: 30,
  craft: 40,
  core: 80,
  gate: 120,
  book: 25,
  rescueLina: 45,
  rescueOmar: 45,
  rescueSable: 45,
  powerOfTwo: 70,
  mark: 10,
  practice: 15,
  safe: 20,
} as const;

/** Book of Freedom plus this much simulated POL awards Level 1 — Visionary. The rank stays if the balance later drops. */
export const VISIONARY_POL = 12;

/**
 * Fictional lesson values. They are not a seed phrase, not a hex key, and they cannot open a wallet.
 * The private key is the part that must stay in the software safe. The address is the part that can be shared.
 */
export const SIM_WALLET = {
  privateKey: "SIM-KEY-DO-NOT-SHARE",
  address: "sim:bfg1-lesson-address",
} as const;

/**
 * Illustrative numbers for the joining-journey story.
 * `welcomeGift` belongs to a fictional newcomer, not the player's wallet.
 * `sponsorBoost` is the only amount that can reach the player's simulated wallet.
 */
export const JOINING_SIM = {
  illustratedPriceUsd: "9.99",
  welcomeGift: 13,
  joinSwitch: 13,
  sponsorBoost: 10,
} as const;

export const GAME_IDS = [
  "prison-break",
  "open-ledger",
  "keyforge-citadel",
  "consensus-reef",
  "practice-market",
  "node-runners",
  "seed-vault",
  "bridge-of-trust",
  "governance-spire",
  "cold-storage",
  "public-square",
  "free-horizon",
] as const;

export type GameId = (typeof GAME_IDS)[number];

export const AREA_IDS = ["cell-block", "yard", "workshop", "server-core", "outer-gate"] as const;
export type AreaId = (typeof AREA_IDS)[number];

export const NPC_IDS = ["nova", "rex", "quill", "bit", "warden"] as const;
export type NpcId = (typeof NPC_IDS)[number];

export const TOOL_IDS = ["signal_key", "gate_cipher", "book_of_freedom", "freedom_beacon"] as const;
export type ToolId = (typeof TOOL_IDS)[number];

export const ACHIEVEMENT_IDS = [
  "first_contact",
  "book_of_freedom",
  "eyes_open",
  "training_drop",
  "citizen_lina",
  "citizen_omar",
  "citizen_sable",
  "power_of_two",
  "toolwright",
  "core_literate",
  "level1_visionary",
  "software_safe",
  "pathfinder",
  "practice_round",
] as const;

export const MARK_IDS = ["cell", "yard", "gate"] as const;
export type MarkId = (typeof MARK_IDS)[number];

export const CITIZEN_IDS = ["lina", "omar", "sable"] as const;
export type CitizenId = (typeof CITIZEN_IDS)[number];
export type AchievementId = (typeof ACHIEVEMENT_IDS)[number];

export const PUZZLE_IDS = ["vision-terminal", "core-sequence"] as const;
export type PuzzleId = (typeof PUZZLE_IDS)[number];

export const CORE_STEP_IDS = ["create", "sign", "broadcast", "confirm"] as const;
export type CoreStepId = (typeof CORE_STEP_IDS)[number];

export const INTEGRATION_IDS = [
  "member-auth",
  "membership-levels",
  "real-wallets",
  "marketplace",
  "affiliate-commissions",
  "membership-upgrades",
] as const;
export type IntegrationId = (typeof INTEGRATION_IDS)[number];

export const RESERVED_FEATURE_IDS = ["multiplayer"] as const;
export type ReservedFeatureId = (typeof RESERVED_FEATURE_IDS)[number];
export type DisabledFeatureId = IntegrationId | ReservedFeatureId;
