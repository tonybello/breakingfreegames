import type { GameEvent } from "@bfg/shared";

export type GameCue = "achievement" | "failure" | "progress";

const STORAGE_KEY = "bfg-sound";

let enabled = readEnabled();
let context: AudioContext | null = null;
let splashMusic: { source: AudioBufferSourceNode; gain: GainNode } | null = null;

function readEnabled(): boolean {
  if (typeof localStorage === "undefined") return true;
  return localStorage.getItem(STORAGE_KEY) !== "off";
}

export function audioEnabled(): boolean {
  return enabled;
}

export function setAudioEnabled(next: boolean): void {
  enabled = next;
  if (typeof localStorage !== "undefined") localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
  if (!next) {
    window.speechSynthesis?.cancel();
    stopSplashMusic();
    void context?.suspend();
    return;
  }
  primeAudio();
}

/** Browsers only allow sound after a click or tap. */
export function primeAudio(): void {
  if (!enabled || typeof window === "undefined") return;
  const Ctx = window.AudioContext ?? window.webkitAudioContext;
  if (!Ctx) return;
  context = context ?? new Ctx();
  if (context.state === "suspended") void context.resume();
}

export function cueFor(events: readonly GameEvent[]): GameCue | null {
  if (events.some((event) => event.type === "achievement" || event.type === "escaped")) return "achievement";
  if (events.some((event) => event.type === "xp" || event.type === "reward" || event.type === "traveled" || event.type === "rescued" || event.type === "notice")) {
    return "progress";
  }
  return null;
}

export function playCue(cue: GameCue): void {
  if (!enabled) return;
  primeAudio();
  if (!context) return;
  const start = context.currentTime + 0.01;
  if (cue === "progress") {
    blip(context, 494, start, 0.12, "triangle", 0.06);
    blip(context, 659, start + 0.09, 0.14, "triangle", 0.06);
    return;
  }
  if (cue === "achievement") {
    [523, 659, 784, 1047].forEach((freq, index) => blip(context!, freq, start + index * 0.11, 0.22, "sine", 0.07));
    return;
  }
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(220, start);
  osc.frequency.exponentialRampToValueAtTime(90, start + 0.28);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.05, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.32);
  osc.connect(gain);
  gain.connect(context.destination);
  osc.start(start);
  osc.stop(start + 0.34);
}

export function audioUnlocked(): boolean {
  return enabled && context?.state === "running";
}

/** Original loop for the opening splash. It stays quiet until the browser allows audio. */
export function startSplashMusic(): void {
  if (!enabled || splashMusic) return;
  primeAudio();
  if (!context || context.state !== "running") return;
  const source = context.createBufferSource();
  source.buffer = renderTheme(context);
  source.loop = true;
  const gain = context.createGain();
  const now = context.currentTime;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.08, now + 0.8);
  source.connect(gain);
  gain.connect(context.destination);
  source.start();
  splashMusic = { source, gain };
}

export function stopSplashMusic(): void {
  if (!context || !splashMusic) return;
  const { source, gain } = splashMusic;
  splashMusic = null;
  const now = context.currentTime;
  gain.gain.cancelScheduledValues(now);
  const current = Number.isFinite(gain.gain.value) ? Math.max(gain.gain.value, 0.0001) : 0.0001;
  gain.gain.setValueAtTime(current, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
  source.stop(now + 0.5);
}

export function speakInstruction(text: string): void {
  if (!enabled || !text.trim() || typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1;
  utterance.pitch = 1;
  window.speechSynthesis.speak(utterance);
}

function renderTheme(ctx: AudioContext): AudioBuffer {
  const seconds = 8;
  const rate = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, Math.floor(rate * seconds), rate);
  const data = buffer.getChannelData(0);
  const melody = [262, 330, 392, 494, 392, 330, 294, 247];
  const beat = rate * 0.5;
  for (let i = 0; i < data.length; i += 1) {
    const note = melody[Math.floor(i / beat) % melody.length];
    const into = (i % beat) / rate;
    const env = Math.exp(-into * 2.4);
    const time = i / rate;
    data[i] = Math.sin(2 * Math.PI * note * time) * 0.22 * env + Math.sin(2 * Math.PI * (note / 2) * time) * 0.1;
  }
  return buffer;
}

function blip(ctx: AudioContext, frequency: number, start: number, duration: number, type: OscillatorType, volume: number): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}
