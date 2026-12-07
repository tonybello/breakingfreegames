import { useCallback, useState, type ReactNode } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AuthScreen } from "./auth/AuthScreen";
import { useAuth } from "./auth/AuthProvider";
import { ScreenFrame } from "./brand/sites";
import { SplashScreen } from "./brand/SplashScreen";
import { PlayPage } from "./game/PlayPage";
import { primaryButton } from "./styles";
import { WorldPage } from "./world/WorldPage";

export function App() {
  const [splash, setSplash] = useState(() => sessionStorage.getItem("bfg-splash") !== "1");
  const finishSplash = useCallback(() => {
    sessionStorage.setItem("bfg-splash", "1");
    setSplash(false);
  }, []);
  return (
    <ScreenFrame>
      {splash && <SplashScreen onDone={finishSplash} />}
      <Routes>
        <Route path="/" element={<HomeGate />} />
        <Route path="/world" element={<RequireAuth><WorldPage /></RequireAuth>} />
        <Route path="/play/:gameId" element={<RequireAuth><PlayPage /></RequireAuth>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ScreenFrame>
  );
}

function HomeGate() {
  const auth = useAuth();
  if (auth.loading) return <Loading label="Checking your game session…" />;
  if (auth.user) return <Navigate to="/world" replace />;
  return <AuthScreen />;
}

function RequireAuth({ children }: { children: ReactNode }) {
  const auth = useAuth();
  if (auth.loading) return <Loading label="Checking your game session…" />;
  if (!auth.user) return <Navigate to="/" replace />;
  if (auth.profileError) {
    return (
      <main className="mx-auto max-w-lg px-4 py-16 pr-24">
        <h1 className="text-2xl text-white">Save server unavailable</h1>
        <p className="mt-3 text-mist/80">{auth.profileError}</p>
        <button type="button" className={`${primaryButton} mt-6`} onClick={() => void auth.refreshProfile(auth.user!)}>
          Try again
        </button>
      </main>
    );
  }
  if (!auth.profile) return <Loading label="Loading your simulated save…" />;
  return children;
}

function Loading({ label }: { label: string }) {
  return <p className="p-8 pr-24 text-mist">{label}</p>;
}
