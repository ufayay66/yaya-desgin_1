import { useEffect, useRef, useState } from 'react';
import { Renderer, Program, Mesh, Triangle, Texture, type OGLRenderingContext } from 'ogl';

interface WarpMarqueeProps {
  text?: string;
  sup?: string;
  color?: string;
  hoverColor?: string;
  reversed?: boolean;
  onToggleReverse?: () => void;
  className?: string;
}

const RIPPLE_LIFE = 1.6;
const MAX_CLICKS = 4;

const vertex = `#version 300 es
in vec2 position;
in vec2 uv;
out vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const fragment = `#version 300 es
precision highp float;

uniform sampler2D uTextTexture;
uniform vec2 uResolution;
uniform vec2 uPointer;
uniform float uPointerActive;
uniform float uTime;
uniform float uScrollX;
uniform float uTileRatio;
uniform float uWarpStrength;
uniform float uWarpScale;
uniform float uSpeed;
uniform float uPointerInfluence;
uniform float uPointerStrength;
uniform float uRefraction;
uniform float uChromatic;
uniform float uRipple;
uniform float uMotion;
uniform float uHoverMix;
uniform vec4 uClicks[4];

in vec2 vUv;
out vec4 fragColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < 4; i++) {
    value += amplitude * noise(p);
    p *= 2.02;
    amplitude *= 0.5;
  }
  return value;
}

vec4 sampleMarquee(vec2 uv) {
  if (uv.y < 0.0 || uv.y > 1.0) {
    return vec4(0.0);
  }
  float tiledX = fract(uv.x * uTileRatio + uScrollX);
  return texture(uTextTexture, vec2(tiledX, uv.y));
}

void main() {
  vec2 uv = vUv;
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  float time = uTime * uSpeed;
  float scale = max(uWarpScale, 0.001);
  vec2 drift = vec2(time * 0.055, -time * 0.045);
  float n1 = fbm(uv * scale * 3.1 + drift);
  float n2 = fbm((uv + 19.17) * scale * 3.4 - drift.yx);
  vec2 ambient = (vec2(n1, n2) - 0.5) * (uWarpStrength * 0.045 * uMotion);

  vec2 pointerDelta = uv - uPointer;
  vec2 aspectDelta = vec2(pointerDelta.x * aspect, pointerDelta.y);
  float dist = length(aspectDelta);
  float radius = max(uPointerInfluence, 0.001);
  float t = clamp(dist / radius, 0.0, 1.0);
  float lens = smoothstep(radius, 0.0, dist) * uPointerActive;
  float bulge = t * (1.0 - t) * (1.0 - t) * 6.75 * uPointerActive;
  vec2 dir = dist > 0.0001 ? vec2(aspectDelta.x / aspect, aspectDelta.y) / dist : vec2(0.0);

  float rippleWave = sin(dist * 28.0 - time * 4.2) * 0.5 + 0.5;
  float rippleRing = (rippleWave - 0.5) * uRipple;
  vec2 pointerWarp = dir * rippleRing * bulge * uPointerStrength * 0.016;
  pointerWarp -= dir * bulge * uPointerStrength * 0.045;

  vec2 shock = vec2(0.0);
  float shockLight = 0.0;
  for (int i = 0; i < 4; i++) {
    vec4 click = uClicks[i];
    if (click.w <= 0.0) continue;
    vec2 clickDelta = uv - click.xy;
    vec2 clickAspect = vec2(clickDelta.x * aspect, clickDelta.y);
    float clickDist = length(clickAspect);
    float age = click.z;
    float offset = (clickDist - age * 0.9) / (0.06 + age * 0.06);
    float fade = 1.0 - smoothstep(0.0, 1.6, age);
    float energy = exp(-offset * offset) * fade * smoothstep(0.0, 0.08, age) * click.w;
    vec2 clickDir = clickDist > 0.0001 ? vec2(clickAspect.x / aspect, clickAspect.y) / clickDist : vec2(0.0);
    shock -= clickDir * offset * energy * 0.09;
    shockLight += energy;
  }

  vec2 bend = pointerWarp + shock;
  vec2 rest = uv + ambient;
  vec2 splitDir = ambient + bend;
  float splitLen = length(splitDir);
  splitDir = splitLen > 0.00001 ? splitDir / splitLen : vec2(0.7071, 0.7071);
  vec2 split = splitDir * uRefraction * 0.16 * (0.35 + lens * 1.65);
  float dispersion = uChromatic * 0.5;

  vec3 ink = vec3(0.0);
  vec3 cover = vec3(0.0);
  vec3 weight = vec3(0.0);
  for (int i = 0; i < 7; i++) {
    float k = 1.0 - float(i) / 3.0;
    vec4 tap = sampleMarquee(rest + bend * (1.0 + dispersion * k) + split * k);
    vec3 band = vec3(max(k, 0.0), 1.0 - abs(k), max(-k, 0.0));
    ink += tap.rgb * band;
    cover += tap.a * band;
    weight += band;
  }

  ink /= weight;
  cover /= weight;
  float a = max(max(cover.r, cover.g), cover.b);
  vec3 baseColor = ink * mix(0.84, 1.0, uHoverMix);
  vec3 color = min(baseColor + (lens * 0.18 + shockLight * 0.14) * cover.g, vec3(a));
  fragColor = vec4(color, a);
}`;

function measureTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  letterSpacing: number,
): number {
  const chars = Array.from(text);
  const base = chars.reduce((acc, ch) => acc + ctx.measureText(ch).width, 0);
  return base + Math.max(0, chars.length - 1) * letterSpacing;
}

function drawTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  startX: number,
  y: number,
  letterSpacing: number,
): number {
  const chars = Array.from(text);
  let cursor = startX;
  chars.forEach((ch, idx) => {
    ctx.fillText(ch, cursor, y);
    cursor += ctx.measureText(ch).width + (idx === chars.length - 1 ? 0 : letterSpacing);
  });
  return cursor;
}

export default function WarpMarquee({
  text = 'Yaya Design',
  sup = '®',
  color = '#CFD8FE',
  reversed = false,
  onToggleReverse,
  className = '',
}: WarpMarqueeProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reversedRef = useRef(reversed);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    reversedRef.current = reversed;
  }, [reversed]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window === 'undefined') return undefined;

    let renderer: Renderer;
    let gl: OGLRenderingContext;
    let program: Program;
    let geometry: Triangle;
    let mesh: Mesh;
    let texture: Texture;
    let resizeObserver: ResizeObserver | null = null;
    let intersectionObserver: IntersectionObserver | null = null;
    let raf = 0;
    let disposed = false;
    let contextLost = false;
    let visible = true;
    let pageVisible = !document.hidden;
    let reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let rasterVersion = 0;
    let lastFrame = 0;
    let scrollX = 0;
    let hoverMix = 0;
    let scrollSpeedScale = 1;

    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, active: 0, activeTarget: 0 };
    const clicks = Array.from({ length: MAX_CLICKS }, () => [0.5, 0.5, 0, 0]);
    let clickSlot = 0;
    const startTime = performance.now();

    try {
      renderer = new Renderer({
        webgl: 2,
        alpha: true,
        premultipliedAlpha: true,
        antialias: true,
        dpr: Math.min(window.devicePixelRatio || 1, 2),
      });
      gl = renderer.gl;
    } catch {
      setFailed(true);
      return undefined;
    }

    gl.clearColor(0, 0, 0, 0);
    const canvas = gl.canvas;
    canvas.style.position = 'absolute';
    canvas.style.inset = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.setAttribute('aria-hidden', 'true');
    container.appendChild(canvas);

    texture = new Texture(gl, {
      generateMipmaps: false,
      premultiplyAlpha: true,
      minFilter: gl.LINEAR,
      magFilter: gl.LINEAR,
      wrapS: gl.REPEAT,
      wrapT: gl.CLAMP_TO_EDGE,
    });

    geometry = new Triangle(gl);
    program = new Program(gl, {
      vertex,
      fragment,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uTextTexture: { value: texture },
        uResolution: { value: new Float32Array([1, 1]) },
        uPointer: { value: new Float32Array([0.5, 0.5]) },
        uPointerActive: { value: 0 },
        uTime: { value: 0 },
        uScrollX: { value: 0 },
        uTileRatio: { value: 1.5 },
        uWarpStrength: { value: 0.04 },
        uWarpScale: { value: 1.7 },
        uSpeed: { value: 0.65 },
        uPointerInfluence: { value: 0.85 },
        uPointerStrength: { value: 1.15 },
        uRefraction: { value: 0.048 },
        uChromatic: { value: 0.95 },
        uRipple: { value: 1 },
        uMotion: { value: reduceMotion ? 0 : 1 },
        uHoverMix: { value: 0 },
        uClicks: { value: clicks },
      },
    });

    mesh = new Mesh(gl, { geometry, program });

    const renderOnce = () => {
      if (disposed || contextLost) return;
      renderer.render({ scene: mesh });
    };

    const rasterize = async () => {
      const version = ++rasterVersion;
      if (document.fonts?.load) {
        try {
          await document.fonts.load('700 120px "Montserrat"');
        } catch (err) {
          void err;
        }
      }
      if (document.fonts?.ready) {
        try {
          await document.fonts.ready;
        } catch (err) {
          void err;
        }
      }
      if (disposed || contextLost || version !== rasterVersion) return;

      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const fontSizePx = Math.min(
        Math.max(rect.width * 0.125, 64),
        rect.height * 0.66,
        192,
      );
      const letterSpacing = -fontSizePx * 0.035;
      const supSizePx = Math.max(16, fontSizePx * 0.18);
      const trailingGap = fontSizePx * 0.58;

      const measureCanvas = document.createElement('canvas');
      const mCtx = measureCanvas.getContext('2d');
      if (!mCtx) return;

      mCtx.font = `700 ${fontSizePx}px "Montserrat", "Noto Sans SC", system-ui, sans-serif`;
      const mainWidth = measureTrackedText(mCtx, text, letterSpacing);

      mCtx.font = `500 ${supSizePx}px "JetBrains Mono", monospace`;
      const supWidth = sup ? mCtx.measureText(sup).width + fontSizePx * 0.05 : 0;

      const tileWidth = Math.max(200, Math.ceil(mainWidth + supWidth + trailingGap));
      const tileHeight = Math.ceil(rect.height);

      const tileCanvas = document.createElement('canvas');
      tileCanvas.width = Math.max(1, Math.floor(tileWidth * dpr));
      tileCanvas.height = Math.max(1, Math.floor(tileHeight * dpr));
      const ctx = tileCanvas.getContext('2d');
      if (!ctx) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, tileWidth, tileHeight);
      ctx.fillStyle = color;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      ctx.font = `700 ${fontSizePx}px "Montserrat", "Noto Sans SC", system-ui, sans-serif`;
      const startX = trailingGap * 0.35;
      const centerY = tileHeight * 0.52;
      const endX = drawTrackedText(ctx, text, startX, centerY, letterSpacing);

      if (sup) {
        ctx.font = `500 ${supSizePx}px "JetBrains Mono", monospace`;
        ctx.fillText(sup, endX + fontSizePx * 0.04, centerY - fontSizePx * 0.31);
      }

      texture.image = tileCanvas;
      texture.needsUpdate = true;
      program.uniforms.uTileRatio.value = rect.width / tileWidth;
      renderOnce();
    };

    const resize = () => {
      if (disposed || contextLost) return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      renderer.dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setSize(rect.width, rect.height);
      program.uniforms.uResolution.value[0] = gl.drawingBufferWidth;
      program.uniforms.uResolution.value[1] = gl.drawingBufferHeight;
      renderOnce();
      rasterize();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointer.tx = (event.clientX - rect.left) / rect.width;
      pointer.ty = 1 - (event.clientY - rect.top) / rect.height;
      pointer.activeTarget = 1;
    };

    const onPointerLeave = () => {
      pointer.activeTarget = 0;
    };

    const onPointerDown = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const click = clicks[clickSlot];
      clickSlot = (clickSlot + 1) % clicks.length;
      click[0] = (event.clientX - rect.left) / rect.width;
      click[1] = 1 - (event.clientY - rect.top) / rect.height;
      click[2] = 0;
      click[3] = reduceMotion ? 0.35 : 1;
    };

    const onContextLost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      setFailed(true);
    };

    const onVisibility = () => {
      pageVisible = !document.hidden;
      if (pageVisible && visible && !raf) raf = requestAnimationFrame(loop);
      if (!pageVisible && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const mediaQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const onReducedMotion = (event: MediaQueryListEvent) => {
      reduceMotion = event.matches;
      program.uniforms.uMotion.value = reduceMotion ? 0 : 1;
      renderOnce();
    };

    const loop = (now: number) => {
      if (disposed || contextLost) return;
      const elapsed = (now - startTime) * 0.001;
      const delta = lastFrame ? Math.min(now - lastFrame, 50) : 16;
      lastFrame = now;

      const engaged = pointer.activeTarget > 0;
      const idleDrift = 0.06;
      const idleX = 0.5 + Math.sin(elapsed * 0.33) * (0.08 + idleDrift * 0.2);
      const idleY = 0.5 + Math.cos(elapsed * 0.27) * (0.06 + idleDrift * 0.2);
      const follow = 1 - Math.exp(-delta / (engaged ? 75 : 420));

      pointer.x += ((engaged ? pointer.tx : idleX) - pointer.x) * follow;
      pointer.y += ((engaged ? pointer.ty : idleY) - pointer.y) * follow;
      pointer.active +=
        ((engaged ? 1 : idleDrift) - pointer.active) *
        (1 - Math.exp(-delta / (engaged ? 140 : 280)));

      hoverMix += ((engaged ? 1 : 0) - hoverMix) * (1 - Math.exp(-delta / 180));

      // Smoothly pause marquee scroll on hover, resume when pointer leaves
      const targetSpeedScale = engaged || reduceMotion ? 0 : 1;
      scrollSpeedScale +=
        (targetSpeedScale - scrollSpeedScale) * (1 - Math.exp(-delta / 160));

      const dir = reversedRef.current ? -1 : 1;
      scrollX = (scrollX + (delta / 1000) * 0.14 * dir * scrollSpeedScale) % 1;
      if (scrollX < 0) scrollX += 1;

      clicks.forEach((click) => {
        if (click[3] <= 0) return;
        click[2] += delta / 1000;
        if (click[2] > RIPPLE_LIFE) click[3] = 0;
      });

      program.uniforms.uPointer.value[0] = pointer.x;
      program.uniforms.uPointer.value[1] = pointer.y;
      program.uniforms.uPointerActive.value = reduceMotion
        ? pointer.active * 0.35
        : pointer.active;
      program.uniforms.uTime.value = reduceMotion ? 0 : elapsed;
      program.uniforms.uScrollX.value = scrollX;
      program.uniforms.uHoverMix.value = hoverMix;

      renderOnce();
      raf = requestAnimationFrame(loop);
    };

    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    intersectionObserver = new IntersectionObserver(
      ([entry]: IntersectionObserverEntry[]) => {
        visible = entry.isIntersecting;
        if (visible && pageVisible && !raf) raf = requestAnimationFrame(loop);
        if (!visible && raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { threshold: 0 },
    );
    intersectionObserver.observe(container);

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('webglcontextlost', onContextLost, false);
    document.addEventListener('visibilitychange', onVisibility);
    mediaQuery?.addEventListener('change', onReducedMotion);

    resize();
    raf = requestAnimationFrame(loop);

    return () => {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      document.removeEventListener('visibilitychange', onVisibility);
      mediaQuery?.removeEventListener('change', onReducedMotion);
      if (!contextLost) {
        try {
          if (texture?.texture) gl.deleteTexture(texture.texture);
          geometry?.remove?.();
          program?.remove?.();
          gl.getExtension('WEBGL_lose_context')?.loseContext();
        } catch (err) {
          void err;
        }
      }
      if (canvas.parentNode === container) container.removeChild(canvas);
    };
  }, [text, sup, color]);

  return (
    <div
      ref={containerRef}
      role="button"
      tabIndex={0}
      aria-label={`${text} 滚动品牌标识，悬停暂停并触发玻璃折射交互，点击可切换滚动方向`}
      onClick={onToggleReverse}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onToggleReverse?.();
        }
      }}
      className={`group relative w-full overflow-hidden select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#CFD8FE] ${className}`.trim()}
    >
      {failed && (
        <div
          className={`${
            reversed ? 'animate-marquee-reverse' : 'animate-marquee'
          } items-baseline py-10 sm:py-14`}
        >
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <div
              key={index}
              className="inline-flex items-start shrink-0 pr-12 sm:pr-20 text-[#B8C0D9]/85 group-hover:text-[#CFD8FE] transition-colors duration-300"
            >
              <span className="font-[family-name:var(--font-brand)] text-[clamp(4.5rem,13.5vw,12rem)] font-bold tracking-[-0.035em] leading-[0.88] whitespace-nowrap">
                {text}
              </span>
              {sup && (
                <span className="font-mono text-[clamp(1.1rem,2.4vw,2.1rem)] font-medium ml-1.5 mt-1 leading-none opacity-80">
                  {sup}
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
