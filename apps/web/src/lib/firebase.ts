import { initFirebaseClient } from "@bfg/firebase-config/client";

export const firebaseServices = initFirebaseClient(
  {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  },
  import.meta.env.VITE_USE_EMULATORS === "true",
);

export const usingEmulators = import.meta.env.VITE_USE_EMULATORS === "true";
