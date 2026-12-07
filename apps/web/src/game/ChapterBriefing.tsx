import { ghostButton, primaryButton } from "../styles";
import { ESCAPE_TASKS, MOVE_KEYS } from "./briefing";

export function ChapterBriefing({ onStart, onBack }: { onStart: () => void; onBack: () => void }) {
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-4 py-8 pr-24">
      <p className="text-xs uppercase tracking-[0.18em] text-logo">Level 1 — Visionary</p>
      <h1 className="mt-2 text-3xl font-semibold text-white">The Great Escape</h1>
      <p className="mt-3 text-mist/80">
        These are the controls and the tasks for this chapter. The instructions play out loud as soon as you open this screen.
      </p>
      <section className="mt-6 rounded-2xl border border-white/10 bg-panel p-4">
        <h2 className="text-lg text-white">How you move</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {MOVE_KEYS.map((item) => (
            <li key={item.key} className="rounded-xl bg-black/40 px-3 py-2">
              <span className="block text-sm font-semibold text-logo">{item.key}</span>
              <span className="text-sm text-mist">{item.action}</span>
            </li>
          ))}
        </ul>
        <ul className="mt-4 space-y-2 text-sm text-mist/85">
          <li>The left circle is the move pad on a phone. Push it in the direction you want to walk.</li>
          <li>The right circle is Use. E and Space do the same thing on a keyboard.</li>
          <li>Use talks, picks something up, opens the software safe, or rescues someone.</li>
          <li>To leave a room, walk up to the door and press Use.</li>
        </ul>
      </section>
      <section className="mt-4 rounded-2xl border border-white/10 bg-panel p-4">
        <h2 className="text-lg text-white">What you do to escape</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-mist/85">
          {ESCAPE_TASKS.map((task) => (
            <li key={task}>{task}</li>
          ))}
        </ol>
        <p className="mt-4 text-sm text-logo">The Book of Freedom plus at least 12 simulated POL awards Level 1 — Visionary.</p>
      </section>
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" className={primaryButton} onClick={onStart}>
          Start
        </button>
        <button type="button" className={ghostButton} onClick={onBack}>
          Back to the world map
        </button>
      </div>
    </main>
  );
}
