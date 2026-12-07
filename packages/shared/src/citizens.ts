import type { AchievementId, AreaId, CitizenId } from "./ids.js";
import { JOINING_SIM, XP } from "./ids.js";
import type { PrisonBreakSave } from "./profile.js";

export interface CitizenStory {
  id: CitizenId;
  name: string;
  role: string;
  areaId: AreaId;
  flag: "rescuedLina" | "rescuedOmar" | "rescuedSable";
  achievement: AchievementId;
  xp: number;
  lines: readonly string[];
  freed: string;
  retry: string;
}

export const CITIZENS: Record<CitizenId, CitizenStory> = {
  lina: {
    id: "lina",
    name: "Lina",
    role: "Message runner",
    areaId: "yard",
    flag: "rescuedLina",
    achievement: "citizen_lina",
    xp: XP.rescueLina,
    lines: [
      "I am Lina. I carried the loudspeaker's messages because it promised to hold everyone's balance.",
      "I want out. Those messages spent for people who never agreed. If I learn which steps are mine, I can walk without the alarm choosing for me.",
      "The safe tiles are footprints I choose myself. The red tiles spend for me. Walk the numbered footprints, in order.",
    ],
    freed: "Lina steps off the alarm tiles. She is free to leave with you.",
    retry: "That step was an alarm tile. Follow the numbered footprints.",
  },
  omar: {
    id: "omar",
    name: "Omar",
    role: "Lamp apprentice",
    areaId: "workshop",
    flag: "rescuedOmar",
    achievement: "citizen_omar",
    xp: XP.rescueOmar,
    lines: [
      "Omar. They handed me finished tools and hid the part that turns them on.",
      "I want to leave with a lamp I can explain. Learning the pieces means I am not waiting for someone else to switch my life on.",
      "Build it with me. Frame first, then the lens, then the switch.",
    ],
    freed: "Omar's lamp lights. He can carry it out himself.",
    retry: "The pieces are out of order. Frame, then lens, then switch.",
  },
  sable: {
    id: "sable",
    name: "Sable",
    role: "Record keeper",
    areaId: "server-core",
    flag: "rescuedSable",
    achievement: "citizen_sable",
    xp: XP.rescueSable,
    lines: [
      "Sable. I kept the records, but one cable sends them without my signature.",
      "I want my name on what leaves this rack. Learning the difference means I can refuse a spend I did not sign.",
      "Three cables leave this rack. Cut the one that spends without asking.",
    ],
    freed: "The auto-spend cable goes dark. Sable signs her own record and walks free.",
    retry: "That cable is not the one spending without a signature.",
  },
};

export const LINA_PATH = [0, 1, 4, 7] as const;
export const OMAR_PARTS = ["frame", "lens", "switch"] as const;
export type OmarPart = (typeof OMAR_PARTS)[number];
export const SABLE_CABLES = ["signed", "auto", "idle"] as const;
export type SableCable = (typeof SABLE_CABLES)[number];

export type RescueAnswer =
  | { citizenId: "lina"; tiles: number[] }
  | { citizenId: "omar"; parts: OmarPart[] }
  | { citizenId: "sable"; cable: SableCable };

export function countRescueFlags(flags: Pick<PrisonBreakSave["flags"], "rescuedLina" | "rescuedOmar" | "rescuedSable">): number {
  return [flags.rescuedLina, flags.rescuedOmar, flags.rescuedSable].filter(Boolean).length;
}

export function rescueCount(save: PrisonBreakSave): number {
  return countRescueFlags(save.flags);
}

export function gradeRescue(answer: RescueAnswer): boolean {
  if (answer.citizenId === "lina") {
    return answer.tiles.length === LINA_PATH.length && answer.tiles.every((tile, index) => tile === LINA_PATH[index]);
  }
  if (answer.citizenId === "omar") {
    return answer.parts.length === OMAR_PARTS.length && answer.parts.every((part, index) => part === OMAR_PARTS[index]);
  }
  return answer.cable === "auto";
}

export const BOOK_PAGES: readonly { title: string; body: string }[] = [
  {
    title: "What this prison is",
    body: "You are in a training prison run by a system that decides, spends, and speaks for the people inside it. Breaking Free, in this adventure, means learning how that control works and then helping someone else step out of it.",
  },
  {
    title: "Educate, Empower, Elevate, Earn, Excel",
    body: "Educate: learn what a wallet and a signature are for. Empower: use a tool you understand. Elevate: bring another person with you. Earn: receive simulated POL only for lessons inside this game. Excel: leave the first ring as a Visionary, an educational rank in this world.",
  },
  {
    title: "This book is free",
    body: "The Book of Freedom is a tool in your backpack. Picking it up does not buy anything. No real book is purchased, and the pages can be opened again whenever a puzzle needs a clue.",
  },
];

export function bookClue(save: PrisonBreakSave): string {
  if (!save.flags.visionSolved) {
    return "Vision terminal: your secret is the key that approves a spend, only you can spend the play money, and you cannot cash it out.";
  }
  if (!save.flags.walletSecured && !save.flags.gateOpen) {
    return "Copy the fictional private key into the software safe. Anyone who gets a private key controls that wallet. Also copy the wallet address. The address is the part you can share. The Book of Freedom plus 12 simulated POL makes you a Visionary.";
  }
  if (!save.flags.yardCache) {
    return "The yard cache pays simulated POL once. It is a lesson drop, not cash.";
  }
  if (rescueCount(save) < 2) {
    return "Lina: follow the numbered footprints. Omar: frame, then lens, then switch. Sable: cut the cable that spends without asking. Two rescues open the way to the gate.";
  }
  if (!save.tools.includes("signal_key")) {
    return "Quill's bench crafts a Signal Key for 25 simulated POL. It opens the server door and nothing outside this game.";
  }
  if (!save.flags.coreSolved) {
    return "A transaction is created, then signed, then broadcast, then confirmed. The Gate Cipher is a game item, not a credential.";
  }
  if (!save.flags.gateOpen) {
    return "The outer gate wants the Signal Key, the Gate Cipher, and at least two freed citizens. The joining story in the workshop is optional and moves no real money.";
  }
  return "You left the first ring. Level 2 — Contributor is the next chapter, and it is not open yet.";
}

export const JOINING_PICKS = ["nia", "cole", "activation", "purchase"] as const;
export type JoiningPick = (typeof JOINING_PICKS)[number];

export const JOINING_PEOPLE = [
  {
    id: "nia" as const,
    name: "Nia",
    note: "Pays the story price of $9.99, accepts 13 story POL, and turns the Join Switch.",
  },
  {
    id: "cole" as const,
    name: "Cole",
    note: "Pays the story price of $9.99 and stops. The Join Switch stays off.",
  },
] as const;

export const JOINING_COPY = {
  banner:
    "Simulation only. No real book is purchased. No cryptocurrency is transferred. No commission is paid. No membership is activated.",
  idle: `Two fictional people appear in the story. Each would pay $${JOINING_SIM.illustratedPriceUsd} for the book. Only the one who also completes the Join Switch is a qualifying direct member. That purchase does not happen here.`,
  gifted: `The story offers Nia ${JOINING_SIM.welcomeGift} simulated POL as a welcome gift. This number is not added to your wallet. Buying the book did not activate anything.`,
  switched: `Nia spends those ${JOINING_SIM.joinSwitch} story POL on the Join Switch. She has the book and at least 12 story POL, so the story calls her Level 1 — Visionary. Your rank comes from your own book and your own simulated POL. Her story POL never enters your wallet.`,
  complete: `The story then illustrates a ${JOINING_SIM.sponsorBoost} POL sponsor boost for you. This is not an affiliate commission, and it cannot be withdrawn.`,
} as const;
