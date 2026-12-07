import type { User } from "firebase/auth";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInAnonymously,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { UserProfile } from "@bfg/shared";
import { apiRequest } from "../lib/api";
import { firebaseServices } from "../lib/firebase";

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  profileError: string | null;
  setProfile: (profile: UserProfile) => void;
  refreshProfile: (user: User) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (displayName: string, email: string, password: string) => Promise<void>;
  signInGuest: () => Promise<void>;
  signOutUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);

  async function refreshProfile(nextUser: User): Promise<void> {
    const token = await nextUser.getIdToken();
    const body = await apiRequest<{ profile: UserProfile }>("/api/me", token);
    setProfile(body.profile);
    setProfileError(null);
  }

  useEffect(() => {
    return onAuthStateChanged(firebaseServices.auth, (next) => {
      setUser(next);
      if (!next) {
        setProfile(null);
        setProfileError(null);
        setLoading(false);
        return;
      }
      setLoading(true);
      void refreshProfile(next)
        .catch((error: unknown) => {
          setProfile(null);
          setProfileError(error instanceof Error ? error.message : "Could not load your save.");
        })
        .finally(() => setLoading(false));
    });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      loading,
      profileError,
      setProfile,
      refreshProfile,
      async signIn(email, password) {
        await signInWithEmailAndPassword(firebaseServices.auth, email.trim(), password);
      },
      async signUp(displayName, email, password) {
        const credential = await createUserWithEmailAndPassword(firebaseServices.auth, email.trim(), password);
        await updateProfile(credential.user, { displayName: displayName.trim() });
        await refreshProfile(credential.user);
      },
      async signInGuest() {
        const credential = await signInAnonymously(firebaseServices.auth);
        await updateProfile(credential.user, { displayName: "Guest Runner" });
        await refreshProfile(credential.user);
      },
      async signOutUser() {
        await signOut(firebaseServices.auth);
      },
    }),
    [user, profile, loading, profileError],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("AuthProvider is missing.");
  return value;
}
