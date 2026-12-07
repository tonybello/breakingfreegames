import { COLLECTIONS, createProfile, detachPendingFlush, parseUserProfile, sanitizeDisplayName, type UserProfile } from "@bfg/shared";
import type { Firestore } from "firebase-admin/firestore";
import {
  MissingProfileError,
  SaveCorruptError,
  StoreUnavailableError,
  type PlayerIdentity,
  type PlayerStore,
} from "./playerStore.js";

export class FirestorePlayerStore implements PlayerStore {
  constructor(private readonly db: Firestore) {}

  private ref(uid: string) {
    return this.db.collection(COLLECTIONS.users).doc(uid);
  }

  async getOrCreate(identity: PlayerIdentity, now: string): Promise<UserProfile> {
    try {
      return await this.db.runTransaction(async (tx) => {
        const ref = this.ref(identity.uid);
        const snap = await tx.get(ref);
        if (snap.exists) {
          const parsed = parseUserProfile(snap.data());
          if (!parsed) throw new SaveCorruptError();
          if (!identity.displayName) return parsed;
          const name = sanitizeDisplayName(identity.displayName);
          if (name === parsed.displayName) return parsed;
          const next = { ...parsed, displayName: name, updatedAt: now };
          tx.set(ref, next);
          return next;
        }
        const created = createProfile({
          uid: identity.uid,
          displayName: identity.displayName,
          email: identity.email,
          now,
        });
        tx.set(ref, created);
        return created;
      });
    } catch (error) {
      if (error instanceof SaveCorruptError) throw error;
      throw new StoreUnavailableError();
    }
  }

  async modify(uid: string, change: (profile: UserProfile) => UserProfile): Promise<UserProfile> {
    try {
      return await this.db.runTransaction(async (tx) => {
        const ref = this.ref(uid);
        const snap = await tx.get(ref);
        if (!snap.exists) throw new MissingProfileError();
        const parsed = parseUserProfile(snap.data());
        if (!parsed) throw new SaveCorruptError();
        const next = change(parsed);
        if (next === parsed) return next;
        const pending = detachPendingFlush(next.save.wallet);
        tx.set(ref, next);
        for (const entry of pending) tx.set(ref.collection("ledger").doc(entry.id), entry);
        return next;
      });
    } catch (error) {
      if (error instanceof SaveCorruptError || error instanceof MissingProfileError) throw error;
      throw new StoreUnavailableError();
    }
  }
}
