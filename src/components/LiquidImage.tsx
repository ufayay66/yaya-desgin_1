import { ArrowUpRight, Layers } from 'lucide-react';
import { Mesh, Program, Renderer, Texture, Triangle } from 'ogl';
import { useCallback, useEffect, useRef, useState } from 'react';

export type InteractionMode =
  | 'slit-grid'
  | 'obsidian-lens'
  | 'halftone-reveal'
  | 'vinyl-vortex'
  | 'liquid-silk'
  | 'prism-glitch'
  | 'darkroom-scan';

const MODE_INDEX: Record<InteractionMode, number> = {
  'slit-grid': 0,
  'obsidian-lens': 1,
  'halftone-reveal': 2,
  'vinyl-vortex': 3,
  'liquid-silk': 4,
  'prism-glitch': 5,
  'darkroom-scan': 6,
};

interface LiquidImageProps {
  src: string;
  alt: string;
  title?: string;
  mode?: InteractionMode;
  aspectClass?: string;
  className?: string;
  showCursorTag?: boolean;
  cursorLabel?: string;
}

const TRAIL_COUNT = 10;

const VERTEX_SHADER = /* glsl */ `
attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = /* glsl */ `
precision highp float;

uniform sampler2D uTexture;
uniform vec2 uContainerRes;
uniform vec2 uImageRes;
uniform float uTime;
uniform float uMode;
uniform vec2 uPointer;
uniform vec2 uVelocity;
uniform float uHover;
uniform vec2 uTrailPos[${TRAIL_COUNT}];
uniform vec2 uTrailVel[${TRAIL_COUNT}];
uniform float uTrailLife[${TRAIL_COUNT}];
uniform vec2 uClickPos;
uniform float uClickAge;

varying vec2 vUv;

const vec3 ICE_TINT = vec3(0.812, 0.847, 0.996); // #CFD8FE

vec2 coverUv(vec2 uv, vec2 containerRes, vec2 imageRes) {
  float containerAspect = containerRes.x / max(containerRes.y, 1.0);
  float imageAspect = imageRes.x / max(imageRes.y, 1.0);
  vec2 scale = vec2(1.0);
  if (containerAspect > imageAspect) {
    scale.y = imageAspect / containerAspect;
  } else {
    scale.x = containerAspect / imageAspect;
  }
  return (uv - 0.5) * scale + 0.5;
}

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec3 sampleRGB(vec2 baseUv, vec2 disp, vec2 chroma) {
  vec2 uvR = clamp(baseUv + disp + chroma, 0.001, 0.999);
  vec2 uvG = clamp(baseUv + disp, 0.001, 0.999);
  vec2 uvB = clamp(baseUv + disp - chroma * 1.15, 0.001, 0.999);
  return vec3(
    texture2D(uTexture, uvR).r,
    texture2D(uTexture, uvG).g,
    texture2D(uTexture, uvB).b
  );
}

// ---------------------------------------------------------------------------
// MODE 0: SLIT-GRID — Architectural Fluted Glass / Swiss Kinetic Lenticular Ribs
// ---------------------------------------------------------------------------
vec3 renderSlitGrid(vec2 uv, float aspect) {
  float ribs = 26.0;
  float ribIndex = floor(uv.x * ribs);
  float ribLocal = fract(uv.x * ribs) - 0.5; // -0.5..0.5 inside each flute
  float ribCenter = (ribIndex + 0.5) / ribs;

  // Influence band tracks pointer X with soft falloff + velocity sweep
  float distX = abs(ribCenter - uPointer.x);
  float distY = abs(uv.y - uPointer.y);
  float field = exp(-pow(distX / 0.24, 2.0)) * exp(-pow(distY / 0.52, 2.0)) * uHover;

  // Add trail memory along horizontal ribs
  for (int i = 0; i < ${TRAIL_COUNT}; i++) {
    float life = uTrailLife[i];
    if (life > 0.005) {
      float tx = abs(ribCenter - uTrailPos[i].x);
      field += exp(-pow(tx / 0.14, 2.0)) * life * 0.32;
    }
  }
  field = clamp(field, 0.0, 1.35);

  // Click sweeps a crisp accordion wave horizontally
  float clickWave = 0.0;
  if (uClickAge > 0.0 && uClickAge < 1.2) {
    float wavePos = abs(ribCenter - uClickPos.x);
    float front = uClickAge * 0.95;
    clickWave = exp(-pow((wavePos - front) / 0.09, 2.0)) * exp(-uClickAge * 2.2);
  }

  float energy = clamp(field + clickWave * 1.1, 0.0, 1.5);

  // Fluted glass cylindrical refraction inside each vertical rib
  float fluteCurve = sin(ribLocal * 3.14159265);
  float stepShift = (ribCenter - uPointer.x) * 0.09 * energy;
  float waveShiftY = sin(ribIndex * 0.65 - uTime * 4.5) * 0.018 * energy + uVelocity.y * 0.22 * energy;

  vec2 disp = vec2(
    fluteCurve * 0.026 * energy + stepShift - uVelocity.x * 0.18 * energy,
    waveShiftY
  );

  vec2 baseUv = coverUv(uv, uContainerRes, uImageRes);
  vec2 chroma = vec2(0.011 * energy * (0.4 + abs(fluteCurve)), 0.002 * energy);
  vec3 color = sampleRGB(baseUv, disp, chroma);

  // Crisp architectural glass edge highlight on each flute ridge
  float ridge = smoothstep(0.36, 0.5, abs(ribLocal)) * energy;
  float bevel = pow(max(0.0, 1.0 - abs(ribLocal + 0.18) * 3.2), 3.0) * energy;
  color += ICE_TINT * (ridge * 0.18 + bevel * 0.16);
  // Subtle flute shadow for 3D glass depth
  color *= 1.0 - smoothstep(0.42, 0.5, ribLocal) * 0.18 * energy;

  return color;
}

// ---------------------------------------------------------------------------
// MODE 1: OBSIDIAN-LENS — Cut-Crystal Optical Magnifier & Fresnel Prism Dome
// ---------------------------------------------------------------------------
vec3 renderObsidianLens(vec2 uv, float aspect) {
  vec2 diff = uv - uPointer;
  vec2 diffA = vec2(diff.x * aspect, diff.y);
  float dist = length(diffA);

  float clickPulse = 0.0;
  if (uClickAge > 0.0 && uClickAge < 1.1) {
    clickPulse = sin(uClickAge * 14.0) * exp(-uClickAge * 3.5) * 0.045;
  }

  float radius = (0.21 + clickPulse) * smoothstep(0.0, 0.65, uHover);
  vec2 baseUv = coverUv(uv, uContainerRes, uImageRes);

  if (radius < 0.002) {
    return texture2D(uTexture, baseUv).rgb;
  }

  float normD = dist / max(radius, 0.001);
  vec2 dirA = diffA / max(dist, 0.0001);
  vec2 dirUv = vec2(dirA.x / aspect, dirA.y);

  vec2 disp = vec2(0.0);
  vec2 chroma = vec2(0.0);
  vec3 tintAdd = vec3(0.0);

  if (normD < 1.0) {
    // True convex spherical lens refraction inside dome
    float z = sqrt(max(0.0001, 1.0 - normD * normD));
    float refractAmt = (1.0 - z) * 0.115;
    // Magnify center & bend sharply near crystal bevel
    disp = -dirUv * (normD * 0.072 - refractAmt * 0.35) - uVelocity * 0.12 * z;

    // Dramatic prismatic dispersion concentrated along the curved bevel
    float edgeFactor = pow(normD, 2.4);
    chroma = dirUv * (0.004 + 0.022 * edgeFactor);

    // Crystal top-left specular catchlight + fresnel ice-blue rim
    vec2 lightDir = normalize(vec2(-0.55, 0.65));
    vec2 normal2d = diffA / max(radius, 0.001);
    float spec = pow(max(0.0, dot(normalize(vec3(normal2d, z)), normalize(vec3(lightDir, 0.72)))), 18.0);
    float fresnel = pow(normD, 4.2);
    tintAdd = ICE_TINT * (fresnel * 0.38 + spec * 0.28);
  } else {
    // Subtle outer caustic halo & gravitational bend just outside the glass rim
    float outerBand = exp(-pow((normD - 1.0) / 0.22, 2.0));
    disp = dirUv * outerBand * 0.012 * uHover;
    chroma = dirUv * outerBand * 0.005 * uHover;
    tintAdd = ICE_TINT * exp(-pow((normD - 1.01) / 0.045, 2.0)) * 0.32 * uHover;
  }

  // Click shockwave expanding beyond the lens
  if (uClickAge > 0.0 && uClickAge < 1.2) {
    vec2 cDiff = uv - uClickPos;
    float cDist = length(vec2(cDiff.x * aspect, cDiff.y));
    float cFront = uClickAge * 0.85;
    float cRing = exp(-pow((cDist - cFront) / 0.04, 2.0)) * exp(-uClickAge * 2.5);
    vec2 cDir = vec2(cDiff.x / max(cDist, 0.0001), cDiff.y / max(cDist, 0.0001));
    disp += cDir * cRing * 0.022;
    chroma += cDir * cRing * 0.008;
    tintAdd += ICE_TINT * cRing * 0.2;
  }

  vec3 color = sampleRGB(baseUv, disp, chroma);
  color += tintAdd;
  return color;
}

// ---------------------------------------------------------------------------
// MODE 2: HALFTONE-REVEAL — Swiss Offset Print Screen & Ice-Blue Hot Foil Tilt
// ---------------------------------------------------------------------------
vec3 renderHalftoneReveal(vec2 uv, float aspect) {
  vec2 diff = uv - uPointer;
  vec2 diffA = vec2(diff.x * aspect, diff.y);
  float dist = length(diffA);

  float reveal = exp(-pow(dist / 0.30, 2.0)) * uHover;
  for (int i = 0; i < ${TRAIL_COUNT}; i++) {
    float life = uTrailLife[i];
    if (life > 0.005) {
      vec2 tDiff = uv - uTrailPos[i];
      float tDist = length(vec2(tDiff.x * aspect, tDiff.y));
      reveal += exp(-pow(tDist / 0.16, 2.0)) * life * 0.55;
    }
  }

  // Click sends a lithographic proof scan ring
  if (uClickAge > 0.0 && uClickAge < 1.2) {
    vec2 cDiff = uv - uClickPos;
    float cDist = length(vec2(cDiff.x * aspect, cDiff.y));
    float cRing = exp(-pow((cDist - uClickAge * 0.9) / 0.11, 2.0)) * exp(-uClickAge * 2.0);
    reveal += cRing * 1.1;
  }
  reveal = clamp(reveal, 0.0, 1.0);

  // Subtle paper-shift parallax inside the print inspection zone
  vec2 baseUv = coverUv(uv, uContainerRes, uImageRes);
  vec2 microShift = (diff * -0.018 - uVelocity * 0.08) * reveal;
  vec3 orig = texture2D(uTexture, clamp(baseUv + microShift, 0.001, 0.999)).rgb;

  if (reveal < 0.005) {
    return orig;
  }

  // Rotated 45-degree Swiss offset halftone grid
  float angle = 0.785398;
  mat2 rot = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
  vec2 gridUv = rot * vec2(uv.x * aspect, uv.y) * 58.0;
  vec2 cellCenter = floor(gridUv) + 0.5;
  vec2 cellLocal = fract(gridUv) - 0.5;

  // Quantize sample to cell center for authentic print raster look
  mat2 invRot = mat2(cos(-angle), -sin(-angle), sin(-angle), cos(-angle));
  vec2 quantizedA = invRot * (cellCenter / 58.0);
  vec2 quantizedUv = vec2(quantizedA.x / aspect, quantizedA.y);
  vec2 qBaseUv = coverUv(quantizedUv, uContainerRes, uImageRes);

  vec3 qColor = sampleRGB(qBaseUv, microShift, vec2(0.004 * reveal, -0.003 * reveal));
  float luma = dot(qColor, vec3(0.299, 0.587, 0.114));

  // Crisp halftone dot radius driven by luminance
  float dotRadius = sqrt(clamp(luma * 1.15, 0.02, 0.96)) * 0.48;
  float dotDist = length(cellLocal);
  float dotMask = 1.0 - smoothstep(dotRadius - 0.06, dotRadius + 0.04, dotDist);

  // Metallic hot-foil shimmer reacting to pointer tilt angle
  float foilWave = sin((uv.x * 10.0 + uv.y * 6.0) - (uPointer.x * 6.0 + uPointer.y * 4.0) + uTime * 1.8);
  float foilShine = smoothstep(0.25, 0.95, foilWave) * smoothstep(0.18, 0.75, luma);

  vec3 inkBg = vec3(0.028, 0.031, 0.045);
  vec3 foilDot = mix(qColor * 1.15, ICE_TINT * 1.12, 0.48 + foilShine * 0.45);
  vec3 halftone = mix(inkBg, foilDot, dotMask);

  // Hairline registration crosshairs subtle gleam near cursor
  float regRing = exp(-pow((dist - 0.18) / 0.004, 2.0)) * uHover * 0.28;

  return mix(orig, halftone, smoothstep(0.08, 0.85, reveal)) + ICE_TINT * regRing;
}

// ---------------------------------------------------------------------------
// MODE 3: VINYL-VORTEX — Rotational Turntable Swirl & Acoustic Groove Ripples
// ---------------------------------------------------------------------------
vec3 renderVinylVortex(vec2 uv, float aspect) {
  vec2 diff = uv - uPointer;
  vec2 diffA = vec2(diff.x * aspect, diff.y);
  float dist = length(diffA);

  float speed = length(uVelocity);
  float radius = 0.36;
  float mask = exp(-(dist * dist) / (radius * radius * 0.38)) * uHover;

  // Rotational swirl angle driven by hover + pointer speed
  float swirlAngle = (0.48 + speed * 4.2) * mask * (1.0 - smoothstep(0.0, 0.38, dist));
  float s = sin(swirlAngle);
  float c = cos(swirlAngle);
  vec2 rotatedA = mat2(c, -s, s, c) * diffA;
  vec2 swirlDisp = vec2((rotatedA.x - diffA.x) / aspect, rotatedA.y - diffA.y);

  // Concentric vinyl soundwave micro-grooves radiating from pointer
  float grooveFreq = 115.0;
  float grooveWave = sin(dist * grooveFreq - uTime * 9.0);
  float grooveEnvelope = smoothstep(0.02, 0.08, dist) * exp(-dist * 4.2) * uHover;
  vec2 radialDir = diffA / max(dist, 0.0001);
  vec2 radialUv = vec2(radialDir.x / aspect, radialDir.y);

  vec2 disp = swirlDisp + radialUv * grooveWave * 0.0065 * grooveEnvelope;

  // Click needle-drop heavy bass shockwave
  float bassHighlight = 0.0;
  if (uClickAge > 0.0 && uClickAge < 1.25) {
    vec2 cDiff = uv - uClickPos;
    vec2 cDiffA = vec2(cDiff.x * aspect, cDiff.y);
    float cDist = length(cDiffA);
    float cFront = uClickAge * 0.78;
    float cBand = exp(-pow((cDist - cFront) / 0.055, 2.0)) * exp(-uClickAge * 2.2);
    float cPulse = sin((cDist - cFront) * 65.0) * cBand;
    vec2 cDir = cDiffA / max(cDist, 0.0001);
    disp += vec2(cDir.x / aspect, cDir.y) * cPulse * 0.026;
    bassHighlight = abs(cPulse) * 0.35;
  }

  vec2 baseUv = coverUv(uv, uContainerRes, uImageRes);
  vec2 chroma = radialUv * (0.011 * mask + abs(grooveWave) * 0.005 * grooveEnvelope);
  vec3 color = sampleRGB(baseUv, disp, chroma);

  // Anisotropic vinyl-disc specular bow-tie reflection catching the grooves
  float theta = atan(diffA.y, diffA.x);
  float anisotropic = pow(abs(cos(theta * 2.0 - uTime * 1.4)), 4.0);
  float grooveSheen = (0.5 + 0.5 * grooveWave) * grooveEnvelope;
  color += ICE_TINT * (anisotropic * grooveSheen * 0.32 + bassHighlight);

  return color;
}

// ---------------------------------------------------------------------------
// MODE 4: LIQUID-SILK — Viscous Mercury Silk Wake & Flowing Specular Ripples
// ---------------------------------------------------------------------------
vec3 renderLiquidSilk(vec2 uv, float aspect) {
  vec2 disp = vec2(0.0);
  float waveHeight = 0.0;

  vec2 pDiff = uv - uPointer;
  vec2 pDiffA = vec2(pDiff.x * aspect, pDiff.y);
  float pDist = length(pDiffA);

  if (uHover > 0.001) {
    float falloff = exp(-(pDist * pDist) / 0.042);
    float silkFold = sin(pDist * 30.0 - uTime * 5.0) * 0.006 * falloff * uHover;
    vec2 dir = pDiffA / max(pDist, 0.0001);
    disp += vec2(dir.x / aspect, dir.y) * (silkFold - 0.022 * falloff * uHover * smoothstep(0.0, 0.14, pDist));
    disp -= uVelocity * 0.45 * falloff * uHover;
    waveHeight += (falloff * 0.55 + silkFold * 20.0) * uHover;
  }

  for (int i = 0; i < ${TRAIL_COUNT}; i++) {
    float life = uTrailLife[i];
    if (life > 0.002) {
      vec2 tDiff = uv - uTrailPos[i];
      vec2 tDiffA = vec2(tDiff.x * aspect, tDiff.y);
      float tDist = length(tDiffA);
      float age = 1.0 - life;

      float ringRadius = 0.035 + age * 0.26;
      float ringBand = exp(-pow((tDist - ringRadius) / 0.072, 2.0));
      float coreGauss = exp(-(tDist * tDist) / (0.016 + age * 0.036));
      float rippleSin = sin((tDist - ringRadius) * 42.0) * ringBand * life;

      vec2 dir = tDiffA / max(tDist, 0.0001);
      disp += vec2(dir.x / aspect, dir.y) * rippleSin * 0.018;
      disp -= uTrailVel[i] * coreGauss * life * 0.52;
      waveHeight += (rippleSin * 0.95 + coreGauss * length(uTrailVel[i]) * 3.4) * life;
    }
  }

  if (uClickAge > 0.0 && uClickAge < 1.25) {
    vec2 cDiff = uv - uClickPos;
    vec2 cDiffA = vec2(cDiff.x * aspect, cDiff.y);
    float cDist = length(cDiffA);
    float cRadius = uClickAge * 0.85;
    float cDecay = exp(-uClickAge * 2.4);
    float cRing = exp(-pow((cDist - cRadius) / 0.068, 2.0));
    float cWave = sin((cDist - cRadius) * 46.0) * cRing * cDecay;
    vec2 cDir = cDiffA / max(cDist, 0.0001);
    disp += vec2(cDir.x / aspect, cDir.y) * cWave * 0.028;
    waveHeight += cWave * 1.25;
  }

  disp = clamp(disp, vec2(-0.095), vec2(0.095));
  vec2 baseUv = coverUv(uv, uContainerRes, uImageRes);
  float dispMag = length(disp);
  vec2 chroma = disp * (0.34 + dispMag * 4.0);
  vec3 color = sampleRGB(baseUv, disp, chroma);

  float sheen = clamp(abs(waveHeight) * 0.19 + dispMag * 1.65, 0.0, 0.28);
  color += ICE_TINT * sheen * (0.35 + 0.65 * uHover);
  return color;
}

// ---------------------------------------------------------------------------
// MODE 5: PRISM-GLITCH — Architectural Lightbox Slit-Scan & Horizontal RGB Echo
// ---------------------------------------------------------------------------
vec3 renderPrismGlitch(vec2 uv, float aspect) {
  float bandY = abs(uv.y - uPointer.y);
  float bandFocus = exp(-pow(bandY / 0.14, 2.0)) * uHover;

  // Combine pointer velocity + subtle trail bands along Y
  float trailBand = 0.0;
  for (int i = 0; i < ${TRAIL_COUNT}; i++) {
    float life = uTrailLife[i];
    if (life > 0.005) {
      float ty = abs(uv.y - uTrailPos[i].y);
      trailBand += exp(-pow(ty / 0.06, 2.0)) * life * (0.25 + length(uTrailVel[i]) * 5.0);
    }
  }

  float clickTear = 0.0;
  if (uClickAge > 0.0 && uClickAge < 0.85) {
    float cy = abs(uv.y - uClickPos.y);
    clickTear = exp(-uClickAge * 4.5) * (0.5 + 0.8 * exp(-pow(cy / 0.28, 2.0)));
  }

  float speed = length(uVelocity);
  float sliceCount = 22.0;
  float sliceId = floor(uv.y * sliceCount);
  float timeBucket = floor(uTime * 11.0);
  float rnd = hash21(vec2(sliceId, timeBucket * 0.17 + floor(uPointer.y * 12.0))) - 0.5;
  float fineSlice = hash21(vec2(floor(uv.y * 64.0), timeBucket * 0.31)) - 0.5;

  float intensity = clamp(bandFocus * (0.55 + speed * 8.5) + trailBand * 0.5 + clickTear * 1.4, 0.0, 1.8);

  // Horizontal optical slit-scan offset
  float shiftX = (rnd * 0.055 + fineSlice * 0.018 - uVelocity.x * 0.38) * intensity;
  // Subtle vertical scan-line lift right on cursor Y
  float scanLine = exp(-pow(bandY / 0.012, 2.0)) * uHover;

  vec2 disp = vec2(shiftX, 0.0);
  vec2 baseUv = coverUv(uv, uContainerRes, uImageRes);

  // Dramatic horizontal RGB spatial prism split
  vec2 chroma = vec2(0.016 * intensity + abs(shiftX) * 0.45, 0.002 * intensity);
  vec3 color = sampleRGB(baseUv, disp, chroma);

  // Backlit museum lightbox horizontal beam gleam + ultra-fine scanlines
  float scanTexture = 0.96 + 0.04 * sin(uv.y * uContainerRes.y * 1.1);
  color *= mix(1.0, scanTexture, clamp(intensity, 0.0, 0.85));
  color += ICE_TINT * (scanLine * 0.28 + clickTear * 0.14 + abs(shiftX) * 2.2);

  return color;
}

// ---------------------------------------------------------------------------
// MODE 6: DARKROOM-SCAN — 2.5D Depth Parallax, Studio Light Cone & Viewfinder
// ---------------------------------------------------------------------------
vec3 renderDarkroomScan(vec2 uv, float aspect) {
  vec2 baseUv = coverUv(uv, uContainerRes, uImageRes);
  vec3 raw = texture2D(uTexture, baseUv).rgb;
  float depth = dot(raw, vec3(0.299, 0.587, 0.114));

  // 2.5D luminance-driven holographic depth parallax (foreground floats over studio dark)
  vec2 lookOffset = (uPointer - 0.5) * uHover;
  vec2 parallax = vec2(lookOffset.x, lookOffset.y) * (depth - 0.34) * 0.048;
  vec2 velShift = -uVelocity * 0.06 * depth * uHover;
  vec2 disp = clamp(parallax + velShift, vec2(-0.045), vec2(0.045));

  // Subtle anamorphic edge chromatic separation driven by depth parallax
  vec2 chroma = disp * 0.24;
  vec3 color = sampleRGB(baseUv, disp, chroma);

  vec2 diff = uv - uPointer;
  vec2 diffA = vec2(diff.x * aspect, diff.y);
  float dist = length(diffA);

  // Soft studio darkroom spotlight cone
  float spot = exp(-pow(dist / 0.36, 2.0));
  float outerDim = mix(1.0, 0.56 + 0.44 * spot, uHover);

  // Silver-halide cyanotype highlight lift inside illuminated beam
  float luma = dot(color, vec3(0.299, 0.587, 0.114));
  vec3 silverGrade = mix(color * 1.12, ICE_TINT * (0.22 + luma * 1.18), 0.34);
  color = mix(color, silverGrade, spot * uHover * 0.85) * outerDim;

  // Fine animated 35mm darkroom film grain inside the beam
  float grain = (hash21(uv * uContainerRes + fract(uTime * 19.0) * 100.0) - 0.5) * 0.055;
  color += grain * (0.35 + 0.65 * spot) * uHover;

  // Razor-sharp camera viewfinder crosshairs with open focus aperture at center
  vec2 pxDiff = abs(diff) * uContainerRes;
  float gap = 26.0;
  float outerCap = 120.0;
  float hLine = step(pxDiff.y, 0.75) * smoothstep(gap - 1.0, gap, pxDiff.x) * (1.0 - smoothstep(outerCap, outerCap + 30.0, pxDiff.x));
  float vLine = step(pxDiff.x, 0.75) * smoothstep(gap - 1.0, gap, pxDiff.y) * (1.0 - smoothstep(outerCap, outerCap + 30.0, pxDiff.y));

  // Crisp viewfinder corner focus brackets around the open center aperture
  float boxSize = 20.0;
  float cornerLen = 7.0;
  float nearBoxX = step(abs(pxDiff.x - boxSize), 0.85) * step(boxSize - cornerLen, pxDiff.y) * step(pxDiff.y, boxSize + 0.85);
  float nearBoxY = step(abs(pxDiff.y - boxSize), 0.85) * step(boxSize - cornerLen, pxDiff.x) * step(pxDiff.x, boxSize + 0.85);
  float reticle = clamp(hLine * 0.35 + vLine * 0.35 + max(nearBoxX, nearBoxY) * 0.78, 0.0, 1.0) * uHover;
  color += ICE_TINT * reticle * 0.85;

  // Click shutter flash & aperture exposure pulse
  if (uClickAge > 0.0 && uClickAge < 0.9) {
    float flash = exp(-uClickAge * 7.5);
    float ringFront = uClickAge * 0.9;
    float apertureRing = exp(-pow((dist - ringFront) / 0.03, 2.0)) * exp(-uClickAge * 3.2);
    color += ICE_TINT * (flash * 0.38 + apertureRing * 0.32);
  }

  return color;
}

void main() {
  float aspect = uContainerRes.x / max(uContainerRes.y, 1.0);
  vec3 color;

  if (uMode < 0.5) {
    color = renderSlitGrid(vUv, aspect);
  } else if (uMode < 1.5) {
    color = renderObsidianLens(vUv, aspect);
  } else if (uMode < 2.5) {
    color = renderHalftoneReveal(vUv, aspect);
  } else if (uMode < 3.5) {
    color = renderVinylVortex(vUv, aspect);
  } else if (uMode < 4.5) {
    color = renderLiquidSilk(vUv, aspect);
  } else if (uMode < 5.5) {
    color = renderPrismGlitch(vUv, aspect);
  } else {
    color = renderDarkroomScan(vUv, aspect);
  }

  gl_FragColor = vec4(color, 1.0);
}
`;

interface TrailPoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

export default function LiquidImage({
  src,
  alt,
  title,
  mode = 'liquid-silk',
  aspectClass = 'aspect-[4/3]',
  className = '',
  showCursorTag = true,
  cursorLabel = '查看案例',
}: LiquidImageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const cursorTagRef = useRef<HTMLDivElement>(null);

  const [imgFailed, setImgFailed] = useState(false);
  const [webglActive, setWebglActive] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const [isHovering, setIsHovering] = useState(false);

  const reducedMotionRef = useRef(false);
  const modeRef = useRef<number>(MODE_INDEX[mode]);
  modeRef.current = MODE_INDEX[mode];

  // Shared mutable simulation state accessed by the RAF loop without React re-renders
  const simRef = useRef({
    hovered: false,
    hoverVal: 0,
    targetX: 0.5,
    targetY: 0.5,
    curX: 0.5,
    curY: 0.5,
    velX: 0,
    velY: 0,
    lastSpawnX: 0.5,
    lastSpawnY: 0.5,
    trailCursor: 0,
    trail: Array.from({ length: TRAIL_COUNT }, (): TrailPoint => ({
      x: 0.5,
      y: 0.5,
      vx: 0,
      vy: 0,
      life: 0,
    })),
    clickX: 0.5,
    clickY: 0.5,
    clickAge: 99,
  });

  useEffect(() => {
    setImgFailed(false);
  }, [src]);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      reducedMotionRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
  }, []);

  // Lazily mount OGL WebGL renderer while active, and dispose cleanly once ripples settle
  useEffect(() => {
    if (!webglActive || imgFailed || reducedMotionRef.current) return;
    const host = canvasHostRef.current;
    const container = containerRef.current;
    const imgEl = imgRef.current;
    if (!host || !container || !imgEl) return;

    let renderer: Renderer | null = null;
    let rafId = 0;
    let disposed = false;

    try {
      renderer = new Renderer({
        dpr: Math.min(window.devicePixelRatio || 1, 2),
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglActive(false);
      return;
    }

    const gl = renderer.gl;
    gl.clearColor(0, 0, 0, 0);
    const canvas = gl.canvas;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.setAttribute('aria-hidden', 'true');
    host.appendChild(canvas);

    const texture = new Texture(gl, {
      generateMipmaps: true,
      minFilter: gl.LINEAR_MIPMAP_LINEAR,
      magFilter: gl.LINEAR,
      wrapS: gl.CLAMP_TO_EDGE,
      wrapT: gl.CLAMP_TO_EDGE,
    });

    const imageRes = [Math.max(imgEl.naturalWidth || 1600, 1), Math.max(imgEl.naturalHeight || 1200, 1)];

    const uploadTexture = (image: HTMLImageElement) => {
      if (disposed || !image.naturalWidth) return;
      imageRes[0] = image.naturalWidth;
      imageRes[1] = image.naturalHeight;
      texture.image = image;
      texture.needsUpdate = true;
      program.uniforms.uImageRes.value = [imageRes[0], imageRes[1]];
      setCanvasReady(true);
    };

    const rect = container.getBoundingClientRect();
    const initW = Math.max(rect.width, 1);
    const initH = Math.max(rect.height, 1);
    renderer.setSize(initW, initH);

    const trailPosArr = new Float32Array(TRAIL_COUNT * 2);
    const trailVelArr = new Float32Array(TRAIL_COUNT * 2);
    const trailLifeArr = new Float32Array(TRAIL_COUNT);

    const geometry = new Triangle(gl);
    const program = new Program(gl, {
      vertex: VERTEX_SHADER,
      fragment: FRAGMENT_SHADER,
      uniforms: {
        uTexture: { value: texture },
        uContainerRes: { value: [initW, initH] },
        uImageRes: { value: [imageRes[0], imageRes[1]] },
        uTime: { value: 0 },
        uMode: { value: modeRef.current },
        uPointer: { value: [0.5, 0.5] },
        uVelocity: { value: [0, 0] },
        uHover: { value: 0 },
        uTrailPos: { value: trailPosArr },
        uTrailVel: { value: trailVelArr },
        uTrailLife: { value: trailLifeArr },
        uClickPos: { value: [0.5, 0.5] },
        uClickAge: { value: 99 },
      },
      transparent: true,
    });

    const mesh = new Mesh(gl, { geometry, program });

    if (imgEl.complete && imgEl.naturalWidth > 0) {
      uploadTexture(imgEl);
    } else {
      const handleLoad = () => uploadTexture(imgEl);
      imgEl.addEventListener('load', handleLoad, { once: true });
    }

    const resizeObserver = new ResizeObserver((entries) => {
      if (disposed || !renderer) return;
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 1);
        const h = Math.max(entry.contentRect.height, 1);
        renderer.setSize(w, h);
        program.uniforms.uContainerRes.value = [w, h];
      }
    });
    resizeObserver.observe(container);

    let lastTime = performance.now();
    const startTime = lastTime;

    const render = (now: number) => {
      if (disposed || !renderer) return;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const sim = simRef.current;

      const lerpFactor = 1 - Math.exp(-dt * 16);
      const prevX = sim.curX;
      const prevY = sim.curY;
      sim.curX += (sim.targetX - sim.curX) * lerpFactor;
      sim.curY += (sim.targetY - sim.curY) * lerpFactor;

      const instVx = (sim.curX - prevX) / Math.max(dt, 0.008);
      const instVy = (sim.curY - prevY) / Math.max(dt, 0.008);
      sim.velX += (instVx * 0.038 - sim.velX) * (1 - Math.exp(-dt * 12));
      sim.velY += (instVy * 0.038 - sim.velY) * (1 - Math.exp(-dt * 12));
      sim.velX = Math.max(-0.2, Math.min(0.2, sim.velX));
      sim.velY = Math.max(-0.2, Math.min(0.2, sim.velY));

      const targetHover = sim.hovered ? 1 : 0;
      const hoverRate = sim.hovered ? 10.0 : 4.5;
      sim.hoverVal += (targetHover - sim.hoverVal) * (1 - Math.exp(-dt * hoverRate));

      let maxTrailLife = 0;
      for (let i = 0; i < TRAIL_COUNT; i++) {
        const pt = sim.trail[i];
        if (pt.life > 0) {
          pt.life = Math.max(0, pt.life - dt * 1.18);
          pt.vx *= Math.exp(-dt * 3.8);
          pt.vy *= Math.exp(-dt * 3.8);
          if (pt.life > maxTrailLife) maxTrailLife = pt.life;
        }
        trailPosArr[i * 2] = pt.x;
        trailPosArr[i * 2 + 1] = pt.y;
        trailVelArr[i * 2] = pt.vx;
        trailVelArr[i * 2 + 1] = pt.vy;
        trailLifeArr[i] = pt.life;
      }

      if (sim.clickAge < 1.3) {
        sim.clickAge += dt;
      }

      program.uniforms.uTime.value = (now - startTime) * 0.001;
      program.uniforms.uMode.value = modeRef.current;
      program.uniforms.uPointer.value = [sim.curX, sim.curY];
      program.uniforms.uVelocity.value = [sim.velX, sim.velY];
      program.uniforms.uHover.value = sim.hoverVal;
      program.uniforms.uClickPos.value = [sim.clickX, sim.clickY];
      program.uniforms.uClickAge.value = sim.clickAge;

      renderer.render({ scene: mesh });

      const settled =
        !sim.hovered &&
        sim.hoverVal < 0.004 &&
        maxTrailLife < 0.004 &&
        sim.clickAge >= 1.25;

      if (settled) {
        setCanvasReady(false);
        setWebglActive(false);
        return;
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      if (renderer) {
        const loseCtx = renderer.gl.getExtension('WEBGL_lose_context');
        if (loseCtx) loseCtx.loseContext();
        if (renderer.gl.canvas.parentNode === host) {
          host.removeChild(renderer.gl.canvas);
        }
      }
      setCanvasReady(false);
    };
  }, [webglActive, imgFailed, src]);

  const spawnTrail = useCallback((nx: number, ny: number, vx: number, vy: number) => {
    const sim = simRef.current;
    const dx = nx - sim.lastSpawnX;
    const dy = ny - sim.lastSpawnY;
    if (dx * dx + dy * dy < 0.0005) return;

    sim.lastSpawnX = nx;
    sim.lastSpawnY = ny;

    const pt = sim.trail[sim.trailCursor];
    pt.x = nx;
    pt.y = ny;
    pt.vx = Math.max(-0.15, Math.min(0.15, vx));
    pt.vy = Math.max(-0.15, Math.min(0.15, vy));
    pt.life = 1.0;
    sim.trailCursor = (sim.trailCursor + 1) % TRAIL_COUNT;
  }, []);

  const updatePointerFromEvent = useCallback(
    (e: React.PointerEvent<HTMLDivElement>, isEnter = false) => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const nx = Math.max(0, Math.min(1, px / Math.max(rect.width, 1)));
      const ny = Math.max(0, Math.min(1, 1 - py / Math.max(rect.height, 1)));

      const sim = simRef.current;
      const vx = isEnter ? 0 : (nx - sim.targetX) * 1.4;
      const vy = isEnter ? 0 : (ny - sim.targetY) * 1.4;
      sim.targetX = nx;
      sim.targetY = ny;

      if (isEnter) {
        sim.curX = nx;
        sim.curY = ny;
        sim.lastSpawnX = nx;
        sim.lastSpawnY = ny;
        const pt = sim.trail[sim.trailCursor];
        pt.x = nx;
        pt.y = ny;
        pt.vx = 0;
        pt.vy = 0;
        pt.life = 0.85;
        sim.trailCursor = (sim.trailCursor + 1) % TRAIL_COUNT;
      } else {
        spawnTrail(nx, ny, vx, vy);
      }

      if (cursorTagRef.current && e.pointerType === 'mouse') {
        cursorTagRef.current.style.transform = `translate3d(${px}px, ${py}px, 0)`;
      }
    },
    [spawnTrail]
  );

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    simRef.current.hovered = true;
    setIsHovering(e.pointerType === 'mouse');
    updatePointerFromEvent(e, true);
    if (!reducedMotionRef.current && !imgFailed) {
      setWebglActive(true);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!simRef.current.hovered) {
      simRef.current.hovered = true;
      setIsHovering(e.pointerType === 'mouse');
    }
    updatePointerFromEvent(e, false);
    if (!webglActive && !reducedMotionRef.current && !imgFailed) {
      setWebglActive(true);
    }
  };

  const handlePointerLeave = () => {
    simRef.current.hovered = false;
    setIsHovering(false);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(rect.width, 1)));
    const ny = Math.max(0, Math.min(1, 1 - (e.clientY - rect.top) / Math.max(rect.height, 1)));
    simRef.current.clickX = nx;
    simRef.current.clickY = ny;
    simRef.current.clickAge = 0.001;
    if (!reducedMotionRef.current && !imgFailed) {
      setWebglActive(true);
    }
  };

  return (
    <div
      ref={containerRef}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
      style={{ touchAction: 'pan-y' }}
      className={`relative w-full overflow-hidden rounded-none bg-[#0B0C11] select-none ${aspectClass} ${className}`}
    >
      {!imgFailed ? (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-center motion-reduce:transition-transform motion-reduce:duration-500 motion-reduce:group-hover:scale-[1.02]"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#0C0D12] via-[#121521] to-[#08090D] p-6">
          <Layers className="w-8 h-8 text-[#CFD8FE]/60" aria-hidden="true" />
          {title && (
            <span className="font-display text-base font-medium text-[#CFD8FE]">{title}</span>
          )}
        </div>
      )}

      {/* Interactive Multi-Mode WebGL Shader Layer */}
      <div
        ref={canvasHostRef}
        aria-hidden="true"
        className={`absolute inset-0 pointer-events-none transition-opacity duration-200 ${
          canvasReady ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Crisp sharp-corner hairline frame */}
      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-none ring-1 ring-inset ring-[#CFD8FE]/12 group-hover:ring-[#CFD8FE]/35 transition-all duration-300 pointer-events-none"
      />

      {/* Floating editorial pointer label (desktop fine-pointer only) */}
      {showCursorTag && (
        <div
          ref={cursorTagRef}
          aria-hidden="true"
          className={`hidden md:flex items-center gap-1.5 absolute top-0 left-0 -ml-20 -mt-12 px-3 py-1.5 rounded-none bg-[#050505]/88 backdrop-blur-md border border-[#CFD8FE]/35 text-[11px] font-medium tracking-wide text-[#F4F5FA] whitespace-nowrap pointer-events-none transition-opacity duration-200 will-change-transform ${
            isHovering ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <span>{cursorLabel}</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-[#CFD8FE]" />
        </div>
      )}
    </div>
  );
}
