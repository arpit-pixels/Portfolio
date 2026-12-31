// One loop per theme, at a steady tempo, so the page always knows which beat it is on.
// Music is on until its visitor switches it off, and off until they switch it on again; both are
// remembered, and so is the volume (30% of whatever the computer is set to, at first). Browsers keep
// a new page silent until a click, tap or key, so the site opens on a door (Enter.tsx) and the click on it starts the music.
// Only one of it ever plays: a second copy of this file, or a second tab, silences the first.
import { useSyncExternalStore } from "react";
import { onTheme, theme, type ThemeId } from "./theme";

// beats a minute and bars in the loop. Each file has PRE seconds of itself before and after the loop (tools/music/loops.py; Batman: batman/cut_solo.py)
const TRACK: Record<ThemeId, [bpm: number, bars: number]> = { volt: [112, 24], temple: [96, 18], rain: [76, 24], xmas: [120, 24] };
/** raise it whenever a song file changes, so no phone or browser plays the copy it saved before */
const CUT = 2;
const PRE = 0.2, KEY = "sound", VOL = "volume";
type Voice = { id: ThemeId; src: AudioBufferSourceNode; gain: GainNode; t0: number };
/** want: they have not switched it off. on: it can be heard. */
export type Sounding = { want: boolean; on: boolean; volume: number };
const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private window */ } };

const saved = Number(read(VOL));
let s: Sounding = { want: read(KEY) !== "off", on: false, volume: saved > 0 && saved <= 1 ? saved : 0.3 };
let ctx: AudioContext | undefined, out: GainNode, ear: AnalyserNode, bins: Uint8Array<ArrayBuffer>, now: Voice | undefined, turn = 0;
const heard = new Set<() => void>(), kept = new Map<ThemeId, Promise<AudioBuffer>>();
const set = (n: Partial<Sounding>) => { s = { ...s, ...n }; heard.forEach((f) => f()); };

const gone = new AbortController(), page = window as Window & { __music?: () => void };
page.__music?.();
page.__music = () => { gone.abort(); s = { ...s, want: false, on: false }; turn++; void ctx?.close(); tabs?.close(); };
const tabs = "BroadcastChannel" in window ? new BroadcastChannel("music") : undefined;
if (tabs) tabs.onmessage = () => { if (ctx?.state === "running") void ctx.suspend(); };

/** they pressed for music. Until then the door stands and nothing plays, also in a browser that would allow it. */
let asked = false;
const can = "AudioContext" in window;   // an iPhone in Lockdown Mode has none
const open = () => {
  if (ctx) return ctx;
  ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = s.volume; out.connect(ctx.destination);
  ear = ctx.createAnalyser(); ear.fftSize = 512; ear.smoothingTimeConstant = 0.6; bins = new Uint8Array(ear.frequencyBinCount);
  ctx.onstatechange = () => { if (ctx!.state !== "running") return; if (!s.want || document.hidden || (door() && !asked)) void ctx!.suspend(); else { tabs?.postMessage(1); play(); } };
  return ctx;
};
const load = (id: ThemeId) => {
  let b = kept.get(id);
  if (!b) {
    b = fetch(`/music/${id}.mp3?v=${CUT}`).then((r) => { if (!r.ok) throw new Error("music " + r.status); return r.arrayBuffer(); }).then((a) => open().decodeAudioData(a));
    b.catch(() => kept.delete(id)); kept.set(id, b);
  }
  return b;
};
const fade = (v: Voice, to: number, sec: number) => { const g = v.gain.gain, t = ctx!.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(to, t + sec); };
const hush = (sec: number) => { if (!now) return; fade(now, 0, sec); now.src.stop(ctx!.currentTime + sec + 0.05); now = undefined; };

async function start(id: ThemeId) {
  const mine = ++turn;
  try {
    const buf = await load(id);
    if (mine !== turn || !s.on) return;
    hush(0.9);
    const src = ctx!.createBufferSource(), gain = ctx!.createGain(), [bpm, bars] = TRACK[id], t0 = ctx!.currentTime + 0.08;
    src.buffer = buf; src.loop = true; src.loopStart = PRE; src.loopEnd = PRE + (bars * 240) / bpm;
    gain.gain.value = 0; src.connect(gain); gain.connect(out); gain.connect(ear); src.start(t0, PRE);
    now = { id, src, gain, t0 }; fade(now, 1, 0.35);
  } catch { if (mine === turn) set({ on: false }); }
}
const play = () => { if (s.on || !s.want) return; set({ on: true }); void start(theme().id); };
const go = () => { if (!can) return; asked = true; write(KEY, "on"); set({ want: true }); if (open().state === "running") play(); else void ctx!.resume(); };
const stop = () => { write(KEY, "off"); turn++; set({ want: false, on: false }); if (!ctx) return; hush(0.25); setTimeout(() => { if (!s.want) void ctx!.suspend(); }, 350); };
/** a press while it only waits for its first touch starts it; it never switches off what nobody has heard */
export const toggleMusic = () => { if (s.on) stop(); else go(); };
/** in with the music: the door's own button */
export const loud = () => { if (!s.on) go(); };
/** in without a sound: the same as switching it off */
export const quiet = () => stop();
/** is the browser holding the sound back until it is touched? Known a moment after loading. */
export const held = () => s.want && !s.on;
export const setVolume = (v: number) => {
  if (v <= 0) { stop(); return; }
  if (!can) return;
  write(VOL, String(v)); set({ volume: v }); open();
  out.gain.setTargetAtTime(v, ctx!.currentTime, 0.03);
  if (!s.on) go();
};

const at = { signal: gone.signal };
// while the door stands, only its two buttons decide
const door = () => document.documentElement.classList.contains("is-waiting");
// the first real touch of the page starts it, unless that touch is on the sound itself
const wake = (e: Event) => { if (s.want && !s.on && can && !door() && !(e.target as Element | null)?.closest?.(".snd, .cat")) void open().resume(); };
["pointerdown", "pointerup", "click", "keydown"].forEach((w) => addEventListener(w, wake, { capture: true, ...at }));
if (s.want && can) {
  open();
  // fetched once the page itself is in, so it can start the moment it may
  const get = () => setTimeout(() => { if (s.want) void load(theme().id).catch(() => {}); }, 800);
  if (document.readyState === "complete") get(); else addEventListener("load", get, { once: true, ...at });
}
onTheme(() => { if (s.on) void start(theme().id); });
const back = () => { if (ctx && s.want && !door()) void (document.hidden ? ctx.suspend() : ctx.resume()); };
document.addEventListener("visibilitychange", back, at);
addEventListener("focus", () => { if (s.on) back(); }, at);

export const useSound = () => useSyncExternalStore((f) => { heard.add(f); return () => heard.delete(f); }, () => s);
export const useMusic = () => useSound().on;
/** the beat being heard right now, counted from the start of the track, or -1 while nothing plays */
export const beat = () => (now && ctx ? Math.max(-1, ((ctx.currentTime - now.t0 - (ctx.outputLatency || 0)) * TRACK[now.id][0]) / 60) : -1);
/** what is sounding, low notes first, 0 to 255 each; the volume does not change it */
export const spectrum = () => { if (now && ctx) ear.getByteFrequencyData(bins); return now ? bins : undefined; };
