import { getApp, getApps, initializeApp, type FirebaseOptions } from "firebase/app";
import { connectAuthEmulator, getAuth, type Auth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore, type Firestore } from "firebase/firestore";
import { connectStorageEmulator, getStorage, type FirebaseStorage } from "firebase/storage";

const flags = globalThis as typeof globalThis & { __bfgEmulators?: boolean };

export function initFirebaseClient(
  options: FirebaseOptions,
  useEmulators: boolean,
): { auth: Auth; db: Firestore; storage: FirebaseStorage } {
  const app = getApps().length > 0 ? getApp() : initializeApp(options);
  const auth = getAuth(app);
  const db = getFirestore(app);
  const storage = getStorage(app);
  if (useEmulators && !flags.__bfgEmulators) {
    connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
    connectFirestoreEmulator(db, "127.0.0.1", 8080);
    connectStorageEmulator(storage, "127.0.0.1", 9199);
    flags.__bfgEmulators = true;
  }
  return { auth, db, storage };
}
