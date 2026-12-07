import { getApps, initializeApp } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { FIREBASE_DEV_PROJECT_ID } from "@bfg/shared";

export function applyEmulatorHosts(): void {
  if (process.env.USE_EMULATORS !== "true") return;
  process.env.FIRESTORE_EMULATOR_HOST ||= "127.0.0.1:8080";
  process.env.FIREBASE_AUTH_EMULATOR_HOST ||= "127.0.0.1:9099";
  process.env.FIREBASE_STORAGE_EMULATOR_HOST ||= "127.0.0.1:9199";
}

export function initAdmin(): { auth: Auth; db: Firestore; projectId: string } {
  applyEmulatorHosts();
  const projectId = process.env.FIREBASE_PROJECT_ID || FIREBASE_DEV_PROJECT_ID;
  const app = getApps()[0] ?? initializeApp({ projectId });
  return { auth: getAuth(app), db: getFirestore(app), projectId };
}
