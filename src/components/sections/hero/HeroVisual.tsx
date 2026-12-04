"use client";

import { useEffect, useRef, useState } from "react";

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
 * True when the device has a hardware GPU fit for live 3D. Software (CPU-emulated) WebGL is too
 * slow and blocks the main thread, so those devices get the poster image instead.
 * The check runs in a Web Worker where supported, because creating even a test context on a
 * software GPU can block the main thread for over a second.
 */
function hasFastWebGL(): Promise<boolean> {
  if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined") {
    return Promise.resolve(probeOnMainThread());
  }
  return new Promise((resolve) => {
    const url = URL.createObjectURL(new Blob([PROBE_WORKER], { type: "text/javascript" }));
    const worker = new Worker(url);
    const finish = (result: boolean | null) => {
      worker.terminate();
      URL.revokeObjectURL(url);
      // null: the worker could not answer (for example no WebGL in workers); check on the main thread.
      resolve(result ?? probeOnMainThread());
    };
    const timer = setTimeout(() => finish(false), 4000);
    worker.onmessage = (e: MessageEvent<{ ok: boolean; name: string }>) => {
      clearTimeout(timer);
      finish(e.data.ok ? !SOFTWARE_GPU.test(e.data.name) : null);
    };
    worker.onerror = () => {
      clearTimeout(timer);
      finish(null);
    };
  });
}

/** Run after the page has loaded and the main thread is idle, so the 3D never blocks the first view. */
function whenIdle(cb: () => void): () => void {
  let idleId: number | undefined;
  let timer: number | undefined;
  const schedule = () => {
    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(cb, { timeout: 2500 });
    } else {
      timer = setTimeout(cb, 300) as unknown as number;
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

/**
 * Phones and tablets: their poster already shows the cube, so the live scene (and the 3D library,
 * the heaviest script on the page) waits for the first touch, scroll or key press, or 8 seconds.
 * That keeps the page responsive while a phone is still loading.
 */
function whenEngaged(cb: () => void): () => void {
  const events = ["pointerdown", "touchstart", "scroll", "wheel", "keydown"] as const;
  let cancelIdle: (() => void) | undefined;
  let done = false;
  const go = () => {
    if (done) return;
    done = true;
    cleanup();
    cancelIdle = whenIdle(cb);
  };
  const timer = setTimeout(go, 8000);
  const cleanup = () => {
    clearTimeout(timer);
    events.forEach((e) => window.removeEventListener(e, go));
  };
  events.forEach((e) => window.addEventListener(e, go, { once: true, passive: true }));
  return () => {
    cleanup();
    cancelIdle?.();
  };
}

/**
 * The hero's 3D layer: a transparent WebGL canvas filling the hero's stage, drawing the turning
 * cube, its 3D name and the brand floor (cubeScene.ts). Loaded after the page has settled.
 *   - Desktop with a hardware GPU: the poster shows at once and the live cube takes over from it.
 *   - Phones and tablets: the poster image shows at once; the live cube crossfades in after the
 *     first touch or scroll (see whenEngaged).
 *   - Reduced motion, no WebGL, or a software-only GPU: the poster image only.
 *
 * URL switches for testing: `?hero-poster` renders the poster source (scripts/render-hero-poster.mjs);
 * `?hero-3d=force` runs the live scene on a software GPU, for headless screenshots.
 */
export function HeroVisual() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<Status>("loading");

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = canvas?.closest("section");
    if (!canvas || !section) return;

    let dispose: (() => void) | undefined;
    let cancelled = false;
    const setVisual = (s: Status) => {
      section.dataset.visual = s;
      setStatus(s);
    };

    const params = new URLSearchParams(window.location.search);
    const posterMode = params.has("hero-poster");
    const force3d = params.get("hero-3d") === "force";
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion && !posterMode) {
      setVisual("poster");
      return;
    }
    // Every screen shows the poster at once and the live cube continues from the same pose.
    // Phones and tablets wait for the first touch or scroll before loading it (whenEngaged).
    const small = !window.matchMedia("(min-width: 1024px)").matches;

    const start = async () => {
      if (cancelled) return;
      if (!posterMode && !force3d && !(await hasFastWebGL())) {
        if (!cancelled) setVisual("poster");
        return;
      }
      if (cancelled) return;
      import("./cubeScene")
        .then(({ createCubeScene }) =>
          createCubeScene({
            canvas,
            section,
            fontUrl: "/fonts/unbounded-800.woff",
            startFormed: true,
            posterMode,
            onReady: () => {
              if (!cancelled) setVisual("ready");
            },
          }),
        )
        .then((handle) => {
          if (cancelled) handle.dispose();
          else dispose = handle.dispose;
        })
        .catch(() => {
          if (!cancelled) setVisual("poster");
        });
    };

    const cancelIdle = posterMode
      ? (void start(), () => {})
      : (small ? whenEngaged : whenIdle)(() => void start());
    return () => {
      cancelled = true;
      cancelIdle();
      dispose?.();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-700 ease-out ${
        status === "ready" ? "opacity-100" : "opacity-0"
      }`}
    />
  );
}
