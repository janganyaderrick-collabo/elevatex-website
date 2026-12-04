"use client";

import { useEffect, useRef, useState } from "react";

/**
 * How the hero visual is shown (also written to data-visual on the hero <section>):
 *   loading  nothing yet; CSS aurora (desktop) or the poster image (phones) is on screen
 *   ready    live WebGL scene is on screen
 *   poster   poster image only (reduced motion, no WebGL, or no hardware GPU)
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
 * Hero background: full-bleed WebGL canvas (aurora + Living Ribbon X), loaded lazily.
 *   - Desktop with a hardware GPU: the X draws itself in, stroke by stroke.
 *   - Phones and tablets: the poster image shows at once, then the live scene crossfades in
 *     over it in the same pose.
 *   - Reduced motion, no WebGL, or a software-only GPU: the poster image only.
 * Also sets data-word on the section (0 | 1 | 2 | done) so the headline word lights up in step.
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
    const anchor = section?.querySelector<HTMLElement>("[data-ribbon-anchor]");
    if (!canvas || !section || !anchor) return;

    let dispose: (() => void) | undefined;
    let cancelled = false;
    const setVisual = (s: Status) => {
      section.dataset.visual = s;
      setStatus(s);
    };

    const params = new URLSearchParams(window.location.search);
    const posterMode = params.has("hero-poster");
    // Testing only: run the live scene even on a software GPU (headless browsers).
    const force3d = params.get("hero-3d") === "force";
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion && !posterMode) {
      setVisual("poster");
      return;
    }
    // Phones and tablets already show the poster; the live scene continues from the same pose.
    const startComplete = !window.matchMedia("(min-width: 1024px)").matches;

    const start = async () => {
      if (cancelled) return;
      if (!posterMode && !force3d && !(await hasFastWebGL())) {
        if (!cancelled) setVisual("poster");
        return;
      }
      if (cancelled) return;
      import("./ribbonScene")
        .then(({ createRibbonScene }) =>
          createRibbonScene({
            canvas,
            anchor,
            section,
            reducedMotion,
            startComplete,
            posterMode,
            onWord: (i) => {
              section.dataset.word = i >= 3 ? "done" : String(i);
            },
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

    const cancelIdle = posterMode ? (void start(), () => {}) : whenIdle(() => void start());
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
      // pan-y keeps vertical page scrolling native on touch screens; horizontal drag spins the X.
      className={`absolute inset-0 h-full w-full touch-pan-y transition-opacity duration-1000 ease-out ${
        status === "ready" ? "opacity-100" : "opacity-0"
      }`}
    />
  );
}
