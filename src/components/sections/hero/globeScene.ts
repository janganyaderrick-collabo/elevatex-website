// The hero's 3D scene, the "Elevate X" metallic globe (2026-12-11; restyled from Derrick's
// "ElevateX globe" of 2026-12-09) on the dark studio floor.
//
//   - Globe: a sleek metallic sphere (gunmetal with a painted studio reflection, a specular
//     highlight and a neon rim: purple upper left, cyan lower right). The land is drawn in fine
//     glowing cyan-white dots (baked from Natural Earth in globeData.ts), over a faint latitude
//     and longitude grid. It turns slowly from west to east and starts with Africa facing the visitor.
//   - Routes: light travels along arcs from Nairobi to cities across Africa and beyond.
//   - Axis and rings: a tilted neon axis runs through the globe and out of both poles, and three
//     neon orbit rings circle it, each with a comet of light running around it and a gentle sway.
//     The near half of every ring passes in front of the globe, the far half behind it.
//
// The halo around the globe, the glow and reflection on the floor, the horizon and the background
// are plain CSS (Hero.tsx and globals.css), so they cost nothing per frame.
// Performance: unlit shaders only (no lights, no textures, no post-processing), about 8,000 dots
// in one draw call. Rendering pauses when the hero is off-screen, the tab is hidden, the page is
// being scrolled or the visitor presses Pause. The pixel ratio drops if the first frames are slow.
// HeroVisual decides whether the scene runs at all and where (Web Worker or page).

import {
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  Group,
  LinearSRGBColorSpace,
  LineSegments,
  Mesh,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import { LAND, LAND_LAT_MAX, LAND_STEP } from "./globeData";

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
 * The widest orbit ring (radius 1.42, about 2.9u across in perspective) just fits inside FIT_W,
 * so the rings stay whole while the globe stays as large as possible.
 * The poster is a square of side POSTER_SIDE * u centred on the globe.
 */
export const FIT_H = 2.36;
export const FIT_W = 3;
export const POSTER_SIDE = 3.4;
/** Scene time of the poster; the live scene starts at the same time, so the swap shows the same comets. */
const POSTER_TIME = 1.2;
/** Poster source size in CSS pixels (rendered at the device pixel ratio). */
const POSTER_PX = 1000;

export function heroLayout(w: number, h: number) {
  return { u: Math.min(h / FIT_H, w / FIT_W), cy: h / 2 };
}

/** The globe's resting angle: Africa facing the visitor. Also the poster pose. */
const REST_SPIN = -0.42;
/** Turn speed of the globe in radians per second (one turn in about 70 s). */
const GLOBE_SPIN = 0.09;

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
// Metal without lights: the sphere reflects a painted studio (a gradient with two soft boxes and
// two neon strips, looked up with the reflection vector), plus a fixed specular highlight and a
// fresnel rim: neon purple towards the upper left, neon cyan towards the lower right.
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
        vec3 r = 2.0 * n.z * n - vec3(0.0, 0.0, 1.0);
        // The studio: gunmetal, lighter above.
        vec3 col = mix(vec3(0.018, 0.026, 0.07), vec3(0.17, 0.2, 0.36), smoothstep(-0.7, 0.95, r.y));
        // A broad soft box above and in front, and a thin cold strip.
        col += vec3(0.62, 0.68, 0.95) * 0.5 * exp(-pow((r.y - 0.58) / 0.16, 2.0)) * smoothstep(-0.9, 0.3, r.x);
        col += vec3(0.8, 0.85, 1.0) * 0.22 * exp(-pow((r.y + 0.1) / 0.05, 2.0)) * smoothstep(-0.2, 0.7, r.x);
        // Neon strips: purple on the left, cyan low on the right.
        col += vec3(0.71, 0.31, 1.0) * 0.85 * exp(-pow((r.x + 0.72) / 0.12, 2.0)) * smoothstep(-0.6, 0.5, r.y);
        col += vec3(0.0, 0.83, 1.0) * 0.8 * exp(-pow((r.x - 0.66) / 0.1, 2.0)) * smoothstep(0.4, -0.5, r.y);
        // Specular highlight.
        vec3 h = normalize(normalize(vec3(-0.45, 0.65, 0.62)) + vec3(0.0, 0.0, 1.0));
        col += vec3(1.0) * 0.85 * pow(max(dot(n, h), 0.0), 70.0);
        // Neon fresnel rim.
        float rim = pow(1.0 - clamp(n.z, 0.0, 1.0), 2.6);
        vec3 rimCol = mix(vec3(0.0, 0.83, 1.0), vec3(0.71, 0.31, 1.0), smoothstep(-0.45, 0.45, (-n.x + n.y) * 0.75));
        col += rim * rimCol * 1.05;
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
        float core = smoothstep(0.34, 0.16, d);
        float glow = smoothstep(0.5, 0.0, d) * 0.28;
        float a = max(core, glow) * smoothstep(0.0, 0.28, vFacing);
        vec3 col = mix(vec3(0.2, 0.78, 1.0), vec3(0.85, 0.97, 1.0), smoothstep(-0.3, 0.7, vLight));
        gl_FragColor = vec4(col, a * mix(0.6, 1.0, smoothstep(-0.3, 0.6, vLight)));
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
        gl_FragColor = vec4(0.45, 0.62, 1.0, 0.16 * smoothstep(0.0, 0.35, vFacing));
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
        vec3 col = mix(vec3(0.71, 0.31, 1.0), vec3(0.0, 0.83, 1.0), vT);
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
// Axis and orbit rings

/**
 * The tilted axis through the globe: a thin neon line (purple at the north pole, cyan at the south
 * pole) plus a wider, fainter copy that fades towards its edges as a glow. The globe hides the part
 * inside it (depth test), so the line shows only where it leaves the poles.
 */
function axisMesh(length: number, radius: number, glow: boolean) {
  const mat = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uGlow: { value: glow ? 1 : 0 } },
    vertexShader: /* glsl */ `
      varying float vT;
      varying float vFacing;
      void main() {
        vT = uv.y;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vFacing = abs(dot(normalize(normalMatrix * normal), normalize(-mv.xyz)));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uGlow;
      varying float vT;
      varying float vFacing;
      void main() {
        vec3 col = mix(vec3(0.0, 0.83, 1.0), vec3(0.71, 0.31, 1.0), vT);
        float ends = smoothstep(0.0, 0.1, vT) * smoothstep(1.0, 0.9, vT);
        float a = mix(0.95, 0.3 * vFacing * vFacing, uGlow) * ends;
        gl_FragColor = vec4(mix(col, vec3(1.0), (1.0 - uGlow) * 0.35), a);
      }`,
  });
  return new Mesh(new CylinderGeometry(radius, radius, length, 12, 1, true), mat);
}

/** A glowing dot at each pole of the axis. */
function poleCaps(y: number, size: { value: number }) {
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array([0, y, 0, 0, -y, 0]), 3));
  g.setAttribute("aEnd", new BufferAttribute(new Float32Array([1, 0]), 1));
  const mat = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uSize: size },
    vertexShader: /* glsl */ `
      attribute float aEnd;
      uniform float uSize;
      varying float vEnd;
      void main() {
        vEnd = aEnd;
        gl_PointSize = uSize * 7.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying float vEnd;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        vec3 col = mix(vec3(0.0, 0.83, 1.0), vec3(0.71, 0.31, 1.0), vEnd);
        float core = smoothstep(0.34, 0.2, d);
        float halo = smoothstep(1.0, 0.0, d) * 0.4;
        gl_FragColor = vec4(mix(col, vec3(1.0), core * 0.6), max(core, halo));
      }`,
  });
  return new Points(g, mat);
}

/**
 * One neon orbit ring in the XY plane (the caller tilts it): a thin tube with a comet of light
 * running around it. glow = true gives a wider, faint copy that fades towards the tube's edges.
 * Depth tested but not depth writing, so the globe hides the far half and the near half passes in front.
 */
function orbitRing(radius: number, color: [number, number, number], speed: number, time: { value: number }, glow: boolean) {
  const mat = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uTime: time, uColor: { value: color }, uSpeed: { value: speed }, uGlow: { value: glow ? 1 : 0 } },
    vertexShader: /* glsl */ `
      varying float vAng;
      varying float vFacing;
      void main() {
        vAng = atan(position.y, position.x);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vFacing = abs(dot(normalize(normalMatrix * normal), normalize(-mv.xyz)));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uSpeed;
      uniform float uGlow;
      varying float vAng;
      varying float vFacing;
      void main() {
        float t = fract(vAng / 6.2831853 + uTime * uSpeed);
        float comet = pow(t, 6.0);
        vec3 col = mix(uColor, vec3(1.0), comet * 0.75);
        float core = 0.5 + 0.5 * comet;
        float a = mix(core, 0.32 * vFacing * vFacing * (0.4 + comet), uGlow);
        gl_FragColor = vec4(col, a);
      }`,
  });
  return new Mesh(new TorusGeometry(radius, glow ? 0.045 : 0.0085, glow ? 8 : 6, 192), mat);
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

  const time = { value: POSTER_TIME };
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

  // The axis: through the globe along the tilt group's Y axis, a little longer than the globe.
  const axisLength = 2.84;
  tilt.add(axisMesh(axisLength, 0.011, false), axisMesh(axisLength, 0.05, true), poleCaps(axisLength / 2, dotSize));

  // Three neon orbit rings around the globe, each tilted its own way and swaying gently.
  const PURPLE: [number, number, number] = [0.71, 0.31, 1.0];
  const CYAN: [number, number, number] = [0.0, 0.83, 1.0];
  const ringDefs = [
    { radius: 1.42, color: CYAN, speed: 0.07, tilt: [1.2, 0.0, -0.3], sway: 0.05 },
    { radius: 1.3, color: PURPLE, speed: -0.09, tilt: [0.95, 0.0, 0.55], sway: 0.07 },
    { radius: 1.18, color: CYAN, speed: 0.11, tilt: [0.4, 0.0, 1.15], sway: 0.06 },
  ] as const;
  const rings = ringDefs.map((d) => {
    const g = new Group();
    g.add(orbitRing(d.radius, d.color, d.speed, time, false), orbitRing(d.radius, d.color, d.speed, time, true));
    g.children.forEach((c) => (c.renderOrder = 5));
    g.rotation.set(d.tilt[0], d.tilt[1], d.tilt[2]);
    scene.add(g);
    return g;
  });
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

  // Time only advances while drawing, so nothing jumps after a pause. The rings sway with 'sway',
  // which starts at 0 in the poster and the live scene alike, so the swap never jumps.
  let sway = 0;
  const update = (dt: number) => {
    if (posterMode) {
      time.value = POSTER_TIME;
      return;
    }
    time.value += dt;
    sway += dt;
    earth.rotation.y += dt * GLOBE_SPIN;
    ringDefs.forEach((d, i) => {
      rings[i].rotation.x = d.tilt[0] + d.sway * Math.sin(sway * (0.4 + 0.07 * i));
      rings[i].rotation.z = d.tilt[2] + d.sway * Math.sin(sway * (0.31 + 0.05 * i));
    });
  };
  let disposed = false;
  const draw = () => renderer.render(scene, camera);
  drawNow = () => {
    if (!disposed) draw();
  };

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
      renderer.dispose();
    },
  };
}
