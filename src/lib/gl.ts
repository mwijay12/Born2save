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
