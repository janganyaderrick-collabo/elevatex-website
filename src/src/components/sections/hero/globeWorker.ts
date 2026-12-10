/// <reference lib="webworker" />
// Runs the hero's 3D globe (globeScene.ts) in a Web Worker, on the canvas the page hands over with
// transferControlToOffscreen(). Loading the 3D library, building the scene and drawing every frame
// all happen here, off the page's main thread, so the globe starts straight away on every device
// without slowing the page down. HeroVisual.tsx sends the stage size and whether the globe may
// draw; the worker answers "ready" after the first frame, or "error".
import { createGlobeScene, type GlobeSceneHandle } from "./globeScene";

export type ToWorker =
  | { type: "init"; canvas: OffscreenCanvas; width: number; height: number; devicePixelRatio: number; lowPower: boolean }
  | { type: "resize"; width: number; height: number }
  | { type: "active"; active: boolean }
  | { type: "dispose" };
export type FromWorker = { type: "ready" } | { type: "error"; message: string };

const scope = self as unknown as DedicatedWorkerGlobalScope;
const post = (m: FromWorker) => scope.postMessage(m);

let handle: GlobeSceneHandle | null = null;
// Size and activity updates that arrive while the scene is still being built.
let size: { width: number; height: number } | null = null;
let active = true;
let disposed = false;

scope.onmessage = (e: MessageEvent<ToWorker>) => {
  const m = e.data;
  if (m.type === "init") {
    createGlobeScene({
      canvas: m.canvas,
      width: m.width,
      height: m.height,
      devicePixelRatio: m.devicePixelRatio,
      lowPower: m.lowPower,
      onReady: () => post({ type: "ready" }),
    })
      .then((h) => {
        if (disposed) {
          h.dispose();
          return;
        }
        handle = h;
        if (size) h.resize(size.width, size.height);
        h.setActive(active);
      })
      .catch((err: unknown) => post({ type: "error", message: String(err) }));
  } else if (m.type === "resize") {
    size = { width: m.width, height: m.height };
    handle?.resize(m.width, m.height);
  } else if (m.type === "active") {
    active = m.active;
    handle?.setActive(m.active);
  } else if (m.type === "dispose") {
    disposed = true;
    handle?.dispose();
    handle = null;
  }
};
