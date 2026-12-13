"use client";
import { useEffect, useRef, type RefObject } from "react";

/** Values driven from outside (GSAP) and read every frame. 0 → 1. */
export type ParticleControls = { assemble: number; disperse: number };

/* A portrait drawn as light dust — technique from dao's field-points: sample an
   image into N points once, then move them all in one vertex shader per frame.
   Points travel scattered → face (uAssemble), breathe, a few stream off to the
   right like wind (D2), scatter around the pointer with a yellow tint (D11 · A6),
   and blow apart when the section leaves (uDisperse). One draw call. */

const VERT = /* glsl */ `#version 300 es
in vec2 aTarget;   // 0..1 in image space (y down)
in vec3 aRand;
in float aLum;
uniform vec2 uRes;
uniform vec4 uBox;     // portrait box in px: x, y, w, h
uniform float uTime, uAssemble, uDisperse, uSize, uDpr, uPush;
uniform vec2 uPointer;
out float vAlpha;
out float vHeat;

float outCubic(float t) { t = clamp(t, 0.0, 1.0); return 1.0 - pow(1.0 - t, 3.0); }

void main() {
  vec2 target = uBox.xy + aTarget * uBox.zw;
  vec2 centre = uBox.xy + uBox.zw * 0.5;

  // start scattered beyond the screen edges, gather with a per-point delay
  vec2 start = (aRand.xy * 1.6 - 0.3) * uRes;
  float a = outCubic(uAssemble * 1.5 - aRand.z * 0.5);
  // on the way in, pass through a loose cloud around the face (D11 · A3)
  vec2 cloud = target + (aRand.xy - 0.5) * uBox.zw * 0.55;
  vec2 p = mix(mix(start, cloud, smoothstep(0.0, 0.6, a)), target, smoothstep(0.35, 1.0, a));

  // breathing drift
  p += vec2(sin(uTime * 0.6 + aRand.x * 50.0), cos(uTime * 0.5 + aRand.y * 50.0)) * (0.6 + aRand.z) * 1.1;

  // wind: ~12% of points stream right off the shoulders and head (D2)
  float wind = step(0.88, aRand.z) * step(0.25, aTarget.x);
  float t = fract(uTime * 0.035 * (0.6 + aRand.x) + aRand.y);
  p += wind * a * vec2(t * t * uRes.x * 0.32, -t * 46.0);
  float windFade = 1.0 - wind * smoothstep(0.25, 1.0, t);

  // leaving: blow outward and up
  float d = outCubic(uDisperse);
  p += (normalize(target - centre + 0.001) * uRes.y * 0.7 * (0.3 + aRand.z) + vec2(uRes.x * 0.12, -uRes.y * 0.25)) * d;

  // pointer pushes points aside
  vec2 off = p - uPointer;
  float L = length(off);
  float f = uPush * pow(max(0.0, 1.0 - L / 150.0), 2.0);
  p += (off / max(L, 0.001)) * f * 56.0;

  vHeat = f;
  vAlpha = aLum * mix(0.08, 1.0, a) * windFade * (1.0 - smoothstep(0.35, 1.0, uDisperse));
  gl_Position = vec4((p / uRes * 2.0 - 1.0) * vec2(1.0, -1.0), 0.0, 1.0);
  gl_PointSize = uSize * (0.55 + aLum * 0.9) * (1.0 + f * 0.8) * uDpr;
}`;

const FRAG = /* glsl */ `#version 300 es
precision mediump float;
in float vAlpha;
in float vHeat;
out vec4 o;
void main() {
  float r = length(gl_PointCoord - 0.5);
  float soft = smoothstep(0.5, 0.15, r);
  vec3 bone = vec3(0.929, 0.918, 0.894);   // #EDEAE4
  vec3 yellow = vec3(0.949, 1.0, 0.239);   // #F2FF3D
  o = vec4(mix(bone, yellow, clamp(vHeat * 1.6, 0.0, 1.0)) * soft * vAlpha, 1.0);
}`;

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
  return s;
}

/** Sample the portrait into point data. Brighter pixels are kept more often. */
async function sample(src: string, count: number) {
  const img = new Image();
  img.src = src;
  await img.decode();
  const w = 420;
  const h = Math.round((w * img.naturalHeight) / img.naturalWidth);
  const c = new OffscreenCanvas(w, h);
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, w, h);
  const px = ctx.getImageData(0, 0, w, h).data;
  const lum = new Float32Array(w * h);
  let total = 0;
  for (let i = 0; i < w * h; i++) total += lum[i] = px[i * 4] / 255;
  const target = new Float32Array(count * 2);
  const rand = new Float32Array(count * 3);
  const bright = new Float32Array(count);
  const keep = count / total; // expected kept per unit luminance
  let n = 0;
  for (let pass = 0; n < count && pass < 6; pass++)
    for (let i = 0; i < w * h && n < count; i++) {
      if (lum[i] < 0.12 || Math.random() > lum[i] * keep) continue;
      target[n * 2] = ((i % w) + Math.random()) / w;
      target[n * 2 + 1] = (Math.floor(i / w) + Math.random()) / h;
      rand.set([Math.random(), Math.random(), Math.random()], n * 3);
      bright[n] = Math.min(1, 0.35 + lum[i]);
      n++;
    }
  return { target, rand, bright, n, aspect: img.naturalWidth / img.naturalHeight };
}

export function ParticleField({
  src,
  controls,
  layout,
  className,
}: {
  src: string;
  controls: RefObject<ParticleControls>;
  /** where the portrait sits, from the canvas size */
  layout: (w: number, h: number, aspect: number) => [x: number, y: number, w: number, h: number];
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const still = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const cv = canvas.current!;
    let unplace = () => {};
    // still portrait placed exactly where the particles would be (same layout fn)
    const fallback = () => {
      cv.dataset.fallback = "true";
      const im = still.current!;
      const place = () => {
        const r = cv.getBoundingClientRect();
        const [x, y, w, h] = layout(r.width, r.height, im.naturalWidth / im.naturalHeight || 1);
        Object.assign(im.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px`, display: "block" });
      };
      if (im.complete) place();
      else im.onload = place;
      addEventListener("resize", place);
      unplace = () => removeEventListener("resize", place);
    };

    const gl = cv.getContext("webgl2", { antialias: false, alpha: true, premultipliedAlpha: true });
    if (!gl || gl.isContextLost()) {
      fallback();
      return unplace;
    }
    // software GL (no GPU: SwiftShader/llvmpipe) renders every frame on the CPU — janky, so use the still
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = String(gl.getParameter(dbg ? dbg.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    if (/swiftshader|llvmpipe|software/i.test(renderer) && !location.search.includes("particles=on")) {
      fallback();
      return unplace;
    }
    let raf = 0;
    let alive = true;
    let visible = true;
    const ptr = { x: -9999, y: -9999, tx: -9999, ty: -9999, push: 0, on: 0 };

    const prog = gl.createProgram()!;
    try {
      gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
    } catch (e) {
      console.warn("ParticleField: falling back to still portrait", e);
      fallback();
      return unplace;
    }
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const U = (n: string) => gl.getUniformLocation(prog, n);
    const uRes = U("uRes"), uBox = U("uBox"), uTime = U("uTime"), uAssemble = U("uAssemble");
    const uDisperse = U("uDisperse"), uSize = U("uSize"), uDpr = U("uDpr"), uPush = U("uPush"), uPointer = U("uPointer");

    const small = matchMedia("(max-width: 767px)").matches;
    const dpr = Math.min(devicePixelRatio, 1.75);
    let count = 0;
    let aspect = 0.8;

    // start once the browser is idle so first paint and hydration aren't competing with setup
    const idle = (fn: () => void) => ("requestIdleCallback" in window ? requestIdleCallback(fn, { timeout: 1200 }) : setTimeout(fn, 200));
    idle(() => sample(src, small ? 18000 : 52000).then((d) => {
      if (!alive) return;
      count = d.n;
      aspect = d.aspect;
      const buf = (data: Float32Array, name: string, size: number) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(prog, name);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
      };
      gl.bindVertexArray(gl.createVertexArray());
      buf(d.target, "aTarget", 2);
      buf(d.rand, "aRand", 3);
      buf(d.bright, "aLum", 1);
      cv.dataset.ready = "true";
      loop();
    }));

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE); // additive: overlapping points glow

    const resize = () => {
      const { width, height } = cv.getBoundingClientRect();
      cv.width = Math.round(width * dpr);
      cv.height = Math.round(height * dpr);
      gl.viewport(0, 0, cv.width, cv.height);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);

    const t0 = performance.now();
    const loop = () => {
      raf = 0;
      if (!alive || !visible || !count) return;
      const { width: w, height: h } = cv.getBoundingClientRect();
      // spring-ish pointer follow (dao: lens follows on the same frame, the mass lags)
      ptr.x += (ptr.tx - ptr.x) * 0.18;
      ptr.y += (ptr.ty - ptr.y) * 0.18;
      ptr.push += (ptr.on - ptr.push) * 0.08;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uRes, w, h);
      gl.uniform4f(uBox, ...layout(w, h, aspect));
      gl.uniform1f(uTime, (performance.now() - t0) / 1000);
      gl.uniform1f(uAssemble, controls.current.assemble);
      gl.uniform1f(uDisperse, controls.current.disperse);
      gl.uniform1f(uSize, small ? 1.5 : 1.8);
      gl.uniform1f(uDpr, dpr);
      gl.uniform1f(uPush, ptr.push);
      gl.uniform2f(uPointer, ptr.x, ptr.y);
      gl.drawArrays(gl.POINTS, 0, count);
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      ptr.tx = e.clientX - r.left;
      ptr.ty = e.clientY - r.top;
      if (ptr.x < -1000) {
        ptr.x = ptr.tx;
        ptr.y = ptr.ty;
      }
      // touch: only while the finger is down (dao phone: a held finger)
      ptr.on = e.pointerType === "mouse" || e.buttons ? 1 : 0;
    };
    const onLeave = () => (ptr.on = 0);
    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("pointerdown", onMove, { passive: true });
    addEventListener("pointerup", onLeave);
    document.documentElement.addEventListener("pointerleave", onLeave);

    // sleep when off-screen or the tab is hidden
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting && !document.hidden;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    });
    io.observe(cv);
    const onVis = () => {
      visible = !document.hidden;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      unplace();
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerdown", onMove);
      removeEventListener("pointerup", onLeave);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVis);
      gl.deleteProgram(prog);
    };
  }, [src, controls, layout]);

  return (
    <>
      <canvas ref={canvas} aria-hidden="true" className={className} />
      {/* eslint-disable-next-line @next/next/no-img-element -- decorative fallback, positioned by the layout fn */}
      <img ref={still} src={src} alt="" aria-hidden="true" className="pointer-events-none absolute -z-10 hidden object-contain mix-blend-screen" />
    </>
  );
}
