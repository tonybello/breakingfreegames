import { ACHIEVEMENTS } from "./achievements.js";
import { CITIZENS, gradeRescue, rescueCount } from "./citizens.js";
import type { JoiningPick, RescueAnswer } from "./citizens.js";
import { DIALOGUE } from "./dialogue.js";
import { retainLedger } from "./economy.js";
import type { GameEvent } from "./economy.js";
import type { AchievementId, AreaId, MarkId, NpcId } from "./ids.js";
import { JOINING_SIM, POL, SIM_WALLET, VISIONARY_POL, XP } from "./ids.js";
import type { Intent } from "./intent.js";
import type { PrisonBreakSave } from "./profile.js";
import type { CoreAnswer, VisionAnswer } from "./puzzles.js";
import { gradeCore, gradeVision } from "./puzzles.js";
import { findDoor, pointBlocked, requirementMet } from "./requirements.js";
import type { Requirement } from "./world.js";
import { AREA_INFO, MARK_AREA } from "./world.js";

export type ApplyResult =
  | { ok: true; changed: boolean; state: PrisonBreakSave; events: GameEvent[] }
  | { ok: false; error: string; state: PrisonBreakSave };

function unchanged(save: PrisonBreakSave): ApplyResult {
  return { ok: true, changed: false, state: save, events: [] };
}

function rejected(save: PrisonBreakSave, error: string): ApplyResult {
  return { ok: false, error, state: save };
}

function maybeVisionary(save: PrisonBreakSave, events: GameEvent[]): void {
  if (save.flags.visionaryAwarded) return;
  if (!save.flags.bookFound || save.wallet.balance < VISIONARY_POL) return;
  save.flags.visionaryAwarded = true;
  save.educationalLevel = 1;
  grant(save, "level1_visionary", events);
  events.push({
    type: "notice",
    message:
      "Level 1 — Visionary. The Book of Freedom plus at least 12 simulated POL earns this rank inside the game. It is not a membership.",
  });
}

function finish(save: PrisonBreakSave, events: GameEvent[], now: string): ApplyResult {
  maybeVisionary(save, events);
  save.updatedAt = now;
  retainLedger(save.wallet);
  assertSaveInvariants(save);
  return { ok: true, changed: true, state: save, events };
}

function grant(save: PrisonBreakSave, id: AchievementId, events: GameEvent[]): void {
  if (save.achievements.includes(id)) return;
  save.achievements.push(id);
  events.push({ type: "achievement", id, title: ACHIEVEMENTS[id].title });
}

function alreadyPaid(save: PrisonBreakSave, id: string): boolean {
  return save.wallet.ledger.some((entry) => entry.id === id) || save.wallet.window.archivedIds.includes(id);
}

function earn(save: PrisonBreakSave, id: string, amount: number, reason: string, now: string, events: GameEvent[]): void {
  if (alreadyPaid(save, id)) throw new Error("Reward already recorded.");
  save.wallet.ledger.push({ id, type: "earn", amount, reason, at: now });
  save.wallet.balance += amount;
  events.push({ type: "reward", amount, asset: "POL_SIM" });
}

function spend(save: PrisonBreakSave, id: string, amount: number, reason: string, now: string): void {
  if (alreadyPaid(save, id)) throw new Error("Spend already recorded.");
  save.wallet.ledger.push({ id, type: "spend", amount, reason, at: now });
  save.wallet.balance -= amount;
}

function addXp(save: PrisonBreakSave, amount: number, events: GameEvent[]): void {
  save.xp += amount;
  events.push({ type: "xp", amount });
}

export function applyIntent(save: PrisonBreakSave, intent: Intent, now: string): ApplyResult {
  switch (intent.type) {
    case "talk":
      return talk(save, intent.npcId, now);
    case "submit_puzzle":
      return intent.puzzleId === "vision-terminal"
        ? solveVision(save, intent.answer, now)
        : solveCore(save, intent.answer, now);
    case "collect":
      return collectCache(save, now);
    case "craft":
      return craftKey(save, now);
    case "take_book":
      return takeBook(save, now);
    case "secure_wallet":
      return secureWallet(save, intent.privateKey, intent.address, now);
    case "rescue":
      return rescueCitizen(save, intent.answer, now);
    case "advance_joining_sim":
      return advanceJoiningSim(save, intent.pick, now);
    case "find_mark":
      return findMark(save, intent.markId, now);
    case "practice_round":
      return practiceRound(save, intent.answer, now);
    case "activate_gate":
      return activateGate(save, now);
    case "travel":
      return travel(save, intent.to, now);
    case "sync_position":
      return syncPosition(save, intent.areaId, intent.x, intent.y, now);
    default:
      return rejected(save, "That action is not part of this game.");
  }
}

function talk(save: PrisonBreakSave, npcId: NpcId, now: string): ApplyResult {
  const script = DIALOGUE[npcId];
  if (save.areaId !== script.areaId) {
    return rejected(save, `${script.name} is not in this area.`);
  }
  const flag = talkFlag(npcId);
  if (save.flags[flag]) return unchanged(save);

  const next = structuredClone(save);
  next.flags[flag] = true;
  const events: GameEvent[] = [];
  addXp(next, talkXp(npcId), events);
  if (npcId === "nova") grant(next, "first_contact", events);
  events.push({
    type: "notice",
    message: script.first[script.first.length - 1] ?? `${script.name} nods.`,
  });
  return finish(next, events, now);
}

function solveVision(save: PrisonBreakSave, answer: VisionAnswer, now: string): ApplyResult {
  if (save.areaId !== "cell-block") return rejected(save, "The vision terminal is in Cell Block A.");
  if (!save.flags.talkedToNova) return rejected(save, "Talk to Nova before you use the terminal.");
  if (!save.flags.bookFound) return rejected(save, "Pick up the Book of Freedom first. It is free.");
  if (save.flags.visionSolved) return unchanged(save);
  if (!gradeVision(answer)) return rejected(save, "The vision terminal rejects that answer.");

  const next = structuredClone(save);
  next.flags.visionSolved = true;
  const events: GameEvent[] = [];
  addXp(next, XP.vision, events);
  earn(next, "vision-reward", POL.vision, "Vision terminal lesson", now, events);
  grant(next, "eyes_open", events);
  events.push({
    type: "notice",
    message:
      "Correct. The secret authorizes this simulated balance, and only your actions spend it. The yard door is open. This POL cannot leave the game.",
  });
  return finish(next, events, now);
}

function solveCore(save: PrisonBreakSave, answer: CoreAnswer, now: string): ApplyResult {
  if (save.areaId !== "server-core") return rejected(save, "The core console is in the server core.");
  if (!save.tools.includes("signal_key")) return rejected(save, "The console stays dark without a Signal Key.");
  if (!save.flags.talkedToBit) return rejected(save, "Bit will not open the console until you speak.");
  if (save.flags.coreSolved) return unchanged(save);
  if (!gradeCore(answer)) return rejected(save, "The core rejects that order.");

  const next = structuredClone(save);
  next.flags.coreSolved = true;
  next.tools.push("gate_cipher");
  const events: GameEvent[] = [];
  addXp(next, XP.core, events);
  earn(next, "core-reward", POL.core, "Core sequence lesson", now, events);
  grant(next, "core_literate", events);
  events.push({
    type: "notice",
    message:
      "Correct. Create, sign, broadcast, then wait for confirmation. The Gate Cipher lights the outer gate. It is a game item, not a real credential.",
  });
  return finish(next, events, now);
}

function collectCache(save: PrisonBreakSave, now: string): ApplyResult {
  if (save.areaId !== "yard") return rejected(save, "The training cache is in the yard.");
  if (save.flags.yardCache) return unchanged(save);

  const next = structuredClone(save);
  next.flags.yardCache = true;
  const events: GameEvent[] = [];
  addXp(next, XP.cache, events);
  earn(next, "yard-cache", POL.cache, "Training cache", now, events);
  grant(next, "training_drop", events);
  events.push({
    type: "notice",
    message: "Training cache collected. This simulated POL stays in the game and has no real-world value.",
  });
  return finish(next, events, now);
}

function craftKey(save: PrisonBreakSave, now: string): ApplyResult {
  if (save.areaId !== "workshop") return rejected(save, "The workbench is in the workshop.");
  if (!save.flags.talkedToQuill) return rejected(save, "Talk to Quill before you spend POL at the bench.");
  if (save.tools.includes("signal_key")) return unchanged(save);
  if (save.wallet.balance < POL.signalKey) {
    return rejected(
      save,
      `The Signal Key costs ${POL.signalKey} simulated POL. Your balance is ${save.wallet.balance}.`,
    );
  }

  const next = structuredClone(save);
  spend(next, "signal-key", POL.signalKey, "Craft Signal Key", now);
  next.tools.push("signal_key");
  next.flags = { ...next.flags };
  const events: GameEvent[] = [];
  addXp(next, XP.craft, events);
  grant(next, "toolwright", events);
  events.push({
    type: "notice",
    message: "Signal Key crafted. The server door pulses while you carry it. The spend stays inside this game.",
  });
  return finish(next, events, now);
}

function takeBook(save: PrisonBreakSave, now: string): ApplyResult {
  if (save.areaId !== "cell-block") return rejected(save, "The Book of Freedom is in Cell Block A.");
  if (save.flags.bookFound) return unchanged(save);
  const next = structuredClone(save);
  next.flags.bookFound = true;
  next.tools.push("book_of_freedom");
  const events: GameEvent[] = [];
  addXp(next, XP.book, events);
  grant(next, "book_of_freedom", events);
  events.push({
    type: "notice",
    message: "The Book of Freedom is in your backpack. A gold ring now marks your next step. The book is free, and it is not a purchase.",
  });
  return finish(next, events, now);
}

function rescueCitizen(save: PrisonBreakSave, answer: RescueAnswer, now: string): ApplyResult {
  const citizen = CITIZENS[answer.citizenId];
  if (save.areaId !== citizen.areaId) return rejected(save, `${citizen.name} is not in this room.`);
  if (save.flags[citizen.flag]) return unchanged(save);
  if (!gradeRescue(answer)) return rejected(save, citizen.retry);

  const next = structuredClone(save);
  next.flags[citizen.flag] = true;
  const events: GameEvent[] = [];
  addXp(next, citizen.xp, events);
  grant(next, citizen.achievement, events);
  events.push({ type: "rescued", citizenId: citizen.id, name: citizen.name });
  events.push({ type: "notice", message: citizen.freed });
  if (rescueCount(next) >= 2 && !next.flags.powerOfTwo) {
    next.flags.powerOfTwo = true;
    next.tools.push("freedom_beacon");
    addXp(next, XP.powerOfTwo, events);
    grant(next, "power_of_two", events);
    events.push({
      type: "notice",
      message: "Power of Two. The Freedom Beacon is a game item for this lesson, not a referral reward and not a membership.",
    });
  }
  return finish(next, events, now);
}

function advanceJoiningSim(save: PrisonBreakSave, pick: JoiningPick | undefined, now: string): ApplyResult {
  if (save.areaId !== "workshop") return rejected(save, "The joining story is on the workshop simulator.");
  if (!save.flags.bookFound) return rejected(save, "Read the free Book of Freedom before this simulation.");
  if (save.flags.joiningSimCompleted || save.joiningSim.stage === "complete") return unchanged(save);

  const next = structuredClone(save);
  const events: GameEvent[] = [];
  if (next.joiningSim.stage === "idle") {
    if (pick === "cole") {
      return rejected(
        save,
        "Cole bought the book and stopped. In this story, buying the book is not membership activation. Nia also turns the Join Switch.",
      );
    }
    if (pick !== "nia") return rejected(save, "Choose which fictional person is a qualifying direct member.");
    next.joiningSim = { stage: "gifted", newcomerPol: JOINING_SIM.welcomeGift };
    events.push({
      type: "notice",
      message: "Nia qualifies in the story. She is offered 13 simulated POL. None of it was added to your wallet.",
    });
    return finish(next, events, now);
  }
  if (next.joiningSim.stage === "gifted") {
    next.joiningSim = { stage: "switched", newcomerPol: 0 };
    events.push({
      type: "notice",
      message: "Story only: Nia spends 13 simulated POL on the Join Switch. The story calls her Level 1 — Visionary. Your rank does not change.",
    });
    return finish(next, events, now);
  }
  if (pick === "purchase") {
    return rejected(save, "Buying the book does not finish activation in this story. The Join Switch is the step the story treats as activation.");
  }
  if (pick !== "activation") return rejected(save, "Choose what finishes the story: the Join Switch, not the book purchase.");
  next.joiningSim = { stage: "complete", newcomerPol: 0 };
  next.flags.joiningSimCompleted = true;
  earn(
    next,
    "illustrative-sponsor-boost",
    JOINING_SIM.sponsorBoost,
    "Illustrative sponsor boost — simulation only, not a commission",
    now,
    events,
  );
  events.push({
    type: "notice",
    message: "Illustrative sponsor boost: 10 simulated POL. This is not a commission and it cannot be withdrawn.",
  });
  return finish(next, events, now);
}

function findMark(save: PrisonBreakSave, markId: MarkId, now: string): ApplyResult {
  if (save.areaId !== MARK_AREA[markId]) return rejected(save, "That freedom mark is in another room.");
  if (save.marks.includes(markId)) return unchanged(save);
  const next = structuredClone(save);
  next.marks = [...next.marks, markId];
  const events: GameEvent[] = [];
  addXp(next, XP.mark, events);
  if (next.marks.length === 3) grant(next, "pathfinder", events);
  events.push({
    type: "notice",
    message: next.marks.length === 3 ? "Pathfinder. You found every freedom mark. This exploration pays no POL." : "Freedom mark found. It pays no POL.",
  });
  return finish(next, events, now);
}

function practiceRound(save: PrisonBreakSave, answer: CoreAnswer, now: string): ApplyResult {
  if (save.areaId !== "server-core") return rejected(save, "The practice board is the core console.");
  if (!save.flags.coreSolved) return rejected(save, "Finish the real console before practising.");
  if (!gradeCore(answer)) return rejected(save, "That practice order is not the working sequence.");
  if (save.flags.practiceCleared) return unchanged(save);
  const next = structuredClone(save);
  next.flags.practiceCleared = true;
  const events: GameEvent[] = [];
  addXp(next, XP.practice, events);
  grant(next, "practice_round", events);
  events.push({ type: "notice", message: "Practice cleared. Extra rounds pay no POL and no more XP." });
  return finish(next, events, now);
}

function activateGate(save: PrisonBreakSave, now: string): ApplyResult {
  if (save.areaId !== "outer-gate") return rejected(save, "You are not at the outer gate.");
  if (save.flags.gateOpen) return unchanged(save);
  if (!save.tools.includes("signal_key") || !save.tools.includes("gate_cipher")) {
    return rejected(save, "The gate needs both a Signal Key and a Gate Cipher.");
  }
  if (rescueCount(save) < 2) {
    return rejected(save, "Free at least two citizens before the gate will open.");
  }
  if (!save.flags.walletSecured) {
    return rejected(save, "Copy the fictional private key into the software safe, and copy the wallet address, before the gate opens.");
  }

  const next = structuredClone(save);
  next.flags.gateOpen = true;
  next.status = "complete";
  const events: GameEvent[] = [];
  addXp(next, XP.gate, events);
  if (next.flags.visionaryAwarded || (next.flags.bookFound && next.wallet.balance >= VISIONARY_POL)) {
    events.push({ type: "escaped", title: "Level 1 — Visionary" });
  }
  events.push({
    type: "notice",
    message:
      "The first ring is open. Level 1 — Visionary is an educational rank in Breaking Free World. It is not a membership, and this POL is not a real balance.",
  });
  return finish(next, events, now);
}

function secureWallet(save: PrisonBreakSave, privateKey: string, address: string, now: string): ApplyResult {
  if (save.areaId !== "cell-block") return rejected(save, "The software safe is in Cell Block A.");
  if (save.flags.walletSecured) return unchanged(save);
  if (privateKey !== SIM_WALLET.privateKey || address !== SIM_WALLET.address) {
    return rejected(
      save,
      "Copy the fictional private key into the software safe, and copy the wallet address. Anyone who gets a private key controls that wallet. This lesson key is not a real key.",
    );
  }
  const next = structuredClone(save);
  next.flags.walletSecured = true;
  const events: GameEvent[] = [];
  addXp(next, XP.safe, events);
  grant(next, "software_safe", events);
  events.push({
    type: "notice",
    message:
      "The fictional key is in the software safe. Anyone who gets a private key controls that wallet. The address is copied, and it is the part you can share. This key cannot open a real wallet.",
  });
  return finish(next, events, now);
}

function travel(save: PrisonBreakSave, to: AreaId, now: string): ApplyResult {
  const door = findDoor(save.areaId, to);
  if (!door) return rejected(save, "There is no door that way.");
  if (!requirementMet(save, door.requirement)) {
    return rejected(save, requirementHint(door.requirement));
  }
  const next = structuredClone(save);
  next.areaId = to;
  next.x = door.arrive.x;
  next.y = door.arrive.y;
  return finish(
    next,
    [{ type: "traveled", areaId: to }, { type: "notice", message: `Entered ${AREA_INFO[to].name}.` }],
    now,
  );
}

function syncPosition(save: PrisonBreakSave, areaId: AreaId, rawX: number, rawY: number, now: string): ApplyResult {
  if (areaId !== save.areaId) return rejected(save, "Position rejected.");
  const x = Math.min(912, Math.max(48, rawX));
  const y = Math.min(492, Math.max(48, rawY));
  if (pointBlocked(areaId, x, y, 8)) return rejected(save, "Position rejected.");
  if (Math.abs(save.x - x) < 0.5 && Math.abs(save.y - y) < 0.5) return unchanged(save);
  const next = structuredClone(save);
  next.x = x;
  next.y = y;
  return finish(next, [], now);
}

function talkFlag(npcId: NpcId): keyof PrisonBreakSave["flags"] {
  switch (npcId) {
    case "nova":
      return "talkedToNova";
    case "rex":
      return "talkedToRex";
    case "quill":
      return "talkedToQuill";
    case "bit":
      return "talkedToBit";
    case "warden":
      return "talkedToWarden";
  }
}

function talkXp(npcId: NpcId): number {
  switch (npcId) {
    case "nova":
      return XP.talkNova;
    case "rex":
      return XP.talkRex;
    case "quill":
      return XP.talkQuill;
    case "bit":
      return XP.talkBit;
    case "warden":
      return XP.talkWarden;
  }
}

export function requirementHint(requirement: Requirement): string {
  if (requirement.type === "always") return "The door is open.";
  if (requirement.type === "flag" && requirement.flag === "visionSolved") {
    return "The vision terminal still has to accept your answers.";
  }
  if (requirement.type === "flag" && requirement.flag === "coreSolved") {
    return "The server core still wants the transaction in the right order.";
  }
  if (requirement.type === "tool" && requirement.tool === "signal_key") {
    return "Craft a Signal Key in the workshop before this door will open.";
  }
  return "This way is shut.";
}

export function assertSaveInvariants(save: PrisonBreakSave): void {
  if (save.wallet.kind !== "simulated" || save.wallet.asset !== "POL_SIM") {
    throw new Error("Wallet must stay simulated POL.");
  }
  if (!Number.isInteger(save.wallet.balance) || save.wallet.balance < 0) {
    throw new Error("Balance invariant broken.");
  }
  const net = save.wallet.window.archivedNet + save.wallet.ledger.reduce((sum, entry) => sum + (entry.type === "earn" ? entry.amount : -entry.amount), 0);
  if (net !== save.wallet.balance) throw new Error("Ledger does not match balance.");
  if (save.wallet.ledger.length > 24) throw new Error("Ledger page grew unexpectedly.");
  const visionary = save.achievements.includes("level1_visionary");
  if (save.educationalLevel === 1 && !visionary) throw new Error("Visionary level missing achievement.");
  if (visionary && save.educationalLevel !== 1) throw new Error("Visionary achievement must set educational level 1.");
  if ((save.educationalLevel === 1) !== save.flags.visionaryAwarded) throw new Error("Visionary flag mismatch.");
  if (save.flags.gateOpen !== (save.status === "complete")) throw new Error("Gate status mismatch.");
  if (save.flags.bookFound !== save.tools.includes("book_of_freedom")) throw new Error("Book flag mismatch.");
  if (save.flags.bookFound !== save.achievements.includes("book_of_freedom")) throw new Error("Book achievement mismatch.");
  const rescues = rescueCount(save);
  if ((rescues >= 2) !== save.flags.powerOfTwo) throw new Error("Power of Two flag mismatch.");
  if (save.flags.powerOfTwo !== save.tools.includes("freedom_beacon")) throw new Error("Beacon mismatch.");
  if (save.flags.powerOfTwo !== save.achievements.includes("power_of_two")) throw new Error("Power of Two achievement mismatch.");
  if (save.flags.rescuedLina !== save.achievements.includes("citizen_lina")) throw new Error("Lina achievement mismatch.");
  if (save.flags.rescuedOmar !== save.achievements.includes("citizen_omar")) throw new Error("Omar achievement mismatch.");
  if (save.flags.rescuedSable !== save.achievements.includes("citizen_sable")) throw new Error("Sable achievement mismatch.");
  if (save.flags.practiceCleared !== save.achievements.includes("practice_round")) throw new Error("Practice achievement mismatch.");
  if (save.flags.walletSecured !== save.achievements.includes("software_safe")) throw new Error("Software safe achievement mismatch.");
  if ((save.marks.length === 3) !== save.achievements.includes("pathfinder")) throw new Error("Pathfinder mismatch.");
  const liveBoosts = save.wallet.ledger.filter((entry) => entry.id === "illustrative-sponsor-boost");
  const boosts = liveBoosts.length + (save.wallet.window.archivedIds.includes("illustrative-sponsor-boost") ? 1 : 0);
  if (save.flags.joiningSimCompleted) {
    if (save.joiningSim.stage !== "complete" || save.joiningSim.newcomerPol !== 0) throw new Error("Joining story mismatch.");
    if (boosts !== 1) throw new Error("Sponsor boost mismatch.");
    if (liveBoosts.length === 1 && (liveBoosts[0]?.type !== "earn" || liveBoosts[0].amount !== JOINING_SIM.sponsorBoost)) {
      throw new Error("Sponsor boost mismatch.");
    }
  } else if (boosts !== 0 || save.joiningSim.stage === "complete") {
    throw new Error("Joining story mismatch.");
  }
}
