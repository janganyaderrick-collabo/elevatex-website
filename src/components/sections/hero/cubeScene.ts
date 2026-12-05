// The hero's 3D scene, "Obsidian Core" on the brand floor.
//
//   - Cube: polished black with engraved circuit traces (light pulses travel along them) and the
//     ElevateX "X" emblem on its front and back faces. It turns steadily around its vertical axis
//     and never changes position.
//   - Name: "ELEVATE" in solid 3D letters (the Unbounded display font's real outlines) stands on
//     top of the cube along the X face, so the pair reads ElevateX. Black tops, brand-gradient
//     sides. As an X face turns away its letters sink into the cube one by one, and as the other X
//     face comes round its letters rise out of the top. The opaque cube hides the letters while
//     they are inside, so the switch is never seen.
//   - Floor: a faint blueprint grid the cube hovers over, a brand-coloured glow beneath it, and
//     circuit traces with light pulses running out from under the cube.
//
// Performance: rendering pauses when the hero is off-screen or the tab is hidden, the pixel ratio
// drops if the first frames are slow, and phones get fewer samples. HeroVisual decides whether the
// scene runs at all (hardware GPU, motion allowed) and when it loads.

import {
  ACESFilmicToneMapping,
  BackSide,
  BufferAttribute,
  CanvasTexture,
  Color,
  ExtrudeGeometry,
  Group,
  HalfFloatType,
  LinearFilter,
  LinearMipmapLinearFilter,
  LinearSRGBColorSpace,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  NoColorSpace,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShaderMaterial,
  ShapePath,
  SphereGeometry,
  SRGBColorSpace,
  Texture,
  WebGLRenderer,
  WebGLRenderTarget,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { ELEVATE_GLYPHS } from "./elevateGlyphs";

export type CubeSceneOptions = {
  /** The page's canvas, or its OffscreenCanvas when the scene runs in a Web Worker (cubeWorker.ts). */
  canvas: HTMLCanvasElement | OffscreenCanvas;
  /** Size of the hero stage in CSS pixels. Later changes go through handle.resize(). */
  width: number;
  height: number;
  /** The device's pixel ratio (window.devicePixelRatio). */
  devicePixelRatio: number;
  /** Phones and low-power devices: lower pixel ratio and smaller floor texture. */
  lowPower: boolean;
  /** Start with the name already standing (the live scene takes over from the poster). */
  startFormed?: boolean;
  /** Render one still frame in the poster pose and expose it as window.__heroPoster (PNG data URL). Page only. */
  posterMode?: boolean;
  /** Called once the first frame (with the name in place) has been drawn. */
  onReady?: () => void;
};

/**
 * The running scene. The page tells it the stage size and whether the hero is on screen; it keeps
 * no references to the page itself, so the same code runs on the page or in a Web Worker.
 */
export type CubeSceneHandle = {
  resize: (width: number, height: number) => void;
  /** Render only while the hero is on screen and the tab is visible. */
  setActive: (active: boolean) => void;
  dispose: () => void;
};

// Brand colours (requirements 2.3).
const INDIGO = "#6366f1";
const CYAN = "#06b6d4";
const PURPLE = "#a855f7";

/** Starting angle: the X face turned slightly to the left, the name readable. Also the poster pose. */
export const REST_ANGLE = -0.3;
/** Turn speed in radians per second (one full turn takes about 20 seconds). */
const SPIN = 0.32;
/** On first load the letters rise over this many seconds, after a short pause. */
const INTRO = { delay: 0.35, rise: 1.1 };

// Seeded random, so every pattern is identical on every load (and matches the poster).
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Hand the main thread back to the browser for a moment (input, paint), so the scene is built in
 * many short tasks instead of one long one that would freeze the page.
 */
function yieldToMain(): Promise<void> {
  const s = (globalThis as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
  if (typeof s?.yield === "function") return s.yield();
  return new Promise((resolve) => setTimeout(resolve, 0));
}

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const DIRS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [1, 1],
  [-1, 1],
  [1, -1],
  [-1, -1],
];

/** A drawing surface for the generated textures: OffscreenCanvas where available (also in workers). */
function makeCanvas(size: number): HTMLCanvasElement | OffscreenCanvas {
  if (typeof OffscreenCanvas !== "undefined") return new OffscreenCanvas(size, size);
  const c = document.createElement("canvas");
  c.width = c.height = size;
  return c;
}
type Ctx2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

function canvasTexture(c: HTMLCanvasElement | OffscreenCanvas) {
  const tex = new CanvasTexture(c);
  tex.colorSpace = NoColorSpace;
  tex.minFilter = LinearMipmapLinearFilter;
  tex.magFilter = LinearFilter;
  tex.anisotropy = 8;
  return tex;
}

// ---------------------------------------------------------------------------------------------
// Cube faces

/**
 * One face's decoration, drawn into channels the shader reads:
 *   R = position along a trace (pulse phase), G = engraved trace / pad mask, B = emblem mask.
 */
function faceTexture(seed: number, emblem: boolean, size: number) {
  const c = makeCanvas(size);
  const g = c.getContext("2d") as Ctx2D;
  g.fillStyle = "#000";
  g.fillRect(0, 0, size, size);
  const rand = rng(seed);
  const N = 32;
  const cell = size / N;
  const u = size / 1024;
  const used = new Set<string>();
  const keepClear = (x: number, y: number) => emblem && Math.abs(x - N / 2) < 10 && Math.abs(y - N / 2) < 10;
  const blocked = (x: number, y: number) => x < 2 || y < 2 || x > N - 3 || y > N - 3 || used.has(`${x},${y}`) || keepClear(x, y);

  g.lineCap = "round";
  g.lineJoin = "round";
  for (let p = 0; p < (emblem ? 46 : 64); p++) {
    let x = 2 + Math.floor(rand() * (N - 4));
    let y = 2 + Math.floor(rand() * (N - 4));
    if (blocked(x, y)) continue;
    let d = DIRS[Math.floor(rand() * 4)];
    const steps = 5 + Math.floor(rand() * 16);
    const phase0 = rand();
    const pts: [number, number][] = [[x, y]];
    used.add(`${x},${y}`);
    for (let s = 0; s < steps; s++) {
      if (rand() < 0.22) {
        // Turn 45 or 90 degrees, like PCB routing.
        const options = DIRS.filter((o) => o[0] * d[0] + o[1] * d[1] >= 0 && !(o[0] === d[0] && o[1] === d[1]));
        d = options[Math.floor(rand() * options.length)];
      }
      const nx = x + d[0];
      const ny = y + d[1];
      if (blocked(nx, ny)) break;
      x = nx;
      y = ny;
      used.add(`${x},${y}`);
      pts.push([x, y]);
    }
    if (pts.length < 3) continue;
    const w = rand() < 0.25 ? 7 : 4;
    for (let i = 1; i < pts.length; i++) {
      const ph = (phase0 + i / pts.length) % 1;
      g.strokeStyle = `rgb(${Math.round(ph * 255)},255,0)`;
      g.lineWidth = w * u;
      g.beginPath();
      g.moveTo((pts[i - 1][0] + 0.5) * cell, (pts[i - 1][1] + 0.5) * cell);
      g.lineTo((pts[i][0] + 0.5) * cell, (pts[i][1] + 0.5) * cell);
      g.stroke();
    }
    for (const [px, py] of [pts[0], pts[pts.length - 1]]) {
      g.fillStyle = `rgb(${Math.round(phase0 * 255)},255,0)`;
      g.beginPath();
      g.arc((px + 0.5) * cell, (py + 0.5) * cell, 7 * u, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#000";
      g.beginPath();
      g.arc((px + 0.5) * cell, (py + 0.5) * cell, 3 * u, 0, Math.PI * 2);
      g.fill();
    }
  }
  // Fine engraved frame around the face.
  g.strokeStyle = "rgb(0,150,0)";
  g.lineWidth = 2 * u;
  g.strokeRect(size * 0.045, size * 0.045, size * 0.91, size * 0.91);

  if (emblem) {
    // The ElevateX X: an engraved channel (G) with a glowing gradient inlay (B), in a halo ring.
    const m = size * 0.5;
    const r = size * 0.2;
    g.strokeStyle = "rgb(0,120,0)";
    g.lineWidth = 2 * u;
    g.beginPath();
    g.arc(m, m, size * 0.27, 0, Math.PI * 2);
    g.stroke();
    const stroke = (x0: number, y0: number, x1: number, y1: number, w: number) => {
      for (const [style, width] of [
        ["rgb(0,255,0)", w],
        ["rgb(0,0,255)", w * 0.62],
      ] as const) {
        g.strokeStyle = style;
        g.lineWidth = width;
        g.beginPath();
        g.moveTo(x0, y0);
        g.lineTo(x1, y1);
        g.stroke();
      }
    };
    stroke(m - r, m - r, m + r, m + r, size * 0.055);
    stroke(m + r, m - r, m - r, m + r, size * 0.068);
  }
  return canvasTexture(c);
}

function cubeMaterial(deco: Texture, time: { value: number }) {
  const m = new MeshPhysicalMaterial({
    color: new Color("#040408"),
    metalness: 0.6,
    roughness: 0.22,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    envMapIntensity: 0.7,
  });
  m.defines = { USE_UV: "" };
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uDeco = { value: deco };
    shader.uniforms.uTime = time;
    shader.uniforms.uTraceA = { value: new Color(CYAN) };
    shader.uniforms.uTraceB = { value: new Color(INDIGO) };
    shader.uniforms.uEmA = { value: new Color(INDIGO) };
    shader.uniforms.uEmB = { value: new Color(CYAN) };
    shader.uniforms.uEmC = { value: new Color(PURPLE) };
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nuniform sampler2D uDeco; uniform float uTime; uniform vec3 uTraceA; uniform vec3 uTraceB; uniform vec3 uEmA; uniform vec3 uEmB; uniform vec3 uEmC;",
      )
      .replace(
        "#include <roughnessmap_fragment>",
        // Engraved traces are polished metal inlays.
        "#include <roughnessmap_fragment>\nvec4 deco = texture2D(uDeco, vUv);\nroughnessFactor = mix(roughnessFactor, 0.12, deco.g);",
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        // Light pulses travelling along each trace.
        float ph = fract(deco.r * 2.0 - uTime * 0.22);
        float pulse = smoothstep(0.9, 0.995, ph) * (1.0 - smoothstep(0.995, 1.0, ph));
        vec3 trace = mix(uTraceA, uTraceB, clamp(vUv.x * 0.7 + vUv.y * 0.3, 0.0, 1.0));
        totalEmissiveRadiance += trace * deco.g * (0.32 + 3.2 * pulse);
        // The emblem: indigo to cyan to purple across the X, like the logo, gently breathing.
        float t = clamp((vUv.x - 0.3) / 0.4 * 0.75 + (0.7 - vUv.y) / 0.4 * 0.25, 0.0, 1.0);
        vec3 em = t < 0.5 ? mix(uEmA, uEmB, t * 2.0) : mix(uEmB, uEmC, t * 2.0 - 1.0);
        totalEmissiveRadiance += em * deco.b * (0.85 + 0.15 * sin(uTime * 1.4));`,
      );
  };
  return m;
}

// ---------------------------------------------------------------------------------------------
// The name in 3D

type Word = { back: boolean; letters: Mesh[]; top: number; hide: number };

/** One letter outline as drawing commands, decoded from the compact strings in elevateGlyphs.ts. */
type Command = { type: string; v: number[] };

function decodeGlyph(path: string): Command[] {
  const out: Command[] = [];
  for (const [, type, args] of path.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
    out.push({ type, v: args.trim() ? args.trim().split(/\s+/).map(Number) : [] });
  }
  return out;
}
/**
 * The letters of one word, one mesh per letter (so they can rise in sequence), placed inside the
 * cube just under its top face along the given X face. updateWords() raises them.
 */
function buildWord(cube: Mesh, glyphs: Command[][], back: boolean, cap: MeshPhysicalMaterial, side: MeshPhysicalMaterial): Word {
  const geos = glyphs.map((commands) => {
    const sp = new ShapePath();
    for (const { type, v } of commands) {
      if (type === "M") sp.moveTo(v[0], -v[1]);
      else if (type === "L") sp.lineTo(v[0], -v[1]);
      else if (type === "Q") sp.quadraticCurveTo(v[0], -v[1], v[2], -v[3]);
      else if (type === "C") sp.bezierCurveTo(v[0], -v[1], v[2], -v[3], v[4], -v[5]);
    }
    const g = new ExtrudeGeometry(sp.toShapes(), { depth: 34, curveSegments: 10, bevelEnabled: true, bevelThickness: 3, bevelSize: 2, bevelSegments: 4 });
    g.computeBoundingBox();
    return g;
  });
  // One frame for the whole word: centred in x and z, bottom at y = 0, spanning most of the face.
  const box = (axis: "x" | "y" | "z", end: "min" | "max") =>
    (end === "min" ? Math.min : Math.max)(...geos.map((g) => g.boundingBox![end][axis]));
  const [minX, maxX, minY, maxY, minZ, maxZ] = [box("x", "min"), box("x", "max"), box("y", "min"), box("y", "max"), box("z", "min"), box("z", "max")];
  const k = 1.7 / (maxX - minX);
  const half = ((maxX - minX) / 2) * k;
  const stops = [new Color(INDIGO), new Color(CYAN), new Color(PURPLE)];
  const c = new Color();
  for (const g of geos) {
    g.translate(-(minX + maxX) / 2, -minY, -(minZ + maxZ) / 2);
    g.scale(k, k, k);
    // Brand gradient across the whole word, per vertex (used by the side material).
    const pos = g.getAttribute("position");
    const col = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const t = Math.min(1, Math.max(0, (pos.getX(i) + half) / (2 * half)));
      if (t < 0.5) c.copy(stops[0]).lerp(stops[1], t * 2);
      else c.copy(stops[1]).lerp(stops[2], t * 2 - 1);
      col.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("color", new BufferAttribute(col, 3));
  }
  const height = (maxY - minY) * k;
  const depth = (maxZ - minZ) * k;

  const group = new Group();
  const z = 1 - 0.16 - depth / 2; // set back from the edge by the cube's rounded corner
  group.position.set(0, 0, back ? -z : z);
  if (back) group.rotation.y = Math.PI;
  const top = 0.998; // the letters touch the top face
  const hide = height + 0.05; // fully inside the cube
  const letters = geos.map((g) => {
    const m = new Mesh(g, [cap, side]);
    m.position.y = top - hide;
    m.visible = false;
    group.add(m);
    return m;
  });
  cube.add(group);
  return { back, letters, top, hide };
}

/**
 * Raise or lower each word's letters. A word stands while its X face points at the viewer and sinks
 * into the cube as the face turns away; letters move one after another, left to right.
 * `intro` (0..1) holds every letter down until the opening rise.
 */
function updateWords(words: Word[], angle: number, intro: number) {
  for (const w of words) {
    const facing = w.back ? -Math.cos(angle) : Math.cos(angle);
    const n = w.letters.length;
    w.letters.forEach((l, i) => {
      const k = w.back ? n - 1 - i : i;
      const turn = smoothstep(0.18 + k * 0.045, 0.5 + k * 0.045, facing);
      const rise = smoothstep(k / (n + 2), (k + 3) / (n + 2), intro);
      const p = smoothstep(0, 1, Math.min(turn, rise));
      l.position.y = w.top - (1 - p) * w.hide;
      l.visible = p > 0.001;
    });
  }
}

// ---------------------------------------------------------------------------------------------
// Lighting: a gradient dome plus thin strip lights. (Large lights reflect as big white patches on
// the flat glossy faces; thin strips become fine lines of light that sweep across them.)

function environmentScene() {
  const env = new Scene();
  env.add(
    new Mesh(
      new SphereGeometry(20, 48, 24),
      new ShaderMaterial({
        side: BackSide,
        uniforms: {
          uFloor: { value: new Color("#1c1e2b") },
          uHorizon: { value: new Color("#6d7090") },
          uSky: { value: new Color("#34374d") },
        },
        vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
        fragmentShader:
          "uniform vec3 uFloor; uniform vec3 uHorizon; uniform vec3 uSky; varying vec3 vP; void main(){ float h = vP.y; vec3 c = h < 0.0 ? mix(uHorizon, uFloor, smoothstep(0.0, 0.6, -h)) : mix(uHorizon, uSky, smoothstep(0.0, 0.8, h)); gl_FragColor = vec4(c, 1.0); }",
      }),
    ),
  );
  const strip = (w: number, h: number, x: number, y: number, z: number, color: Color) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    env.add(m);
  };
  strip(12, 0.35, -2, 10, 2, new Color(2.2, 2.2, 2.2)); // overhead: a crisp line on the top bevels
  strip(0.3, 10, 9, 1, 2, new Color(1.8, 1.8, 1.8)); // right
  strip(0.3, 10, -9, 1, 3, new Color(1.1, 1.1, 1.1)); // left, dimmer
  strip(0.5, 8, -8, 0, -6, new Color(CYAN).multiplyScalar(1.6)); // brand-coloured rim strips behind
  strip(0.5, 8, 6, 0, -8, new Color(INDIGO).multiplyScalar(1.6));
  return env;
}

/** The parts of three's PMREMGenerator (0.187) used to compile its shaders ahead of time. */
type PMREMInternals = {
  _renderCube?: unknown;
  _boxMesh?: Mesh;
  _blurMaterial?: ShaderMaterial | null;
  _ggxMaterial?: ShaderMaterial | null;
  _integrationMaterial?: ShaderMaterial | null;
};

type EnvironmentPrep = {
  /** Stands in for the finished lighting while the scene's own shaders compile (same size and kind). */
  placeholder: Texture | null;
  /** Resolves once every lighting shader is compiled. */
  compiled: Promise<unknown>;
  /** Build the lighting (quick once compiled) and free everything used to make it. */
  build: () => WebGLRenderTarget;
};

/**
 * Start compiling every shader the lighting needs (the light dome, the strips and PMREMGenerator's
 * blur and filtering shaders) in the background, in parallel, without blocking the page.
 * Compiling them on first use instead blocks the page for half a second or more on a first visit.
 * The generator creates its shaders only when it first runs, so it runs once with drawing switched
 * off: that creates them, and also gives a stand-in lighting texture of the right size, so the
 * cube's own shaders can compile at the same time as the lighting's. If three's internals ever
 * change, this is skipped and the lighting is still built correctly, only with a blocking compile.
 */
async function prepareEnvironment(renderer: WebGLRenderer): Promise<EnvironmentPrep> {
  const env = environmentScene();
  const pmrem = new PMREMGenerator(renderer);
  const finish = () => {
    const result = pmrem.fromScene(env, 0.02);
    pmrem.dispose();
    return result;
  };
  const p = pmrem as unknown as PMREMInternals;
  if (typeof p._renderCube !== "function" || !p._boxMesh) {
    return { placeholder: null, compiled: Promise.resolve(), build: finish };
  }
  // Programs are compiled for the kind of target they draw into: any offscreen target matches.
  const target = new WebGLRenderTarget(1, 1, { type: HalfFloatType });
  const camera = new PerspectiveCamera();
  // compileAsync starts compiling synchronously, then waits for the driver without blocking.
  const compile = (object: Object3D) => {
    const previous = renderer.getRenderTarget();
    renderer.setRenderTarget(target);
    const ready = renderer.compileAsync(object, camera);
    renderer.setRenderTarget(previous);
    return ready;
  };
  let stand: WebGLRenderTarget | null = null;
  try {
    // The dome and strips are drawn during the dry run, so compile them (small shaders) first.
    await compile(env);
    await yieldToMain();
    const renderCube = p._renderCube;
    p._renderCube = () => {};
    try {
      stand = pmrem.fromScene(env, 0.02);
    } finally {
      p._renderCube = renderCube;
    }
    const box = p._boxMesh;
    const original = box.material;
    const pending: Promise<unknown>[] = [];
    for (const m of [p._blurMaterial, p._ggxMaterial, p._integrationMaterial]) {
      if (!m) continue;
      box.material = m;
      pending.push(compile(box));
    }
    box.material = original;
    const placeholder = stand;
    return {
      placeholder: placeholder.texture,
      compiled: Promise.all(pending).catch(() => {}),
      build: () => {
        const result = finish();
        placeholder.dispose();
        target.dispose();
        return result;
      },
    };
  } catch {
    // Fall back to compiling on first use.
    stand?.dispose();
    target.dispose();
    return { placeholder: null, compiled: Promise.resolve(), build: finish };
  }
}
// ---------------------------------------------------------------------------------------------
// Brand floor

const FLOOR_EXTENT = 9; // half-size of the trace texture, in cube units (the cube's half-size is 1)

/** Traces running out from the cube's footprint. R = distance along the trace (pulse phase), G = mask. */
function floorTraceTexture(size: number) {
  const c = makeCanvas(size);
  const g = c.getContext("2d") as Ctx2D;
  g.fillStyle = "#000";
  g.fillRect(0, 0, size, size);
  const rand = rng(97);
  const N = 72; // cells across the texture (0.25 cube units each)
  const cell = size / N;
  const u = size / 2048;
  const mid = N / 2;
  const used = new Set<string>();
  const px = (v: number) => (v + 0.5) * cell;
  g.lineCap = "round";
  g.lineJoin = "round";
  for (let p = 0; p < 150; p++) {
    // Start just outside the cube's footprint, on one of its four sides.
    const side = Math.floor(rand() * 4);
    const along = Math.floor((rand() * 2 - 1) * 5);
    let x = mid + (side === 0 ? 5 : side === 1 ? -6 : along);
    let y = mid + (side === 2 ? 5 : side === 3 ? -6 : along);
    if (used.has(`${x},${y}`)) continue;
    let d = DIRS[side];
    const pts: [number, number][] = [[x, y]];
    used.add(`${x},${y}`);
    const steps = 8 + Math.floor(rand() * 26);
    for (let s = 0; s < steps; s++) {
      if (rand() < 0.2) {
        // Turn 45 or 90 degrees, but keep moving away from the cube.
        const options = DIRS.filter((o) => o[0] * (x - mid) + o[1] * (y - mid) > 0 && !(o[0] === d[0] && o[1] === d[1]));
        if (options.length) d = options[Math.floor(rand() * options.length)];
      }
      const nx = x + d[0];
      const ny = y + d[1];
      if (nx < 1 || ny < 1 || nx > N - 2 || ny > N - 2 || used.has(`${nx},${ny}`)) break;
      x = nx;
      y = ny;
      used.add(`${x},${y}`);
      pts.push([x, y]);
    }
    if (pts.length < 4) continue;
    let dist = 0;
    for (let i = 1; i < pts.length; i++) {
      const seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) * 0.25;
      const phase = Math.min(1, (dist + seg * 0.5) / 10);
      dist += seg;
      g.strokeStyle = `rgb(${Math.round(phase * 255)},255,0)`;
      g.lineWidth = (rand() < 0.2 ? 5 : 3) * u;
      g.beginPath();
      g.moveTo(px(pts[i - 1][0]), px(pts[i - 1][1]));
      g.lineTo(px(pts[i][0]), px(pts[i][1]));
      g.stroke();
    }
    const [ex, ey] = pts[pts.length - 1];
    g.fillStyle = `rgb(${Math.round(Math.min(1, dist / 10) * 255)},255,0)`;
    g.beginPath();
    g.arc(px(ex), px(ey), 7 * u, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#000";
    g.beginPath();
    g.arc(px(ex), px(ey), 3 * u, 0, Math.PI * 2);
    g.fill();
  }
  return canvasTexture(c);
}

function createFloor(time: { value: number }, textureSize: number) {
  // Raw brand values (no colour-space conversion): this shader writes display colour directly.
  const raw = (hex: string) => new Color().setStyle(hex, LinearSRGBColorSpace);
  const mat = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTrace: { value: floorTraceTexture(textureSize) },
      uTime: time,
      uIndigo: { value: raw(INDIGO) },
      uCyan: { value: raw(CYAN) },
      uPurple: { value: raw(PURPLE) },
      uExtent: { value: FLOOR_EXTENT },
    },
    vertexShader: "varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: /* glsl */ `
      uniform sampler2D uTrace; uniform float uTime; uniform float uExtent;
      uniform vec3 uIndigo; uniform vec3 uCyan; uniform vec3 uPurple;
      varying vec2 vP;
      vec3 brand(float t) {
        t = fract(t) * 3.0;
        return t < 1.0 ? mix(uIndigo, uCyan, t) : (t < 2.0 ? mix(uCyan, uPurple, t - 1.0) : mix(uPurple, uIndigo, t - 2.0));
      }
      float gridLine(vec2 p, float step) {
        vec2 q = abs(fract(p / step - 0.5) - 0.5) / fwidth(p / step);
        return 1.0 - min(min(q.x, q.y), 1.0);
      }
      void main() {
        float d = length(vP);
        // Blueprint grid: fine lines every half unit, stronger every two units.
        float a = (gridLine(vP, 0.5) * 0.10 + gridLine(vP, 2.0) * 0.16) * (1.0 - smoothstep(3.0, 11.0, d));
        vec3 col = uIndigo;
        // Brand glow on the floor around the cube, its colour turning slowly with the angle.
        float glow = exp(-d * d / 4.5);
        col = mix(col, brand(atan(vP.y, vP.x) / 6.2831 + uTime * 0.02), clamp(glow * 1.6, 0.0, 1.0));
        a = max(a, glow * 0.38);
        // Circuit traces with light pulses flowing outwards from the cube.
        vec4 tr = texture2D(uTrace, vP / (2.0 * uExtent) + 0.5);
        float ph = fract(tr.r * 2.5 - uTime * 0.3);
        float pulse = smoothstep(0.9, 0.985, ph) * (1.0 - smoothstep(0.985, 1.0, ph));
        float ta = tr.g * (1.0 - smoothstep(2.5, 8.5, d)) * (0.32 + 0.68 * pulse);
        col = mix(col, brand(tr.r * 0.9 + 0.15), clamp(ta * 2.0, 0.0, 1.0));
        a = max(a, ta);
        // Fade out in front of the cube, towards the viewer, so the floor melts into the page.
        // (The floor's local y points away from the camera.) The stage's CSS mask adds a short
        // fade at its bottom edge on screens where the floor would be cut there.
        a *= 1.0 - smoothstep(1.6, 3.4, -vP.y);
        gl_FragColor = vec4(col, a);
      }
    `,
  });
  const floor = new Mesh(new PlaneGeometry(2 * FLOOR_EXTENT + 6, 2 * FLOOR_EXTENT + 6), mat);
  floor.rotation.x = -Math.PI / 2;
  floor.renderOrder = -1;
  return floor;
}

function shadowTexture() {
  const c = makeCanvas(256);
  const g = c.getContext("2d") as Ctx2D;
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, "rgba(10,12,30,0.42)");
  grad.addColorStop(0.45, "rgba(10,12,30,0.12)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

// ---------------------------------------------------------------------------------------------
// Scene

function chooseQuality(lowPower: boolean, deviceDpr: number) {
  return lowPower ? { dpr: Math.min(deviceDpr, 1.5), face: 1024, floor: 1536 } : { dpr: Math.min(deviceDpr, 2), face: 1024, floor: 2048 };
}

/**
 * Where the cube goes on screen, shared with `.hero-poster` in globals.css so the still image
 * lines up with the live scene on every screen. In CSS pixels of the stage (W x H):
 *   u  = min(H / FIT_H, W / FIT_W)                          the cube's half-size
 *   cy = H / 2 - 0.35 * (H - FIT_H * u) - RAISE * u          the cube's centre (x is W / 2)
 * FIT_H and FIT_W are the space the cube, its name and its shadow need, in half-sizes. RAISE lifts
 * the cube so the name and the shadow have equal room. On narrow screens there is spare height
 * (H > FIT_H * u) and the cube moves into the upper part of the stage.
 * The poster is a square of side POSTER_SIDE * u centred on the cube.
 */
export const FIT_H = 3.25;
export const FIT_W = 2.75;
export const RAISE = 0.22;
export const POSTER_SIDE = 5;
/** Poster source size in CSS pixels (rendered at the device pixel ratio). */
const POSTER_PX = 1000;

export function heroLayout(w: number, h: number) {
  const u = Math.min(h / FIT_H, w / FIT_W);
  return { u, cy: h / 2 - 0.35 * (h - FIT_H * u) - RAISE * u };
}

/** Expose the rendered square as window.__heroPoster (PNG with transparency). */
function capturePoster(canvas: HTMLCanvasElement | OffscreenCanvas) {
  if (!("toDataURL" in canvas)) return;
  (window as Window & { __heroPoster?: string }).__heroPoster = canvas.toDataURL("image/png");
}

export async function createCubeScene(opts: CubeSceneOptions): Promise<CubeSceneHandle> {
  const { canvas, startFormed = false, posterMode = false, onReady } = opts;
  const quality = posterMode
    ? { dpr: opts.devicePixelRatio || 1, face: 1024, floor: 2048 }
    : chooseQuality(opts.lowPower, opts.devicePixelRatio || 1);
  let stageW = Math.max(1, opts.width);
  let stageH = Math.max(1, opts.height);
  // Loading this module (the 3D library) was one step; creating the WebGL context is the next.
  await yieldToMain();

  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: posterMode,
    powerPreference: "high-performance",
  });
  let dpr = quality.dpr;
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = SRGBColorSpace;
  // Setup runs in short steps with pauses between them (yieldToMain), so the page stays
  // responsive while the scene is built.
  await yieldToMain();
  const scene = new Scene();
  // The lighting's shaders compile in the background while the cube is built below.
  const envPrep = await prepareEnvironment(renderer);
  scene.environment = envPrep.placeholder;
  await yieldToMain();
  const camera = new PerspectiveCamera(28, 1, 0.1, 100);
  camera.position.set(0, 2.6, 10.6);
  camera.lookAt(0, 0, 0);

  const time = { value: 0 };
  // Face order for box geometry groups: +x, -x, +y, -y, +z (front X face), -z (back X face).
  const faceTextures = [
    faceTexture(11, false, quality.face),
    faceTexture(23, false, quality.face),
    faceTexture(37, false, quality.face),
    faceTexture(41, false, quality.face),
    faceTexture(53, true, quality.face),
    faceTexture(67, true, quality.face),
  ];
  const cubeMaterials = faceTextures.map((t) => cubeMaterial(t, time));
  const cubeGeo = new RoundedBoxGeometry(2, 2, 2, 8, 0.14);
  const cube = new Mesh(cubeGeo, cubeMaterials);
  cube.rotation.y = REST_ANGLE;
  scene.add(cube);

  // The name: glossy black tops, brand-gradient sides with a soft glow.
  const cap = new MeshPhysicalMaterial({ color: new Color("#05060b"), metalness: 0.6, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.03 });
  const side = new MeshPhysicalMaterial({ color: new Color("#ffffff"), vertexColors: true, metalness: 0.45, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.06 });
  side.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <emissivemap_fragment>",
      "#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * 0.5;",
    );
  };
  const glyphs = ELEVATE_GLYPHS.map(decodeGlyph);
  await yieldToMain();
  const front = buildWord(cube, glyphs, false, cap, side);
  await yieldToMain();
  const words = [front, buildWord(cube, glyphs, true, cap, side)];
  await yieldToMain();

  const shadow = new Mesh(
    new PlaneGeometry(3.8, 3.8),
    new MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.renderOrder = 1;
  scene.add(shadow);
  const floor = createFloor(time, quality.floor);
  scene.add(floor);

  // Layout. The world never changes: the cube sits at the origin, the camera looks at it. Each
  // screen shows a 2D crop and scale of that one view (camera.setViewOffset), placed with
  // heroLayout(), so the live scene and the poster (a square of the same view) line up exactly.
  shadow.position.y = -1.32;
  floor.position.y = -1.33; // the cube hovers just above its floor
  const visH = 2 * camera.position.length() * Math.tan(((camera.fov / 2) * Math.PI) / 180);
  let sizedKey = "";
  let drawNow: (() => void) | null = null;
  const resize = () => {
    // Poster mode renders a square of side POSTER_SIDE * u around the cube.
    const w = posterMode ? POSTER_PX : stageW;
    const h = posterMode ? POSTER_PX : stageH;
    const key = `${Math.round(w * dpr)}x${Math.round(h * dpr)}@${dpr}`;
    if (key === sizedKey) return;
    sizedKey = key;
    renderer.setSize(w, h, false);
    const { u, cy } = posterMode ? { u: POSTER_PX / POSTER_SIDE, cy: POSTER_PX / 2 } : heroLayout(w, h);
    // The full view is a square in which the cube's half-size is u pixels, centred on the cube.
    const full = u * visH;
    camera.aspect = 1;
    camera.setViewOffset(full, full, full / 2 - w / 2, full / 2 - cy, w, h);
    camera.updateProjectionMatrix();
    // Resizing clears the drawing buffer; redraw in the same frame so no blank frame shows.
    drawNow?.();
  };
  resize();

  // Timeline. Time only advances while rendering, so nothing is missed while paused.
  let elapsed = 0;
  const introDone = startFormed || posterMode;
  const update = (dt: number) => {
    if (!posterMode) {
      elapsed += dt;
      time.value += dt;
      cube.rotation.y += dt * SPIN;
    } else {
      time.value = 4;
    }
    const intro = introDone ? 1 : smoothstep(INTRO.delay, INTRO.delay + INTRO.rise, elapsed);
    updateWords(words, cube.rotation.y, intro);
  };
  const draw = () => renderer.render(scene, camera);
  drawNow = () => {
    if (!disposed) draw();
  };

  // Upload the textures to the GPU one per step (the first frame would otherwise upload them all
  // at once), then compile the scene's shaders in parallel before drawing anything.
  const shadowMap = (shadow.material as MeshBasicMaterial).map;
  const floorMap = (floor.material as ShaderMaterial).uniforms.uTrace.value as CanvasTexture;
  for (const tex of [...faceTextures, floorMap, shadowMap]) {
    if (!tex) continue;
    await yieldToMain();
    renderer.initTexture(tex);
  }
  await yieldToMain();
  // The cube's shaders compile alongside the lighting's (started above); wait for both.
  await Promise.all([
    renderer.compileAsync(scene, camera).catch(() => {
      // Older browsers compile on first render instead.
    }),
    envPrep.compiled,
  ]);
  await yieldToMain();
  const envTarget = envPrep.build();
  scene.environment = envTarget.texture;
  await yieldToMain();

  // Workers have requestAnimationFrame in current browsers; fall back to a 60 fps timer.
  const nextFrame: (cb: (now: number) => void) => number =
    typeof requestAnimationFrame === "function"
      ? (cb) => requestAnimationFrame(cb)
      : (cb) => setTimeout(() => cb(performance.now()), 16) as unknown as number;
  const cancelFrame = (id: number) =>
    typeof cancelAnimationFrame === "function" ? cancelAnimationFrame(id) : clearTimeout(id);
  let raf = 0;
  let last = 0;
  let active = true;
  let disposed = false;
  let sampled = 0;
  let slow = 0;

  const frame = (now: number) => {
    raf = 0;
    if (disposed) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    update(dt);
    draw();
    // Adaptive quality: lower the pixel ratio if the first frames are slow.
    if (sampled < 90) {
      sampled++;
      if (dt > 1 / 40) slow++;
      if (sampled === 90 && slow > 30 && dpr > 1) {
        dpr = 1;
        renderer.setPixelRatio(dpr);
        sizedKey = "";
        resize();
      }
    }
    schedule();
  };
  const schedule = () => {
    const run = active && !posterMode && !disposed;
    if (!raf && run) raf = nextFrame(frame);
  };
  update(0);
  draw();
  if (posterMode) capturePoster(canvas);
  onReady?.();
  schedule();

  return {
    resize: (width: number, height: number) => {
      stageW = Math.max(1, width);
      stageH = Math.max(1, height);
      resize();
    },
    setActive: (on: boolean) => {
      if (on === active) return;
      active = on;
      // Time only advances while rendering: restart the clock so nothing jumps.
      if (on) last = 0;
      else if (raf) {
        cancelFrame(raf);
        raf = 0;
      }
      schedule();
    },
    dispose: () => {
      disposed = true;
      if (raf) cancelFrame(raf);
      scene.traverse((o) => {
        if (o instanceof Mesh) o.geometry.dispose();
      });
      [...cubeMaterials, cap, side, shadow.material, floor.material].forEach((m) => m.dispose());
      faceTextures.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();
    },
  };
}
