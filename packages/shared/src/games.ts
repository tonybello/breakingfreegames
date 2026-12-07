import type { GameId } from "./ids.js";
import { GAME_IDS } from "./ids.js";

export interface GameDefinition {
  id: GameId;
  chapter: number;
  title: string;
  subtitle: string;
  summary: string;
  status: "playable" | "reserved";
  /** Multiplayer sessions are a future platform feature. None are open. */
  multiplayer: "reserved";
}

export const GAMES: readonly GameDefinition[] = [
  {
    id: "prison-break",
    chapter: 1,
    title: "Visionary",
    subtitle: "The Great Escape — Prison Break",
    summary: "Help fictional citizens leave a training prison. Learn a simulated wallet, then use that knowledge to free other people.",
    status: "playable",
    multiplayer: "reserved",
  },
  {
    id: "open-ledger",
    chapter: 2,
    title: "Contributor",
    subtitle: "The Open Ledger",
    summary: "A reserved slot for a lesson about public records. It is not playable in this version.",
    status: "reserved",
    multiplayer: "reserved",
  },
  {
    id: "keyforge-citadel",
    chapter: 3,
    title: "Builder",
    subtitle: "Keyforge Citadel",
    summary: "A reserved slot for a lesson about keys and custody. It is not playable in this version.",
    status: "reserved",
    multiplayer: "reserved",
  },
  {
    id: "consensus-reef",
    chapter: 4,
    title: "Master",
    subtitle: "Consensus Reef",
    summary: "A reserved slot for a lesson about agreement in a network. It is not playable in this version.",
    status: "reserved",
    multiplayer: "reserved",
  },
  {
    id: "practice-market",
    chapter: 5,
    title: "Advocate",
    subtitle: "The Practice Market",
    summary:
      "A reserved slot for a simulated trading lesson. It does not connect to BreakingFreeMarket.com.",
    status: "reserved",
    multiplayer: "reserved",
  },
  {
    id: "node-runners",
    chapter: 6,
    title: "Leader",
    subtitle: "Node Runners",
    summary: "A reserved slot for a lesson about running a node. It is not playable in this version.",
    status: "reserved",
    multiplayer: "reserved",
  },
  {
    id: "seed-vault",
    chapter: 7,
    title: "Architect",
    subtitle: "Seed Vault",
    summary: "A reserved slot for a lesson about backup phrases. It is not playable in this version.",
    status: "reserved",
    multiplayer: "reserved",
  },
  {
    id: "bridge-of-trust",
    chapter: 8,
    title: "Connector",
    subtitle: "Bridge of Trust",
    summary: "A reserved slot for a lesson about moving value between systems. It is not playable in this version.",
    status: "reserved",
    multiplayer: "reserved",
  },
  {
    id: "governance-spire",
    chapter: 9,
    title: "Strategist",
    subtitle: "Governance Spire",
    summary: "A reserved slot for a lesson about collective decisions. It is not playable in this version.",
    status: "reserved",
    multiplayer: "reserved",
  },
  {
    id: "cold-storage",
    chapter: 10,
    title: "Elevator",
    subtitle: "Cold Storage",
    summary: "A reserved slot for a lesson about offline custody. It is not playable in this version.",
    status: "reserved",
    multiplayer: "reserved",
  },
  {
    id: "public-square",
    chapter: 11,
    title: "Innovator",
    subtitle: "The Public Square",
    summary: "A reserved slot for a lesson about open participation. It is not playable in this version.",
    status: "reserved",
    multiplayer: "reserved",
  },
  {
    id: "free-horizon",
    chapter: 12,
    title: "Legacy",
    subtitle: "Free Horizon",
    summary: "A reserved slot for the closing chapter of Breaking Free World. It is not playable in this version.",
    status: "reserved",
    multiplayer: "reserved",
  },
];

export function getGame(id: string): GameDefinition | undefined {
  return GAMES.find((game) => game.id === id);
}

export function assertGameRegistry(): void {
  if (GAMES.length !== 12) {
    throw new Error("Breaking Free World is designed as 12 game slots.");
  }
  const ids = GAMES.map((game) => game.id);
  if (new Set(ids).size !== ids.length) {
    throw new Error("Game ids must be unique.");
  }
  for (const id of GAME_IDS) {
    if (!ids.includes(id)) {
      throw new Error(`Missing game slot ${id}.`);
    }
  }
  const playable = GAMES.filter((game) => game.status === "playable");
  if (playable.length !== 1 || playable[0]?.id !== "prison-break") {
    throw new Error("Only Prison Break is playable in this version.");
  }
  if (GAMES.some((game) => game.multiplayer !== "reserved")) {
    throw new Error("Multiplayer is reserved.");
  }
}
