// "Liquid Glass Monolith": the hero's 3D layer.
//
// A transparent WebGL canvas sits above the giant ELEVATEX wordmark (real HTML text). It draws one
// object: a liquid-glass sculpture made of two thick glass bars. The glass refracts what is behind
// it: the wordmark (redrawn into a texture from the live layout, letter by letter) and the hero's
// aurora backdrop (the same gradients as `.hero-backdrop` in globals.css, computed in the shader).
//
// Motion: the glass forms as the ElevateX "X", melts into a flowing liquid knot, and every few
// seconds flows back into a perfect X for a moment. Pointer tilt on desktop, horizontal drag on
// touch screens, parallax and fade as the hero scrolls away.
//
// Performance: only the glass pixels are shaded (no full-screen passes, no post-processing),
// quality tiers for phones, adaptive pixel ratio, and rendering pauses when the hero is
// off-screen or the tab is hidden.

import {
  BackSide,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  CustomBlending,
  FrontSide,
  Group,
  LinearFilter,
  LinearSRGBColorSpace,
  Mesh,
  OneFactor,
  OneMinusSrcAlphaFactor,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
} from "three";

export type GlassSceneOptions = {
  canvas: HTMLCanvasElement;
  /** The hero section. The canvas covers it exactly; used for scroll, pause and text layout. */
  section: HTMLElement;
  /** Box that marks where the glass sits and how large it is (set by the hero layout with CSS). */
  anchor: HTMLElement;
  reducedMotion: boolean;
  /** Start fully formed as the X (same pose as the poster image), so it can crossfade in over it. */
  startFormed?: boolean;
  /** Render the static poster frame and expose it as window.__heroPoster (scripts/render-hero-poster.mjs). */
  posterMode?: boolean;
  /** Called once the first frame is on screen. */
  onReady?: () => void;
};

export type GlassSceneHandle = { dispose: () => void };

// Brand colours (requirements 2.3), used as raw display values (no colour-space conversion).
const raw = (hex: number) => new Color().setHex(hex, LinearSRGBColorSpace);
const BRAND = {
  indigo: raw(0x6366f1),
  cyan: raw(0x06b6d4),
  purple: raw(0xa855f7),
  navy: raw(0x0b0f1a),
};

// Camera: visible world height at z = 0 is 2 * CAMERA_Z * tan(FOV / 2).
const FOV = 30;
const CAMERA_Z = 10;
const WORLD_HEIGHT = 2 * CAMERA_Z * Math.tan(((FOV / 2) * Math.PI) / 180);
/** Length of each glass bar and its radius, in world units (the X spans about BAR_LEN * 0.71). */
const BAR_LEN = 4.2;
const BAR_RADIUS = 0.36;
/** The glass fills this fraction of the anchor box. */
const FILL = 0.92;

// Timeline (seconds).
const T = {
  form: 1.2, // glass grows into the X
  hold: 1.1, // the X holds, so visitors read the logo
  melt: 1.8, // the X melts into the flowing knot
  cycle: 11, // then every `cycle` seconds it flows back into the X
};
const FORMED_AT = T.form;
const FLOW_START = T.form + T.hold;

/** Poster crop: the anchor box enlarged by this factor (Hero.tsx uses the same value). */
export const POSTER_SCALE = 1.5;

// ---------------------------------------------------------------------------------------------
// Geometry: two tubes, one per bar. Each vertex stores (t along the bar, angle around it, bar id);
// the vertex shader builds the actual shape, so the liquid motion costs nothing on the CPU.

function buildBars(segT: number, segR: number) {
  const rows = segT + 1;
  const cols = segR + 1;
  const perBar = rows * cols;
  const count = perBar * 2;
  const aT = new Float32Array(count);
  const aTheta = new Float32Array(count);
  const aBar = new Float32Array(count);
  const index: number[] = [];
  for (let b = 0; b < 2; b++) {
    const base = b * perBar;
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const k = base + i * cols + j;
        aT[k] = i / segT;
        aTheta[k] = (j / segR) * Math.PI * 2;
        aBar[k] = b;
      }
    }
    for (let i = 0; i < segT; i++) {
      for (let j = 0; j < segR; j++) {
        const a = base + i * cols + j;
        const c = a + cols;
        // Counter-clockwise seen from outside, so the outer surface is the front face.
        index.push(a, a + 1, c, a + 1, c + 1, c);
      }
    }
  }
  const geo = new BufferGeometry();
  // `position` is required by three.js; the real position is computed in the vertex shader.
  geo.setAttribute("position", new BufferAttribute(new Float32Array(count * 3), 3));
  geo.setAttribute("aT", new BufferAttribute(aT, 1));
  geo.setAttribute("aTheta", new BufferAttribute(aTheta, 1));
  geo.setAttribute("aBar", new BufferAttribute(aBar, 1));
  geo.setIndex(index);
  geo.boundingSphere = null;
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

const BAR_VERTEX = /* glsl */ `
  attribute float aT;
  attribute float aTheta;
  attribute float aBar;
  uniform float uTime;
  uniform float uFlow;
  uniform float uForm;
  uniform float uInflate;
  varying vec3 vN;
  varying vec3 vView;
  varying float vT;
  varying float vBar;

  const float PI = 3.14159265;
  const float LEN = ${BAR_LEN.toFixed(3)};
  const float RAD = ${BAR_RADIUS.toFixed(3)};

  vec3 barDir(float b) { return b < 0.5 ? vec3(-0.70710678, 0.70710678, 0.0) : vec3(0.70710678, 0.70710678, 0.0); }

  // Centre line of a bar. Straight (a clean X) when uFlow = 0; a flowing liquid curve when 1.
  vec3 centre(float t, float b) {
    vec3 d = barDir(b);
    vec3 side = vec3(-d.y, d.x, 0.0);
    float ph = b * 2.4;
    float bow = sin(PI * t);
    // Forming: each bar grows outwards from the centre of the X.
    float len = LEN * (0.08 + 0.92 * uForm);
    vec3 p = d * (t - 0.5) * len;
    float w1 = sin(t * 5.4 + uTime * 0.85 + ph);
    float w2 = cos(t * 3.6 - uTime * 0.62 + ph * 1.7);
    p += side * (w1 * 0.22 + bow * 0.3 * sin(uTime * 0.37 + ph)) * uFlow;
    p.z += (w2 * 0.45 + bow * (b < 0.5 ? 0.6 : -0.6)) * uFlow;
    // A gentle twist pulls the ends towards each other: a liquid knot rather than a propeller.
    p -= d * (t - 0.5) * LEN * 0.12 * uFlow * (0.5 + 0.5 * sin(uTime * 0.5 + ph));
    // Keep the bars apart in depth where they cross, so the X reads as two glass pieces.
    p.z += bow * (b < 0.5 ? 0.2 : -0.2);
    return p;
  }

  void main() {
    float t = aT;
    vec3 c = centre(t, aBar);
    vec3 tangent = normalize(centre(min(t + 0.01, 1.0), aBar) - centre(max(t - 0.01, 0.0), aBar));
    vec3 up = abs(tangent.z) > 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(0.0, 0.0, 1.0);
    vec3 nIn = normalize(cross(up, tangent)); // across the bar, in the picture plane
    vec3 nDepth = cross(tangent, nIn);        // across the bar, towards the viewer
    // Even thickness with rounded ends (a capsule); slightly flattened in depth like a lens.
    float e = abs(2.0 * t - 1.0);
    float profile = sqrt(max(1.0 - pow(e, 10.0), 0.0));
    float r = RAD * profile * min(1.0, uForm * 1.8) * uInflate;
    float ca = cos(aTheta);
    float sa = sin(aTheta);
    vec3 pos = c + (nIn * ca + nDepth * sa * 0.78) * r;
    vec3 n = normalize(nIn * ca + nDepth * (sa / 0.78));
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    vView = mv.xyz;
    vN = normalize(normalMatrix * n);
    vT = t;
    vBar = aBar;
    gl_Position = projectionMatrix * mv;
  }
`;

const GLASS_FRAGMENT = /* glsl */ `
  ${PALETTE_GLSL}
  uniform sampler2D tText;
  uniform vec2 uRes;
  uniform vec3 uNavy;
  uniform float uTime;
  uniform float uRefract;
  uniform float uOpacity;
  uniform float uPulse;
  uniform float uPoster;
  varying vec3 vN;
  varying vec3 vView;
  varying float vT;
  varying float vBar;

  // Mirrors .hero-backdrop (globals.css): CSS radial-gradient(rx ry at cx cy, colour a, transparent 70%).
  float ramp(vec2 q, vec2 c, vec2 r) {
    return max(0.0, 1.0 - length((q - c) / r) / 0.7);
  }
  vec3 backdrop(vec2 uv) {
    vec2 q = vec2(uv.x, 1.0 - uv.y);
    vec3 col = uNavy;
    col = mix(col, uIndigo, 0.30 * ramp(q, vec2(0.5, 0.42), vec2(0.55, 0.5)));
    col = mix(col, uCyan, 0.16 * ramp(q, vec2(0.26, 0.2), vec2(0.4, 0.35)));
    col = mix(col, uPurple, 0.18 * ramp(q, vec2(0.76, 0.64), vec2(0.42, 0.38)));
    return col;
  }
  // What the glass looks through: the backdrop with the wordmark on top.
  vec3 behind(vec2 uv) {
    vec4 tx = texture2D(tText, uv);
    return mix(backdrop(uv), tx.rgb, tx.a);
  }

  void main() {
    vec3 N = normalize(vN);
    if (!gl_FrontFacing) N = -N;
    vec3 V = normalize(-vView);
    float ndv = clamp(dot(N, V), 0.0, 1.0);
    float fres = pow(1.0 - ndv, 3.0);
    vec2 uv = gl_FragCoord.xy / uRes;

    // Refraction: bend the view through the glass, strongest at the thick, curved edges.
    // A small per-channel difference gives the chromatic fringes of real glass.
    // Like a glass rod: the image is nearly unshifted in the middle and bent strongly at the edges.
    vec2 off = -N.xy * uRefract * (0.35 + 0.65 * (1.0 - ndv));
    off.x *= uRes.y / uRes.x;
    vec3 seen = vec3(behind(uv + off * 0.93).r, behind(uv + off).g, behind(uv + off * 1.09).b);

    vec3 tint = palette(vT * 0.75 + vBar * 0.33 + uTime * 0.02);

    // Poster image (no live 3D): semi-transparent tinted glass without refraction, so the real
    // wordmark shows through it at any screen size.
    if (uPoster > 0.5) {
      vec3 Rp = reflect(-V, N);
      float specP = pow(max(Rp.y * 0.5 + 0.5, 0.0), 22.0) * 0.9 + pow(max(-Rp.x * 0.5 + 0.5, 0.0), 34.0) * 0.5;
      float body = 0.38 + 0.5 * fres;
      vec3 light = mix(backdrop(uv), tint * 0.6, 0.35) * body + tint * fres * 1.05 + mix(tint, vec3(1.0), 0.7) * specP * 0.4;
      gl_FragColor = vec4(light, min(1.0, body + fres * 0.4));
      return;
    }

    // Clear glass: mostly what is behind it, lightly tinted, slightly darker in the thick middle.
    vec3 col = seen * (0.95 + 0.05 * ndv);
    col = mix(col, tint, 0.04 + 0.16 * fres);
    // Light caught inside the glass body, so it reads as glass even over the dark backdrop.
    col += tint * (0.05 + 0.07 * ndv);
    // Rim light in the brand gradient, and a fine bright edge line.
    float rim = pow(1.0 - ndv, 4.0);
    col += tint * rim * (0.75 + uPulse * 0.7);
    col += mix(tint, vec3(1.0), 0.6) * pow(1.0 - ndv, 9.0) * 0.45;
    // Studio reflections: a soft box above and a strip light from the left.
    vec3 R = reflect(-V, N);
    float spec = pow(max(R.y * 0.5 + 0.5, 0.0), 26.0) * 0.9 + pow(max(-R.x * 0.5 + 0.5, 0.0), 40.0) * 0.55;
    col += mix(tint, vec3(1.0), 0.8) * spec * 0.55;
    // Soft highlight roll-off so nothing blows out to white.
    float peak = max(max(col.r, col.g), col.b);
    col *= 1.0 / (1.0 + max(peak - 0.82, 0.0) * 1.3);
    gl_FragColor = vec4(col * uOpacity, uOpacity);
  }
`;

// Soft halo around the glass: the back faces of a slightly larger shell, so the glass covers it
// everywhere except just outside its silhouette.
const HALO_FRAGMENT = /* glsl */ `
  ${PALETTE_GLSL}
  uniform float uTime;
  uniform float uOpacity;
  uniform float uPulse;
  varying vec3 vN;
  varying vec3 vView;
  varying float vT;
  varying float vBar;

  void main() {
    vec3 N = -normalize(vN);
    vec3 V = normalize(-vView);
    float ndv = clamp(dot(N, V), 0.0, 1.0);
    float a = smoothstep(0.0, 0.85, ndv) * (0.18 + uPulse * 0.22) * uOpacity;
    vec3 col = palette(vT * 0.75 + vBar * 0.33 + uTime * 0.02);
    gl_FragColor = vec4(col * a, a);
  }
`;

// ---------------------------------------------------------------------------------------------
// The wordmark texture: every visible letter of the [data-refract-text] elements, drawn at its
// exact on-screen position (from the live layout), so the refraction matches the real text.

function drawTextTexture(ctx: CanvasRenderingContext2D, section: HTMLElement, scale: number) {
  const s = section.getBoundingClientRect();
  const cv = ctx.canvas;
  cv.width = Math.max(1, Math.round(s.width * scale));
  cv.height = Math.max(1, Math.round(s.height * scale));
  ctx.clearRect(0, 0, cv.width, cv.height);
  const range = document.createRange();
  section.querySelectorAll<HTMLElement>("[data-refract-text]").forEach((el) => {
    const cs = getComputedStyle(el);
    const size = parseFloat(cs.fontSize) * scale;
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${size}px ${cs.fontFamily}`;
    ctx.textBaseline = "alphabetic";
    const r = el.getBoundingClientRect();
    if (el.dataset.refractText === "gradient") {
      const g = ctx.createLinearGradient((r.left - s.left) * scale, 0, (r.right - s.left) * scale, 0);
      g.addColorStop(0, "#6366f1");
      g.addColorStop(0.5, "#06b6d4");
      g.addColorStop(1, "#a855f7");
      ctx.fillStyle = g;
    } else {
      ctx.fillStyle = cs.color;
    }
    const upper = cs.textTransform === "uppercase";
    const asc = ctx.measureText("H").fontBoundingBoxAscent;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent ?? "";
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (!ch.trim()) continue;
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const cr = range.getBoundingClientRect();
        if (cr.width === 0) continue;
        ctx.fillText(upper ? ch.toUpperCase() : ch, (cr.left - s.left) * scale, (cr.top - s.top) * scale + asc);
      }
    }
  });
  range.detach();
}

// ---------------------------------------------------------------------------------------------
// Scene

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const easeOutCubic = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);

type Tier = { dpr: number; segT: number; segR: number; textScale: number };

function chooseTier(): Tier {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const small = window.innerWidth < 768;
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 8;
  const lowPower = small || cores <= 4 || memory <= 4;
  const deviceDpr = window.devicePixelRatio || 1;
  if (lowPower) return { dpr: Math.min(deviceDpr, 1.5), segT: 120, segR: 28, textScale: Math.min(deviceDpr, 1.5) * 0.7 };
  return { dpr: Math.min(deviceDpr, 2), segT: 220, segR: 48, textScale: Math.min(deviceDpr, 2) * 0.85 };
}

/**
 * How "flowing" the glass is at a given time: 0 = a perfect X, 1 = the liquid knot.
 * Forms and holds as the X, melts, then flows back into the X once per cycle.
 */
function flowAt(t: number) {
  if (t < FLOW_START) return 0;
  const melt = smooth(FLOW_START, FLOW_START + T.melt, t);
  const u = ((t - FLOW_START) % T.cycle) / T.cycle;
  // Realign window near the end of each cycle: ease into the X, hold briefly, ease out.
  const realign = smooth(0.62, 0.74, u) * (1 - smooth(0.86, 0.98, u));
  return melt * (1 - realign);
}

/** Copy the anchor area of the rendered frame into window.__heroPoster (PNG with transparency). */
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
  out.getContext("2d")?.drawImage(canvas, cx - size / 2, cy - size / 2, size, size, 0, 0, size, size);
  (window as Window & { __heroPoster?: string }).__heroPoster = out.toDataURL("image/png");
}

/** Resolves once the wordmark's entrance animation has finished, so letter positions are final. */
async function layoutSettled(section: HTMLElement) {
  await document.fonts.ready;
  const anims = section.querySelectorAll<HTMLElement>("[data-refract-text]");
  const running = Array.from(anims).flatMap((el) => el.getAnimations({ subtree: true }));
  await Promise.all(running.map((a) => a.finished.catch(() => undefined)));
}

export async function createGlassScene(opts: GlassSceneOptions): Promise<GlassSceneHandle> {
  const { canvas, section, anchor, reducedMotion, startFormed = false, posterMode = false, onReady } = opts;
  const tier: Tier = posterMode ? { dpr: window.devicePixelRatio || 1, segT: 260, segR: 56, textScale: window.devicePixelRatio || 1 } : chooseTier();

  await layoutSettled(section);

  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    premultipliedAlpha: true,
    antialias: true,
    preserveDrawingBuffer: posterMode,
    powerPreference: "high-performance",
  });
  renderer.outputColorSpace = LinearSRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  let dpr = tier.dpr;
  renderer.setPixelRatio(dpr);

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 60);
  camera.position.set(0, 0, CAMERA_Z);

  // Wordmark texture.
  const textCanvas = document.createElement("canvas");
  const textCtx = textCanvas.getContext("2d");
  if (!textCtx) throw new Error("2D canvas unavailable");
  const textTex = new CanvasTexture(textCanvas);
  textTex.minFilter = LinearFilter;
  textTex.magFilter = LinearFilter;
  textTex.generateMipmaps = false;
  const redrawText = () => {
    drawTextTexture(textCtx, section, tier.textScale);
    textTex.needsUpdate = true;
  };
  redrawText();

  const shared = {
    uTime: { value: 0 },
    uFlow: { value: 0 },
    uForm: { value: 0 },
    uOpacity: { value: 1 },
    uPulse: { value: 0 },
    uIndigo: { value: BRAND.indigo },
    uCyan: { value: BRAND.cyan },
    uPurple: { value: BRAND.purple },
  };

  const geo = buildBars(tier.segT, tier.segR);
  const glassMat = new ShaderMaterial({
    vertexShader: BAR_VERTEX,
    fragmentShader: GLASS_FRAGMENT,
    uniforms: {
      ...shared,
      uInflate: { value: 1 },
      tText: { value: textTex },
      uRes: { value: new Vector2(1, 1) },
      uNavy: { value: BRAND.navy },
      uRefract: { value: 0.06 },
      uPoster: { value: posterMode ? 1 : 0 },
    },
    side: FrontSide,
    transparent: true,
    blending: CustomBlending,
    blendSrc: OneFactor,
    blendDst: OneMinusSrcAlphaFactor,
  });
  const haloMat = new ShaderMaterial({
    vertexShader: BAR_VERTEX,
    fragmentShader: HALO_FRAGMENT,
    uniforms: { ...shared, uInflate: { value: 1.5 } },
    side: BackSide,
    transparent: true,
    depthWrite: false,
    blending: CustomBlending,
    blendSrc: OneFactor,
    blendDst: OneMinusSrcAlphaFactor,
  });
  const halo = new Mesh(geo, haloMat);
  halo.renderOrder = 0;
  halo.frustumCulled = false;
  const glass = new Mesh(geo, glassMat);
  glass.renderOrder = 1;
  glass.frustumCulled = false;

  const tilt = new Group();
  tilt.add(halo, glass);
  const group = new Group();
  group.add(tilt);
  scene.add(group);

  // Layout: canvas covers the section; the glass is centred on the anchor box and sized to it.
  const base = { x: 0, y: 0, scale: 1 };
  let sizedKey = "";
  let drawNow: (() => void) | null = null;
  const resize = () => {
    const rect = section.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    const key = `${Math.round(w * dpr)}x${Math.round(h * dpr)}@${dpr}`;
    const changed = key !== sizedKey;
    if (changed) {
      sizedKey = key;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      glassMat.uniforms.uRes.value.set(w * dpr, h * dpr);
      redrawText();
    }
    const a = anchor.getBoundingClientRect();
    const upp = WORLD_HEIGHT / h;
    base.x = (a.left + a.width / 2 - rect.left - w / 2) * upp;
    base.y = -(a.top + a.height / 2 - rect.top - h / 2) * upp;
    base.scale = (Math.min(a.width, a.height) * upp * FILL) / (BAR_LEN * 0.71 + BAR_RADIUS * 2);
    // Resizing wipes the drawing buffer; redraw in the same frame so no blank frame shows.
    if (changed) drawNow?.();
  };
  resize();

  // Interaction.
  const pointer = { x: 0, y: 0 };
  const tiltNow = { x: 0, y: 0 };
  let dragSpin = 0;
  let dragX: number | null = null;
  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType === "mouse") {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    } else if (dragX !== null) {
      dragSpin += (e.clientX - dragX) * 0.01;
      dragX = e.clientX;
    }
  };
  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" && !(e.target as HTMLElement).closest("a,button")) dragX = e.clientX;
  };
  const onPointerUp = () => {
    dragX = null;
  };

  let scrollProgress = 0;
  const onScroll = () => {
    const r = section.getBoundingClientRect();
    scrollProgress = clamp01(-r.top / Math.max(1, r.height));
  };
  onScroll();

  // Time only advances while rendering, so nothing is missed while paused.
  let elapsed = reducedMotion || posterMode ? FORMED_AT : startFormed ? FORMED_AT : 0;

  const update = (dt: number) => {
    if (!reducedMotion && !posterMode) elapsed += dt;
    const form = easeOutCubic(elapsed / T.form);
    const flow = reducedMotion || posterMode ? 0 : flowAt(elapsed);
    // A soft glow as the X completes and each time it realigns.
    const pulse = Math.exp(-Math.pow((elapsed - T.form) * 2.2, 2)) + (1 - flow) * smooth(FLOW_START + T.melt, FLOW_START + T.melt + 1, elapsed) * 0.35;
    shared.uForm.value = form;
    shared.uFlow.value = flow;
    shared.uTime.value = elapsed;
    shared.uPulse.value = posterMode ? 0 : Math.min(1, pulse);

    const k = Math.min(1, dt * 3);
    tiltNow.x += (pointer.y * 0.25 - tiltNow.x) * k;
    tiltNow.y += (pointer.x * 0.4 - tiltNow.y) * k;
    dragSpin *= Math.pow(0.05, dt);
    // Idle turn while flowing; faces the viewer squarely whenever it is a clean X.
    const idle = flow;
    tilt.rotation.x = tiltNow.x * (0.4 + 0.6 * idle) + Math.sin(elapsed * 0.33) * 0.18 * idle;
    tilt.rotation.y = tiltNow.y * (0.4 + 0.6 * idle) + Math.sin(elapsed * 0.21) * 0.55 * idle + dragSpin;
    tilt.rotation.z = Math.sin(elapsed * 0.15) * 0.08 * idle;

    const sp = reducedMotion ? 0 : scrollProgress;
    const h = WORLD_HEIGHT;
    // Parallax: the glass lags behind the page and drifts down, shrinks and fades as the hero leaves.
    group.position.set(base.x, base.y - sp * h * 0.45, 0);
    group.rotation.z = sp * 0.6;
    group.scale.setScalar(base.scale * (1 - sp * 0.25) * (1 + Math.sin(elapsed * 0.8) * 0.01 * idle));
    shared.uOpacity.value = 1 - smooth(0.25, 0.85, sp);
  };

  const draw = () => renderer.render(scene, camera);
  drawNow = () => {
    if (!disposed) draw();
  };

  try {
    await renderer.compileAsync(scene, camera);
  } catch {
    // Older browsers compile on first render instead.
  }

  let raf = 0;
  let last = 0;
  let visible = true;
  let onScreen = true;
  let disposed = false;
  let slowFrames = 0;
  let sampled = 0;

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
      if (dt > 1 / 40) slowFrames++;
      if (sampled === 90 && slowFrames > 30 && dpr > 1) {
        dpr = 1;
        renderer.setPixelRatio(dpr);
        sizedKey = "";
        resize();
      }
    }
    schedule();
  };
  const schedule = () => {
    const run = visible && onScreen && !reducedMotion && !posterMode && !disposed;
    const state = run ? "running" : "paused";
    if (section.dataset.rendering !== state) section.dataset.rendering = state;
    if (!raf && run) raf = requestAnimationFrame(frame);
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
    if (reducedMotion) {
      update(0);
      draw();
    }
  });
  ro.observe(section);
  ro.observe(anchor);

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  section.addEventListener("pointerdown", onPointerDown, { passive: true });
  window.addEventListener("pointerup", onPointerUp, { passive: true });
  window.addEventListener("pointercancel", onPointerUp, { passive: true });

  update(0);
  draw();
  if (posterMode) capturePoster(canvas, anchor);
  onReady?.();
  schedule();

  return {
    dispose: () => {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      section.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      geo.dispose();
      glassMat.dispose();
      haloMat.dispose();
      textTex.dispose();
      renderer.dispose();
    },
  };
}
