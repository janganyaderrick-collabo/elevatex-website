// Living Ribbon hero scene (vanilla Three.js, loaded lazily by HeroVisual).
//
// One full-bleed WebGL canvas draws two layers:
//   1. A shader aurora backdrop (deep navy with slow indigo, cyan and purple light).
//   2. The ribbon X: two twisting glass-like ribbon strokes plus a thin rising "elevate" arc,
//      shaded as liquid light (fresnel edges, iridescent brand colours, moving specular streaks),
//      with a soft halo shell on every device and real bloom on capable desktops.
//
// The three strokes draw in one after another, in step with the headline words
// "Innovate." "Build." "Elevate." (the onWord callback lets the hero highlight each word).
//
// Performance: pixel ratio capped, lower detail on small or low-power devices, adaptive
// downgrade if frames are slow, rendering paused when the hero is off-screen or the tab is hidden.

import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Group,
  LinearSRGBColorSpace,
  Mesh,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import type { EffectComposer as EffectComposerType } from "three/addons/postprocessing/EffectComposer.js";

export type RibbonSceneOptions = {
  canvas: HTMLCanvasElement;
  /** Element whose box marks where the ribbon X sits (set by the hero layout with CSS). */
  anchor: HTMLElement;
  /** The hero section: used for the scroll effect and to pause when off-screen. */
  section: HTMLElement;
  reducedMotion: boolean;
  /** Called with 0, 1, 2 as each stroke starts drawing and 3 when the sequence is complete. */
  onWord?: (index: number) => void;
  /** Called once the first frame is on screen. */
  onReady?: () => void;
  /**
   * Skip the draw-in and start fully drawn in the same pose as the static poster image, so the
   * live scene can crossfade in over the poster without a jump (used on phones).
   */
  startComplete?: boolean;
  /**
   * Render the ribbon alone on a transparent background in the static pose. Used only by
   * scripts/render-hero-poster.mjs to produce public/images/hero-ribbon-poster.png.
   */
  posterMode?: boolean;
};

export type RibbonSceneHandle = { dispose: () => void };

// Brand colours (requirements 2.3). Set as raw values (no colour-space conversion) so the canvas
// matches the CSS navy exactly; the shaders work directly in display colour.
const raw = (hex: number) => new Color().setHex(hex, LinearSRGBColorSpace);
const BRAND = {
  indigo: raw(0x6366f1),
  cyan: raw(0x06b6d4),
  purple: raw(0xa855f7),
  navy: raw(0x0b0f1a),
};

// Camera: visible world height at z = 0 is 2 * CAMERA_Z * tan(FOV / 2).
const FOV = 35;
const CAMERA_Z = 8;
const WORLD_HEIGHT = 2 * CAMERA_Z * Math.tan(((FOV / 2) * Math.PI) / 180);
/** Size of the ribbon X in world units (its bounding square). */
const X_SIZE = 3.6;

// Static pose (reduced motion and the poster image) and the matching point in the idle motion.
const STATIC_SHADER_TIME = 4;
// Idle motion at this time: rotation y = sin(t * 0.25) * 0.32 = -0.2 and rotation x close to 0.
const POSTER_POSE_TIME = (Math.PI + Math.asin(0.2 / 0.32)) / 0.25;
const STATIC_POSE = {
  x: Math.sin(POSTER_POSE_TIME * 0.31) * 0.06,
  y: Math.sin(POSTER_POSE_TIME * 0.25) * 0.32,
  z: Math.sin(POSTER_POSE_TIME * 0.17) * 0.03,
};

// Draw-in timeline, in seconds.
// Whole sequence: start + 3 × (stroke − overlap) + overlap ≈ 2.25 s, so visitors see the full X
// before they start scrolling. Words light up 0.6 s apart.
const TIMELINE = {
  start: 0.15,
  stroke: 0.9, // duration of each stroke
  overlap: 0.3,
  energize: 0.9,
};

// ---------------------------------------------------------------------------------------------
// Geometry

type StrokeSpec = {
  /** Centre line point at s in [0, 1]. */
  path: (s: number, out: Vector3) => Vector3;
  width: number;
  twists: number;
  phase: number;
};

const STROKES: StrokeSpec[] = [
  // Stroke 1 (Innovate): top-left to bottom-right, bowing towards the viewer.
  {
    path: (s, out) => {
      const t = s * 2 - 1;
      const k = X_SIZE * 0.5;
      const sway = 0.2 * Math.sin(Math.PI * t);
      return out.set(t * k - sway * 0.7, -t * k - sway * 0.7, 0.45 * Math.cos((Math.PI * t) / 2));
    },
    width: 0.34,
    twists: 1.0,
    phase: 0.25,
  },
  // Stroke 2 (Build): top-right to bottom-left, bowing away so the strokes cross cleanly.
  {
    path: (s, out) => {
      const t = s * 2 - 1;
      const k = X_SIZE * 0.5;
      const sway = 0.2 * Math.sin(Math.PI * t);
      return out.set(-t * k + sway * 0.7, -t * k - sway * 0.7, -0.45 * Math.cos((Math.PI * t) / 2));
    },
    width: 0.34,
    twists: -1.0,
    phase: 0.75,
  },
  // Stroke 3 (Elevate): a fine arc that rises around the X, from lower left, behind, to upper right.
  {
    path: (s, out) => {
      const a = -Math.PI * 0.95 + s * Math.PI * 1.55;
      const r = X_SIZE * 0.66;
      return out.set(Math.cos(a) * r, Math.sin(a) * r * 0.62 + s * 0.35, Math.sin(a) * -0.9);
    },
    width: 0.085,
    twists: 0, // stays facing the viewer so the fine arc never turns edge-on and breaks up
    phase: 0,
  },
];

function buildRibbonGeometry(segments: number): BufferGeometry {
  const vertsPerStroke = (segments + 1) * 2;
  const count = vertsPerStroke * STROKES.length;
  const position = new Float32Array(count * 3);
  const center = new Float32Array(count * 3);
  const across = new Float32Array(count * 3);
  const tangent = new Float32Array(count * 3);
  const width = new Float32Array(count);
  const uv = new Float32Array(count * 2);
  const stroke = new Float32Array(count);
  const index: number[] = [];

  const p = new Vector3();
  const pa = new Vector3();
  const pb = new Vector3();
  const t = new Vector3();
  const n0 = new Vector3();
  const b0 = new Vector3();
  const ac = new Vector3();
  const z = new Vector3(0, 0, 1);

  STROKES.forEach((spec, si) => {
    const base = si * vertsPerStroke;
    for (let i = 0; i <= segments; i++) {
      const s = i / segments;
      spec.path(s, p);
      spec.path(Math.max(0, s - 0.001), pa);
      spec.path(Math.min(1, s + 0.001), pb);
      t.subVectors(pb, pa).normalize();
      n0.crossVectors(t, z).normalize();
      b0.crossVectors(t, n0).normalize();
      const angle = (spec.twists * s + spec.phase) * Math.PI * 2 * 0.5;
      ac.copy(n0).multiplyScalar(Math.cos(angle)).addScaledVector(b0, Math.sin(angle));
      // Soft taper at both ends.
      const w = spec.width * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, s))), 0.45) + 0.004;

      for (let side = 0; side < 2; side++) {
        const v = side === 0 ? -1 : 1;
        const k = base + i * 2 + side;
        position[k * 3] = p.x + ac.x * w * v;
        position[k * 3 + 1] = p.y + ac.y * w * v;
        position[k * 3 + 2] = p.z + ac.z * w * v;
        center.set([p.x, p.y, p.z], k * 3);
        across.set([ac.x, ac.y, ac.z], k * 3);
        tangent.set([t.x, t.y, t.z], k * 3);
        width[k] = w;
        uv[k * 2] = s;
        uv[k * 2 + 1] = v;
        stroke[k] = si;
      }
      if (i < segments) {
        const a = base + i * 2;
        index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
  });

  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(position, 3));
  geo.setAttribute("aCenter", new BufferAttribute(center, 3));
  geo.setAttribute("aAcross", new BufferAttribute(across, 3));
  geo.setAttribute("aTangent", new BufferAttribute(tangent, 3));
  geo.setAttribute("aWidth", new BufferAttribute(width, 1));
  geo.setAttribute("aUv", new BufferAttribute(uv, 2));
  geo.setAttribute("aStroke", new BufferAttribute(stroke, 1));
  geo.setIndex(index);
  geo.computeBoundingSphere();
  return geo;
}

// ---------------------------------------------------------------------------------------------
// Shaders

const PALETTE_GLSL = /* glsl */ `
  uniform vec3 uIndigo;
  uniform vec3 uCyan;
  uniform vec3 uPurple;
  vec3 palette(float h) {
    h = fract(h) * 3.0;
    vec3 a = mix(uIndigo, uCyan, smoothstep(0.0, 1.0, h));
    vec3 b = mix(uCyan, uPurple, smoothstep(1.0, 2.0, h));
    vec3 c = mix(uPurple, uIndigo, smoothstep(2.0, 3.0, h));
    return h < 1.0 ? a : (h < 2.0 ? b : c);
  }
`;

const RIBBON_VERTEX = /* glsl */ `
  attribute vec3 aCenter;
  attribute vec3 aAcross;
  attribute vec3 aTangent;
  attribute float aWidth;
  attribute vec2 aUv;
  attribute float aStroke;
  uniform float uWidthScale;
  uniform float uTime;
  uniform float uWave;
  varying vec2 vUv;
  varying float vStroke;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vec3 n = normalize(cross(aTangent, aAcross));
    vec3 pos = aCenter + aAcross * aWidth * aUv.y * uWidthScale;
    // Liquid undulation travelling along the ribbon.
    pos += n * sin(aUv.x * 9.0 - uTime * 1.3 + aStroke * 2.1) * 0.035 * uWave;
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    vViewPos = mv.xyz;
    vNormal = normalize(normalMatrix * n);
    vUv = aUv;
    vStroke = aStroke;
    gl_Position = projectionMatrix * mv;
  }
`;

const RIBBON_FRAGMENT = /* glsl */ `
  ${PALETTE_GLSL}
  uniform float uTime;
  uniform vec3 uProgress;
  uniform float uEnergy;
  uniform float uOpacity;
  varying vec2 vUv;
  varying float vStroke;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    float s = vUv.x;
    float v = vUv.y;
    float prog = vStroke < 0.5 ? uProgress.x : (vStroke < 1.5 ? uProgress.y : uProgress.z);
    float reveal = smoothstep(prog + 0.004, prog - 0.02, s);
    if (reveal <= 0.001) discard;

    vec3 N = normalize(vNormal);
    if (!gl_FrontFacing) N = -N;
    vec3 V = normalize(-vViewPos);
    float ndv = abs(dot(N, V));
    float fres = pow(1.0 - ndv, 2.2);
    float edge = pow(abs(v), 10.0);

    // Fake studio lighting: a soft box above and a rim light from the left.
    vec3 R = reflect(-V, N);
    float spec = pow(max(R.y * 0.5 + 0.5, 0.0), 16.0) * 1.1 + pow(max(-R.x * 0.5 + 0.5, 0.0), 28.0) * 0.6;
    // Light streaks flowing along the ribbon.
    // Broad, slow and gentle: narrow bright streaks read as flashes when they cross the
    // ribbon overlap, where the light of both ribbons adds up.
    float streak = pow(0.5 + 0.5 * sin((s * 1.6 - uTime * 0.16 + vStroke * 0.37) * 6.2831), 6.0);

    float hue = s * 0.85 + fres * 0.3 + uTime * 0.025 + vStroke * 0.33;
    vec3 col = palette(hue);
    vec3 c = col * (0.07 + 1.25 * fres + 1.1 * edge);
    c += mix(col, vec3(1.0), 0.65) * (spec * (0.25 + fres) * 0.7 + streak * (0.25 + edge) * 0.22);

    // Bright drawing tip while a stroke is still growing.
    float growing = 1.0 - step(0.999, prog);
    float tip = growing * exp(-pow((prog - s) * 35.0, 2.0));
    c += mix(col, vec3(1.0), 0.35) * tip * 1.1;

    c *= 1.0 + uEnergy * 0.9;
    // Soft highlight roll-off: keeps the glass look but stops peaks from blowing out to white
    // (and triggering a bloom burst) where the two ribbons overlap.
    float peak = max(max(c.r, c.g), c.b);
    c *= 1.0 / (1.0 + max(peak - 0.55, 0.0) * 1.1);
    float taper = smoothstep(0.0, 0.035, s) * smoothstep(1.0, 0.965, s);
    // Analytic edge anti-aliasing: the bright rim sits right on the ribbon's border, so fade the
    // last ~1.5 screen pixels across the width. Removes the stair-stepping on thin, curved strokes.
    float px = max(fwidth(v), 1e-4);
    float edgeAA = 1.0 - smoothstep(1.0 - 1.5 * px, 1.0, abs(v));
    float a = taper * reveal * uOpacity * edgeAA;
    gl_FragColor = vec4(c * a, a);
  }
`;

const GLOW_FRAGMENT = /* glsl */ `
  ${PALETTE_GLSL}
  uniform float uTime;
  uniform vec3 uProgress;
  uniform float uEnergy;
  uniform float uOpacity;
  uniform float uGlow;
  varying vec2 vUv;
  varying float vStroke;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    float s = vUv.x;
    float prog = vStroke < 0.5 ? uProgress.x : (vStroke < 1.5 ? uProgress.y : uProgress.z);
    float reveal = smoothstep(prog + 0.01, prog - 0.06, s);
    if (reveal <= 0.001) discard;
    float falloff = exp(-vUv.y * vUv.y * 3.5);
    vec3 col = palette(s * 0.85 + uTime * 0.025 + vStroke * 0.33);
    float taper = smoothstep(0.0, 0.08, s) * smoothstep(1.0, 0.92, s);
    float a = falloff * taper * reveal * uOpacity * uGlow * (1.0 + uEnergy * 1.5);
    gl_FragColor = vec4(col * a, a);
  }
`;

const AURORA_VERTEX = /* glsl */ `
  void main() {
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const AURORA_FRAGMENT = /* glsl */ `
  ${PALETTE_GLSL}
  uniform vec3 uNavy;
  uniform vec2 uRes;
  uniform float uTime;
  uniform vec2 uFocus;
  uniform float uIntensity;
  uniform float uOctaves;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uOctaves) break;
      v += a * noise(p);
      p = p * 2.03 + 17.0;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / uRes;
    float aspect = uRes.x / uRes.y;
    vec2 p = vec2(uv.x * aspect, uv.y);
    float t = uTime;

    // Aurora curtains: flowing noise bands, strongest in the upper part of the hero.
    float warp = fbm(vec2(p.x * 0.9 + t * 0.02, p.y * 0.7 - t * 0.015));
    float bands = fbm(vec2(p.x * 1.6 + warp * 1.4 - t * 0.03, p.y * 0.45 + t * 0.01));
    float curtain = smoothstep(0.42, 0.85, bands) * smoothstep(0.05, 0.75, uv.y);
    vec3 auroraCol = palette(uv.x * 0.6 + warp * 0.5 + t * 0.01);

    // Soft light pooled behind the ribbon.
    vec2 d = (uv - uFocus) * vec2(aspect, 1.0);
    float pool = exp(-dot(d, d) * 2.2);

    vec3 col = uNavy;
    col += auroraCol * curtain * 0.13 * uIntensity;
    col += mix(uIndigo, uPurple, 0.5 + 0.5 * sin(t * 0.1)) * pool * 0.15 * uIntensity;

    // Vignette towards the bottom so the next section meets a clean navy edge.
    col = mix(uNavy, col, smoothstep(0.0, 0.35, uv.y));
    // Dither to avoid gradient banding.
    col += (hash(gl_FragCoord.xy + t) - 0.5) / 255.0;
    gl_FragColor = vec4(col, 1.0);
  }
`;

// ---------------------------------------------------------------------------------------------
// Scene

function easeInOut(x: number) {
  const c = Math.min(1, Math.max(0, x));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

type Tier = { dpr: number; segments: number; bloom: boolean; octaves: number };

function chooseTier(): Tier {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const small = window.innerWidth < 768;
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 8;
  const lowPower = small || cores <= 4 || memory <= 4;
  const deviceDpr = window.devicePixelRatio || 1;
  if (lowPower) return { dpr: Math.min(deviceDpr, 1.25), segments: 160, bloom: false, octaves: 2 };
  return { dpr: Math.min(deviceDpr, 1.75), segments: 360, bloom: true, octaves: 4 };
}

/** Poster crop: the anchor box enlarged by this factor, so the arc and glow fit. Hero.tsx uses the same value. */
export const POSTER_SCALE = 1.5;

/**
 * Copy the anchor area of the just-rendered frame into window.__heroPoster (PNG data URL).
 * The ribbon is pure additive light on black, so each pixel becomes alpha = brightest channel
 * and colour = light / alpha. Laid over the navy backdrop it then looks like the live scene.
 */
function capturePoster(canvas: HTMLCanvasElement, anchor: HTMLElement) {
  const c = canvas.getBoundingClientRect();
  const a = anchor.getBoundingClientRect();
  const ratio = canvas.width / c.width;
  const size = Math.round(Math.max(a.width, a.height) * POSTER_SCALE * ratio);
  const cx = (a.left + a.width / 2 - c.left) * ratio;
  const cy = (a.top + a.height / 2 - c.top) * ratio;
  const out = document.createElement("canvas");
  out.width = size;
  out.height = size;
  const ctx = out.getContext("2d");
  if (!ctx) return;
  ctx.drawImage(canvas, cx - size / 2, cy - size / 2, size, size, 0, 0, size, size);
  const img = ctx.getImageData(0, 0, size, size);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const a = Math.max(d[i], d[i + 1], d[i + 2]);
    if (a === 0) {
      d[i + 3] = 0;
      continue;
    }
    d[i] = Math.round((d[i] * 255) / a);
    d[i + 1] = Math.round((d[i + 1] * 255) / a);
    d[i + 2] = Math.round((d[i + 2] * 255) / a);
    d[i + 3] = a;
  }
  ctx.putImageData(img, 0, 0);
  (window as Window & { __heroPoster?: string }).__heroPoster = out.toDataURL("image/png");
}

export async function createRibbonScene(opts: RibbonSceneOptions): Promise<RibbonSceneHandle> {
  const { canvas, anchor, section, onWord, onReady, startComplete = false, posterMode = false } = opts;
  const reducedMotion = opts.reducedMotion || posterMode;
  const tier: Tier = posterMode ? { dpr: window.devicePixelRatio || 1, segments: 480, bloom: false, octaves: 4 } : chooseTier();

  const renderer = new WebGLRenderer({
    canvas,
    antialias: posterMode || (!tier.bloom && tier.dpr < 1.5),
    alpha: false,
    // The poster is read back from the canvas after rendering.
    preserveDrawingBuffer: posterMode,
    powerPreference: "high-performance",
  });
  renderer.outputColorSpace = LinearSRGBColorSpace;
  // Poster: the light is rendered on black, then converted to transparency in capturePoster.
  renderer.setClearColor(posterMode ? new Color(0, 0, 0) : BRAND.navy, 1);
  let dpr = tier.dpr;
  renderer.setPixelRatio(dpr);

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 50);
  camera.position.set(0, 0, CAMERA_Z);

  const paletteUniforms = {
    uIndigo: { value: BRAND.indigo },
    uCyan: { value: BRAND.cyan },
    uPurple: { value: BRAND.purple },
  };

  // Aurora backdrop: one full-screen triangle drawn first.
  const auroraGeo = new BufferGeometry();
  auroraGeo.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const auroraMat = new ShaderMaterial({
    vertexShader: AURORA_VERTEX,
    fragmentShader: AURORA_FRAGMENT,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      ...paletteUniforms,
      uNavy: { value: BRAND.navy },
      uRes: { value: new Vector2(1, 1) },
      uTime: { value: 0 },
      uFocus: { value: new Vector2(0.7, 0.5) },
      uIntensity: { value: 1 },
      uOctaves: { value: tier.octaves },
    },
  });
  const aurora = new Mesh(auroraGeo, auroraMat);
  aurora.frustumCulled = false;
  aurora.renderOrder = -1;
  if (!posterMode) scene.add(aurora);

  // Ribbon X.
  const ribbonGeo = buildRibbonGeometry(tier.segments);
  const shared = {
    uTime: { value: 0 },
    uProgress: { value: new Vector3(0, 0, 0) },
    uEnergy: { value: 0 },
    uOpacity: { value: 1 },
    uWave: { value: reducedMotion ? 0 : 1 },
  };
  const ribbonMat = new ShaderMaterial({
    vertexShader: RIBBON_VERTEX,
    fragmentShader: RIBBON_FRAGMENT,
    uniforms: { ...paletteUniforms, ...shared, uWidthScale: { value: 1 } },
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    blending: AdditiveBlending,
    premultipliedAlpha: true,
  });
  const glowMat = new ShaderMaterial({
    vertexShader: RIBBON_VERTEX,
    fragmentShader: GLOW_FRAGMENT,
    uniforms: {
      ...paletteUniforms,
      ...shared,
      uWidthScale: { value: 4.5 },
      uGlow: { value: tier.bloom ? 0.07 : 0.13 },
    },
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    blending: AdditiveBlending,
    premultipliedAlpha: true,
  });

  const group = new Group();
  const tilt = new Group();
  const glow = new Mesh(ribbonGeo, glowMat);
  glow.frustumCulled = false;
  const ribbon = new Mesh(ribbonGeo, ribbonMat);
  tilt.add(glow, ribbon);
  group.add(tilt);
  scene.add(group);

  // Optional bloom (capable desktops only), loaded on demand.
  let composer: EffectComposerType | null = null;
  if (tier.bloom) {
    const [{ EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }] = await Promise.all([
      import("three/addons/postprocessing/EffectComposer.js"),
      import("three/addons/postprocessing/RenderPass.js"),
      import("three/addons/postprocessing/UnrealBloomPass.js"),
      import("three/addons/postprocessing/OutputPass.js"),
    ]);
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new Vector2(1, 1), 0.38, 0.35, 0.7));
    composer.addPass(new OutputPass());
  }

  // Layout: place and scale the X to fit the anchor element's box.
  const base = { x: 0, y: 0, scale: 1 };
  let sizedKey = "";
  // `draw` is defined further down; it exists before resize() can run after startup.
  let drawAfterResize: (() => void) | null = null;
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    // Resizing the drawing buffer wipes the canvas (even at the same size), which showed as a
    // one-frame blank flash. Only resize when the size really changed, then redraw at once.
    const key = `${Math.round(w * dpr)}x${Math.round(h * dpr)}@${dpr}`;
    const bufferChanged = key !== sizedKey;
    if (bufferChanged) {
      sizedKey = key;
      renderer.setSize(w, h, false);
      composer?.setSize(w, h);
      composer?.setPixelRatio(dpr);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      auroraMat.uniforms.uRes.value.set(w * dpr, h * dpr);
    }

    const a = anchor.getBoundingClientRect();
    const upp = WORLD_HEIGHT / h; // world units per CSS pixel at z = 0
    const cx = a.left + a.width / 2 - rect.left;
    const cy = a.top + a.height / 2 - rect.top;
    base.x = (cx - w / 2) * upp;
    base.y = -(cy - h / 2) * upp;
    base.scale = (Math.min(a.width, a.height) * upp) / (X_SIZE * 1.35);
    auroraMat.uniforms.uFocus.value.set(cx / w, 1 - cy / h);
    if (bufferChanged) drawAfterResize?.();
  };
  resize();

  // Interaction: tilt towards the pointer (mouse) or horizontal finger drag on the canvas.
  const pointer = { x: 0, y: 0 };
  const tiltNow = { x: 0, y: 0 };
  let dragSpin = 0;
  let dragStartX: number | null = null;
  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType === "mouse") {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    }
  };
  const onCanvasDown = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") dragStartX = e.clientX;
  };
  const onCanvasMove = (e: PointerEvent) => {
    if (dragStartX === null) return;
    const dx = e.clientX - dragStartX;
    dragStartX = e.clientX;
    dragSpin += dx * 0.012;
  };
  const onCanvasUp = () => {
    dragStartX = null;
  };

  // Scroll: as the hero scrolls away the ribbon drifts up, turns and fades.
  let scrollProgress = 0;
  const onScroll = () => {
    const r = section.getBoundingClientRect();
    scrollProgress = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)));
  };
  onScroll();

  // Timeline state. Time only advances while rendering, so nothing is missed while paused.
  const sequenceEnd = TIMELINE.start + 3 * (TIMELINE.stroke - TIMELINE.overlap) + TIMELINE.overlap;
  let elapsed = reducedMotion ? 1000 : startComplete ? sequenceEnd : 0;
  // Offsets so a scene that starts complete matches the static poster: shader time 4 (as in the
  // static pose) and an idle-turn phase where the X faces the same way as the poster.
  const shaderOffset = startComplete ? STATIC_SHADER_TIME - sequenceEnd : 0;
  const poseOffset = startComplete ? POSTER_POSE_TIME - sequenceEnd : 0;
  let lastWord = -1;
  const emitWord = (i: number) => {
    if (i !== lastWord) {
      lastWord = i;
      onWord?.(i);
    }
  };

  const strokeProgress = (i: number) => {
    const start = TIMELINE.start + i * (TIMELINE.stroke - TIMELINE.overlap);
    return easeInOut((elapsed - start) / TIMELINE.stroke);
  };

  const update = (dt: number) => {
    if (!reducedMotion) elapsed += dt;
    const p = shared.uProgress.value;
    p.set(strokeProgress(0), strokeProgress(1), strokeProgress(2));

    if (!reducedMotion) {
      if (startComplete) {
        // Headline stays in its final state.
      } else if (elapsed < sequenceEnd) {
        const idx = p.z > 0 ? 2 : p.y > 0 ? 1 : p.x > 0 ? 0 : -1;
        if (idx >= 0) emitWord(idx);
      } else {
        emitWord(3);
      }
    }

    // Energy pulse when the X completes (softer when crossfading in over the poster), then a slow breath.
    const e = (elapsed - sequenceEnd) / TIMELINE.energize;
    const pulse = (e > 0 && e < 1 ? Math.sin(e * Math.PI) : 0) * (startComplete ? 0.5 : 1);
    const breath = reducedMotion ? 0 : 0.08 * (0.5 + 0.5 * Math.sin((elapsed + poseOffset) * 0.8));
    shared.uEnergy.value = pulse * 0.9 + breath;
    shared.uTime.value = reducedMotion ? STATIC_SHADER_TIME : elapsed + shaderOffset;
    auroraMat.uniforms.uTime.value = reducedMotion ? 12 : elapsed + 12;

    // Motion: slow turn, pointer tilt, drag spin with inertia, scroll drift.
    const k = Math.min(1, dt * 3);
    tiltNow.x += (pointer.y * 0.22 - tiltNow.x) * k;
    tiltNow.y += (pointer.x * 0.35 - tiltNow.y) * k;
    dragSpin *= Math.pow(0.04, dt);
    const pt = elapsed + poseOffset;
    const idleTurn = Math.sin(pt * 0.25) * 0.32;
    tilt.rotation.x = reducedMotion ? STATIC_POSE.x : tiltNow.x + Math.sin(pt * 0.31) * 0.06;
    tilt.rotation.y = reducedMotion ? STATIC_POSE.y : idleTurn + tiltNow.y + dragSpin;
    tilt.rotation.z = reducedMotion ? STATIC_POSE.z : Math.sin(pt * 0.17) * 0.03;

    const sp = reducedMotion ? 0 : scrollProgress;
    group.position.set(base.x, base.y + sp * 1.4, 0);
    group.rotation.z = sp * 0.5;
    const breathe = reducedMotion ? 1 : 1 + Math.sin(pt * 0.8) * 0.012;
    group.scale.setScalar(base.scale * breathe * (1 - sp * 0.15));
    shared.uOpacity.value = 1 - sp * 0.85;
    auroraMat.uniforms.uIntensity.value = 1 - sp * 0.6;
  };

  const draw = () => {
    if (composer) composer.render();
    else renderer.render(scene, camera);
  };
  // After a real buffer resize, redraw in the same frame so the wiped canvas is never shown.
  drawAfterResize = () => {
    if (!disposed) draw();
  };

  // Compile shaders without blocking where the browser supports it.
  try {
    await renderer.compileAsync(scene, camera);
  } catch {
    // Older browsers compile on first render instead.
  }

  // Render loop with pause on off-screen and hidden tab.
  let raf = 0;
  let last = 0;
  let visible = true;
  let onScreen = true;
  let disposed = false;
  let slowFrames = 0;
  let sampledFrames = 0;

  const frame = (now: number) => {
    raf = 0;
    if (disposed) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    update(dt);
    draw();

    // Adaptive quality: if the first frames are slow, lower the pixel ratio and drop bloom.
    if (sampledFrames < 90) {
      sampledFrames++;
      if (dt > 1 / 30) slowFrames++;
      if (sampledFrames === 90 && slowFrames > 30) {
        dpr = 1;
        renderer.setPixelRatio(dpr);
        if (composer) {
          composer.dispose();
          composer = null;
          glowMat.uniforms.uGlow.value = 0.13;
        }
        // Force the buffer update; resize() then redraws at once so no blank frame shows.
        sizedKey = "";
        resize();
      }
    }
    schedule();
  };
  const schedule = () => {
    const run = visible && onScreen && !reducedMotion && !disposed;
    // Exposed for testing and debugging: "running" or "paused". Written only on change, not every frame.
    const state = run ? "running" : "paused";
    if (section.dataset.rendering !== state) section.dataset.rendering = state;
    if (!raf && run) raf = requestAnimationFrame(frame);
  };
  const renderOnce = () => {
    update(0);
    draw();
  };

  const io = new IntersectionObserver(
    ([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) last = 0;
      schedule();
    },
    { threshold: 0 },
  );
  io.observe(section);

  const onVisibility = () => {
    visible = document.visibilityState === "visible";
    if (visible) last = 0;
    schedule();
  };

  const ro = new ResizeObserver(() => {
    resize();
    if (reducedMotion) renderOnce();
  });
  ro.observe(canvas);
  ro.observe(anchor);

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  if (!reducedMotion) {
    canvas.addEventListener("pointerdown", onCanvasDown, { passive: true });
    canvas.addEventListener("pointermove", onCanvasMove, { passive: true });
    canvas.addEventListener("pointerup", onCanvasUp, { passive: true });
    canvas.addEventListener("pointercancel", onCanvasUp, { passive: true });
  }

  renderOnce();
  if (posterMode) capturePoster(canvas, anchor);
  if (reducedMotion || startComplete) onWord?.(3);
  onReady?.();
  schedule();

  return {
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("pointerdown", onCanvasDown);
      canvas.removeEventListener("pointermove", onCanvasMove);
      canvas.removeEventListener("pointerup", onCanvasUp);
      canvas.removeEventListener("pointercancel", onCanvasUp);
      composer?.dispose();
      ribbonGeo.dispose();
      auroraGeo.dispose();
      ribbonMat.dispose();
      glowMat.dispose();
      auroraMat.dispose();
      renderer.dispose();
    },
  };
}
