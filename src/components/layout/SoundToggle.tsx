"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { sound } from "@/content/sound";

// Background music made live with the Web Audio API (no audio file): a soft detuned pad, a gentle
// pulse around 96 BPM, a quiet hat and a bell that rings every couple of bars through an echo.
// It starts on the visitor's first user activation (browsers block sound before one), unless they
// turned it off earlier. The choice is remembered. The audio context is created only after that
// first interaction, so it never touches first paint. WCAG 1.4.2: the button always stops it.

const STORAGE_KEY = "elevatex-sound";
const LEVEL = 0.15; // master gain
const FADE_IN = 2; // seconds
const FADE_OUT = 0.5; // seconds
const BPM = 96;
const STEP = 60 / BPM / 2; // one eighth note
const LOOKAHEAD = 0.5; // seconds scheduled ahead
const TICK_MS = 100;

// Am, F, C, G pads (Hz), one bar each.
const CHORDS: number[][] = [
  [110, 164.81, 220, 261.63, 329.63],
  [87.31, 130.81, 220, 261.63, 349.23],
  [130.81, 196, 261.63, 329.63, 392],
  [98, 146.83, 246.94, 293.66, 392],
];
// A minor pentatonic, high register, for the bell.
const BELLS = [880, 1046.5, 1318.5, 784, 1174.7, 987.77, 1046.5, 1318.5];

const IGNORED_KEYS = new Set(["Tab", "Escape", "Shift", "Control", "Alt", "Meta", "CapsLock"]);
const ACTIVATION_EVENTS = ["pointerdown", "keydown", "touchstart", "click"] as const;

type Graph = {
  ctx: AudioContext;
  master: GainNode;
  bellBus: GainNode;
  noise: AudioBuffer;
};

function createGraph(): Graph | null {
  const AC =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  const ctx = new AC();

  const master = ctx.createGain();
  master.gain.value = 0.0001;
  const comp = ctx.createDynamicsCompressor();
  master.connect(comp).connect(ctx.destination);

  // Bell bus with an echo (3/4 beat) so the ring trails off.
  const bellBus = ctx.createGain();
  bellBus.connect(master);
  const delay = ctx.createDelay(1);
  delay.delayTime.value = (60 / BPM) * 0.75;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.36;
  const tone = ctx.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.value = 2600;
  const send = ctx.createGain();
  send.gain.value = 0.5;
  bellBus.connect(send).connect(delay);
  delay.connect(tone).connect(feedback).connect(delay);
  tone.connect(master);

  // A short burst of noise, reused for the hat.
  const noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.1), ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  return { ctx, master, bellBus, noise };
}

function playPad(g: Graph, freqs: number[], t: number, dur: number) {
  const { ctx, master } = g;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.Q.value = 0.4;
  filter.frequency.setValueAtTime(600, t);
  filter.frequency.linearRampToValueAtTime(1100, t + dur);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(0.045, t + 1);
  gain.gain.setValueAtTime(0.045, t + dur);
  gain.gain.linearRampToValueAtTime(0.0001, t + dur + 1.2);
  filter.connect(gain).connect(master);
  for (const f of freqs) {
    (["sine", "triangle"] as const).forEach((type, i) => {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = f;
      o.detune.value = i === 0 ? -6 : 7;
      const og = ctx.createGain();
      og.gain.value = i === 0 ? 1 : 0.35;
      o.connect(og).connect(filter);
      o.start(t);
      o.stop(t + dur + 1.3);
    });
  }
}

function playKick(g: Graph, t: number, amp: number) {
  const { ctx, master } = g;
  const o = ctx.createOscillator();
  o.type = "sine";
  o.frequency.setValueAtTime(125, t);
  o.frequency.exponentialRampToValueAtTime(42, t + 0.16);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(amp, t + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
  o.connect(gain).connect(master);
  o.start(t);
  o.stop(t + 0.42);
}

function playHat(g: Graph, t: number) {
  const { ctx, master, noise } = g;
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const hp = ctx.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 8000;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.05, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
  src.connect(hp).connect(gain).connect(master);
  src.start(t);
  src.stop(t + 0.1);
}

function playBell(g: Graph, freq: number, t: number, amp: number) {
  const { ctx, bellBus } = g;
  ([[1, 1], [2.76, 0.32]] as const).forEach(([ratio, level]) => {
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.value = freq * ratio;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(amp * level, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 2.8);
    o.connect(gain).connect(bellBus);
    o.start(t);
    o.stop(t + 2.9);
  });
}

const bars = [
  { h: 0.55, d: "0s" },
  { h: 0.95, d: "-0.3s" },
  { h: 0.7, d: "-0.6s" },
  { h: 0.4, d: "-0.15s" },
];

export function SoundToggle({ className = "" }: { className?: string }) {
  const [on, setOn] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const graphRef = useRef<Graph | null>(null);
  const intervalRef = useRef<number | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const pendingRef = useRef<Promise<boolean> | null>(null);
  const playingRef = useRef(false);
  const wantRef = useRef(false);
  const stepRef = useRef(0);
  const nextTimeRef = useRef(0);

  const tick = useCallback(() => {
    const g = graphRef.current;
    if (!g) return;
    while (nextTimeRef.current < g.ctx.currentTime + LOOKAHEAD) {
      const step = stepRef.current;
      const t = nextTimeRef.current;
      if (step % 8 === 0) playPad(g, CHORDS[(step / 8) % CHORDS.length], t, STEP * 8);
      if (step % 2 === 0) playKick(g, t, step % 4 === 0 ? 0.7 : 0.4);
      else playHat(g, t);
      if (step % 16 === 0) playBell(g, BELLS[(step / 16) % BELLS.length], t, 0.2);
      if (step % 16 === 10) playBell(g, BELLS[(step / 16 + 3) % BELLS.length], t, 0.1);
      stepRef.current = step + 1;
      nextTimeRef.current = t + STEP;
    }
  }, []);

  const clearFadeTimer = () => {
    if (fadeTimerRef.current !== null) {
      window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  };

  const start = useCallback((): Promise<boolean> => {
    if (playingRef.current) return Promise.resolve(true);
    if (pendingRef.current) return pendingRef.current;
    const run = async () => {
      const graph = graphRef.current ?? createGraph();
      if (!graph) return false;
      graphRef.current = graph;
      try {
        await graph.ctx.resume();
      } catch {
        return false;
      }
      if (graph.ctx.state !== "running") return false;
      clearFadeTimer();
      const now = graph.ctx.currentTime;
      graph.master.gain.cancelScheduledValues(now);
      graph.master.gain.setValueAtTime(Math.max(graph.master.gain.value, 0.0001), now);
      graph.master.gain.linearRampToValueAtTime(LEVEL, now + FADE_IN);
      nextTimeRef.current = now + 0.1;
      if (intervalRef.current === null) intervalRef.current = window.setInterval(tick, TICK_MS);
      playingRef.current = true;
      setOn(true);
      return true;
    };
    const p = run().finally(() => {
      pendingRef.current = null;
    });
    pendingRef.current = p;
    return p;
  }, [tick]);

  const stop = useCallback(() => {
    const g = graphRef.current;
    playingRef.current = false;
    setOn(false);
    if (!g) return;
    const now = g.ctx.currentTime;
    g.master.gain.cancelScheduledValues(now);
    g.master.gain.setValueAtTime(g.master.gain.value, now);
    g.master.gain.linearRampToValueAtTime(0.0001, now + FADE_OUT);
    clearFadeTimer();
    fadeTimerRef.current = window.setTimeout(() => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (!playingRef.current) void g.ctx.suspend().catch(() => {});
    }, FADE_OUT * 1000 + 100);
  }, []);

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      /* storage blocked: default to on */
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    wantRef.current = saved !== "off" && !reduced;

    const removeListeners = () => {
      for (const type of ACTIVATION_EVENTS) document.removeEventListener(type, onActivate, true);
    };
    function onActivate(e: Event) {
      if (!wantRef.current || playingRef.current) return;
      if (buttonRef.current?.contains(e.target as Node)) return;
      if (e instanceof KeyboardEvent && IGNORED_KEYS.has(e.key)) return;
      void start().then((ok) => {
        if (ok) removeListeners();
      });
    }

    if (wantRef.current) {
      for (const type of ACTIVATION_EVENTS) {
        document.addEventListener(type, onActivate, { capture: true, passive: true });
      }
      // The browser may already allow sound (the visitor interacted with this site before).
      if ((navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive) {
        void start().then((ok) => {
          if (ok) removeListeners();
        });
      }
    }

    const onVisibility = () => {
      const g = graphRef.current;
      if (!g || !playingRef.current) return;
      if (document.hidden) void g.ctx.suspend().catch(() => {});
      else void g.ctx.resume().catch(() => {});
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      removeListeners();
      document.removeEventListener("visibilitychange", onVisibility);
      clearFadeTimer();
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      playingRef.current = false;
      const g = graphRef.current;
      graphRef.current = null;
      if (g) void g.ctx.close().catch(() => {});
    };
  }, [start]);

  const toggle = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, on ? "off" : "on");
    } catch {
      /* storage blocked: the choice lasts for this visit only */
    }
    if (on) {
      wantRef.current = false;
      stop();
    } else {
      wantRef.current = true;
      void start();
    }
  };

  return (
    <button
      ref={buttonRef}
      type="button"
      aria-pressed={on}
      aria-label={on ? sound.turnOff : sound.turnOn}
      onClick={toggle}
      className={`snd-btn relative inline-flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary ${className}`}
    >
      {on ? (
        <span aria-hidden="true" className="flex h-4 items-end gap-[3px]">
          {bars.map((b, i) => (
            <span
              key={i}
              className="snd-bar snd-bar--live block h-4 w-[3px] rounded-full"
              style={{ "--h": b.h, "--d": b.d } as CSSProperties}
            />
          ))}
        </span>
      ) : (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z M16 9.5l5 5 M21 9.5l-5 5"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </button>
  );
}
