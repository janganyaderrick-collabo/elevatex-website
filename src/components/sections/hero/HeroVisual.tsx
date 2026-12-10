"use client";

import { useEffect, useRef, useState } from "react";
import { heroCopy } from "@/content/company";
import type { GlobeSceneHandle } from "./globeScene";
import type { FromWorker, ToWorker } from "./globeWorker";

/**
 * How the hero visual is shown (also written to data-visual on the hero <section>):
 *   loading  nothing live yet; the poster image of the globe is on screen
 *   ready    the live WebGL globe is on screen
 *   poster   the poster image only (reduced motion, no WebGL, or no hardware GPU)
 */
type Status = "loading" | "ready" | "poster";

const SOFTWARE_GPU = /swiftshader|llvmpipe|softpipe|software/i;

/** Main-thread check: is there a hardware GPU fit for live 3D? */
function probeOnMainThread(): boolean {
  try {
    const c = document.createElement("canvas");
    const attrs = { failIfMajorPerformanceCaveat: true };
    const gl = (c.getContext("webgl2", attrs) || c.getContext("webgl", attrs)) as WebGLRenderingContext | null;
    if (!gl) return false;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const name = String((ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) || "");
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !SOFTWARE_GPU.test(name);
  } catch {
    return false;
  }
}

// Runs inside a Web Worker: creates a WebGL context on an OffscreenCanvas and reports the GPU name.
const PROBE_WORKER = `
  try {
    const c = new OffscreenCanvas(1, 1);
    const attrs = { failIfMajorPerformanceCaveat: true };
    const gl = c.getContext("webgl2", attrs) || c.getContext("webgl", attrs);
    if (!gl) postMessage({ ok: false, name: "" });
    else {
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      postMessage({ ok: true, name: String((ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) || "") });
    }
  } catch (e) { postMessage({ ok: false, name: "" }); }
`;

/**
 * Is there a hardware GPU fit for live 3D, and can it be used from a Web Worker?
 * Software (CPU-emulated) WebGL is too slow, so those devices get the poster image instead.
 * The check runs in a Web Worker where possible, because creating even a test context on a
 * software GPU can block the main thread for over a second. If WebGL works in that worker, the
 * scene can run in a worker too (inWorker).
 */
function checkGpu(): Promise<{ fast: boolean; inWorker: boolean }> {
  if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined") {
    return Promise.resolve({ fast: probeOnMainThread(), inWorker: false });
  }
  return new Promise((resolve) => {
    const url = URL.createObjectURL(new Blob([PROBE_WORKER], { type: "text/javascript" }));
    const worker = new Worker(url);
    const finish = (result: { fast: boolean; inWorker: boolean } | null) => {
      worker.terminate();
      URL.revokeObjectURL(url);
      // null: the worker could not answer (for example no WebGL in workers); check on the main thread.
      resolve(result ?? { fast: probeOnMainThread(), inWorker: false });
    };
    const timer = setTimeout(() => finish({ fast: false, inWorker: false }), 8000);
    worker.onmessage = (e: MessageEvent<{ ok: boolean; name: string }>) => {
      clearTimeout(timer);
      finish(e.data.ok ? { fast: !SOFTWARE_GPU.test(e.data.name), inWorker: true } : null);
    };
    worker.onerror = () => {
      clearTimeout(timer);
      finish(null);
    };
  });
}

/** Run once the page has loaded and the main thread has a free moment (at most 600 ms later). */
function whenIdle(cb: () => void): () => void {
  let idleId: number | undefined;
  let timer: number | undefined;
  const schedule = () => {
    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(cb, { timeout: 600 });
    } else {
      timer = setTimeout(cb, 50) as unknown as number;
    }
  };
  if (document.readyState === "complete") schedule();
  else window.addEventListener("load", schedule, { once: true });
  return () => {
    window.removeEventListener("load", schedule);
    if (idleId !== undefined) window.cancelIdleCallback(idleId);
    if (timer !== undefined) clearTimeout(timer);
  };
}

/** Phones and low-power devices get a lower pixel ratio. */
function isLowPower() {
  const nav = navigator as Navigator & { deviceMemory?: number };
  return window.innerWidth < 768 || (nav.hardwareConcurrency ?? 4) <= 4 || (nav.deviceMemory ?? 8) <= 4;
}

/** What HeroVisual needs from the scene, wherever it runs. */
type Scene = { resize: (w: number, h: number) => void; setActive: (on: boolean) => void; dispose: () => void };

/**
 * The hero's 3D layer: a transparent WebGL canvas filling the hero's stage, drawing the turning
 * globe, its routes and the "ElevateX Tech" ring (globeScene.ts), plus a Pause button.
 *   - Hardware GPU, and WebGL works in a Web Worker (current Chrome, Edge, Firefox, Safari 17+):
 *     the scene runs in a worker (globeWorker.ts) and starts the moment the page appears, on every
 *     device. Nothing it does slows the page down.
 *   - Hardware GPU, but no WebGL in workers: the scene runs on the page, once the page has loaded,
 *     built in short steps.
 *   - Reduced motion, no WebGL, or a software-only GPU: the poster image only.
 * The poster shows until the live globe's first frame, which matches it, so the swap can't be seen.
 * The globe stops drawing while the page is being scrolled (it resumes a moment after), so the
 * graphics chip is free for smooth scrolling, and visitors can pause it (WCAG 2.2.2).
 *
 * URL switches for testing: `?hero-poster` renders the poster source (scripts/render-hero-poster.mjs);
 * `?hero-3d=force` runs the live scene on a software GPU, for headless screenshots.
 */
export function HeroVisual() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const refreshRef = useRef<() => void>(() => {});
  const togglePause = () => {
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
    refreshRef.current();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = canvas?.closest("section");
    if (!canvas || !section) return;

    let cancelled = false;
    let live: Scene | null = null;
    const cleanups: (() => void)[] = [];
    const setVisual = (s: Status) => {
      if (!cancelled) section.dataset.visual = s;
    };
    // The live canvas sits on top of the poster and is transparent until its first frame. Once the
    // first frame is on screen, hide the poster (two frames later, so the canvas has been shown).
    const onFirstFrame = () => {
      requestAnimationFrame(() => requestAnimationFrame(() => setVisual("ready")));
    };
    const onFail = () => setVisual("poster");

    const params = new URLSearchParams(window.location.search);
    const posterMode = params.has("hero-poster");
    const force3d = params.get("hero-3d") === "force";
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches && !posterMode) {
      setVisual("poster");
      return;
    }

    // Keep the scene told about the stage size and whether the hero can be seen.
    const connect = (scene: Scene) => {
      live = scene;
      const ro = new ResizeObserver(([entry]) => {
        const r = entry.contentRect;
        scene.resize(r.width, r.height);
      });
      ro.observe(canvas);
      let onScreen = true;
      let scrolling = false;
      let scrollTimer = 0;
      const update = () => {
        const on = onScreen && !scrolling && !pausedRef.current && document.visibilityState === "visible";
        scene.setActive(on);
      };
      refreshRef.current = update;
      // Hold the globe still while the page scrolls; carry on 150 ms after the last scroll event.
      const onScroll = () => {
        if (!scrolling) {
          scrolling = true;
          update();
        }
        clearTimeout(scrollTimer);
        scrollTimer = window.setTimeout(() => {
          scrolling = false;
          update();
        }, 150);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      // Render while at least a third of the stage is on screen. Past that the visitor is heading
      // down the page: the canvas keeps its last frame and the GPU is free for smooth scrolling.
      const io = new IntersectionObserver(
        ([entry]) => {
          onScreen = entry.isIntersecting && entry.intersectionRatio >= 0.1;
          update();
        },
        { threshold: [0, 0.1, 0.33] },
      );
      io.observe(canvas);
      document.addEventListener("visibilitychange", update);
      update();
      cleanups.push(() => {
        ro.disconnect();
        io.disconnect();
        clearTimeout(scrollTimer);
        window.removeEventListener("scroll", onScroll);
        document.removeEventListener("visibilitychange", update);
      });
    };

    const stage = () => {
      const r = canvas.getBoundingClientRect();
      return { width: r.width, height: r.height, devicePixelRatio: window.devicePixelRatio || 1, lowPower: isLowPower() };
    };

    /** The scene in a Web Worker: starts now, off the main thread. */
    const startInWorker = () => {
      const worker = new Worker(new URL("./globeWorker.ts", import.meta.url), { type: "module" });
      const send = (m: ToWorker, transfer: Transferable[] = []) => worker.postMessage(m, transfer);
      worker.onmessage = (e: MessageEvent<FromWorker>) => {
        if (e.data.type === "ready") onFirstFrame();
        else onFail();
      };
      worker.onerror = onFail;
      const offscreen = canvas.transferControlToOffscreen();
      send({ type: "init", canvas: offscreen, ...stage() }, [offscreen]);
      connect({
        resize: (width, height) => send({ type: "resize", width, height }),
        setActive: (active) => send({ type: "active", active }),
        dispose: () => {
          send({ type: "dispose" });
          worker.terminate();
        },
      });
    };

    /** The scene on the page: waits for the page to load, then builds in short steps. */
    const startOnPage = () => {
      cleanups.push(
        whenIdle(() => {
          if (cancelled) return;
          import("./globeScene")
            .then(({ createGlobeScene }) => createGlobeScene({ canvas, ...stage(), posterMode, onReady: onFirstFrame }))
            .then((handle: GlobeSceneHandle) => {
              if (cancelled) handle.dispose();
              else connect(handle);
            })
            .catch(onFail);
        }),
      );
    };

    if (posterMode) {
      // The poster source is read back from the canvas, which only works on the page.
      startOnPage();
    } else {
      checkGpu().then(({ fast, inWorker }) => {
        if (cancelled) return;
        if (!fast && !force3d) {
          setVisual("poster");
          return;
        }
        if (inWorker && "transferControlToOffscreen" in canvas) startInWorker();
        else startOnPage();
      });
    }

    return () => {
      cancelled = true;
      cleanups.forEach((c) => c());
      live?.dispose();
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
      {/* Shown only while the live globe runs (CSS: [data-visual=ready]). */}
      <button
        type="button"
        onClick={togglePause}
        aria-pressed={paused}
        className="hero-pause absolute z-10 hidden items-center gap-1.5 rounded-full border border-navy/10 bg-white/85 px-4 py-2 text-xs font-semibold text-navy shadow-[0_6px_18px_-10px_rgb(11_15_26/0.35)] transition-colors hover:border-primary hover:text-primary-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary group-data-[visual=ready]/hero:inline-flex"
      >
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
          {paused ? <path d="M2 1l7 4-7 4z" fill="currentColor" /> : <path d="M2 1h2v8H2zM6 1h2v8H6z" fill="currentColor" />}
        </svg>
        {paused ? heroCopy.play : heroCopy.pause}
        <span className="sr-only"> {heroCopy.motionLabel}</span>
      </button>
    </>
  );
}
