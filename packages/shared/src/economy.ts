import type { AreaId, CitizenId } from "./ids.js";

export interface LedgerEntry {
  id: string;
  type: "earn" | "spend";
  amount: number;
  reason: string;
  at: string;
}

/**
 * A teaching balance. `kind` and `asset` keep it distinct from any real wallet.
 * Amounts are whole numbers so the game never depends on floating-point money.
 * Older rows leave the player document and are stored at `users/{uid}/ledger/{entryId}`.
 * `archivedNet` keeps the balance check working for saves written before paging existed.
 */
export interface LedgerWindow {
  archivedCount: number;
  archivedNet: number;
  archivedIds: string[];
}

/** Live rows kept on the player document. Older rows are flushed to the ledger subcollection. */
export const LEDGER_PAGE_SIZE = 24;

export function emptyLedgerWindow(): LedgerWindow {
  return { archivedCount: 0, archivedNet: 0, archivedIds: [] };
}

export function ledgerNet(entries: readonly LedgerEntry[]): number {
  return entries.reduce((sum, entry) => sum + (entry.type === "earn" ? entry.amount : -entry.amount), 0);
}

export interface SimulatedWallet {
  kind: "simulated";
  asset: "POL_SIM";
  balance: number;
  ledger: LedgerEntry[];
  window: LedgerWindow;
  /** Rows waiting for the store to write `users/{uid}/ledger/{entryId}`. Never parsed back from a save. */
  pendingFlush?: LedgerEntry[];
}

export function retainLedger(wallet: SimulatedWallet): LedgerEntry[] {
  if (!wallet.window) wallet.window = emptyLedgerWindow();
  const flushed: LedgerEntry[] = [];
  while (wallet.ledger.length > LEDGER_PAGE_SIZE) {
    const entry = wallet.ledger.shift();
    if (!entry) break;
    flushed.push(entry);
    wallet.window.archivedCount += 1;
    wallet.window.archivedNet += entry.type === "earn" ? entry.amount : -entry.amount;
    if (!wallet.window.archivedIds.includes(entry.id)) wallet.window.archivedIds.push(entry.id);
  }
  if (flushed.length > 0) wallet.pendingFlush = [...(wallet.pendingFlush ?? []), ...flushed];
  return flushed;
}

export function detachPendingFlush(wallet: SimulatedWallet): LedgerEntry[] {
  const pending = wallet.pendingFlush ?? [];
  delete wallet.pendingFlush;
  return pending;
}

export type GameEvent =
  | { type: "notice"; message: string }
  | { type: "reward"; amount: number; asset: "POL_SIM" }
  | { type: "xp"; amount: number }
  | { type: "achievement"; id: string; title: string }
  | { type: "traveled"; areaId: AreaId }
  | { type: "rescued"; citizenId: CitizenId; name: string }
  | { type: "escaped"; title: "Level 1 — Visionary" };
