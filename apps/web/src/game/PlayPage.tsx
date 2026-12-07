import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { doc, onSnapshot } from "firebase/firestore";
import {
  COLLECTIONS,
  DIALOGUE,
  applyIntent,
  areaName,
  getActiveMission,
  getGame,
  parseUserProfile,
  type CitizenId,
  type CoreStepId,
  type GameEvent,
  type Intent,
  type NpcId,
  type RescueAnswer,
  type UserProfile,
  type VisionAnswer,
} from "@bfg/shared";
import { setMovementBlocked, type UiEvent } from "@bfg/game-engine";
import { useAuth } from "../auth/AuthProvider";
import { ApiError, apiRequest, type ActionResponse } from "../lib/api";
import { firebaseServices } from "../lib/firebase";
import { LOGO_SRC } from "../brand/sites";
import { ghostButton } from "../styles";
import { audioEnabled, cueFor, playCue, primeAudio, setAudioEnabled, speakInstruction } from "./audio";
import { BookDialog } from "./BookDialog";
import { DialogueBox } from "./DialogueBox";
import { GameCanvas } from "./GameCanvas";
import { Hud, PhoneHud } from "./Hud";
import { JoiningDialog } from "./JoiningDialog";
import { MobileControls, usePlayLayout } from "./MobileControls";
import { PackPanel } from "./PackPanel";
import { CraftDialog, EscapeDialog, GateDialog, PuzzleDialog } from "./PuzzleDialog";
import { RescueDialog } from "./RescueDialog";
import { SafeDialog } from "./SafeDialog";

type Modal =
  | { type: "dialogue"; npcId: NpcId; lines: readonly string[]; index: number }
  | { type: "puzzle"; puzzleId: "vision-terminal" | "core-sequence" }
  | { type: "craft" }
  | { type: "gate" }
  | { type: "book" }
  | { type: "safe" }
  | { type: "rescue"; citizenId: CitizenId }
  | { type: "simulator" }
  | { type: "backpack" }
  | { type: "escaped" };

export function PlayPage() {
  const { gameId = "" } = useParams();
  const game = getGame(gameId);
  if (!game) return <Notice title="Unknown chapter" body="That game slot is not on the world map." />;
  if (game.status !== "playable") {
    return (
      <Notice
        title={game.title}
        body="This chapter is a reserved slot. It is not playable, and it is not connected to a real wallet or marketplace."
      />
    );
  }
  return <PrisonBreak />;
}

function PrisonBreak() {
  const auth = useAuth();
  const profile = auth.profile;
  const layout = usePlayLayout();
  const touch = layout !== "desktop";
  const [modal, setModal] = useState<Modal | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<{ id: number; text: string }[]>([]);
  const [saveStatus, setSaveStatus] = useState("Ready");
  const [proximity, setProximity] = useState("");
  const positionRef = useRef<HTMLSpanElement>(null);
  const profileRef = useRef(profile);
  const gen = useRef(0);
  const toastId = useRef(0);
  const [soundOn, setSoundOn] = useState(audioEnabled);
  const instructionRef = useRef("");
  const lastSpoken = useRef("");
  const missionKey = profile ? getActiveMission(profile.save).id : "";
  profileRef.current = profile;

  useEffect(() => {
    setMovementBlocked(modal !== null);
    return () => setMovementBlocked(false);
  }, [modal]);

  useEffect(() => {
    const start = () => {
      primeAudio();
      if (instructionRef.current) speakInstruction(instructionRef.current);
    };
    window.addEventListener("pointerdown", start, { once: true });
    return () => window.removeEventListener("pointerdown", start);
  }, []);

  useEffect(() => {
    const text = instructionRef.current;
    if (!missionKey || !text || lastSpoken.current === text) return;
    const first = lastSpoken.current === "";
    lastSpoken.current = text;
    if (!first) speakInstruction(text);
  }, [missionKey]);

  useEffect(() => {
    if (!auth.user) return;
    const ref = doc(firebaseServices.db, COLLECTIONS.users, auth.user.uid);
    return onSnapshot(
      ref,
      (snap) => {
        if (!snap.exists()) return;
        const parsed = parseUserProfile(snap.data());
        const current = profileRef.current;
        if (!parsed || (current && parsed.updatedAt <= current.updatedAt)) return;
        auth.setProfile(parsed);
      },
      () => setSaveStatus("Save delayed"),
    );
  }, [auth.user, auth.setProfile]);

  function pushToast(text: string, cue?: "failure") {
    const id = toastId.current + 1;
    toastId.current = id;
    setToasts((current) => [...current.slice(-3), { id, text }]);
    if (cue) playCue(cue);
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 3800);
  }

  function showEvents(events: GameEvent[]) {
    const cue = cueFor(events);
    if (cue) playCue(cue);
    for (const event of events) {
      if (event.type === "notice") pushToast(event.message);
      if (event.type === "reward") pushToast(`+${event.amount} simulated POL`);
      if (event.type === "achievement") pushToast(event.title);
    }
  }

  async function perform(intent: Intent): Promise<boolean> {
    const current = profileRef.current;
    const user = auth.user;
    if (!current || !user) return false;
    const my = ++gen.current;
    if (intent.type === "travel") {
      const preview = applyIntent(current.save, intent, new Date().toISOString());
      if (!preview.ok) {
        pushToast(preview.error, "failure");
        return false;
      }
      if (preview.changed) auth.setProfile({ ...current, updatedAt: preview.state.updatedAt, save: preview.state });
    }
    try {
      const token = await user.getIdToken();
      const body = await apiRequest<ActionResponse>("/api/games/prison-break/actions", token, {
        method: "POST",
        body: JSON.stringify(intent),
      });
      if (my !== gen.current) return true;
      auth.setProfile(body.profile);
      setSaveStatus("Saved");
      setActionError(null);
      showEvents(body.events);
      if (body.events.some((event) => event.type === "escaped")) setModal({ type: "escaped" });
      else if (intent.type === "submit_puzzle" || intent.type === "craft" || intent.type === "rescue" || intent.type === "secure_wallet") setModal(null);
      return true;
    } catch (error) {
      if (my !== gen.current) return false;
      auth.setProfile(current);
      if (error instanceof ApiError && error.status === 401) {
        await auth.signOutUser();
        return false;
      }
      const message = error instanceof Error ? error.message : "Could not save that action.";
      setActionError(message);
      pushToast(message, "failure");
      setSaveStatus("Save delayed");
      return false;
    }
  }

  async function sync(intent: Intent) {
    const user = auth.user;
    if (!user) return;
    const seen = gen.current;
    try {
      const token = await user.getIdToken();
      const body = await apiRequest<ActionResponse>("/api/games/prison-break/actions", token, {
        method: "POST",
        body: JSON.stringify(intent),
      });
      if (seen !== gen.current) return;
      const current = profileRef.current;
      if (!current || body.profile.updatedAt >= current.updatedAt) auth.setProfile(body.profile);
      setSaveStatus("Saved");
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        await auth.signOutUser();
        return;
      }
      setSaveStatus("Save delayed");
    }
  }

  function onUi(event: UiEvent) {
    const current = profileRef.current;
    if (!current) return;
    if (event.type === "notice") {
      pushToast(event.message, "failure");
      return;
    }
    if (event.type === "dialogue") {
      const script = DIALOGUE[event.npcId];
      const seen = alreadyTalked(current, event.npcId);
      setModal({ type: "dialogue", npcId: event.npcId, lines: seen ? script.repeat : script.first, index: 0 });
      void perform({ type: "talk", npcId: event.npcId });
      return;
    }
    setActionError(null);
    if (event.type === "puzzle") setModal({ type: "puzzle", puzzleId: event.puzzleId });
    if (event.type === "craft") setModal({ type: "craft" });
    if (event.type === "gate") setModal({ type: "gate" });
    if (event.type === "book") {
      setModal({ type: "book" });
      if (!current.save.flags.bookFound) void perform({ type: "take_book" });
    }
    if (event.type === "safe") setModal({ type: "safe" });
    if (event.type === "rescue") setModal({ type: "rescue", citizenId: event.citizenId });
    if (event.type === "simulator") setModal({ type: "simulator" });
    if (event.type === "mark") void perform({ type: "find_mark", markId: event.markId });
  }

  if (!profile || !auth.user) return <p className="p-8 text-mist">Loading save…</p>;
  const save = profile.save;
  const mission = getActiveMission(save);
  instructionRef.current = `${mission.title}. ${mission.objective}`;
  const playing = layout === "landscape";

  if (layout === "portrait") {
    return (
      <div className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-ink px-6 text-center">
        <img src={LOGO_SRC} alt="Breaking Free" className="h-28 w-28 rounded-2xl bg-black object-contain ring-2 ring-logo" />
        <h1 className="mt-6 text-2xl font-semibold text-white">Turn your phone sideways</h1>
        <p className="mt-3 max-w-xs text-sm text-mist/80">
          The room is played in landscape so the walls, doors, and people stay clear of the buttons.
        </p>
      </div>
    );
  }

  return (
    <main className={playing ? "fixed inset-0 z-[60] touch-none overflow-hidden bg-black" : "mx-auto min-h-screen w-full max-w-6xl overflow-x-hidden px-4 py-4"}>
      {!playing && <header className="mb-3 flex flex-wrap items-center justify-between gap-3 pr-24">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-cyan">Level 1 — Visionary</p>
          <h1 className="text-2xl text-white">{areaName(save.areaId)}</h1>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className={ghostButton}
            aria-pressed={soundOn}
            onClick={() => {
              const next = !soundOn;
              setSoundOn(next);
              setAudioEnabled(next);
              if (next) speakInstruction(instructionRef.current);
            }}
          >
            {soundOn ? "Mute" : "Sound on"}
          </button>
          <Link className={ghostButton} to="/world">
            World map
          </Link>
          <button type="button" className={ghostButton} onClick={() => void auth.signOutUser()}>
            Sign out
          </button>
        </div>
      </header>}
      <div className={playing ? "absolute inset-0" : "w-full min-w-0"}>
        <section className={playing ? "absolute inset-0" : "min-w-0"}>
          <div className={playing ? "absolute inset-0 overflow-hidden bg-ink" : "relative aspect-video w-full min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-ink"}>
            <GameCanvas
              version={`${save.updatedAt}:${save.areaId}`}
              hooks={{
                getState: () => profileRef.current?.save ?? save,
                onIntent: (intent) => {
                  if (intent.type === "sync_position") void sync(intent);
                  else void perform(intent);
                },
                onUi,
                onProximity: setProximity,
                onPosition: (x, y) => {
                  if (positionRef.current) positionRef.current.textContent = `${x}, ${y}`;
                },
              }}
            />
            {playing ? (
              <PhoneHud
                save={save}
                proximity={proximity}
                soundOn={soundOn}
                onBackpack={() => setModal({ type: "backpack" })}
                onHear={() => {
                  primeAudio();
                  speakInstruction(instructionRef.current);
                }}
                onToggleSound={() => {
                  const next = !soundOn;
                  setSoundOn(next);
                  setAudioEnabled(next);
                  if (next) speakInstruction(instructionRef.current);
                }}
              />
            ) : (
              <Hud
                save={save}
                proximity={proximity}
                touch={touch}
                saveStatus={saveStatus}
                positionRef={positionRef}
                onBackpack={() => setModal({ type: "backpack" })}
                onHear={() => {
                  primeAudio();
                  speakInstruction(instructionRef.current);
                }}
              />
            )}
          </div>
          {modal?.type === "dialogue" && (
            <div className="fixed inset-0 z-30">
              <DialogueBox
                npcId={modal.npcId}
                lines={modal.lines}
                index={modal.index}
                onNext={() => {
                  if (modal.index >= modal.lines.length - 1) setModal(null);
                  else setModal({ ...modal, index: modal.index + 1 });
                }}
              />
            </div>
          )}
          {modal?.type === "puzzle" && (
            <PuzzleDialog
              puzzleId={modal.puzzleId}
              save={save}
              error={actionError}
              onClose={() => setModal(null)}
              onVision={(answer: VisionAnswer) => void perform({ type: "submit_puzzle", puzzleId: "vision-terminal", answer })}
              onCore={(order: CoreStepId[]) =>
                void perform({ type: "submit_puzzle", puzzleId: "core-sequence", answer: { order } })
              }
              onPractice={(order: CoreStepId[]) => void perform({ type: "practice_round", answer: { order } })}
            />
          )}
          {modal?.type === "craft" && (
            <CraftDialog save={save} error={actionError} onClose={() => setModal(null)} onConfirm={() => void perform({ type: "craft", toolId: "signal_key" })} />
          )}
          {modal?.type === "gate" && (
            <GateDialog save={save} error={actionError} onClose={() => setModal(null)} onConfirm={() => void perform({ type: "activate_gate" })} />
          )}
          {modal?.type === "book" && <BookDialog save={save} onClose={() => setModal(null)} />}
          {modal?.type === "safe" && (
            <SafeDialog
              save={save}
              error={actionError}
              onClose={() => setModal(null)}
              onConfirm={(privateKey, address) => void perform({ type: "secure_wallet", privateKey, address })}
            />
          )}
          {modal?.type === "rescue" && (
            <RescueDialog
              citizenId={modal.citizenId}
              error={actionError}
              onClose={() => setModal(null)}
              onSubmit={(answer: RescueAnswer) => void perform({ type: "rescue", answer })}
            />
          )}
          {modal?.type === "simulator" && (
            <JoiningDialog
              save={save}
              error={actionError}
              onClose={() => setModal(null)}
              onPick={(pick) => void perform({ type: "advance_joining_sim", pick })}
            />
          )}
          {modal?.type === "backpack" && (
            <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/55 p-3 sm:items-center">
              <div className="max-h-[90%] w-full max-w-md overflow-auto rounded-2xl border border-white/10 bg-panel p-4">
                <PackPanel profile={profile} onClose={() => setModal(null)} />
              </div>
            </div>
          )}
          {modal?.type === "escaped" && <EscapeDialog save={save} onClose={() => setModal(null)} />}
          <div className="pointer-events-none fixed right-3 top-20 z-40 space-y-2">
            {toasts.map((toast) => (
              <p key={toast.id} className="max-w-xs rounded-xl bg-ink/90 px-3 py-2 text-sm text-mist shadow">
                {toast.text}
              </p>
            ))}
          </div>
          {playing ? (
            <MobileControls overlay />
          ) : touch ? (
            <MobileControls />
          ) : (
            <p className="mt-3 text-sm text-mist/60">WASD or arrow keys move. E or Space uses whatever is in reach. You can also click it.</p>
          )}
        </section>
      </div>
    </main>
  );
}

function alreadyTalked(profile: UserProfile, npcId: NpcId): boolean {
  const flags = profile.save.flags;
  if (npcId === "nova") return flags.talkedToNova;
  if (npcId === "rex") return flags.talkedToRex;
  if (npcId === "quill") return flags.talkedToQuill;
  if (npcId === "bit") return flags.talkedToBit;
  return flags.talkedToWarden;
}

function Notice({ title, body }: { title: string; body: string }) {
  return (
    <main className="mx-auto max-w-xl px-4 py-16 pr-24">
      <h1 className="text-3xl text-white">{title}</h1>
      <p className="mt-3 text-mist/80">{body}</p>
      <Link className={`${ghostButton} mt-6 inline-flex`} to="/world">
        Back to the world map
      </Link>
    </main>
  );
}
