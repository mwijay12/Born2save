import { pexelsCors } from "@/lib/photoDelivery";
import { useCallback, useEffect, useRef, useState } from "react";
/* ---- gl.ts ---- */
/* The shared WebGL core for the full-screen galleries and sliders: a context, shaders, photos as
   textures, a subdivided plane to bend, and a frame loop that only runs while it's needed and on
   screen. Pictures use screen orientation throughout: uv (0, 0) is the top left of the photo. */
export type GL = WebGL2RenderingContext;
export type Program = {
  program: WebGLProgram;
  /** Looks up a uniform once and remembers it. */
  u: (name: string) => WebGLUniformLocation | null;
};
export type Photo = { tex: WebGLTexture; w: number; h: number; ready: boolean; img: HTMLImageElement };
/** A WebGL2 context, or null where there's none (very old browsers, blocked GPUs). */
export function getGL(canvas: HTMLCanvasElement): GL | null {
  return canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: "high-performance" });
}
export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export function compile(gl: GL, vertex: string, fragment: string): Program {
  const shader = (type: number, source: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(s));
    return s;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, shader(gl.VERTEX_SHADER, vertex));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) console.error(gl.getProgramInfoLog(program));
  const cache = new Map<string, WebGLUniformLocation | null>();
  return {
    program,
    u: (name) => {
      if (!cache.has(name)) cache.set(name, gl.getUniformLocation(program, name));
      return cache.get(name)!;
    },
  };
}
/** A unit plane (0 to 1 on both axes) cut into columns and rows, as triangles, so the vertex shader can bend it. */
export function planeVertices(columns = 1, rows = columns) {
  const out: number[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < columns; x++) {
      const [x0, y0, x1, y1] = [x / columns, y / rows, (x + 1) / columns, (y + 1) / rows];
      out.push(x0, y0, x1, y0, x0, y1, x0, y1, x1, y0, x1, y1);
    }
  }
  return new Float32Array(out);
}
/** A photo as a texture: black until it loads, then calls `onReady`. */
export function loadPhoto(gl: GL, src: string, onReady: () => void): Photo {
  const tex = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
  const photo: Photo = { tex, w: 1, h: 1, ready: false, img: new Image() };
  photo.img.crossOrigin = "anonymous";
  photo.img.decoding = "async";
  // Decoded off the main thread first, so the upload doesn't stall a frame.
  photo.img.onload = async () => {
    await photo.img.decode().catch(() => {});
    if (gl.isContextLost() || !photo.img.onload) return;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo.img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    Object.assign(photo, { w: photo.img.naturalWidth, h: photo.img.naturalHeight, ready: true });
    onReady();
  };
  photo.img.src = src;
  return photo;
}
export function disposePhoto(gl: GL, photo: Photo) {
  // A photo still loading must not upload into a texture that's gone.
  photo.img.onload = null;
  gl.deleteTexture(photo.tex);
}
/** Matches the canvas's pixels to its size on screen; true when they changed. */
export function fitCanvas(canvas: HTMLCanvasElement, maxDpr = 2) {
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
  const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
  if (canvas.width === w && canvas.height === h) return false;
  canvas.width = w;
  canvas.height = h;
  return true;
}
/**
 * Runs `frame` every animation frame while `el` is on screen and the tab is visible. `frame` returns
 * true while something is still moving; once it returns false the loop sleeps until `wake()`.
 */
export function frameLoop(el: Element, frame: (dt: number, now: number) => boolean) {
  let raf = 0;
  let last = 0;
  let onScreen = true;
  const tick = (now: number) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    raf = frame(dt, now) && onScreen && !document.hidden ? requestAnimationFrame(tick) : 0;
    if (!raf) last = 0;
  };
  const wake = () => {
    if (!raf && onScreen && !document.hidden) raf = requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    wake();
  });
  io.observe(el);
  document.addEventListener("visibilitychange", wake);
  return {
    wake,
    stop: () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", wake);
    },
  };
}
/** Calls `onRestore` when the browser gives back a WebGL context it took away (GPU reset, too many tabs). */
export function watchContext(canvas: HTMLCanvasElement, onRestore: () => void) {
  const lost = (e: Event) => e.preventDefault();
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", onRestore);
  return () => {
    canvas.removeEventListener("webglcontextlost", lost);
    canvas.removeEventListener("webglcontextrestored", onRestore);
  };
}
/** GLSL: frames a picture of size `img` in a box like object-fit: cover. */
export const coverGLSL = `
vec2 cover(vec2 uv, vec2 box, vec2 img) {
  float rb = box.x / box.y;
  float ri = img.x / img.y;
  vec2 s = rb > ri ? vec2(1.0, ri / rb) : vec2(rb / ri, 1.0);
  return (uv - 0.5) * s + 0.5;
}`;
/** GLSL: value noise and a three-layer fractal of it, 0 to 1. */
export const noiseGLSL = `
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) { return noise(p) * 0.5 + noise(p * 2.03 + 7.1) * 0.3 + noise(p * 4.1 + 3.7) * 0.2; }`;
/* ---- webgl-transition-slider ---- */
export type Slide = { src: string; alt: string; title?: string; caption?: string };
export const effects = ["liquid", "ink", "pixels", "slices", "whip"] as const;
export type Effect = (typeof effects)[number];
export type WebGLTransitionSliderProps = {
  slides: Slide[];
  /** How the next photo arrives. */
  effect?: Effect;
  /** How strong the effect is, 0 to 1. */
  intensity?: number;
  /** Seconds one change takes. */
  duration?: number;
  /** Seconds between automatic changes; leave out to change only on request. */
  autoplay?: number;
  className?: string;
};
const vertex = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos;
  gl_Position = vec4(aPos.x * 2.0 - 1.0, 1.0 - aPos.y * 2.0, 0.0, 1.0);
}`;
/* Five ways from one photo to the next, all driven by the same progress (0 to 1) and direction:
   liquid  the photos melt into each other through a flowing noise
   ink     the next photo spreads out from where you pressed, with a dark rim, settling as it grows
   pixels  both photos break into growing squares that swap over at random, then sharpen again
   slices  bands slide in one after another, their colours split along the moving edge
   whip    a fast pan across both photos, blurred along the movement */
const fragment = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uFrom;
uniform sampler2D uTo;
uniform vec2 uBox;
uniform vec2 uFromSize;
uniform vec2 uToSize;
uniform float uP;
uniform float uDir;
uniform float uI;
uniform int uEffect;
uniform vec2 uOrigin;
out vec4 outColor;
${coverGLSL}
${noiseGLSL}
const float PI = 3.14159265;
vec4 A(vec2 uv) { return texture(uFrom, cover(uv, uBox, uFromSize)); }
vec4 B(vec2 uv) { return texture(uTo, cover(uv, uBox, uToSize)); }
// The two photos side by side on one strip, the next one after (or before) the current.
vec4 strip(float s, float y) {
  if (uDir > 0.0) return s < 1.0 ? A(vec2(s, y)) : B(vec2(s - 1.0, y));
  return s >= 0.0 ? A(vec2(s, y)) : B(vec2(s + 1.0, y));
}
void main() {
  vec2 uv = vUv;
  float p = uP;
  float peak = sin(p * PI);
  float aspect = uBox.x / uBox.y;
  vec2 sq = uv * vec2(aspect, 1.0);
  if (uEffect == 0) {
    float n = fbm(sq * 2.2 + vec2(p * 0.9, -p * 0.4));
    vec2 flow = vec2(cos(n * 2.0 * PI), sin(n * 2.0 * PI)) * 0.16 * uI;
    float m = smoothstep(n - 0.18, n + 0.18, p * 1.36 - 0.18);
    outColor = mix(A(uv + flow * p), B(uv - flow * (1.0 - p)), m);
  } else if (uEffect == 1) {
    vec2 o = uOrigin;
    vec2 far = max(o, 1.0 - o) * vec2(aspect, 1.0);
    float reach = (length(far) + 0.3) * p;
    float d = length((uv - o) * vec2(aspect, 1.0)) + (fbm(sq * 3.2) - 0.5) * 0.45 * uI;
    float m = smoothstep(reach, reach - 0.03, d);
    float rim = smoothstep(reach + 0.22 * uI, reach, d) * (1.0 - m);
    vec4 to = B(o + (uv - o) / (1.0 + 0.18 * uI * (1.0 - p)));
    outColor = mix(A(uv) * (1.0 - 0.55 * rim), to, m);
  } else if (uEffect == 2) {
    float size = exp2(floor(mix(0.0, 5.5 + 1.5 * uI, peak)));
    vec2 cell = floor(uv * uBox / size);
    vec2 q = (cell + 0.5) * size / uBox;
    float m = step(hash(cell + size), smoothstep(0.15, 0.85, p));
    outColor = mix(A(q), B(q), m);
  } else if (uEffect == 3) {
    float bands = 9.0;
    float i = floor(uv.y * bands);
    float order = (i + hash(vec2(i, 3.0)) * 0.8) / bands;
    float t = clamp((p - order * 0.4) / 0.6, 0.0, 1.0);
    t = t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
    float s = uv.x + uDir * (1.0 - t);
    float split = 0.035 * uI * sin(t * PI);
    bool showTo = uDir > 0.0 ? s <= 1.0 : s >= 0.0;
    if (showTo) {
      vec2 b = vec2(s, uv.y);
      outColor = vec4(B(b + vec2(split * uDir, 0.0)).r, B(b).g, B(b - vec2(split * uDir, 0.0)).b, 1.0);
    } else {
      outColor = A(vec2(uv.x - uDir * t * 0.25, uv.y)) * (1.0 - 0.35 * t);
    }
  } else {
    float s = uv.x + uDir * p;
    float blur = 0.14 * uI * peak;
    vec4 c = vec4(0.0);
    for (int k = 0; k < 16; k++) c += strip(s + (float(k) / 15.0 - 0.5) * blur, uv.y);
    outColor = c / 16.0;
  }
}`;
const easeInOutQuart = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);
const easeInOutExpo = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 2 ** (20 * t - 10) / 2 : (2 - 2 ** (-20 * t + 10)) / 2);
type Engine = { go: (dir: 1 | -1, origin?: [number, number]) => void; drag: (d: number, origin: [number, number]) => void; release: () => void };
/**
 * Full-bleed photos that change through one of five WebGL transitions. Drag or swipe and the change
 * follows your finger, completing past a quarter of the way; the arrow buttons and keyboard arrows do
 * the same. Titles rise in with each slide and screen readers hear each new one. Without WebGL, or
 * with reduced motion, the photos simply change.
 */
export function WebGLTransitionSlider({ slides, effect = "liquid", intensity = 0.7, duration = 1.4, autoplay, className = "" }: WebGLTransitionSliderProps) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [index, setIndex] = useState(0);
  const [nearby, setNearby] = useState(false);
  const [plain, setPlain] = useState(false);
  const [restored, setRestored] = useState(0);
  const engine = useRef<Engine | null>(null);
  const settings = useRef({ effect, intensity, duration });
  useEffect(() => {
    settings.current = { effect, intensity, duration };
  }, [effect, intensity, duration]);
  useEffect(() => {
    if (!box.current || !("IntersectionObserver" in window)) {
      setNearby(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNearby(true);
        observer.disconnect();
      }
    }, { rootMargin: "800px" });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!nearby) return;
    const el = canvas.current;
    if (!el) return;
    const gl = getGL(el);
    if (!gl || prefersReducedMotion()) {
      setPlain(true);
      let at = 0;
      engine.current = { go: (dir) => setIndex((at = (at + dir + slides.length) % slides.length)), drag: () => {}, release: () => {} };
      return;
    }
    const unwatch = watchContext(el, () => setRestored((n) => n + 1));
    const program = compile(gl, vertex, fragment);
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, planeVertices(1), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program.program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    gl.useProgram(program.program);
    gl.uniform1i(program.u("uFrom"), 0);
    gl.uniform1i(program.u("uTo"), 1);
    const photos = slides.map((s) => loadPhoto(gl, s.src, () => draw()));
    const state = { current: 0, target: 0, dir: 1 as 1 | -1, progress: 0, origin: [0.5, 0.5] as [number, number], dragging: false };
    const draw = () => {
      const a = photos[state.current];
      const b = photos[state.target];
      gl.viewport(0, 0, el.width, el.height);
      gl.useProgram(program.program);
      gl.bindVertexArray(vao);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, a.tex);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, b.tex);
      const { effect: fx, intensity: i } = settings.current;
      gl.uniform2f(program.u("uBox"), el.width, el.height);
      gl.uniform2f(program.u("uFromSize"), a.w, a.h);
      gl.uniform2f(program.u("uToSize"), b.w, b.h);
      gl.uniform1f(program.u("uP"), state.progress);
      gl.uniform1f(program.u("uDir"), state.dir);
      gl.uniform1f(program.u("uI"), i);
      gl.uniform1i(program.u("uEffect"), effects.indexOf(fx));
      gl.uniform2f(program.u("uOrigin"), state.origin[0], state.origin[1]);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };
    const ro = new ResizeObserver(() => {
      fitCanvas(el);
      draw();
    });
    ro.observe(el);
    // Eases the progress from where it is to 0 or 1 (the whip snaps harder); at 1 the target becomes
    // the current slide.
    let raf = 0;
    const tweenTo = (end: 0 | 1) => {
      cancelAnimationFrame(raf);
      const from = state.progress;
      const start = performance.now();
      const length = Math.max(0.25, Math.abs(end - from) * settings.current.duration) * 1000;
      const ease = settings.current.effect === "whip" ? easeInOutExpo : easeInOutQuart;
      const tick = (now: number) => {
        const k = Math.min(1, (now - start) / length);
        state.progress = from + (end - from) * ease(k);
        draw();
        if (k < 1) raf = requestAnimationFrame(tick);
        else if (end === 1) {
          state.current = state.target;
          state.progress = 0;
          draw();
        } else state.target = state.current;
      };
      raf = requestAnimationFrame(tick);
    };
    const aim = (dir: 1 | -1) => {
      state.dir = dir;
      state.target = (state.current + dir + slides.length) % slides.length;
      setIndex(state.target);
    };
    engine.current = {
      go: (dir, origin) => {
        // A change already under way finishes at once, so quick clicks never stack up.
        if (state.target !== state.current) {
          state.current = state.target;
          state.progress = 0;
        }
        state.origin = origin ?? [dir === 1 ? 0.82 : 0.18, 0.5];
        aim(dir);
        tweenTo(1);
      },
      drag: (d, origin) => {
        cancelAnimationFrame(raf);
        const dir = d < 0 ? 1 : -1;
        if (!state.dragging || dir !== state.dir) {
          state.dragging = true;
          state.progress = 0;
          state.origin = origin;
          aim(dir);
        }
        state.progress = Math.min(1, Math.abs(d) * 1.4);
        draw();
      },
      release: () => {
        if (!state.dragging) return;
        state.dragging = false;
        if (state.progress > 0.25) tweenTo(1);
        else {
          setIndex(state.current);
          tweenTo(0);
        }
      },
    };
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      unwatch();
      engine.current = null;
      photos.forEach((p) => disposePhoto(gl, p));
      gl.deleteBuffer(buffer);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program.program);
    };
  }, [slides, restored, nearby]);
  // Drag or swipe across the slider; the ink effect spreads from where the finger went down.
  const start = useRef<{ x: number; origin: [number, number]; w: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as Element).closest("button")) return;
    const b = e.currentTarget.getBoundingClientRect();
    start.current = { x: e.clientX, w: b.width, origin: [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height] };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!start.current) return;
    const d = (e.clientX - start.current.x) / start.current.w;
    if (Math.abs(d) > 0.01) engine.current?.drag(d, start.current.origin);
  };
  const onPointerUp = () => {
    start.current = null;
    engine.current?.release();
  };
  const go = useCallback((dir: 1 | -1) => engine.current?.go(dir), []);
  // Changes by itself every `autoplay` seconds, paused while hovered or focused.
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (!nearby || !autoplay || paused) return;
    const id = window.setInterval(() => go(1), autoplay * 1000);
    return () => window.clearInterval(id);
  }, [nearby, autoplay, paused, go]);
  const slide = slides[index];
  return (
    <div
      ref={box}
      role="region"
      aria-roledescription="carousel"
      aria-label="Photos"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={`relative cursor-grab touch-pan-y overflow-hidden bg-black text-white outline-none select-none active:cursor-grabbing ${className}`}
    >
      {slides.map((item, i) => (
        <img
          key={i}
          src={item.src}
          alt={item.alt}
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          crossOrigin={plain ? pexelsCors(item.src) : "anonymous"}
          className={`absolute inset-0 h-full w-full object-cover ${i === index ? "" : "hidden"}`}
        />
      ))}
      <canvas ref={canvas} aria-hidden="true" className={`absolute inset-0 h-full w-full ${plain ? "hidden" : ""}`} />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-4 p-6 pb-24 md:flex-row md:items-end md:justify-between md:gap-6 md:p-10 md:pb-32">
        <div aria-live="polite" className="min-w-0">
          <p className="sr-only">{`${slide.alt}, ${index + 1} of ${slides.length}`}</p>
          {slide.title && (
            <p aria-hidden="true" className="overflow-hidden pb-[0.08em] text-5xl leading-[0.95] font-medium tracking-tight md:text-7xl">
              <span key={index} className="block animate-[slide-title_0.9s_cubic-bezier(0.22,1,0.36,1)_0.15s_both]">
                {slide.title}
              </span>
            </p>
          )}
          {slide.caption && (
            <p aria-hidden="true" key={`c-${index}`} className="mt-3 max-w-md animate-[slide-caption_0.8s_ease_0.35s_both] text-[1.15rem] leading-snug text-white/85 md:text-[1.3rem]">
              {slide.caption}
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-4">
          <span className="font-mono text-[1rem] tabular-nums text-white/80">
            {String(index + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
          </span>
          {([-1, 1] as const).map((dir) => (
            <button
              key={dir}
              type="button"
              onClick={() => go(dir)}
              aria-label={dir === 1 ? "Next photo" : "Previous photo"}
              className="grid size-11 place-items-center rounded-full border border-white/30 transition-[background-color,border-color,color] duration-300 hover:border-white hover:bg-white hover:text-black"
            >
              <svg aria-hidden="true" viewBox="0 0 16 16" className={`size-4 ${dir === -1 ? "rotate-180" : ""}`}>
                <path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </button>
          ))}
        </div>
      </div>
      <style>{`@keyframes slide-title{from{transform:translateY(105%)}}@keyframes slide-caption{from{opacity:0;transform:translateY(8px)}}`}</style>
    </div>
  );
}
export default WebGLTransitionSlider;
