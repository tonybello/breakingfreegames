import "./env.js";
import { initAdmin } from "@bfg/firebase-config/admin";
import type { Auth } from "firebase-admin/auth";
import { createApp } from "./app.js";
import { AuthUnavailableError, type PlayerIdentity } from "./playerStore.js";
import { FirestorePlayerStore } from "./firestoreStore.js";

const admin = initAdmin();
const app = createApp({
  store: new FirestorePlayerStore(admin.db),
  authenticate: (header) => authenticate(admin.auth, header),
});

const port = Number(process.env.PORT || 8081);
app.listen(port, () => {
  console.log(`Breaking Free Games API listening on ${port}`);
});

async function authenticate(auth: Auth, header: string | undefined): Promise<PlayerIdentity | null> {
  if (!header?.startsWith("Bearer ")) return null;
  const token = header.slice("Bearer ".length).trim();
  if (!token) return null;
  try {
    const decoded = await auth.verifyIdToken(token);
    const user = await auth.getUser(decoded.uid);
    return {
      uid: user.uid,
      email: user.email ?? null,
      displayName: user.displayName ?? null,
    };
  } catch (error) {
    const code = typeof error === "object" && error && "code" in error ? String((error as { code: unknown }).code) : "";
    if (code.includes("id-token") || code.includes("argument-error") || code.includes("invalid")) return null;
    throw new AuthUnavailableError();
  }
}
