import { useState, type FormEvent } from "react";
import { LOGO_SRC } from "../brand/sites";
import { usingEmulators } from "../lib/firebase";
import { ghostButton, fieldClass, labelClass, primaryButton } from "../styles";
import { useAuth } from "./AuthProvider";
import { authErrorMessage, validateSignIn, validateSignUp } from "./validate";

export function AuthScreen() {
  const auth = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const validation =
      mode === "signup"
        ? validateSignUp({ displayName, email, password })
        : validateSignIn({ email, password });
    if (validation) {
      setError(validation);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      if (mode === "signup") await auth.signUp(displayName, email, password);
      else await auth.signIn(email, password);
    } catch (caught) {
      setError(authErrorMessage(caught));
    } finally {
      setBusy(false);
    }
  }

  async function guest() {
    setBusy(true);
    setError(null);
    try {
      await auth.signInGuest();
    } catch (caught) {
      setError(authErrorMessage(caught));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-4 py-10 pr-24 lg:grid-cols-2">
      <section>
        <img src={LOGO_SRC} alt="Breaking Free" className="mb-6 h-52 w-52 rounded-2xl bg-black object-contain ring-2 ring-logo" />
        <p className="text-sm uppercase tracking-[0.2em] text-cyan">Breaking Free World</p>
        <h1 className="mt-3 text-4xl font-semibold text-white sm:text-5xl">The Great Escape</h1>
        <p className="mt-4 max-w-xl text-mist/80">
          An independent game platform. Accounts created here are game accounts. They are not Breaking Free
          memberships. POL in this world is simulated and has no cash value.
        </p>
        <ul className="mt-6 space-y-2 text-sm text-mist/70">
          <li>Five prison areas, from Cell Block A to the outer gate.</li>
          <li>Desktop keys and on-screen controls for phones.</li>
          <li>A virtual POL wallet, tools, XP, and the Level 1 — Visionary rank.</li>
        </ul>
        {usingEmulators && (
          <p className="mt-6 text-xs text-sand">Local emulator mode. Progress is saved to the Firebase emulators.</p>
        )}
      </section>
      <section className="rounded-3xl border border-white/10 bg-panel p-6">
        <div className="flex gap-2">
          <button type="button" className={mode === "signup" ? primaryButton : ghostButton} onClick={() => setMode("signup")}>
            Create game account
          </button>
          <button type="button" className={mode === "signin" ? primaryButton : ghostButton} onClick={() => setMode("signin")}>
            Sign in
          </button>
        </div>
        <form className="mt-6 space-y-3" onSubmit={onSubmit}>
          {mode === "signup" && (
            <label className={labelClass}>
              Display name
              <input className={`${fieldClass} mt-1`} value={displayName} onChange={(event) => setDisplayName(event.target.value)} autoComplete="nickname" />
            </label>
          )}
          <label className={labelClass}>
            Email
            <input className={`${fieldClass} mt-1`} type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" />
          </label>
          <label className={labelClass}>
            Password
            <input className={`${fieldClass} mt-1`} type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === "signup" ? "new-password" : "current-password"} />
          </label>
          {error && <p className="text-sm text-magenta">{error}</p>}
          <button className={`${primaryButton} w-full`} type="submit" disabled={busy}>
            {mode === "signup" ? "Create account" : "Sign in"}
          </button>
        </form>
        <button className={`${ghostButton} mt-3 w-full`} type="button" onClick={() => void guest()} disabled={busy}>
          Enter as guest
        </button>
      </section>
    </main>
  );
}
