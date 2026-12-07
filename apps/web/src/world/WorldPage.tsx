import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { GAMES } from "@bfg/shared";
import { useAuth } from "../auth/AuthProvider";
import { ChapterBriefing } from "../game/ChapterBriefing";
import { CHAPTER_ONE_SPEECH } from "../game/briefing";
import { primeAudio, speakInstruction } from "../game/audio";
import { usingEmulators } from "../lib/firebase";
import { ghostButton } from "../styles";

export function WorldPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [briefing, setBriefing] = useState(false);
  if (briefing) {
    return (
      <ChapterBriefing
        onStart={() => {
          primeAudio();
          navigate("/play/prison-break");
        }}
        onBack={() => setBriefing(false)}
      />
    );
  }
  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-8 pr-24">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-cyan">Breaking Free World</p>
          <h1 className="text-3xl font-semibold text-white">Twelve levels</h1>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span>{auth.profile?.displayName}</span>
          <button type="button" className={ghostButton} onClick={() => void auth.signOutUser()}>
            Sign out
          </button>
        </div>
      </header>
      <p className="mt-4 max-w-3xl text-sm text-mist/75">
        Chapter 1 is playable. The other eleven slots are reserved so later games can share this account, this
        simulated wallet model, and a future multiplayer layer. Nothing on this page touches a real wallet,
        a membership level, or BreakingFreeMarket.com.
      </p>
      {usingEmulators && <p className="mt-2 text-xs text-sand">Emulator mode</p>}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GAMES.map((game) => (
          <article key={game.id} className="flex flex-col rounded-2xl border border-white/10 bg-panel p-4">
            <p className="text-xs text-cyan">Level {game.chapter}</p>
            <h2 className="mt-1 text-xl text-white">{game.title}</h2>
            <p className="text-sm text-sand">{game.subtitle}</p>
            <p className="mt-3 flex-1 text-sm text-mist/75">{game.summary}</p>
            {game.status === "playable" ? (
              <button
                type="button"
                className="mt-4 inline-flex justify-center rounded-full bg-cyan px-4 py-2 text-sm font-semibold text-ink"
                onClick={() => {
                  primeAudio();
                  speakInstruction(CHAPTER_ONE_SPEECH);
                  setBriefing(true);
                }}
              >
                Play
              </button>
            ) : (
              <p className="mt-4 text-sm text-mist/50">Reserved slot</p>
            )}
          </article>
        ))}
      </div>
    </main>
  );
}
