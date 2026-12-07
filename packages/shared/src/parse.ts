import { ACHIEVEMENT_IDS, AREA_IDS, JOINING_SIM, MARK_IDS, TOOL_IDS } from "./ids.js";
import type { AchievementId, AreaId, MarkId, ToolId } from "./ids.js";
import { countRescueFlags } from "./citizens.js";
import { emptyLedgerWindow, ledgerNet, type LedgerEntry, type LedgerWindow } from "./economy.js";
import type { JoiningSimulation, PrisonBreakSave, PrisonFlags, UserProfile } from "./profile.js";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isInt(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value);
}

function isAreaId(value: unknown): value is AreaId {
  return typeof value === "string" && (AREA_IDS as readonly string[]).includes(value);
}

function isToolId(value: unknown): value is ToolId {
  return typeof value === "string" && (TOOL_IDS as readonly string[]).includes(value);
}

function isAchievementId(value: unknown): value is AchievementId {
  return typeof value === "string" && (ACHIEVEMENT_IDS as readonly string[]).includes(value);
}

const REQUIRED_FLAGS = [
  "talkedToNova",
  "talkedToRex",
  "talkedToQuill",
  "talkedToBit",
  "talkedToWarden",
  "visionSolved",
  "yardCache",
  "coreSolved",
  "gateOpen",
  "visionaryAwarded",
] as const;

const ADDED_FLAGS = [
  "bookFound",
  "rescuedLina",
  "rescuedOmar",
  "rescuedSable",
  "powerOfTwo",
  "joiningSimCompleted",
  "practiceCleared",
  "walletSecured",
] as const;

function parseFlags(value: unknown): PrisonFlags | null {
  if (!isRecord(value)) return null;
  const flags = {} as PrisonFlags;
  for (const key of REQUIRED_FLAGS) {
    if (typeof value[key] !== "boolean") return null;
    flags[key] = value[key];
  }
  for (const key of ADDED_FLAGS) {
    if (value[key] === undefined) flags[key] = false;
    else if (typeof value[key] !== "boolean") return null;
    else flags[key] = value[key];
  }
  return flags;
}

function parseJoiningSim(value: unknown, completed: boolean): JoiningSimulation | null {
  if (value === undefined) {
    return completed ? null : { stage: "idle", newcomerPol: 0 };
  }
  if (!isRecord(value)) return null;
  const stage = value.stage;
  if (stage !== "idle" && stage !== "gifted" && stage !== "switched" && stage !== "complete") return null;
  if (value.newcomerPol !== 0 && value.newcomerPol !== JOINING_SIM.welcomeGift) return null;
  if ((stage === "complete") !== completed) return null;
  if (stage === "gifted" && value.newcomerPol !== JOINING_SIM.welcomeGift) return null;
  if (stage !== "gifted" && value.newcomerPol !== 0) return null;
  return { stage, newcomerPol: value.newcomerPol };
}

function parseWindow(value: unknown): LedgerWindow | null {
  if (value === undefined) return emptyLedgerWindow();
  if (!isRecord(value)) return null;
  if (!isInt(value.archivedCount) || value.archivedCount < 0) return null;
  if (!isInt(value.archivedNet)) return null;
  if (!Array.isArray(value.archivedIds) || value.archivedIds.some((id) => typeof id !== "string")) return null;
  const archivedIds = value.archivedIds.filter((id): id is string => typeof id === "string");
  if (new Set(archivedIds).size !== archivedIds.length) return null;
  return { archivedCount: value.archivedCount, archivedNet: value.archivedNet, archivedIds };
}

function parseMarks(value: unknown): MarkId[] | null {
  if (value === undefined) return [];
  if (!Array.isArray(value)) return null;
  const marks: MarkId[] = [];
  for (const id of value) {
    if (typeof id !== "string" || !(MARK_IDS as readonly string[]).includes(id)) return null;
    const markId = id as MarkId;
    if (marks.includes(markId)) return null;
    marks.push(markId);
  }
  return marks;
}

function boostCount(ledger: LedgerEntry[], window: LedgerWindow): number {
  const live = ledger.filter((entry) => entry.id === "illustrative-sponsor-boost").length;
  const archived = window.archivedIds.includes("illustrative-sponsor-boost") ? 1 : 0;
  return live + archived;
}

function parseLedger(value: unknown): LedgerEntry[] | null {
  if (!Array.isArray(value)) return null;
  const ledger: LedgerEntry[] = [];
  for (const entry of value) {
    if (!isRecord(entry)) return null;
    if (typeof entry.id !== "string" || (entry.type !== "earn" && entry.type !== "spend")) return null;
    if (!isInt(entry.amount) || entry.amount <= 0) return null;
    if (typeof entry.reason !== "string" || typeof entry.at !== "string") return null;
    ledger.push({
      id: entry.id,
      type: entry.type,
      amount: entry.amount,
      reason: entry.reason,
      at: entry.at,
    });
  }
  return ledger;
}

export function parsePrisonBreakSave(value: unknown): PrisonBreakSave | null {
  if (!isRecord(value)) return null;
  if (value.gameId !== "prison-break" || value.schemaVersion !== 1) return null;
  if (value.status !== "in_progress" && value.status !== "complete") return null;
  if (!isAreaId(value.areaId)) return null;
  if (typeof value.x !== "number" || typeof value.y !== "number") return null;
  if (!Number.isFinite(value.x) || !Number.isFinite(value.y)) return null;
  const flags = parseFlags(value.flags);
  if (!flags) return null;
  if (!isRecord(value.wallet)) return null;
  if (value.wallet.kind !== "simulated" || value.wallet.asset !== "POL_SIM") return null;
  if (!isInt(value.wallet.balance) || value.wallet.balance < 0) return null;
  const ledger = parseLedger(value.wallet.ledger);
  if (!ledger) return null;
  const window = parseWindow(value.wallet.window);
  if (!window) return null;
  if (window.archivedNet + ledgerNet(ledger) !== value.wallet.balance) return null;
  const marks = parseMarks(value.marks);
  if (!marks) return null;
  if (!isInt(value.xp) || value.xp < 0) return null;
  if (value.educationalLevel !== 0 && value.educationalLevel !== 1) return null;
  if (!Array.isArray(value.tools) || !value.tools.every(isToolId)) return null;
  if (!Array.isArray(value.achievements) || !value.achievements.every(isAchievementId)) return null;
  if (typeof value.updatedAt !== "string") return null;
  if ((value.educationalLevel === 1) !== flags.visionaryAwarded) return null;
  if (flags.visionaryAwarded !== value.achievements.includes("level1_visionary")) return null;
  if (flags.gateOpen !== (value.status === "complete")) return null;
  if (flags.bookFound !== value.tools.includes("book_of_freedom")) return null;
  if (flags.bookFound !== value.achievements.includes("book_of_freedom")) return null;
  if (flags.rescuedLina !== value.achievements.includes("citizen_lina")) return null;
  if (flags.rescuedOmar !== value.achievements.includes("citizen_omar")) return null;
  if (flags.rescuedSable !== value.achievements.includes("citizen_sable")) return null;
  if ((countRescueFlags(flags) >= 2) !== flags.powerOfTwo) return null;
  if (flags.powerOfTwo !== value.tools.includes("freedom_beacon")) return null;
  if (flags.powerOfTwo !== value.achievements.includes("power_of_two")) return null;
  if (flags.practiceCleared !== value.achievements.includes("practice_round")) return null;
  if (flags.walletSecured !== value.achievements.includes("software_safe")) return null;
  if ((marks.length === 3) !== value.achievements.includes("pathfinder")) return null;
  const joiningSim = parseJoiningSim(value.joiningSim, flags.joiningSimCompleted);
  if (!joiningSim) return null;
  const boosts = boostCount(ledger, window);
  const liveBoost = ledger.find((entry) => entry.id === "illustrative-sponsor-boost");
  if (flags.joiningSimCompleted) {
    if (boosts !== 1) return null;
    if (liveBoost && (liveBoost.type !== "earn" || liveBoost.amount !== JOINING_SIM.sponsorBoost)) return null;
  } else if (boosts !== 0) return null;

  const save: PrisonBreakSave = {
    gameId: "prison-break",
    schemaVersion: 1,
    status: value.status,
    areaId: value.areaId,
    x: value.x,
    y: value.y,
    flags,
    wallet: {
      kind: "simulated",
      asset: "POL_SIM",
      balance: value.wallet.balance,
      ledger,
      window,
    },
    xp: value.xp,
    educationalLevel: value.educationalLevel,
    tools: [...value.tools],
    achievements: [...value.achievements],
    joiningSim,
    marks,
    updatedAt: value.updatedAt,
  };
  return save;
}

export function parseUserProfile(value: unknown): UserProfile | null {
  if (!isRecord(value)) return null;
  if (value.platform !== "breaking-free-games" || value.authSource !== "firebase") return null;
  if (value.memberLink !== null || value.realWalletLink !== null || value.affiliateLink !== null) return null;
  if (typeof value.uid !== "string" || typeof value.displayName !== "string") return null;
  if (value.email !== null && typeof value.email !== "string") return null;
  if (typeof value.createdAt !== "string" || typeof value.updatedAt !== "string") return null;
  const save = parsePrisonBreakSave(value.save);
  if (!save) return null;
  return {
    uid: value.uid,
    displayName: value.displayName,
    email: value.email,
    createdAt: value.createdAt,
    updatedAt: value.updatedAt,
    platform: "breaking-free-games",
    authSource: "firebase",
    memberLink: null,
    realWalletLink: null,
    affiliateLink: null,
    save,
  };
}
