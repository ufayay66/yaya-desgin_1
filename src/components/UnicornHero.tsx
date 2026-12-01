import { useEffect, useRef, useState } from 'react';
import { HERO_GALLERY_ITEMS, PORTFOLIO_PROJECTS, type ProjectItem } from '../data/portfolioData';
import WarpText from './WarpText';

interface UnicornHeroProps {
  onSelectProject?: (project: ProjectItem) => void;
}

const VERTEX_SHADER = `#version 300 es
in vec2 aPosition;
out vec2 vTextureCoord;
void main() {
  vTextureCoord = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const GALLERY_FRAGMENT_SHADER = `#version 300 es
precision highp float;
in vec2 vTextureCoord;
out vec4 fragColor;

uniform sampler2D uTex0;
uniform sampler2D uTex1;
uniform sampler2D uTex2;
uniform sampler2D uTex3;
uniform sampler2D uTex4;
uniform sampler2D uTex5;
uniform vec2 uResolution;
uniform vec2 uMousePos;
uniform float uScroll;

float getAspect(sampler2D s) {
  vec2 size = vec2(textureSize(s, 0));
  return (size.x > 0.0 && size.y > 0.0) ? size.x / size.y : 1.3333;
}

void main() {
  vec2 uv = vTextureCoord;
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  // Exact reference gallery geometry (31% height, positioned in lower-middle band)
  float galleryH = 0.31;
  float gap = 0.012;
  float centerY = -0.193;
  p.y -= centerY;

  float a[6];
  a[0] = getAspect(uTex0);
  a[1] = getAspect(uTex1);
  a[2] = getAspect(uTex2);
  a[3] = getAspect(uTex3);
  a[4] = getAspect(uTex4);
  a[5] = getAspect(uTex5);

  float w[6];
  float totalW = 0.0;
  for (int i = 0; i < 6; i++) {
    w[i] = a[i] * galleryH;
    totalW += w[i] + gap;
  }

  float scrollX = uScroll + (uMousePos.x - 0.5) * 0.18;
  float worldX = mod(p.x + scrollX, totalW);
  if (worldX < 0.0) worldX += totalW;

  vec3 outRGB = vec3(0.0);
  float cumulativeX = 0.0;

  for (int i = 0; i < 6; i++) {
    float itemW = w[i];
    float centerX = cumulativeX + itemW * 0.5;
    vec2 cardP = vec2(worldX - centerX, p.y);
    if (cardP.x > totalW * 0.5) cardP.x -= totalW;
    if (cardP.x < -totalW * 0.5) cardP.x += totalW;

    vec2 halfSize = vec2(itemW, galleryH) * 0.5;
    vec2 q = abs(cardP) - halfSize;
    float d = max(q.x, q.y);

    if (d < 0.01) {
      vec2 cardUV = cardP / vec2(itemW, galleryH) + 0.5;
      vec4 texColor = vec4(0.0);
      if (i == 0) texColor = texture(uTex0, cardUV);
      else if (i == 1) texColor = texture(uTex1, cardUV);
      else if (i == 2) texColor = texture(uTex2, cardUV);
      else if (i == 3) texColor = texture(uTex3, cardUV);
      else if (i == 4) texColor = texture(uTex4, cardUV);
      else if (i == 5) texColor = texture(uTex5, cardUV);

      float mask = 1.0 - smoothstep(-0.0015, 0.0015, d);
      outRGB = mix(outRGB, texColor.rgb, mask);
    }

    cumulativeX += itemW + gap;
  }

  fragColor = vec4(outRGB, 1.0);
}
`;

const STRETCH_FRAGMENT_SHADER = `#version 300 es
precision highp float;
in vec2 vTextureCoord;
out vec4 fragColor;

uniform sampler2D uGalleryTex;
uniform vec2 uResolution;

float easeCubic(float t) {
  float clamped = clamp(t, 0.0, 1.0);
  return clamped < 0.5
    ? 4.0 * clamped * clamped * clamped
    : (clamped - 1.0) * (2.0 * clamped - 2.0) * (2.0 * clamped - 2.0) + 1.0;
}

vec3 chromaticAberration(sampler2D tex, vec2 uv, vec2 baseUV, float amount) {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 dir = baseUV - 0.5;
  float len = length(dir);
  vec2 normDir = len > 0.0001 ? dir / len : vec2(0.0);
  vec2 offset = normDir * amount / vec2(aspect, 1.0);
  float r = texture(tex, clamp(uv - offset, 0.0, 1.0)).r;
  float g = texture(tex, clamp(uv, 0.0, 1.0)).g;
  float b = texture(tex, clamp(uv + offset, 0.0, 1.0)).b;
  return vec3(r, g, b);
}

vec2 distortUV(vec2 uv) {
  // Exact symmetric concave stretch lens: pos.y = 0.202 near bottom of gallery
  // causes both left and right edges to flare symmetrically upward and outward.
  float stretchY = 4.6;
  vec2 pos = vec2(0.5, 0.195);
  vec2 offset = uv - pos;

  float stretchIntensity = abs(offset.x);
  float easedIntensity = easeCubic(stretchIntensity);

  vec2 stretchedOffset = offset;
  stretchedOffset.y = offset.y / (1.0 + stretchY * easedIntensity * easedIntensity);

  return pos + stretchedOffset;
}

void main() {
  vec2 uv = vTextureCoord;
  vec2 st = distortUV(uv);
  float aberrationAmount = length(st - uv) * 0.05 * 1.55;
  vec3 color = chromaticAberration(uGalleryTex, st, uv, aberrationAmount);
  fragColor = vec4(color, 1.0);
}
`;

function compileShader(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl: WebGL2RenderingContext, vsSource: string, fsSource: string) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSource);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSource);
  if (!vs || !fs) return null;
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.bindAttribLocation(program, 0, 'aPosition');
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

export default function UnicornHero({ onSelectProject }: UnicornHeroProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [webglReady, setWebglReady] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('ufayay@gmail.com');
    } catch {
      // Clipboard fallback ignored gracefully
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 1800);
  };

  const interactionRef = useRef({
    mouseX: 0.5,
    mouseY: 0.5,
    targetMouseX: 0.5,
    targetMouseY: 0.5,
    mouseActive: 0,
    targetMouseActive: 0,
    scrollOffset: 0,
    velocity: 0,
    dragging: false,
    dragStartX: 0,
    dragTotalDist: 0,
    lastPointerX: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: true,
      powerPreference: 'high-performance',
    });

    if (!gl) {
      setWebglReady(false);
      return;
    }

    const galleryProgram = createProgram(gl, VERTEX_SHADER, GALLERY_FRAGMENT_SHADER);
    const stretchProgram = createProgram(gl, VERTEX_SHADER, STRETCH_FRAGMENT_SHADER);
    if (!galleryProgram || !stretchProgram) {
      setWebglReady(false);
      return;
    }

    // Fullscreen quad VAO
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );

    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    // Offscreen framebuffer for pass 1 -> pass 2
    const fbo = gl.createFramebuffer();
    const fboTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, fboTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width * dpr));
      const height = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.bindTexture(gl.TEXTURE_2D, fboTex);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          width,
          height,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          null,
        );
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fboTex, 0);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }
    };

    resize();
    window.addEventListener('resize', resize);

    // Load the 6 gallery textures cleanly without watermark
    const textures: WebGLTexture[] = [];
    let cancelled = false;

    HERO_GALLERY_ITEMS.forEach((item, idx) => {
      const tex = gl.createTexture();
      if (!tex) return;
      textures[idx] = tex;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        1,
        1,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array([12, 13, 18, 255]),
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (cancelled) return;
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        setWebglReady(true);
      };
      img.src = item.src;
    });

    // Uniform locations
    const gTexLocs = [0, 1, 2, 3, 4, 5].map((i) =>
      gl.getUniformLocation(galleryProgram, `uTex${i}`),
    );
    const gResLoc = gl.getUniformLocation(galleryProgram, 'uResolution');
    const gMouseLoc = gl.getUniformLocation(galleryProgram, 'uMousePos');
    const gScrollLoc = gl.getUniformLocation(galleryProgram, 'uScroll');

    const sTexLoc = gl.getUniformLocation(stretchProgram, 'uGalleryTex');
    const sResLoc = gl.getUniformLocation(stretchProgram, 'uResolution');

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lastTime = performance.now();
    let rafId = 0;

    const render = (now: number) => {
      if (cancelled) return;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const state = interactionRef.current;
      state.mouseX += (state.targetMouseX - state.mouseX) * 0.08;
      state.mouseY += (state.targetMouseY - state.mouseY) * 0.08;
      state.mouseActive += (state.targetMouseActive - state.mouseActive) * 0.06;

      if (!prefersReducedMotion && !state.dragging) {
        state.scrollOffset += dt * 0.075;
      }
      if (!state.dragging) {
        state.scrollOffset += state.velocity;
        state.velocity *= 0.92;
      }

      resize();
      const w = canvas.width;
      const h = canvas.height;

      // Pass 1: Render crisp Rolling Image Gallery to FBO
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.viewport(0, 0, w, h);
      gl.useProgram(galleryProgram);
      gl.bindVertexArray(vao);

      for (let i = 0; i < 6; i++) {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, textures[i] || null);
        gl.uniform1i(gTexLocs[i], i);
      }
      gl.uniform2f(gResLoc, w, h);
      gl.uniform2f(gMouseLoc, state.mouseX, state.mouseY);
      gl.uniform1f(gScrollLoc, state.scrollOffset);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      // Pass 2: Apply symmetric concave Stretch & Chromatic Aberration lens to screen
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, w, h);
      gl.useProgram(stretchProgram);
      gl.bindVertexArray(vao);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, fboTex);
      gl.uniform1i(sTexLoc, 0);
      gl.uniform2f(sResLoc, w, h);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      textures.forEach((t) => gl.deleteTexture(t));
      gl.deleteTexture(fboTex);
      gl.deleteFramebuffer(fbo);
      gl.deleteBuffer(vbo);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(galleryProgram);
      gl.deleteProgram(stretchProgram);
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(rect.width, 1);
    const ny = (e.clientY - rect.top) / Math.max(rect.height, 1);
    const state = interactionRef.current;

    state.targetMouseX = Math.max(0, Math.min(1, nx));
    state.targetMouseY = Math.max(0, Math.min(1, ny));
    state.targetMouseActive = 1;

    if (state.dragging) {
      const dx = (e.clientX - state.lastPointerX) / Math.max(rect.height, 1);
      state.scrollOffset -= dx * 1.1;
      state.velocity = -dx * 0.45;
      state.dragTotalDist += Math.abs(e.clientX - state.lastPointerX);
      state.lastPointerX = e.clientX;
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('a, button, [data-warp-text]')) return;
    const state = interactionRef.current;
    state.dragging = true;
    state.dragStartX = e.clientX;
    state.dragTotalDist = 0;
    state.lastPointerX = e.clientX;
    setIsDragging(true);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('a, button, [data-warp-text]')) {
      interactionRef.current.dragging = false;
      setIsDragging(false);
      return;
    }
    const state = interactionRef.current;
    const wasClick = state.dragging && state.dragTotalDist < 6;
    state.dragging = false;
    setIsDragging(false);

    if (wasClick && onSelectProject) {
      const slideIdx = Math.abs(Math.floor(state.scrollOffset * 2.2)) % HERO_GALLERY_ITEMS.length;
      const slide = HERO_GALLERY_ITEMS[slideIdx];
      const match = PORTFOLIO_PROJECTS.find((p) => p.id === slide.projectId);
      if (match) {
        onSelectProject(match);
      }
    }
  };

  const handlePointerLeave = () => {
    const state = interactionRef.current;
    state.dragging = false;
    state.targetMouseActive = 0;
    setIsDragging(false);
  };

  return (
    <section
      id="top"
      aria-label="Yaya Design 交互式滚动影像画廊"
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      className={`relative w-full h-screen min-h-[760px] max-h-[980px] bg-black overflow-hidden border-b border-[#CFD8FE]/10 select-none ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      {/* Fallback static ribbon if WebGL2 is unavailable */}
      <div
        aria-hidden={webglReady}
        className={`absolute inset-0 flex flex-col justify-center items-center transition-opacity duration-500 pointer-events-none ${
          webglReady ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="w-full max-w-[1440px] px-6 sm:px-12 lg:px-20 xl:px-28 pt-24 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {HERO_GALLERY_ITEMS.map((item) => (
            <div
              key={item.title}
              className="aspect-[4/3] rounded-lg overflow-hidden border border-[#CFD8FE]/12 bg-[#0C0D12]"
            >
              <img
                src={item.src}
                alt={item.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Pure Clean WebGL2 Rolling Gallery + Stretch & Chromatic Aberration Canvas */}
      <canvas
        ref={canvasRef}
        className="relative z-10 w-full h-full block"
      />

      {/* Crisp Upper-Center Display Title with React Bits WarpText interaction */}
      <div className="pointer-events-none absolute inset-x-0 top-[13%] sm:top-[14%] z-20 flex flex-col items-center px-6 text-center">
        <h1 className="sr-only">Yaya Design</h1>
        <WarpText
          text="Yaya Design"
          color="#CFD8FE"
          fontFamily='"Montserrat", system-ui, sans-serif'
          fontWeight={700}
          fontSize="clamp(3rem, 7.2vw, 6.25rem)"
          letterSpacing="-0.02em"
          lineHeight={0.95}
          warpStrength={0.04}
          warpScale={1.7}
          speed={0.65}
          pointerInfluence={0.85}
          pointerStrength={1.15}
          refraction={0.048}
          chromatic={0.95}
          ripple={true}
          clickRipple={true}
          idleDrift={0.06}
          lens="bulge"
          intro={true}
          className="pointer-events-auto max-w-5xl h-[215px] sm:h-[260px] cursor-pointer"
        />
      </div>

      {/* Subtle Email Line Nestled Directly Above the Rolling Gallery Artworks */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[48.5%] z-20 flex justify-center px-6">
        <button
          type="button"
          onClick={handleCopyEmail}
          className="pointer-events-auto font-mono text-[11px] sm:text-xs tracking-[0.18em] text-[#D6DCEB]/70 hover:text-white transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#CFD8FE] rounded-none"
        >
          {copiedEmail ? '已复制 · ufayay@gmail.com' : 'ufayay@gmail.com'}
        </button>
      </div>
    </section>
  );
}
