import { pexelsCors } from "@/lib/photoDelivery";
import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { COARSE, REDUCED } from "@/lib/env";
import {
  compile,
  disposePhoto,
  fitCanvas,
  getGL,
  loadPhoto,
  noiseGLSL,
  planeVertices,
  watchContext,
} from "@/lib/gl";

const vertex = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos;
  gl_Position = vec4(aPos.x * 2.0 - 1.0, 1.0 - aPos.y * 2.0, 0.0, 1.0);
}`;

/* The world is drawn cold: the photograph pulled into the blues of the foundation's colours.
   A liquid lens follows you and shows the people in full, warm colour, slightly magnified, with
   a thin chromatic fringe at its rim. The lens stretches along its own motion, the water around
   it ripples, and a little film grain sits on top of everything. */
const fragment = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uRes;
uniform vec2 uImg;
uniform vec2 uMouse;
uniform vec2 uVel;
uniform float uR;
uniform float uTime;
uniform float uScroll;
uniform float uFocus;
uniform float uLoaded;
out vec4 outColor;
${noiseGLSL}

vec2 coverF(vec2 uv) {
  float rb = uRes.x / uRes.y;
  float ri = uImg.x / uImg.y;
  vec2 s = rb > ri ? vec2(1.0, ri / rb) : vec2(rb / ri, 1.0);
  return (1.0 - s) * vec2(uFocus, 0.5) + uv * s;
}

// Screen pixel to photograph, including the slow zoom and lift as the hero scrolls away.
vec2 world(vec2 p) {
  vec2 u = p / uRes;
  u = (u - 0.5) / (1.0 + uScroll * 0.14) + 0.5;
  u.y -= uScroll * 0.06;
  return u;
}
vec3 photo(vec2 p) { return texture(uTex, coverF(world(p))).rgb; }

void main() {
  vec2 px = vUv * uRes;
  vec2 d = px - uMouse;

  // Lens shape: stretched along its velocity, with a slightly wobbling edge.
  float sp = length(uVel);
  vec2 dir = sp > 0.5 ? uVel / sp : vec2(1.0, 0.0);
  float stretch = 1.0 + clamp(sp / 38.0, 0.0, 0.5);
  vec2 q = vec2(dot(d, dir) / stretch, dot(d, vec2(-dir.y, dir.x)) * sqrt(stretch));
  float dist = length(q);
  float ang = atan(q.y, q.x);
  float edge = max(uR, 1.0) * (1.0 + 0.018 * sin(ang * 5.0 + uTime * 1.7) + 0.014 * sin(ang * 3.0 - uTime * 1.2));
  float t = clamp(dist / edge, 0.0, 1.0);
  float inside = 1.0 - smoothstep(edge - 1.5, edge + 1.5, dist);

  // Outside: ambient drift, plus rings that travel outward from the lens.
  vec2 amb = vec2(sin(vUv.y * 5.0 + uTime * 0.35), cos(vUv.x * 4.0 + uTime * 0.3)) * 1.6;
  float ring = exp(-pow((dist - edge) / (uR * 0.55 + 1.0), 2.0)) * (1.0 - inside);
  vec2 outDir = normalize(d + vec2(0.0001));
  vec2 pw = px + amb + outDir * ring * 7.0 * sin((dist - edge) * 0.045 - uTime * 2.4);

  vec3 base = photo(pw);
  float l = dot(base, vec3(0.299, 0.587, 0.114));
  vec3 duo = mix(vec3(0.016, 0.055, 0.19), vec3(0.74, 0.83, 1.0), smoothstep(0.02, 0.95, l));
  vec3 outside = mix(base, duo, 0.86) * 0.92;
  float halo = smoothstep(edge * 1.45, edge, dist) * (1.0 - inside);
  outside *= 1.0 - 0.32 * halo;

  // Inside: magnified toward the middle, bending harder near the rim, colours split slightly.
  float k = mix(0.58, 1.0, pow(t, 2.6));
  float ca = 0.02 * smoothstep(0.3, 1.0, t);
  vec3 lens;
  lens.r = photo(uMouse + d * k * (1.0 - ca)).r;
  lens.g = photo(uMouse + d * k).g;
  lens.b = photo(uMouse + d * k * (1.0 + ca)).b;
  float ll = dot(lens, vec3(0.299, 0.587, 0.114));
  lens = mix(vec3(ll), lens, 1.2) * 1.05;
  float rim = smoothstep(0.9, 1.0, t);
  lens += rim * vec3(0.55, 0.65, 0.85) * 0.32;
  lens += smoothstep(0.34, 0.0, length(d / edge - vec2(-0.48, -0.52))) * 0.1;

  vec3 col = mix(outside, lens, inside);
  col += (1.0 - smoothstep(0.0, 2.2, abs(dist - edge))) * 0.22 * smoothstep(0.0, 1.0, uR / 30.0);

  // Keep the lower-left readable for the headline, and the top calm for the navigation.
  float g = smoothstep(0.3, 1.0, vUv.y);
  float side = smoothstep(0.85, 0.05, vUv.x) * smoothstep(0.2, 0.95, vUv.y);
  float shade = (0.62 * g * g + 0.3 * side) * mix(1.0, 0.45, inside);
  col *= 1.0 - shade;
  col *= 1.0 - 0.38 * smoothstep(0.24, 0.0, vUv.y);
  col *= 1.0 - 0.22 * smoothstep(0.6, 1.15, length(vUv - 0.5) * 1.3);

  col += (hash(px + fract(uTime) * 91.7) - 0.5) * 0.05;
  col = mix(vec3(0.02, 0.06, 0.17), col, uLoaded);
  outColor = vec4(col, 1.0);
}`;

type Props = {
  src: string;
  alt: string;
  /** Flips to true when the page curtain lifts; the lens then blooms open. */
  ready: boolean;
  /** Which part of a wide photo stays in frame on narrow screens, 0 (left) to 1 (right). */
  focus?: number;
};

export function LensCanvas({ src, alt, ready, focus = 0.5 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bloom = useRef<(() => void) | null>(null);
  const bloomed = useRef(false);
  const [fallback, setFallback] = useState(false);
  const [restored, setRestored] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = getGL(canvas);
    if (!gl) {
      setFallback(true);
      return;
    }
    const unwatch = watchContext(canvas, () => setRestored((n) => n + 1));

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
    gl.uniform1i(program.u("uTex"), 0);

    const S = {
      mx: 0, my: 0, tx: 0, ty: 0, vx: 0, vy: 0,
      reveal: bloomed.current ? 1 : 0,
      press: 0, scroll: 0, loaded: 0,
      init: false, seen: false, lastMove: 0,
    };

    const photo = loadPhoto(gl, src, () => {
      gsap.to(S, { loaded: 1, duration: COARSE ? 0 : 0.9, ease: "power2.out" });
    });

    const dprCap = COARSE ? 1.5 : 2;
    const ro = new ResizeObserver(() => fitCanvas(canvas, dprCap));
    ro.observe(canvas);

    const toCanvas = (e: PointerEvent): [number, number] => {
      const r = canvas.getBoundingClientRect();
      return [((e.clientX - r.left) * canvas.width) / r.width, ((e.clientY - r.top) * canvas.height) / r.height];
    };
    const onMove = (e: PointerEvent) => {
      const [x, y] = toCanvas(e);
      S.tx = x;
      S.ty = y;
      S.seen = true;
      S.lastMove = performance.now();
    };
    const onDown = (e: PointerEvent) => {
      onMove(e);
      gsap.to(S, { press: 1, duration: 0.5, ease: "power3.out" });
    };
    const onUp = () => gsap.to(S, { press: 0, duration: 0.9, ease: "elastic.out(1, 0.6)" });
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });

    const st = ScrollTrigger.create({
      trigger: canvas.parentElement as Element,
      start: "top top",
      end: "bottom top",
      onUpdate: (self) => {
        S.scroll = self.progress;
      },
    });

    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const W = canvas.width;
      const H = canvas.height;
      if (!W || !H) return;
      const t = now / 1000;

      if (!S.init) {
        S.mx = S.tx = W * 0.64;
        S.my = S.ty = H * 0.4;
        S.init = true;
      }
      // With nobody pointing, the lens wanders on its own, so touch screens are never static.
      const idle = !S.seen || now - S.lastMove > 2600;
      if (idle) {
        if (REDUCED) {
          S.tx = W * 0.64;
          S.ty = H * 0.4;
        } else {
          S.tx = W * (0.62 + 0.17 * Math.sin(t * 0.5));
          S.ty = H * (0.4 + 0.13 * Math.sin(t * 0.37 + 1.3));
        }
      }
      const k = 1 - Math.pow(0.002, dt);
      const nx = S.mx + (S.tx - S.mx) * k;
      const ny = S.my + (S.ty - S.my) * k;
      S.vx += (nx - S.mx - S.vx) * 0.25;
      S.vy += (ny - S.my - S.vy) * 0.25;
      S.mx = nx;
      S.my = ny;

      const base = Math.min(W, H) * (COARSE ? 0.27 : 0.21);
      const R = base * S.reveal * (1 + 0.28 * S.press);

      gl.viewport(0, 0, W, H);
      gl.useProgram(program.program);
      gl.bindVertexArray(vao);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, photo.tex);
      gl.uniform2f(program.u("uRes"), W, H);
      gl.uniform2f(program.u("uImg"), photo.w, photo.h);
      gl.uniform2f(program.u("uMouse"), S.mx, S.my);
      gl.uniform2f(program.u("uVel"), S.vx, S.vy);
      gl.uniform1f(program.u("uR"), R);
      gl.uniform1f(program.u("uTime"), REDUCED ? 0 : t);
      gl.uniform1f(program.u("uScroll"), S.scroll);
      gl.uniform1f(program.u("uFocus"), focus);
      gl.uniform1f(program.u("uLoaded"), S.loaded);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      if (COARSE && photo.ready && !canvas.style.opacity) canvas.style.opacity = "1";
    };

    // Only spend GPU time while the hero is actually on screen.
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(canvas);

    bloom.current = () => {
      bloomed.current = true;
      if (REDUCED) S.reveal = 1;
      else gsap.to(S, { reveal: 1, duration: 2.4, ease: "elastic.out(1, 0.7)" });
    };
    if (bloomed.current && !REDUCED) S.reveal = 1;

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      st.kill();
      gsap.killTweensOf(S);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      unwatch();
      bloom.current = null;
      disposePhoto(gl, photo);
      gl.deleteBuffer(buffer);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program.program);
    };
  }, [src, focus, restored]);

  useEffect(() => {
    if (ready) bloom.current?.();
  }, [ready]);

  return (
    <>
      <img
        src={src}
        alt={alt}
        crossOrigin={fallback ? pexelsCors(src) : "anonymous"}
        fetchPriority="high"
        className="absolute inset-0 h-full w-full object-cover pointer-coarse:brightness-50"
        style={{ objectPosition: `${focus * 100}% 50%` }}
      />
      {!fallback && <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full touch-pan-y pointer-coarse:opacity-0 pointer-coarse:transition-opacity" />}
    </>
  );
}
