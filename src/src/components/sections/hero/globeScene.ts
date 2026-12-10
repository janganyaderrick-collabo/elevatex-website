// The hero's 3D scene, "ElevateX globe" (chosen by Derrick on 2026-12-09, replacing the cube).
//
//   - Globe: a dark navy sphere with a soft light-blue rim. The land is drawn in fine white dots
//     (baked from Natural Earth in globeData.ts), over a faint latitude and longitude grid. It
//     turns slowly from west to east and starts with Africa facing the visitor.
//   - Routes: light travels along arcs from Nairobi to cities across Africa and beyond.
//   - Ring: a tilted ribbon circling the globe, lettered "ElevateX Tech" with the X in cyan,
//     between a cyan top edge and a violet bottom edge. It turns around the globe, so its front
//     passes in front of the globe and its back behind it.
//
// The halo around the globe, the glow under it, the grid and the circuit lines of the background
// are plain CSS and SVG (Hero.tsx and globals.css), so they cost nothing per frame.
// Performance: unlit shaders only (no environment lighting, no post-processing), about 8,000
// dots in one draw call. Rendering pauses when the hero is off-screen, the tab is hidden, the
// page is being scrolled or the visitor presses Pause. The pixel ratio drops if the first
// frames are slow. HeroVisual decides whether the scene runs at all and where (Web Worker or page).

import {
  BackSide,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  CylinderGeometry,
  FrontSide,
  Group,
  LinearFilter,
  LinearMipmapLinearFilter,
  LinearSRGBColorSpace,
  LineSegments,
  Mesh,
  NoColorSpace,
  PerspectiveCamera,
  Points,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Texture,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import { LAND, LAND_LAT_MAX, LAND_STEP, RING_GLYPHS, RING_TEXT_WIDTH } from "./globeData";

export type GlobeSceneOptions = {
  /** The page's canvas, or its OffscreenCanvas when the scene runs in a Web Worker (globeWorker.ts). */
  canvas: HTMLCanvasElement | OffscreenCanvas;
  /** Size of the hero stage in CSS pixels. Later changes go through handle.resize(). */
  width: number;
  height: number;
  /** The device's pixel ratio (window.devicePixelRatio). */
  devicePixelRatio: number;
  /** Phones and low-power devices: a lower pixel ratio. */
  lowPower: boolean;
  /** Render one still frame in the resting pose and expose it as window.__heroPoster (PNG data URL). Page only. */
  posterMode?: boolean;
  /** Called once the first frame has been drawn. */
  onReady?: () => void;
};

/**
 * The running scene. The page tells it the stage size and whether it may draw; it keeps no
 * references to the page itself, so the same code runs on the page or in a Web Worker.
 */
export type GlobeSceneHandle = {
  resize: (width: number, height: number) => void;
  /** Draw only while allowed (hero on screen, tab visible, not scrolling, not paused). */
  setActive: (active: boolean) => void;
  dispose: () => void;
};

/**
 * Where the globe goes on screen, shared with `.hero-globe-frame` in globals.css so the poster,
 * the CSS halo and glow, and the live scene line up on every screen. In CSS pixels of the stage:
 *   u = min(H / FIT_H, W / FIT_W)   the globe's radius; its centre is the centre of the stage.
 * FIT_W is a little narrower than the ring, so on phones the ring is cropped slightly at the
 * screen edges while the globe stays as large as possible.
 * The poster is a square of side POSTER_SIDE * u centred on the globe.
 */
export const FIT_H = 2.36;
export const FIT_W = 3;
export const POSTER_SIDE = 3.4;
/** Poster source size in CSS pixels (rendered at the device pixel ratio). */
const POSTER_PX = 1000;

export function heroLayout(w: number, h: number) {
  return { u: Math.min(h / FIT_H, w / FIT_W), cy: h / 2 };
}

/** The globe's resting angle: Africa facing the visitor. Also the poster pose. */
const REST_SPIN = -0.42;
/** Turn speeds in radians per second: the globe (one turn in about 70 s) and the ring (about 40 s). */
const GLOBE_SPIN = 0.09;
const RING_SPIN = -0.16;
/** The ring: radius and height (globe radius 1), tilt towards the visitor, and roll (left end higher). */
const RING = { radius: 1.5, height: 0.28, tilt: 0.5, roll: -0.3, repeats: 4 };

const NAIROBI: [number, number] = [-1.29, 36.82];
// Routes from Nairobi (latitude, longitude). Decorative: they show reach, not offices or clients.
const ROUTES: [number, number][] = [
  [6.52, 3.38], // Lagos
  [30.04, 31.24], // Cairo
  [-26.2, 28.05], // Johannesburg
  [5.6, -0.19], // Accra
  [25.2, 55.27], // Dubai
  [51.5, -0.13], // London
];

/** Latitude and longitude in degrees to a point on a sphere of radius r (longitude 0 faces +z). */
function toXYZ(lat: number, lon: number, r = 1) {
  const la = (lat * Math.PI) / 180;
  const lo = (lon * Math.PI) / 180;
  return new Vector3(r * Math.cos(la) * Math.sin(lo), r * Math.sin(la), r * Math.cos(la) * Math.cos(lo));
}

/**
 * Hand the thread back to the browser for a moment, so the scene is built in many short tasks
 * instead of one long one (matters when it runs on the page rather than in a worker).
 */
function yieldToMain(): Promise<void> {
  const s = (globalThis as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
  if (typeof s?.yield === "function") return s.yield();
  return new Promise((resolve) => setTimeout(resolve, 0));
}

function makeCanvas(w: number, h: number): HTMLCanvasElement | OffscreenCanvas {
  if (typeof OffscreenCanvas !== "undefined") return new OffscreenCanvas(w, h);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

// ---------------------------------------------------------------------------------------------
// Globe

/** The land dots, decoded from the run lengths in globeData.ts. */
function landDots() {
  const out: number[] = [];
  LAND.split(";").forEach((row, i) => {
    const lat = LAND_LAT_MAX - i * LAND_STEP;
    const n = Math.max(1, Math.round((360 * Math.cos((lat * Math.PI) / 180)) / LAND_STEP));
    let j = 0;
    row.split(".").forEach((len, k) => {
      const count = parseInt(len, 36);
      if (k % 2 === 1) {
        for (let m = 0; m < count; m++) {
          const p = toXYZ(lat, -180 + ((j + m + 0.5) * 360) / n, 1.004);
          out.push(p.x, p.y, p.z);
        }
      }
      j += count;
    });
  });
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(out), 3));
  return g;
}

/** Faint latitude lines every 30 degrees and longitude lines every 30 degrees. */
function graticule() {
  const pts: number[] = [];
  const seg = 96;
  const push = (a: Vector3, b: Vector3) => pts.push(a.x, a.y, a.z, b.x, b.y, b.z);
  for (let lat = -60; lat <= 60; lat += 30) {
    for (let i = 0; i < seg; i++) push(toXYZ(lat, (i / seg) * 360, 1.002), toXYZ(lat, ((i + 1) / seg) * 360, 1.002));
  }
  for (let lon = 0; lon < 360; lon += 30) {
    for (let i = 0; i < seg / 2; i++) push(toXYZ(-90 + (i / (seg / 2)) * 180, lon, 1.002), toXYZ(-90 + ((i + 1) / (seg / 2)) * 180, lon, 1.002));
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pts), 3));
  return g;
}

// All colours are written as display (sRGB) values: the renderer does no colour conversion.
const sphereMaterial = () =>
  new ShaderMaterial({
    vertexShader: /* glsl */ `
      varying vec3 vN;
      void main() {
        vN = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vN;
      void main() {
        vec3 n = normalize(vN);
        // Deep navy, a little lighter towards the upper right, with a light-blue rim.
        float light = clamp(dot(n, normalize(vec3(0.55, 0.5, 0.65))), 0.0, 1.0);
        vec3 col = mix(vec3(0.035, 0.05, 0.14), vec3(0.07, 0.1, 0.27), light * light);
        float rim = pow(1.0 - clamp(n.z, 0.0, 1.0), 3.0);
        col += rim * vec3(0.36, 0.42, 0.95) * 0.85;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });

const dotsMaterial = (size: { value: number }) =>
  new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uSize: size },
    vertexShader: /* glsl */ `
      uniform float uSize;
      varying float vFacing;
      varying float vLight;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vec3 n = normalize(normalMatrix * position);
        vFacing = dot(n, normalize(-mv.xyz));
        vLight = dot(n, normalize(vec3(0.6, 0.45, 0.65)));
        gl_PointSize = uSize * (0.6 + 0.4 * clamp(vFacing, 0.0, 1.0));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying float vFacing;
      varying float vLight;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.28, d) * smoothstep(0.0, 0.28, vFacing);
        vec3 col = mix(vec3(0.55, 0.62, 1.0), vec3(1.0), smoothstep(-0.3, 0.7, vLight));
        gl_FragColor = vec4(col, a * mix(0.55, 1.0, smoothstep(-0.3, 0.6, vLight)));
      }`,
  });

const gridMaterial = () =>
  new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying float vFacing;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vFacing = dot(normalize(normalMatrix * position), normalize(-mv.xyz));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying float vFacing;
      void main() {
        gl_FragColor = vec4(0.55, 0.6, 1.0, 0.2 * smoothstep(0.0, 0.35, vFacing));
      }`,
  });

/** One route: an arc lifted off the surface, with a comet of light running from Nairobi. */
function routeMesh(to: [number, number], index: number, time: { value: number }) {
  const a = toXYZ(...NAIROBI);
  const b = toXYZ(...to);
  const angle = a.angleTo(b);
  const lift = 0.06 + 0.28 * (angle / Math.PI);
  const pts: Vector3[] = [];
  for (let i = 0; i <= 32; i++) {
    const t = i / 32;
    // Spherical interpolation between the two cities, raised in the middle.
    const p = a.clone().multiplyScalar(Math.sin((1 - t) * angle)).add(b.clone().multiplyScalar(Math.sin(t * angle))).divideScalar(Math.sin(angle));
    pts.push(p.normalize().multiplyScalar(1.004 + lift * Math.sin(Math.PI * t)));
  }
  const geo = new TubeGeometry(new CatmullRomCurve3(pts), 64, 0.0055, 5, false);
  const mat = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uTime: time, uOffset: { value: index * 0.37 } },
    vertexShader: /* glsl */ `
      varying float vT;
      void main() {
        vT = uv.x;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uOffset;
      varying float vT;
      void main() {
        // The comet's head runs from Nairobi to the city, then waits a moment before the next one.
        float head = fract(uTime * 0.22 + uOffset) * 1.5 - 0.15;
        float d = head - vT;
        float tail = d >= 0.0 && d < 0.3 ? 1.0 - d / 0.3 : 0.0;
        vec3 col = mix(vec3(0.39, 0.4, 0.95), vec3(0.13, 0.83, 0.93), vT);
        col = mix(col, vec3(1.0), tail * tail * 0.6);
        gl_FragColor = vec4(col, 0.3 + 0.7 * tail * tail);
      }`,
  });
  return new Mesh(geo, mat);
}

/** City markers: Nairobi (cyan, larger) and the route ends, pulsing gently. */
function markers(time: { value: number }, size: { value: number }) {
  const cities = [NAIROBI, ...ROUTES];
  const pos: number[] = [];
  const kind: number[] = [];
  cities.forEach((c, i) => {
    const p = toXYZ(c[0], c[1], 1.008);
    pos.push(p.x, p.y, p.z);
    kind.push(i === 0 ? 0 : i % 2 ? 1 : 2);
  });
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("aKind", new BufferAttribute(new Float32Array(kind), 1));
  const mat = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uTime: time, uSize: size },
    vertexShader: /* glsl */ `
      attribute float aKind;
      uniform float uSize;
      varying float vKind;
      varying float vFacing;
      void main() {
        vKind = aKind;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vFacing = dot(normalize(normalMatrix * position), normalize(-mv.xyz));
        gl_PointSize = uSize * (aKind < 0.5 ? 6.0 : 4.0);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying float vKind;
      varying float vFacing;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        vec3 col = vKind < 0.5 ? vec3(0.13, 0.83, 0.93) : vKind < 1.5 ? vec3(0.75, 0.52, 0.99) : vec3(0.4, 0.86, 0.95);
        float core = smoothstep(0.42, 0.3, d);
        float pulse = 0.5 + 0.5 * sin(uTime * 2.2 + vKind * 1.7);
        float halo = smoothstep(1.0, 0.45, d) * (0.18 + 0.22 * pulse);
        float a = max(core, halo) * smoothstep(0.0, 0.25, vFacing);
        gl_FragColor = vec4(mix(col, vec3(1.0), core * 0.35), a);
      }`,
  });
  return new Points(g, mat);
}

// ---------------------------------------------------------------------------------------------
// Ring

/**
 * One repeat of the ring's lettering (2048 x 256): a dark band, navy at the top to violet at the
 * bottom, a cyan top edge and a violet bottom edge, "ElevateX Tech" in white with a cyan X, and a
 * small cyan dot before the next repeat.
 */
function ringTexture() {
  const W = 2048;
  const H = 256;
  const c = makeCanvas(W, H);
  const ctx = c.getContext("2d") as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#151a40");
  bg.addColorStop(0.45, "#0d0f26");
  bg.addColorStop(1, "#3b1c78");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  // Edges: a cyan line along the top with a soft glow under it, a violet line along the bottom.
  const top = ctx.createLinearGradient(0, 0, 0, 40);
  top.addColorStop(0, "rgba(34, 211, 238, 0.55)");
  top.addColorStop(1, "rgba(34, 211, 238, 0)");
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, W, 40);
  ctx.fillStyle = "#22d3ee";
  ctx.fillRect(0, 0, W, 11);
  ctx.fillStyle = "#a855f7";
  ctx.fillRect(0, H - 12, W, 12);
  // Lettering, vertically centred on the capitals.
  const s = 128 / 75;
  const textW = RING_TEXT_WIDTH * s;
  const x0 = (W - textW) / 2 - 70;
  ctx.save();
  ctx.translate(x0, H / 2 + (75 * s) / 2);
  ctx.scale(s, s);
  for (const g of RING_GLYPHS) {
    ctx.fillStyle = g.accent ? "#22d3ee" : "#f8fafc";
    ctx.fill(new Path2D(g.d));
  }
  ctx.restore();
  // Separator dot, halfway across the gap to the next repeat.
  const dotX = (x0 + textW + W + x0) / 2;
  ctx.fillStyle = "#22d3ee";
  ctx.beginPath();
  ctx.arc(dotX % W, H / 2 + 4, 13, 0, Math.PI * 2);
  ctx.fill();
  const tex = new CanvasTexture(c);
  tex.colorSpace = NoColorSpace;
  tex.wrapS = RepeatWrapping;
  tex.minFilter = LinearMipmapLinearFilter;
  tex.magFilter = LinearFilter;
  tex.anisotropy = 8;
  return tex;
}

/** The band's material. The inside face mirrors the texture so its lettering reads the right way. */
function ringMaterial(map: Texture, inside: boolean) {
  return new ShaderMaterial({
    side: inside ? BackSide : FrontSide,
    uniforms: { uMap: { value: map }, uRepeat: { value: inside ? -RING.repeats : RING.repeats }, uShade: { value: inside ? 0.62 : 1.0 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying float vFacing;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vFacing = abs(dot(normalize(normalMatrix * normal), normalize(-mv.xyz)));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uRepeat;
      uniform float uShade;
      varying vec2 vUv;
      varying float vFacing;
      void main() {
        vec3 col = texture2D(uMap, vec2(vUv.x * uRepeat, vUv.y)).rgb;
        // Darker where the band turns away from the visitor, so it reads as a curved ribbon.
        col *= uShade * (0.55 + 0.45 * vFacing);
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
}

// ---------------------------------------------------------------------------------------------
// Scene

/** Expose the rendered square as window.__heroPoster (PNG with transparency). */
function capturePoster(canvas: HTMLCanvasElement | OffscreenCanvas) {
  if (!("toDataURL" in canvas)) return;
  (window as Window & { __heroPoster?: string }).__heroPoster = canvas.toDataURL("image/png");
}

export async function createGlobeScene(opts: GlobeSceneOptions): Promise<GlobeSceneHandle> {
  const { canvas, posterMode = false, onReady } = opts;
  const deviceDpr = opts.devicePixelRatio || 1;
  let dpr = posterMode ? deviceDpr : Math.min(deviceDpr, opts.lowPower ? 1.5 : 2);
  let stageW = Math.max(1, opts.width);
  let stageH = Math.max(1, opts.height);
  await yieldToMain();

  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: posterMode,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = LinearSRGBColorSpace;
  await yieldToMain();

  const scene = new Scene();
  const camera = new PerspectiveCamera(24, 1, 0.1, 100);
  camera.position.set(0, 0.75, 9);
  camera.lookAt(0, 0, 0);

  const time = { value: 0 };
  const dotSize = { value: 2 };

  // The globe: tilted on its axis, turning about it.
  const tilt = new Group();
  tilt.rotation.z = -0.3;
  tilt.rotation.x = 0.12;
  scene.add(tilt);
  const earth = new Group();
  earth.rotation.y = REST_SPIN;
  tilt.add(earth);
  const sphere = new Mesh(new SphereGeometry(1, 96, 64), sphereMaterial());
  earth.add(sphere);
  await yieldToMain();
  const grid = new LineSegments(graticule(), gridMaterial());
  earth.add(grid);
  const dots = new Points(landDots(), dotsMaterial(dotSize));
  dots.renderOrder = 2;
  earth.add(dots);
  await yieldToMain();
  const routes = ROUTES.map((c, i) => routeMesh(c, i, time));
  routes.forEach((r) => {
    r.renderOrder = 3;
    earth.add(r);
  });
  const cityMarkers = markers(time, dotSize);
  cityMarkers.renderOrder = 4;
  earth.add(cityMarkers);
  await yieldToMain();

  // The ring: rolled, tilted towards the visitor, and turning about its own axis.
  const ringRoll = new Group();
  ringRoll.rotation.z = RING.roll;
  scene.add(ringRoll);
  const ringTilt = new Group();
  ringTilt.rotation.x = RING.tilt;
  ringRoll.add(ringTilt);
  const ringMap = ringTexture();
  const ringGeo = new CylinderGeometry(RING.radius, RING.radius, RING.height, 256, 1, true);
  const ringOut = new Mesh(ringGeo, ringMaterial(ringMap, false));
  const ringIn = new Mesh(ringGeo, ringMaterial(ringMap, true));
  const ring = new Group();
  ring.add(ringOut, ringIn);
  ringTilt.add(ring);
  await yieldToMain();

  // Layout. The world never changes: the globe sits at the origin, the camera looks at it. Each
  // screen shows a 2D crop of that one view (camera.setViewOffset), placed with heroLayout(), so
  // the live scene, the poster and the CSS halo line up exactly.
  const visH = 2 * camera.position.length() * Math.tan(((camera.fov / 2) * Math.PI) / 180);
  let sizedKey = "";
  let drawNow: (() => void) | null = null;
  const resize = () => {
    const w = posterMode ? POSTER_PX : stageW;
    const h = posterMode ? POSTER_PX : stageH;
    const key = `${Math.round(w * dpr)}x${Math.round(h * dpr)}@${dpr}`;
    if (key === sizedKey) return;
    sizedKey = key;
    renderer.setSize(w, h, false);
    const { u, cy } = posterMode ? { u: POSTER_PX / POSTER_SIDE, cy: POSTER_PX / 2 } : heroLayout(w, h);
    const full = u * visH;
    camera.aspect = 1;
    camera.setViewOffset(full, full, full / 2 - w / 2, full / 2 - cy, w, h);
    camera.updateProjectionMatrix();
    // Dots scale with the globe, so their spacing looks the same on every screen.
    dotSize.value = Math.max(1.6, 0.0105 * u) * dpr;
    // Resizing clears the drawing buffer; redraw in the same frame so no blank frame shows.
    drawNow?.();
  };
  resize();

  // Time only advances while drawing, so nothing jumps after a pause.
  const update = (dt: number) => {
    if (posterMode) {
      time.value = 1.2;
      return;
    }
    time.value += dt;
    earth.rotation.y += dt * GLOBE_SPIN;
    ring.rotation.y += dt * RING_SPIN;
  };
  let disposed = false;
  const draw = () => renderer.render(scene, camera);
  drawNow = () => {
    if (!disposed) draw();
  };

  renderer.initTexture(ringMap);
  await yieldToMain();
  await renderer.compileAsync(scene, camera).catch(() => {
    // Older browsers compile on first render instead.
  });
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
    if (!raf && active && !posterMode && !disposed) raf = nextFrame(frame);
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
        if (o instanceof Mesh || o instanceof Points || o instanceof LineSegments) {
          o.geometry.dispose();
          (o.material as ShaderMaterial).dispose();
        }
      });
      ringMap.dispose();
      renderer.dispose();
    },
  };
}
