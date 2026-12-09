"use client";

import { useEffect, useRef } from "react";
import type { CubeSceneHandle } from "./cubeScene";
import type { FromWorker, ToWorker } from "./cubeWorker";

/**
 * How the hero visual is shown (also written to data-visual on the hero <section>):
 *   loading  nothing live yet; the poster image of the cube is on screen
 *   ready    the live WebGL cube is on screen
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
    const timer = setTimeout(() => finish({ fast: false, inWorker: false }), 4000);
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

/** Phones and low-power devices get a lower pixel ratio and a smaller floor texture. */
function isLowPower() {
  const nav = navigator as Navigator & { deviceMemory?: number };
  return window.innerWidth < 768 || (nav.hardwareConcurrency ?? 4) <= 4 || (nav.deviceMemory ?? 8) <= 4;
}

/** What HeroVisual needs from the scene, wherever it runs. */
type Scene = { resize: (w: number, h: number) => void; setActive: (on: boolean) => void; dispose: () => void };

/**
 * The hero's 3D layer: a transparent WebGL canvas filling the hero's stage, drawing the turning
 * cube, its 3D name and the brand floor (cubeScene.ts).
 *   - Hardware GPU, and WebGL works in a Web Worker (current Chrome, Edge, Firefox, Safari 17+):
 *     the scene runs in a worker (cubeWorker.ts) and starts the moment the page appears, on every
 *     device. Nothing it does slows the page down.
 *   - Hardware GPU, but no WebGL in workers: the scene runs on the page, once the page has loaded,
 *     built in short steps.
 *   - Reduced motion, no WebGL, or a software-only GPU: the poster image only.
 * The poster shows until the live cube's first frame, which matches it, so the swap can't be seen.
 *
 * URL switches for testing: `?hero-poster` renders the poster source (scripts/render-hero-poster.mjs);
 * `?hero-3d=force` runs the live scene on a software GPU, for headless screenshots.
 */
export function HeroVisual() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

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
      const update = () => {
        const on = onScreen && document.visibilityState === "visible";
        section.dataset.rendering = on ? "running" : "paused";
        scene.setActive(on);
      };
      // Render while at least a third of the stage is on screen. Past that the visitor is heading
      // down the page: the canvas keeps its last frame and the GPU is free for smooth scrolling.
      const io = new IntersectionObserver(
        ([entry]) => {
          onScreen = entry.isIntersecting && entry.intersectionRatio >= 0.33;
          update();
        },
        { threshold: [0, 0.33] },
      );
      io.observe(canvas);
      document.addEventListener("visibilitychange", update);
      update();
      cleanups.push(() => {
        ro.disconnect();
        io.disconnect();
        document.removeEventListener("visibilitychange", update);
      });
    };

    const stage = () => {
      const r = canvas.getBoundingClientRect();
      return { width: r.width, height: r.height, devicePixelRatio: window.devicePixelRatio || 1, lowPower: isLowPower() };
    };

    /** The scene in a Web Worker: starts now, off the main thread. */
    const startInWorker = () => {
      const worker = new Worker(new URL("./cubeWorker.ts", import.meta.url), { type: "module" });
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
          import("./cubeScene")
            .then(({ createCubeScene }) =>
              createCubeScene({ canvas, ...stage(), startFormed: true, posterMode, onReady: onFirstFrame }),
            )
            .then((handle: CubeSceneHandle) => {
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
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
