import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ACHIEVEMENTS } from "./achievements.js";
import { POL, SIM_WALLET, XP } from "./ids.js";
import {
  IntegrationDisabledError,
  invokeDisabledFeature,
  memberAuthBridge,
  realWalletBridge,
} from "./integrations.js";
import { parseIntent } from "./intent.js";
import { getActiveMission } from "./missions.js";
import { parseUserProfile } from "./parse.js";
import { createProfile } from "./profile.js";
import { applyIntent, assertSaveInvariants } from "./state.js";
import { detachPendingFlush, ledgerNet, retainLedger } from "./economy.js";
import type { Intent } from "./intent.js";
import type { PrisonBreakSave } from "./profile.js";

const NOW = "2026-10-21T12:00:00.000Z";

const vision = {
  type: "submit_puzzle",
  puzzleId: "vision-terminal",
  answer: { custody: "secret", control: "authorized", nature: "simulated" },
} as const satisfies Intent;

const core = {
  type: "submit_puzzle",
  puzzleId: "core-sequence",
  answer: { order: ["create", "sign", "broadcast", "confirm"] },
} as const satisfies Intent;

function must(save: PrisonBreakSave, intent: Intent): PrisonBreakSave {
  const result = applyIntent(save, intent, NOW);
  expect(result.ok, !result.ok ? result.error : "").toBe(true);
  if (!result.ok) throw new Error(result.error);
  return result.state;
}

const secure = {
  type: "secure_wallet",
  privateKey: SIM_WALLET.privateKey,
  address: SIM_WALLET.address,
} as const satisfies Intent;

const lina = { type: "rescue", answer: { citizenId: "lina", tiles: [0, 1, 4, 7] } } as const satisfies Intent;
const omar = { type: "rescue", answer: { citizenId: "omar", parts: ["frame", "lens", "switch"] } } as const satisfies Intent;

function playthrough(save: PrisonBreakSave): PrisonBreakSave {
  let next = must(save, { type: "talk", npcId: "nova" });
  next = must(next, { type: "take_book" });
  next = must(next, vision);
  next = must(next, secure);
  next = must(next, { type: "travel", to: "yard" });
  next = must(next, { type: "talk", npcId: "rex" });
  next = must(next, { type: "collect", pickupId: "yard_cache" });
  next = must(next, lina);
  next = must(next, { type: "travel", to: "workshop" });
  next = must(next, { type: "talk", npcId: "quill" });
  next = must(next, omar);
  next = must(next, { type: "craft", toolId: "signal_key" });
  next = must(next, { type: "travel", to: "server-core" });
  next = must(next, { type: "talk", npcId: "bit" });
  next = must(next, core);
  next = must(next, { type: "travel", to: "outer-gate" });
  next = must(next, { type: "talk", npcId: "warden" });
  return must(next, { type: "activate_gate" });
}

describe("prison break rules", () => {
  it("plays the five areas and awards Level 1 — Visionary", () => {
    const profile = createProfile({ uid: "ada", displayName: "Ada", email: "ada@example.com", now: NOW });
    expect(profile.memberLink).toBeNull();
    expect(profile.realWalletLink).toBeNull();
    expect(profile.affiliateLink).toBeNull();
    expect(profile.save.wallet).toEqual({
      kind: "simulated",
      asset: "POL_SIM",
      balance: 0,
      ledger: [],
      window: { archivedCount: 0, archivedNet: 0, archivedIds: [] },
    });

    let save = profile.save;
    expect(getActiveMission(save).id).toBe("wake-up");
    save = must(save, { type: "talk", npcId: "nova" });
    expect(getActiveMission(save).id).toBe("book");
    save = must(save, { type: "take_book" });
    expect(save.educationalLevel).toBe(0);
    expect(getActiveMission(save).id).toBe("vision");
    save = must(save, vision);
    expect(save.wallet.balance).toBe(15);
    expect(save.educationalLevel).toBe(1);
    expect(save.flags.visionaryAwarded).toBe(true);
    expect(save.achievements).toContain("level1_visionary");
    expect(getActiveMission(save).id).toBe("software-safe");
    const wrongKey = applyIntent(save, { type: "secure_wallet", privateKey: "shared-key", address: SIM_WALLET.address }, NOW);
    expect(wrongKey.ok).toBe(false);
    expect(wrongKey.state.wallet.balance).toBe(15);
    expect(wrongKey.state.flags.walletSecured).toBe(false);
    save = must(save, secure);
    expect(save.flags.walletSecured).toBe(true);
    expect(save.achievements).toContain("software_safe");
    expect(save.wallet.balance).toBe(15);
    const securedAgain = applyIntent(save, secure, NOW);
    expect(securedAgain.ok && securedAgain.changed).toBe(false);
    expect(getActiveMission(save).id).toBe("training-cache");
    save = must(save, { type: "travel", to: "yard" });
    save = must(save, { type: "collect", pickupId: "yard_cache" });
    expect(getActiveMission(save).id).toBe("power-of-two");
    save = must(save, lina);
    expect(save.flags.powerOfTwo).toBe(false);
    save = must(save, { type: "travel", to: "workshop" });
    save = must(save, omar);
    expect(save.flags.powerOfTwo).toBe(true);
    expect(save.achievements).toContain("power_of_two");
    expect(save.tools).toContain("freedom_beacon");
    expect(getActiveMission(save).id).toBe("signal-key");
    save = must(save, { type: "talk", npcId: "quill" });
    save = must(save, { type: "craft", toolId: "signal_key" });
    expect(getActiveMission(save).id).toBe("core-cipher");
    save = must(save, { type: "travel", to: "server-core" });
    save = must(save, { type: "talk", npcId: "bit" });
    save = must(save, core);
    expect(getActiveMission(save).id).toBe("outer-gate");
    save = must(save, { type: "travel", to: "outer-gate" });
    save = must(save, { type: "activate_gate" });

    expect(save.educationalLevel).toBe(1);
    expect(save.flags.visionaryAwarded).toBe(true);
    expect(save.achievements).toContain("level1_visionary");
    expect(save.achievements.filter((id) => id === "level1_visionary")).toHaveLength(1);
    expect(save.flags.walletSecured).toBe(true);
    expect(ACHIEVEMENTS.level1_visionary.title).toBe("Level 1 — Visionary");
    expect(save.wallet.balance).toBe(POL.vision + POL.cache - POL.signalKey + POL.core);
    expect(save.wallet.balance).toBe(20);
    expect(save.wallet.asset).toBe("POL_SIM");
    expect(save.status).toBe("complete");
    expect(getActiveMission(save).id).toBe("visionary");

    const again = applyIntent(save, { type: "activate_gate" }, NOW);
    expect(again.ok && again.changed).toBe(false);
    expect(again.state.wallet.balance).toBe(20);
  });

  it("keeps a full conversation playthrough on the published XP total", () => {
    const finished = playthrough(createProfile({ uid: "ada", displayName: "Ada", email: null, now: NOW }).save);
    const expected =
      XP.talkNova +
      XP.book +
      XP.vision +
      XP.safe +
      XP.talkRex +
      XP.cache +
      XP.rescueLina +
      XP.talkQuill +
      XP.rescueOmar +
      XP.powerOfTwo +
      XP.craft +
      XP.talkBit +
      XP.core +
      XP.talkWarden +
      XP.gate;
    expect(finished.xp).toBe(expected);
    expect(finished.xp).toBe(575);
    const roundTrip = parseUserProfile({
      ...createProfile({ uid: "ada", displayName: "Ada", email: null, now: NOW }),
      save: finished,
      updatedAt: finished.updatedAt,
    });
    expect(roundTrip?.save.educationalLevel).toBe(1);
    expect(roundTrip?.realWalletLink).toBeNull();
  });

  it("rejects skipped doors, wrong answers, and unfunded crafting", () => {
    let save = createProfile({ uid: "ada", displayName: "A", email: null, now: NOW }).save;
    expect(applyIntent(save, { type: "travel", to: "yard" }, NOW).ok).toBe(false);
    save = must(save, { type: "talk", npcId: "nova" });
    expect(applyIntent(save, vision, NOW).ok).toBe(false);
    save = must(save, { type: "take_book" });
    const wrong = applyIntent(
      save,
      {
        type: "submit_puzzle",
        puzzleId: "vision-terminal",
        answer: { custody: "password", control: "any-npc", nature: "real" },
      },
      NOW,
    );
    expect(wrong.ok).toBe(false);
    expect(wrong.state.wallet.balance).toBe(0);

    save = must(save, vision);
    save = must(save, { type: "travel", to: "yard" });
    save = must(save, { type: "travel", to: "workshop" });
    save = must(save, { type: "talk", npcId: "quill" });
    const broke = applyIntent(save, { type: "craft", toolId: "signal_key" }, NOW);
    expect(broke.ok).toBe(false);
    expect(broke.state.wallet.balance).toBe(15);
    expect(applyIntent(save, { type: "travel", to: "server-core" }, NOW).ok).toBe(false);
  });

  it("does not pay twice for the same cache", () => {
    let save = createProfile({ uid: "ada", displayName: "Ada", email: null, now: NOW }).save;
    save = must(save, { type: "talk", npcId: "nova" });
    save = must(save, { type: "take_book" });
    save = must(save, vision);
    save = must(save, { type: "travel", to: "yard" });
    save = must(save, { type: "collect", pickupId: "yard_cache" });
    const repeat = must(save, { type: "collect", pickupId: "yard_cache" });
    expect(repeat.wallet.balance).toBe(35);
    expect(repeat.wallet.ledger.filter((entry) => entry.id === "yard-cache")).toHaveLength(1);
  });

  it("pays the illustrative sponsor boost once and leaves membership untouched", () => {
    let save = createProfile({ uid: "ada", displayName: "Ada", email: null, now: NOW }).save;
    save = must(save, { type: "talk", npcId: "nova" });
    save = must(save, { type: "take_book" });
    save = must(save, vision);
    expect(save.educationalLevel).toBe(1);
    save = must(save, { type: "travel", to: "yard" });
    save = must(save, { type: "travel", to: "workshop" });
    const wrongPerson = applyIntent(save, { type: "advance_joining_sim", pick: "cole" }, NOW);
    expect(wrongPerson.ok).toBe(false);
    expect(save.wallet.balance).toBe(15);
    save = must(save, { type: "advance_joining_sim", pick: "nia" });
    expect(save.joiningSim).toEqual({ stage: "gifted", newcomerPol: 13 });
    expect(save.wallet.balance).toBe(15);
    save = must(save, { type: "advance_joining_sim" });
    expect(save.joiningSim.stage).toBe("switched");
    expect(save.educationalLevel).toBe(1);
    expect(save.achievements.filter((id) => id === "level1_visionary")).toHaveLength(1);
    expect(save.wallet.balance).toBe(15);
    const bookOnly = applyIntent(save, { type: "advance_joining_sim", pick: "purchase" }, NOW);
    expect(bookOnly.ok).toBe(false);
    expect(save.wallet.balance).toBe(15);
    save = must(save, { type: "advance_joining_sim", pick: "activation" });
    expect(save.wallet.balance).toBe(25);
    expect(save.flags.joiningSimCompleted).toBe(true);
    const repeat = must(save, { type: "advance_joining_sim", pick: "activation" });
    expect(repeat.wallet.balance).toBe(25);
    expect(repeat.wallet.ledger.filter((entry) => entry.id === "illustrative-sponsor-boost")).toHaveLength(1);
  });

  it("refuses the gate until two citizens are free and keeps an older completed save", () => {
    let save = createProfile({ uid: "ada", displayName: "Ada", email: null, now: NOW }).save;
    save = playthrough(save);
    const blocked = createProfile({ uid: "ada", displayName: "Ada", email: null, now: NOW }).save;
    let partial = must(blocked, { type: "talk", npcId: "nova" });
    partial = must(partial, { type: "take_book" });
    partial = must(partial, vision);
    partial = must(partial, secure);
    partial = must(partial, { type: "travel", to: "yard" });
    partial = must(partial, { type: "collect", pickupId: "yard_cache" });
    partial = must(partial, lina);
    partial = must(partial, { type: "travel", to: "workshop" });
    partial = must(partial, { type: "talk", npcId: "quill" });
    partial = must(partial, { type: "craft", toolId: "signal_key" });
    partial = must(partial, { type: "travel", to: "server-core" });
    partial = must(partial, { type: "talk", npcId: "bit" });
    partial = must(partial, core);
    partial = must(partial, { type: "travel", to: "outer-gate" });
    const refused = applyIntent(partial, { type: "activate_gate" }, NOW);
    expect(refused.ok).toBe(false);
    expect(refused.state.flags.gateOpen).toBe(false);

    const unsecured = structuredClone(save);
    unsecured.flags.walletSecured = false;
    unsecured.achievements = unsecured.achievements.filter((id) => id !== "software_safe");
    unsecured.flags.gateOpen = false;
    unsecured.status = "in_progress";
    const needsSafe = applyIntent(unsecured, { type: "activate_gate" }, NOW);
    expect(needsSafe.ok).toBe(false);
    if (!needsSafe.ok) expect(needsSafe.error).toContain("private key");
    expect(needsSafe.state.flags.gateOpen).toBe(false);
    expect(needsSafe.state.wallet.balance).toBe(20);

    const legacy = structuredClone(save);
    delete (legacy.flags as { bookFound?: boolean }).bookFound;
    delete (legacy as { joiningSim?: unknown }).joiningSim;
    legacy.tools = legacy.tools.filter((tool) => tool === "signal_key" || tool === "gate_cipher");
    legacy.achievements = legacy.achievements.filter((id) =>
      ["first_contact", "eyes_open", "training_drop", "toolwright", "core_literate", "level1_visionary"].includes(id),
    );
    legacy.flags.rescuedLina = undefined as unknown as boolean;
    legacy.flags.rescuedOmar = undefined as unknown as boolean;
    legacy.flags.rescuedSable = undefined as unknown as boolean;
    legacy.flags.powerOfTwo = undefined as unknown as boolean;
    legacy.flags.joiningSimCompleted = undefined as unknown as boolean;
    legacy.flags.bookFound = undefined as unknown as boolean;
    delete (legacy.flags as { practiceCleared?: boolean }).practiceCleared;
    delete (legacy.flags as { walletSecured?: boolean }).walletSecured;
    delete (legacy.wallet as { window?: unknown }).window;
    delete (legacy as { marks?: unknown }).marks;
    const profile = createProfile({ uid: "ada", displayName: "Ada", email: null, now: NOW });
    const parsed = parseUserProfile({
      ...profile,
      save: legacy,
      updatedAt: legacy.updatedAt,
    });
    expect(parsed?.save.flags.bookFound).toBe(false);
    expect(parsed?.save.flags.gateOpen).toBe(true);
    expect(parsed?.save.educationalLevel).toBe(1);
    expect(parsed?.save.wallet.balance).toBe(20);
    expect(parsed?.save.joiningSim).toEqual({ stage: "idle", newcomerPol: 0 });
    expect(parsed?.save.flags.powerOfTwo).toBe(false);
    expect(parsed?.save.flags.practiceCleared).toBe(false);
    expect(parsed?.save.flags.walletSecured).toBe(false);
    expect(parsed?.save.marks).toEqual([]);
    expect(parsed?.save.wallet.window).toEqual({ archivedCount: 0, archivedNet: 0, archivedIds: [] });
  });

  it("lets optional practice and exploration pay experience without POL", () => {
    let save = playthrough(createProfile({ uid: "ada", displayName: "Ada", email: null, now: NOW }).save);
    const balance = save.wallet.balance;
    const xp = save.xp;
    save = must(save, { type: "find_mark", markId: "gate" });
    save = must(save, { type: "travel", to: "server-core" });
    save = must(save, { type: "practice_round", answer: { order: ["create", "sign", "broadcast", "confirm"] } });
    const again = must(save, { type: "practice_round", answer: { order: ["create", "sign", "broadcast", "confirm"] } });
    expect(again.xp).toBe(save.xp);
    expect(again.wallet.balance).toBe(balance);
    save = must(save, { type: "travel", to: "workshop" });
    save = must(save, { type: "travel", to: "yard" });
    save = must(save, { type: "find_mark", markId: "yard" });
    save = must(save, { type: "travel", to: "cell-block" });
    save = must(save, { type: "find_mark", markId: "cell" });
    expect(save.achievements).toContain("pathfinder");
    expect(save.achievements).toContain("practice_round");
    expect(save.wallet.balance).toBe(balance);
    expect(save.xp).toBe(xp + XP.mark * 3 + XP.practice);
    const repeatMark = must(save, { type: "find_mark", markId: "cell" });
    expect(repeatMark.xp).toBe(save.xp);
    expect(repeatMark.wallet.ledger).toHaveLength(save.wallet.ledger.length);
  });

  it("pages the ledger past the old 40 row limit without changing the balance", () => {
    const save = createProfile({ uid: "ada", displayName: "Ada", email: null, now: NOW }).save;
    for (let index = 0; index < 50; index += 1) {
      save.wallet.ledger.push({ id: `lesson-${index}`, type: "earn", amount: 1, reason: "Paged lesson", at: NOW });
      save.wallet.balance += 1;
    }
    retainLedger(save.wallet);
    expect(save.wallet.ledger).toHaveLength(24);
    expect(save.wallet.window.archivedCount).toBe(26);
    expect(save.wallet.window.archivedNet + ledgerNet(save.wallet.ledger)).toBe(50);
    assertSaveInvariants(save);
    const flushed = detachPendingFlush(save.wallet);
    expect(flushed).toHaveLength(26);
    expect(save.wallet.pendingFlush).toBeUndefined();
    const profile = createProfile({ uid: "ada", displayName: "Ada", email: null, now: NOW });
    profile.save = save;
    const parsed = parseUserProfile(profile);
    expect(parsed?.save.wallet.balance).toBe(50);
    expect(parsed?.save.wallet.ledger).toHaveLength(24);
    expect(parsed?.save.wallet.window.archivedIds).toContain("lesson-0");
  });

  it("ignores a client-supplied balance", () => {
    const parsed = parseIntent({ type: "sync_position", areaId: "cell-block", x: 220, y: 340, balance: 9999 });
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.intent).not.toHaveProperty("balance");
    expect(parseIntent({ type: "set_balance", amount: 9999 }).ok).toBe(false);
    const save = createProfile({ uid: "ada", displayName: "Ada", email: null, now: NOW }).save;
    const moved = applyIntent(save, { type: "sync_position", areaId: "cell-block", x: 300, y: 300 }, NOW);
    expect(moved.ok && moved.state.wallet.balance).toBe(0);
  });
});

describe("disabled integrations", () => {
  it("fails closed for every reserved bridge", async () => {
    await expect(memberAuthBridge.verifyMemberToken("member-token")).rejects.toBeInstanceOf(IntegrationDisabledError);
    await expect(realWalletBridge.getWalletLinkageStatus("member")).rejects.toBeInstanceOf(IntegrationDisabledError);
    const features = [
      "member-auth",
      "membership-levels",
      "real-wallets",
      "marketplace",
      "affiliate-commissions",
      "membership-upgrades",
      "multiplayer",
    ] as const;
    for (const feature of features) {
      await expect(invokeDisabledFeature(feature)).rejects.toMatchObject({ feature });
    }
  });

  it("contains no live endpoints or key material", () => {
    const source = readFileSync(new URL("./integrations.ts", import.meta.url), "utf8");
    expect(source).not.toMatch(/https?:\/\//);
    expect(source).not.toMatch(/\bfetch\s*\(|\baxios\b|\bethers\b|\bweb3\b/i);
  });
});
