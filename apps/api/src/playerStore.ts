import { createProfile, detachPendingFlush, sanitizeDisplayName, type UserProfile } from "@bfg/shared";

export interface PlayerIdentity {
  uid: string;
  email: string | null;
  displayName: string | null;
}

export interface PlayerStore {
  getOrCreate(identity: PlayerIdentity, now: string): Promise<UserProfile>;
  modify(uid: string, change: (profile: UserProfile) => UserProfile): Promise<UserProfile>;
}

export class MissingProfileError extends Error {
  constructor() {
    super("No save file yet.");
    this.name = "MissingProfileError";
  }
}

export class SaveCorruptError extends Error {
  constructor() {
    super("Save file could not be read.");
    this.name = "SaveCorruptError";
  }
}

export class StoreUnavailableError extends Error {
  constructor() {
    super("Store unavailable");
    this.name = "StoreUnavailableError";
  }
}

export class AuthUnavailableError extends Error {
  constructor() {
    super("Auth unavailable");
    this.name = "AuthUnavailableError";
  }
}

export class MemoryPlayerStore implements PlayerStore {
  private readonly profiles = new Map<string, UserProfile>();
  private readonly tails = new Map<string, Promise<void>>();
  private readonly ledgerArchive = new Map<string, { id: string }[]>();

  private enqueue<T>(uid: string, task: () => Promise<T>): Promise<T> {
    const previous = this.tails.get(uid) ?? Promise.resolve();
    const run = previous.then(task, task);
    this.tails.set(
      uid,
      run.then(
        () => undefined,
        () => undefined,
      ),
    );
    return run;
  }

  getOrCreate(identity: PlayerIdentity, now: string): Promise<UserProfile> {
    return this.enqueue(identity.uid, async () => {
      const existing = this.profiles.get(identity.uid);
      if (existing) return this.withFreshName(existing, identity, now);
      const created = createProfile({
        uid: identity.uid,
        displayName: identity.displayName,
        email: identity.email,
        now,
      });
      this.profiles.set(identity.uid, created);
      return created;
    });
  }

  modify(uid: string, change: (profile: UserProfile) => UserProfile): Promise<UserProfile> {
    return this.enqueue(uid, async () => {
      const current = this.profiles.get(uid);
      if (!current) throw new MissingProfileError();
      const next = change(current);
      if (next === current) return next;
      const pending = detachPendingFlush(next.save.wallet);
      const archived = this.ledgerArchive.get(uid) ?? [];
      this.ledgerArchive.set(uid, archived.concat(pending));
      this.profiles.set(uid, next);
      return next;
    });
  }

  private withFreshName(existing: UserProfile, identity: PlayerIdentity, now: string): UserProfile {
    if (!identity.displayName) return existing;
    const name = sanitizeDisplayName(identity.displayName);
    if (name === existing.displayName) return existing;
    const next = { ...existing, displayName: name, updatedAt: now };
    this.profiles.set(identity.uid, next);
    return next;
  }
}
