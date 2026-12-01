// WebGL backgrounds, loaded only when a [data-sea] section comes near the screen.
//
//  water     Contact section: a night-sea surface with slow, soft light.
//            Moves on its own, so it has a pause button and stops when the
//            section is off screen or the tab is hidden.
//  swell     "Who you contract with" panel: fine swell lines, denser toward
//            the horizon, drifting slowly like a sea drawn in line. Moves on
//            its own, so it shares the pause button with the water.
//  contours  "Why Indonesia" band: faint depth contours, like a sea chart.
//            Moves only with scroll and the pointer, so it never loops.
//
// With prefers-reduced-motion both draw one still frame and nothing moves.

import {
  Color,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
} from 'three';

type Kind = 'water' | 'contours' | 'swell';

const NOISE = /* glsl */ `
// 2D simplex noise: Ashima Arts / Stefan Gustavson (MIT)
vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m; m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}
float fbm(vec2 p) {
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 4; i++) { s += a * snoise(p); p = p * 2.03 + 11.7; a *= 0.5; }
  return s;
}
`;

const VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const WATER = /* glsl */ `
uniform vec2 uRes;
uniform float uTime;
uniform float uScroll;
uniform vec2 uPointer;
uniform float uPointerAmp;
varying vec2 vUv;
${NOISE}
void main() {
  vec2 uv = vUv;
  float aspect = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * aspect, uv.y);
  float t = uTime * 0.035;

  // slow domain-warped swell
  vec2 q = vec2(fbm(p * 0.9 + vec2(t, -t * 0.6)), fbm(p * 0.9 + vec2(-t * 0.7, t * 0.4) + 3.1));
  float n = fbm(p * 1.3 + q * 1.1 + vec2(0.0, uScroll * 0.5));
  float light = pow(1.0 - abs(n), 11.0);

  // a soft ripple where the pointer is
  vec2 pp = vec2(uPointer.x * aspect, uPointer.y);
  float d = distance(p, pp);
  light += sin(d * 38.0 - uTime * 2.0) * exp(-d * 6.5) * uPointerAmp * 0.18;

  vec3 deep = vec3(0.027, 0.106, 0.173);   // #071b2c
  vec3 navy = vec3(0.043, 0.180, 0.290);   // #0b2e4a
  vec3 glint = vec3(0.32, 0.58, 0.64);
  vec3 col = mix(deep, navy, 0.25 + 0.75 * smoothstep(0.0, 1.0, uv.y));
  col += glint * clamp(light, 0.0, 1.2) * 0.16;
  col *= mix(0.82, 1.0, smoothstep(1.15, 0.25, distance(uv, vec2(0.45, 0.6))));
  gl_FragColor = vec4(col, 1.0);
}
`;

const CONTOURS = /* glsl */ `
uniform vec2 uRes;
uniform float uScroll;
uniform vec2 uPointer;
uniform float uPointerAmp;
uniform vec3 uColor;
varying vec2 vUv;
${NOISE}
void main() {
  vec2 uv = vUv;
  float aspect = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * aspect, uv.y);
  vec2 pp = vec2(uPointer.x * aspect, uPointer.y);

  float bump = exp(-pow(distance(p, pp) * 3.2, 2.0)) * uPointerAmp * 0.22;
  float h = fbm(p * 0.9 + vec2(uScroll * 0.3, -uScroll * 0.18)) + bump;

  float v = h * 11.0;
  float dist = abs(fract(v + 0.5) - 0.5);
  float w = fwidth(v);
  float line = 1.0 - smoothstep(0.0, w * 1.1, dist);
  float major = step(abs(mod(floor(v + 0.5), 5.0)), 0.5);   // every fifth line, like a chart's index contour
  float a = line * mix(0.075, 0.14, major);
  a *= smoothstep(0.0, 0.18, uv.y) * smoothstep(1.0, 0.82, uv.y);
  gl_FragColor = vec4(uColor * a, a);
}
`;

const SWELL = /* glsl */ `
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uPointer;
uniform float uPointerAmp;
varying vec2 vUv;
${NOISE}
void main() {
  vec2 uv = vUv;
  float aspect = uRes.x / uRes.y;
  float x = uv.x * aspect;
  float t = uTime;
  float depth = uv.y;            // 0 = near (bottom), 1 = horizon (top)
  float near = 1.0 - depth;

  // perspective: distant swells sit closer together
  float v = pow(depth, 1.7) * 24.0;
  float amp = mix(0.12, 0.85, near);
  float disp = sin(x * 2.1 + t * 0.42 + v * 0.9) * 0.35
             + snoise(vec2(x * 1.05 - t * 0.06, v * 0.21 + t * 0.03)) * 0.65;

  // the pointer lifts the lines a little where it rests
  vec2 pp = vec2(uPointer.x * aspect, uPointer.y);
  float bump = exp(-pow(distance(vec2(x, uv.y), pp) * 2.8, 2.0)) * uPointerAmp;

  float w = v + disp * amp + bump * 0.7;
  float d = abs(fract(w + 0.5) - 0.5);
  float fw = fwidth(w);
  float line = 1.0 - smoothstep(fw * 0.5, fw * 1.6, d);
  float crest = smoothstep(0.15, 0.95, disp);
  float a = line * (0.07 + 0.13 * crest + 0.08 * bump);
  a *= smoothstep(1.0, 0.82, depth) * smoothstep(0.0, 0.08, depth);

  vec3 deep = vec3(0.031, 0.145, 0.235);   // #08253c
  vec3 navy = vec3(0.043, 0.180, 0.290);   // #0b2e4a
  vec3 col = mix(deep, navy, 0.35 + 0.65 * near);
  col += vec3(0.56, 0.86, 0.88) * a;
  gl_FragColor = vec4(col, 1.0);
}
`;

// One pause state for every self-moving background, remembered per visitor
const moving: Instance[] = [];
let globalPaused = (() => { try { return localStorage.getItem('nusa-sea-paused') === '1'; } catch { return false; } })();

function setPaused(paused: boolean) {
  globalPaused = paused;
  try { localStorage.setItem('nusa-sea-paused', paused ? '1' : '0'); } catch { /* storage blocked */ }
  document.querySelectorAll<HTMLButtonElement>('[data-sea-pause]').forEach((b) => {
    b.setAttribute('aria-pressed', String(paused));
    b.setAttribute('aria-label', paused ? 'Play background animation' : 'Pause background animation');
    b.title = paused ? 'Play background animation' : 'Pause background animation';
  });
  moving.forEach((i) => { i.paused = paused; wake(i); });
}

type Instance = {
  kind: Kind;
  host: HTMLElement;
  renderer: WebGLRenderer;
  material: ShaderMaterial;
  scene: Scene;
  camera: OrthographicCamera;
  visible: boolean;
  paused: boolean;
  scroll: number;
  scrollTarget: number;
  pointer: Vector2;
  pointerTarget: Vector2;
  amp: number;
  ampTarget: number;
  raf: number;
  last: number;
  time: number;
};

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

function scrollProgress(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  return (window.innerHeight / 2 - (r.top + r.height / 2)) / window.innerHeight;
}

function create(host: HTMLElement): Instance | null {
  const kind = host.dataset.sea as Kind;
  const canvas = document.createElement('canvas');
  canvas.className = 'sea-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, alpha: kind === 'contours', antialias: false, powerPreference: 'low-power' });
  } catch {
    return null; // no WebGL: the CSS background stays
  }
  const dpr = window.devicePixelRatio || 1;
  renderer.setPixelRatio(kind === 'water' ? Math.min(dpr, 1) * 0.75 : Math.min(dpr, 2));
  renderer.setClearColor(0x000000, 0);

  const material = new ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: kind === 'water' ? WATER : kind === 'swell' ? SWELL : CONTOURS,
    transparent: kind === 'contours',
    depthTest: false,
    uniforms: {
      uRes: { value: new Vector2(1, 1) },
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uPointer: { value: new Vector2(-10, -10) },
      uPointerAmp: { value: 0 },
      uColor: { value: new Color('#0b2e4a') },
    },
  });
  const scene = new Scene();
  scene.add(new Mesh(new PlaneGeometry(2, 2), material));
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  host.prepend(canvas);

  const s = scrollProgress(host);
  return {
    kind, host, renderer, material, scene, camera,
    visible: true, paused: false,
    scroll: s, scrollTarget: s,
    pointer: new Vector2(-10, -10), pointerTarget: new Vector2(-10, -10),
    amp: 0, ampTarget: 0,
    raf: 0, last: performance.now(), time: 8,
  };
}

function resize(i: Instance) {
  const w = i.host.clientWidth;
  const h = i.host.clientHeight;
  i.renderer.setSize(w, h, false);
  const size = i.renderer.getDrawingBufferSize(new Vector2());
  i.material.uniforms.uRes.value.set(size.x, size.y);
}

function draw(i: Instance) {
  const u = i.material.uniforms;
  u.uTime.value = i.time;
  u.uScroll.value = i.scroll;
  u.uPointer.value.copy(i.pointer);
  u.uPointerAmp.value = i.amp;
  i.renderer.render(i.scene, i.camera);
}

function loop(i: Instance) {
  cancelAnimationFrame(i.raf);
  const tick = (now: number) => {
    const dt = Math.min((now - i.last) / 1000, 0.05);
    i.last = now;
    const k = 1 - Math.pow(0.0015, dt); // frame-rate independent easing
    i.scroll += (i.scrollTarget - i.scroll) * k;
    i.pointer.lerp(i.pointerTarget, k);
    i.amp += (i.ampTarget - i.amp) * k;
    i.ampTarget *= Math.pow(0.35, dt); // pointer influence fades when it stops
    const animates = i.kind !== 'contours' && !i.paused;
    if (animates) i.time += dt;
    draw(i);
    const settling =
      Math.abs(i.scrollTarget - i.scroll) > 0.0005 || i.amp > 0.002 || i.pointer.distanceTo(i.pointerTarget) > 0.001;
    if (i.visible && !document.hidden && (animates || settling)) i.raf = requestAnimationFrame(tick);
    else i.raf = 0;
  };
  i.last = performance.now();
  i.raf = requestAnimationFrame(tick);
}

function wake(i: Instance) {
  if (!i.raf && !reduce.matches) loop(i);
}

export function mountSea(host: HTMLElement) {
  const i = create(host);
  if (!i) return;
  host.classList.add('has-sea');
  resize(i);
  draw(i);
  if (reduce.matches) {
    host.querySelector<HTMLElement>('[data-sea-pause]')?.setAttribute('hidden', '');
    new ResizeObserver(() => { resize(i); draw(i); }).observe(host);
    return;
  }

  new ResizeObserver(() => { resize(i); draw(i); }).observe(host);
  new IntersectionObserver(([e]) => { i.visible = e.isIntersecting; if (i.visible) wake(i); }).observe(host);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(i); });
  window.addEventListener('scroll', () => { i.scrollTarget = scrollProgress(host); if (i.visible) wake(i); }, { passive: true });
  host.addEventListener('pointermove', (e) => {
    const r = host.getBoundingClientRect();
    i.pointerTarget.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height);
    if (i.amp < 0.05) i.pointer.copy(i.pointerTarget); // start the ripple where the pointer entered
    i.ampTarget = 1;
    wake(i);
  }, { passive: true });

  // Self-moving backgrounds get a pause button (R-39: motion over 5 s can be
  // paused); every button controls all of them at once.
  if (i.kind !== 'contours') {
    moving.push(i);
    i.paused = globalPaused;
    const btn = host.querySelector<HTMLButtonElement>('[data-sea-pause]');
    if (btn) {
      btn.hidden = false;
      btn.addEventListener('click', () => setPaused(!globalPaused));
    }
    setPaused(globalPaused);
  }
  wake(i);
}
