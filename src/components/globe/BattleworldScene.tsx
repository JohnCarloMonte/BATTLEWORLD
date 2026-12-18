import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { OrbitControls, Stars, Html } from "@react-three/drei";
import { domainShapes, MAP_HEIGHT, MAP_WIDTH } from "../../data/domainShapes";
import { domainThemes, EFFECT_INDEX } from "../../data/domainThemes";
import { battleworldDomains } from "../../data/domains";

interface BattleworldSceneProps {
  selectedDomainId: number | null;
  onDomainSelect: (id: number) => void;
  hideLabels?: boolean;
}

const TEX_W = 2048;
const TEX_H = 1024;
const SX = TEX_W / MAP_WIDTH;
const SY = TEX_H / MAP_HEIGHT;
const ID_STEP = 5; // domain id is encoded as id * 5 in the mask's red channel

type RGB = [number, number, number];

// ---------- small helpers ----------

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a: RGB, b: RGB, t: number): RGB => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

function hexToRgb(hex: string): RGB {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// ---------- tileable value noise (wraps horizontally, so no seam) ----------

function hash(ix: number, iy: number): number {
  let h = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}

function valueNoise(x: number, y: number, period: number): number {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const a = ((x0 % period) + period) % period;
  const b = (a + 1) % period;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);

  const top = lerp(hash(a, y0), hash(b, y0), sx);
  const bottom = lerp(hash(a, y0 + 1), hash(b, y0 + 1), sx);
  return lerp(top, bottom, sy);
}

// Returns [smooth fbm, ridged fbm], both roughly 0..1
function terrainNoise(u: number, v: number): [number, number] {
  let n = 0;
  let r = 0;
  let amp = 0.5;
  let norm = 0;

  for (let o = 0; o < 5; o++) {
    const freq = 4 * 2 ** o;
    const val = valueNoise(u * freq, v * freq * 0.5, freq);
    n += amp * val;
    r += amp * (1 - Math.abs(2 * val - 1));
    norm += amp;
    amp *= 0.5;
  }
  return [n / norm, r / norm];
}

// ---------- box blur (wraps in x, clamps in y) ----------

function boxBlur(src: Float32Array, w: number, h: number, r: number): Float32Array {
  const tmp = new Float32Array(src.length);
  const dst = new Float32Array(src.length);
  const size = 2 * r + 1;

  for (let y = 0; y < h; y++) {
    const row = y * w;
    let sum = 0;
    for (let k = -r; k <= r; k++) sum += src[row + ((k + w) % w)];
    for (let x = 0; x < w; x++) {
      tmp[row + x] = sum / size;
      sum += src[row + ((x + r + 1) % w)] - src[row + ((x - r + w) % w)];
    }
  }

  for (let x = 0; x < w; x++) {
    let sum = 0;
    for (let k = -r; k <= r; k++) sum += tmp[clamp(k, 0, h - 1) * w + x];
    for (let y = 0; y < h; y++) {
      dst[y * w + x] = sum / size;
      sum += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x];
    }
  }
  return dst;
}

// ---------- terrain generation (runs once) ----------

interface Terrain {
  ids: Uint8Array;
  border: Uint8Array; // 1 = domain border, 2 = coastline
  base: Uint8ClampedArray; // RGBA, fully shaded
  lists: Int32Array[]; // pixel indices per domain id
  bumpCanvas: HTMLCanvasElement;
  effectData: Uint8Array; // RGBA, red channel = effect index * 20
}

let terrainCache: Terrain | null = null;

function buildTerrain(): Terrain {
  if (terrainCache) return terrainCache;

  const total = TEX_W * TEX_H;

  // 1. Rasterise every domain into an id mask (wrapped left/right).
  const mask = document.createElement("canvas");
  mask.width = TEX_W;
  mask.height = TEX_H;
  const mctx = mask.getContext("2d", { willReadFrequently: true })!;
  mctx.fillStyle = "#000";
  mctx.fillRect(0, 0, TEX_W, TEX_H);

  for (const domain of domainShapes) {
    mctx.fillStyle = `rgb(${domain.id * ID_STEP},0,0)`;
    for (const polygon of domain.polygons) {
      if (polygon.length < 3) continue;
      for (const dx of [-TEX_W, 0, TEX_W]) {
        mctx.beginPath();
        mctx.moveTo(polygon[0][0] * SX + dx, polygon[0][1] * SY);
        for (let i = 1; i < polygon.length; i++) {
          mctx.lineTo(polygon[i][0] * SX + dx, polygon[i][1] * SY);
        }
        mctx.closePath();
        mctx.fill();
      }
    }
  }

  const maskData = mctx.getImageData(0, 0, TEX_W, TEX_H).data;
  const ids = new Uint8Array(total);
  const land = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    const id = Math.round(maskData[i * 4] / ID_STEP);
    ids[i] = id;
    land[i] = id > 0 ? 1 : 0;
  }

  // 2. Distance-to-coast approximations.
  const lb1 = boxBlur(boxBlur(land, TEX_W, TEX_H, 10), TEX_W, TEX_H, 10);
  const lb2 = boxBlur(boxBlur(land, TEX_W, TEX_H, 34), TEX_W, TEX_H, 34);

  // 3. Height map.
  const height = new Float32Array(total);
  const noiseSmooth = new Float32Array(total);

  for (let y = 0; y < TEX_H; y++) {
    const v = (y + 0.5) / TEX_H;
    for (let x = 0; x < TEX_W; x++) {
      const i = y * TEX_W + x;
      const [n, r] = terrainNoise((x + 0.5) / TEX_W, v);
      noiseSmooth[i] = n;

      if (ids[i] > 0) {
        const interior = smoothstep(0.1, 0.9, lb1[i]);
        const m = 0.4 * n + 0.6 * r;
        height[i] = 0.28 + 0.72 * clamp(m * (0.35 + 0.65 * interior) * 1.25);
      } else {
        height[i] = 0.28 * clamp(lb2[i] * 2) + (n - 0.5) * 0.02;
      }
    }
  }

  // 4. Colour, hillshade, borders.
  const colors = new Map<number, RGB>();
  for (const d of domainShapes) colors.set(d.id, hexToRgb(d.color));

  const DEEP: RGB = [22, 34, 48];
  const SHALLOW: RGB = [74, 98, 112];
  const ROCK: RGB = [128, 118, 106];
  const SNOW: RGB = [214, 216, 214];
  const SAND: RGB = [168, 148, 108];
  const INK: RGB = [20, 16, 12];
  const LOWLAND: RGB = [92, 88, 58];
  const HIGHLAND: RGB = [118, 92, 66];

  const base = new Uint8ClampedArray(total * 4);
  const border = new Uint8Array(total);
  const bump = document.createElement("canvas");
  bump.width = TEX_W;
  bump.height = TEX_H;
  const bumpCtx = bump.getContext("2d")!;
  const bumpImage = bumpCtx.createImageData(TEX_W, TEX_H);

  const at = (x: number, y: number) =>
    ids[clamp(y, 0, TEX_H - 1) * TEX_W + ((x + TEX_W) % TEX_W)];

  for (let y = 0; y < TEX_H; y++) {
    for (let x = 0; x < TEX_W; x++) {
      const i = y * TEX_W + x;
      const id = ids[i];
      const o = i * 4;

      const hl = height[y * TEX_W + ((x - 1 + TEX_W) % TEX_W)];
      const hr = height[y * TEX_W + ((x + 1) % TEX_W)];
      const hu = height[Math.max(0, y - 1) * TEX_W + x];
      const hd = height[Math.min(TEX_H - 1, y + 1) * TEX_W + x];
      const slope = -(hr - hl) - (hd - hu); // light from the upper left

      let rgb: RGB;

      if (id > 0) {
        const e = height[i];
        const n = noiseSmooth[i];
        const domainColor = colors.get(id) ?? [120, 120, 120];

        // Natural ground first, domain colour only as a faded wash.
        let c = mix(LOWLAND, HIGHLAND, smoothstep(0.3, 0.7, e));
        c = [c[0] * (0.7 + 0.6 * n), c[1] * (0.7 + 0.6 * n), c[2] * (0.7 + 0.6 * n)];
        c = mix(c, domainColor, 0.32);

        const theme = domainThemes[id];
        if (theme?.tint) c = mix(c, theme.tint, theme.tintAmount ?? 0.25);
        c = mix(c, SAND, 0.25 * (1 - smoothstep(0.1, 0.4, lb1[i])));
        c = mix(c, ROCK, 0.5 * smoothstep(0.6, 0.85, e));
        c = mix(c, SNOW, 0.6 * smoothstep(0.88, 0.99, e));

        const grain = 1 + (hash(x, y) - 0.5) * 0.14; // aged, weathered surface
        const shade = clamp(1 + slope * 28, 0.5, 1.5) * grain;
        rgb = [c[0] * shade, c[1] * shade, c[2] * shade];

        // Borders between domains and along the coast.
        const dist = 1;
        const neighbours = [
          at(x + dist, y), at(x - dist, y), at(x, y + dist), at(x, y - dist),
        ];
        const near = [at(x + 1, y), at(x - 1, y), at(x, y + 1), at(x, y - 1)];

        if (neighbours.some((nid) => nid > 0 && nid !== id)) {
          rgb = mix(rgb, INK, 0.6);
          border[i] = 1;
        } else if (near.some((nid) => nid === 0)) {
          rgb = [rgb[0] * 0.55, rgb[1] * 0.55, rgb[2] * 0.55];
          border[i] = 2;
        }
      } else {
        const depth = clamp(lb2[i] * 1.8);
        let c = mix(DEEP, SHALLOW, Math.pow(depth, 1.2));
        const wave = (noiseSmooth[i] - 0.5) * 22;
        c = [c[0] + wave, c[1] + wave, c[2] + wave];
        c = mix(c, [200, 205, 205], 0.15 * smoothstep(0.15, 0.5, lb1[i]));
        const shade = clamp(1 + slope * 6, 0.9, 1.1);
        rgb = [c[0] * shade, c[1] * shade, c[2] * shade];
      }

      base[o] = rgb[0];
      base[o + 1] = rgb[1];
      base[o + 2] = rgb[2];
      base[o + 3] = 255;

      const g = Math.round(clamp(height[i]) * 255);
      bumpImage.data[o] = g;
      bumpImage.data[o + 1] = g;
      bumpImage.data[o + 2] = g;
      bumpImage.data[o + 3] = 255;
    }
  }

  bumpCtx.putImageData(bumpImage, 0, 0);

  // 5. Pixel lists per domain, for fast highlight repaints.
  const counts = new Int32Array(256);
  for (let i = 0; i < total; i++) counts[ids[i]]++;
  const lists: Int32Array[] = Array.from({ length: 256 }, (_, id) => new Int32Array(counts[id]));
  const fill = new Int32Array(256);
  for (let i = 0; i < total; i++) {
    const id = ids[i];
    lists[id][fill[id]++] = i;
  }

  // Effect map for the animated overlay. Rows are flipped for the sphere's UVs.
  const effectData = new Uint8Array(total * 4);
  for (let y = 0; y < TEX_H; y++) {
    const row = TEX_H - 1 - y;
    for (let x = 0; x < TEX_W; x++) {
      const theme = domainThemes[ids[y * TEX_W + x]];
      const index = theme ? EFFECT_INDEX[theme.effect] : 0;
      const o = (row * TEX_W + x) * 4;
      effectData[o] = index * 20;
      effectData[o + 3] = 255;
    }
  }

  terrainCache = { ids, border, base, lists, bumpCanvas: bump, effectData };
  return terrainCache;
}

// ---------- painting highlight + labels ----------

function tint(
  out: Uint8ClampedArray,
  terrain: Terrain,
  id: number,
  mode: "selected" | "hover"
) {
  const list = terrain.lists[id];
  if (!list) return;

  for (let k = 0; k < list.length; k++) {
    const i = list[k];
    const o = i * 4;
    const b = terrain.border[i];

    if (mode === "selected") {
      if (b === 1) {
        out[o] = 255;
        out[o + 1] = 241;
        out[o + 2] = 166;
        continue;
      }
      const lum = (out[o] + out[o + 1] + out[o + 2]) / 765;
      const k2 = 0.6 + 0.4 * lum;
      out[o] = out[o] * 0.35 + 255 * 0.65 * k2;
      out[o + 1] = out[o + 1] * 0.35 + 227 * 0.65 * k2;
      out[o + 2] = out[o + 2] * 0.35 + 106 * 0.65 * k2;
    } else {
      if (b === 1) continue;
      out[o] += (255 - out[o]) * 0.25;
      out[o + 1] += (255 - out[o + 1]) * 0.25;
      out[o + 2] += (255 - out[o + 2]) * 0.25;
    }
  }
}

function paint(
  ctx: CanvasRenderingContext2D,
  image: ImageData,
  terrain: Terrain,
  selectedId: number | null,
  hoveredId: number | null
) {
  image.data.set(terrain.base);

  if (hoveredId !== null && hoveredId !== selectedId) {
    tint(image.data, terrain, hoveredId, "hover");
  }
  if (selectedId !== null) {
    tint(image.data, terrain, selectedId, "selected");
  }

  ctx.putImageData(image, 0, 0);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.font = "900 26px Arial, sans-serif";

  for (const d of domainShapes) {
    if (d.id !== selectedId && d.id !== hoveredId) continue;
    const x = d.label[0] * SX;
    const y = d.label[1] * SY;
    ctx.lineWidth = 6;
    ctx.strokeStyle = "#11131B";
    ctx.strokeText(String(d.id), x, y);
    ctx.fillStyle = d.id === selectedId ? "#FFE36A" : "#FFFDF0";
    ctx.fillText(String(d.id), x, y);
  }
}

// ---------- scene ----------

function DomainLabels({
  selectedId,
  hoveredId,
}: {
  selectedId: number | null;
  hoveredId: number | null;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const elements = useRef<(HTMLDivElement | null)[]>([]);

  const items = useMemo(() => {
    const names = new Map(battleworldDomains.map((d) => [d.id, d.name]));

    return domainShapes.map((shape) => {
      // Same mapping three.js SphereGeometry uses for UVs.
      const phi = (shape.label[0] / MAP_WIDTH) * Math.PI * 2;
      const theta = (shape.label[1] / MAP_HEIGHT) * Math.PI;
      const position = new THREE.Vector3(
        -Math.cos(phi) * Math.sin(theta),
        Math.cos(theta),
        Math.sin(phi) * Math.sin(theta)
      ).multiplyScalar(2.03);

      return { id: shape.id, name: names.get(shape.id) ?? `Domain ${shape.id}`, position };
    });
  }, []);

  const scratch = useMemo(
    () => ({
      world: new THREE.Vector3(),
      normal: new THREE.Vector3(),
      view: new THREE.Vector3(),
    }),
    []
  );

  // Fade labels out as they turn away from the camera.
  useFrame(({ camera }) => {
    const group = groupRef.current;
    if (!group) return;

    items.forEach((item, i) => {
      const el = elements.current[i];
      if (!el) return;

      scratch.world.copy(item.position).applyMatrix4(group.matrixWorld);
      scratch.normal.copy(item.position).transformDirection(group.matrixWorld);
      scratch.view.copy(camera.position).sub(scratch.world).normalize();

      const facing = scratch.normal.dot(scratch.view);
      el.style.opacity = String(THREE.MathUtils.clamp((facing - 0.25) / 0.3, 0, 1));
    });
  });

  return (
    <group ref={groupRef}>
      {items.map((item, i) => (
        <Html
          key={item.id}
          position={item.position}
          center
          zIndexRange={[4, 0]}
          style={{ pointerEvents: "none" }}
        >
          <div
            ref={(el) => {
              elements.current[i] = el;
            }}
            className={`globe-label${item.id === selectedId ? " selected" : ""}${
              item.id === hoveredId ? " hovered" : ""
            }`}
          >
            {item.name}
          </div>
        </Html>
      ))}
    </group>
  );
}

const EFFECT_VERTEX = `
varying vec2 vUv;
varying vec3 vP;
void main() {
  vUv = uv;
  vP = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const EFFECT_FRAGMENT = `
varying vec2 vUv;
varying vec3 vP;
uniform float uTime;
uniform sampler2D uMap;

float hash2(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float hash3(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float noise3(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x),
        mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x),
        mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y),
    f.z);
}

float fbm3(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise3(p);
    p *= 2.0;
    a *= 0.5;
  }
  return v;
}

// Burning patches with flickering flames and rising embers.
vec4 fireFx(vec3 p, float t) {
  float region = smoothstep(0.45, 0.6, fbm3(p * 2.2 + 11.0));
  float flame = fbm3(p * 8.0 + vec3(0.0, -t * 0.7, t * 0.25));
  float core = smoothstep(0.38, 0.75, flame) * region;
  float flick = 0.8 + 0.2 * sin(t * 9.0 + flame * 12.0);
  vec3 col = mix(vec3(0.85, 0.12, 0.02), vec3(1.0, 0.78, 0.25), smoothstep(0.55, 0.9, flame));
  vec3 q = floor(p * 40.0 + vec3(0.0, -t * 1.5, 0.0));
  float e = step(0.985, hash3(q)) * region * (0.5 + 0.5 * sin(t * 6.0 + hash3(q) * 30.0));
  return vec4(col * flick + e, clamp(core * flick * 1.1 + e, 0.0, 1.0));
}

// Scattered spider webs: spokes plus sagging rings, shimmering.
vec4 webFx(vec2 uv, float t) {
  vec2 g = uv * vec2(24.0, 12.0);
  float h = hash2(floor(g));
  if (h > 0.6) return vec4(0.0);
  vec2 q = (fract(g) - 0.5) * 2.0;
  float r = length(q);
  if (r > 1.0) return vec4(0.0);
  float a = atan(q.y, q.x);
  float spoke = 1.0 - smoothstep(0.0, 0.05, abs(sin(a * 4.0)) * r);
  float sag = 1.0 + 0.2 * (1.0 - abs(cos(a * 4.0)));
  float d = abs(fract(r * sag * 5.0) - 0.5);
  float ring = smoothstep(0.44, 0.5, d) * step(0.12, r);
  float web = max(spoke, ring);
  float edge = 1.0 - smoothstep(0.8, 1.0, r);
  float shimmer = 0.6 + 0.4 * sin(t * 1.6 + h * 40.0);
  return vec4(vec3(0.92, 0.96, 1.0), web * edge * shimmer * 0.85);
}

// Pulsing green mist.
vec4 toxicFx(vec3 p, float t) {
  float n = fbm3(p * 4.0 + vec3(t * 0.05, t * 0.08, 0.0));
  float pulse = 0.5 + 0.5 * sin(t * 1.2 + n * 6.0);
  return vec4(vec3(0.35, 1.0, 0.25), smoothstep(0.45, 0.75, n) * (0.3 + 0.4 * pulse));
}

// Swirling mystic wisps.
vec4 magicFx(vec3 p, float t) {
  float n = fbm3(p * 5.0 + vec3(sin(t * 0.3), cos(t * 0.23), t * 0.08));
  float ridge = pow(1.0 - abs(2.0 * n - 1.0), 7.0);
  vec3 col = mix(vec3(0.55, 0.25, 1.0), vec3(0.3, 0.9, 1.0), fbm3(p * 3.0 - t * 0.1));
  return vec4(col, ridge * (0.6 + 0.3 * sin(t * 1.3)));
}

// Circuit grid with travelling pulses.
vec4 techFx(vec2 uv, float t) {
  vec2 g = uv * vec2(96.0, 48.0);
  vec2 f = abs(fract(g) - 0.5);
  float line = smoothstep(0.455, 0.5, max(f.x, f.y));
  float wave = 0.5 + 0.5 * sin(uv.x * 6.2831853 * 3.0 + uv.y * 25.0 - t * 2.0);
  return vec4(vec3(0.2, 0.9, 1.0), line * (0.12 + 0.7 * smoothstep(0.8, 1.0, wave)));
}

// Random lightning flashes.
vec4 stormFx(vec3 p, float t) {
  float n = fbm3(p * 6.0 + vec3(0.0, 0.0, floor(t * 3.0)));
  float bolt = pow(1.0 - abs(2.0 * n - 1.0), 28.0);
  float trig = step(0.7, hash3(vec3(floor(t * 3.0), 1.0, 2.0)));
  float flick = 0.5 + 0.5 * sin(t * 70.0);
  return vec4(vec3(0.7, 0.82, 1.0), clamp(bolt * trig * flick + trig * flick * 0.12, 0.0, 1.0));
}

// Twinkling city lights.
vec4 lightsFx(vec2 uv, float t) {
  vec2 g = uv * vec2(240.0, 120.0);
  float h = hash2(floor(g));
  float dotv = 1.0 - smoothstep(0.12, 0.3, length(fract(g) - 0.5));
  float tw = 0.55 + 0.45 * sin(t * 2.0 + h * 60.0);
  return vec4(vec3(1.0, 0.85, 0.5), step(0.9, h) * dotv * tw);
}

// Drifting sand.
vec4 dustFx(vec3 p, float t) {
  float n = fbm3(p * 3.0 + vec3(t * 0.08, 0.0, t * 0.03));
  return vec4(vec3(0.85, 0.65, 0.4), smoothstep(0.5, 0.8, n) * 0.25);
}

// Golden sparkles.
vec4 sparkleFx(vec2 uv, float t) {
  vec2 g = uv * vec2(160.0, 80.0);
  float h = hash2(floor(g));
  float dotv = 1.0 - smoothstep(0.08, 0.25, length(fract(g) - 0.5));
  float tw = pow(0.5 + 0.5 * sin(t * 2.5 + h * 80.0), 3.0);
  return vec4(vec3(1.0, 0.9, 0.5), step(0.95, h) * dotv * tw);
}

void main() {
  float r = texture2D(uMap, vUv).r * 255.0;
  int idx = int(floor(r / 20.0 + 0.5));
  if (idx == 0) discard;

  vec4 fx = vec4(0.0);
  if (idx == 1) fx = fireFx(vP, uTime);
  else if (idx == 2) fx = webFx(vUv, uTime);
  else if (idx == 3) fx = toxicFx(vP, uTime);
  else if (idx == 4) fx = magicFx(vP, uTime);
  else if (idx == 5) fx = techFx(vUv, uTime);
  else if (idx == 6) fx = stormFx(vP, uTime);
  else if (idx == 7) fx = lightsFx(vUv, uTime);
  else if (idx == 8) fx = dustFx(vP, uTime);
  else if (idx == 9) fx = sparkleFx(vUv, uTime);

  if (fx.a < 0.003) discard;
  gl_FragColor = fx;
}
`;

function DomainEffects({ terrain }: { terrain: Terrain }) {
  const texture = useMemo(() => {
    const t = new THREE.DataTexture(terrain.effectData, TEX_W, TEX_H, THREE.RGBAFormat);
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestFilter;
    t.wrapS = THREE.RepeatWrapping;
    t.needsUpdate = true;
    return t;
  }, [terrain]);

  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uMap: { value: texture } }),
    [texture]
  );

  useEffect(() => () => texture.dispose(), [texture]);

  useFrame((_, delta) => {
    uniforms.uTime.value += delta;
  });

  return (
    <mesh scale={1.004} raycast={() => null}>
      <sphereGeometry args={[2, 128, 128]} />
      <shaderMaterial
        vertexShader={EFFECT_VERTEX}
        fragmentShader={EFFECT_FRAGMENT}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

function CloudLayer() {
  const ref = useRef<THREE.Mesh>(null);

  const texture = useMemo(() => {
    const w = 1024;
    const h = 512;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    const image = ctx.createImageData(w, h);

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const [n, r] = terrainNoise((x + 0.5) / w, (y + 0.5) / h + 0.37);
        const a = smoothstep(0.5, 0.75, 0.6 * n + 0.4 * r) * 0.55;
        const o = (y * w + x) * 4;
        image.data[o] = 236;
        image.data[o + 1] = 238;
        image.data[o + 2] = 240;
        image.data[o + 3] = a * 255;
      }
    }

    ctx.putImageData(image, 0, 0);
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    return t;
  }, []);

  useEffect(() => () => texture.dispose(), [texture]);

  // Clouds drift slowly relative to the ground.
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.012;
  });

  return (
    <mesh ref={ref} scale={1.02} raycast={() => null}>
      <sphereGeometry args={[2, 96, 96]} />
      <meshStandardMaterial map={texture} transparent depthWrite={false} roughness={1} />
    </mesh>
  );
}

function BattleworldGlobe({ selectedDomainId, onDomainSelect, hideLabels }: BattleworldSceneProps) {
  const globeRef = useRef<THREE.Group>(null);
  const [hoveredId, setHoveredId] = useState<number | null>(null);

  const { terrain, canvas, image, texture, bumpTexture } = useMemo(() => {
    const terrain = buildTerrain();

    const canvas = document.createElement("canvas");
    canvas.width = TEX_W;
    canvas.height = TEX_H;
    const image = canvas.getContext("2d")!.createImageData(TEX_W, TEX_H);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.anisotropy = 8;

    const bumpTexture = new THREE.CanvasTexture(terrain.bumpCanvas);
    bumpTexture.wrapS = THREE.RepeatWrapping;

    return { terrain, canvas, image, texture, bumpTexture };
  }, []);

  useEffect(() => {
    paint(canvas.getContext("2d")!, image, terrain, selectedDomainId, hoveredId);
    texture.needsUpdate = true;
  }, [canvas, image, terrain, texture, selectedDomainId, hoveredId]);

  useEffect(
    () => () => {
      texture.dispose();
      bumpTexture.dispose();
    },
    [texture, bumpTexture]
  );

  useEffect(() => {
    document.body.style.cursor = hoveredId !== null ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hoveredId]);

  useFrame((_, delta) => {
    // Pause auto-rotation while hovering a domain so it's easy to click.
    if (globeRef.current && hoveredId === null) {
      globeRef.current.rotation.y += delta * 0.03;
    }
  });

  function idFromEvent(event: ThreeEvent<PointerEvent | MouseEvent>): number | null {
    if (!event.uv) return null;
    const x = clamp(Math.floor(event.uv.x * TEX_W), 0, TEX_W - 1);
    const y = clamp(Math.floor((1 - event.uv.y) * TEX_H), 0, TEX_H - 1);
    const id = terrain.ids[y * TEX_W + x];
    return id > 0 ? id : null;
  }

  return (
    <group ref={globeRef} rotation={[0.2, 0, 0]}>
      <mesh
        onPointerMove={(e) => {
          e.stopPropagation();
          const id = idFromEvent(e);
          setHoveredId((current) => (current === id ? current : id));
        }}
        onPointerOut={() => setHoveredId(null)}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > 4) return; // it was a drag, not a click
          const id = idFromEvent(e);
          if (id !== null) onDomainSelect(id);
        }}
      >
        <sphereGeometry args={[2, 128, 128]} />
        <meshStandardMaterial
          map={texture}
          bumpMap={bumpTexture}
          bumpScale={3}
          roughness={1}
          metalness={0.02}
        />
      </mesh>

      {/* Atmosphere */}
      <mesh scale={1.045}>
        <sphereGeometry args={[2, 64, 64]} />
        <meshBasicMaterial
          color="#8FA3B8"
          side={THREE.BackSide}
          transparent
          opacity={0.1}
          depthWrite={false}
        />
      </mesh>

      <DomainEffects terrain={terrain} />
      <CloudLayer />
      {!hideLabels && <DomainLabels selectedId={selectedDomainId} hoveredId={hoveredId} />}
    </group>
  );
}

function ResponsiveCamera() {
  const { camera, size } = useThree();

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const vFov = THREE.MathUtils.degToRad(cam.fov);
    const aspect = size.width / size.height;
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
    const fit = Math.min(vFov, hFov);
    const radius = 2.2; // globe plus gold ring

    cam.position.set(0, 0, radius / Math.sin(fit / 2));
    cam.updateProjectionMatrix();
  }, [camera, size]);

  return null;
}

export default function BattleworldScene({
  selectedDomainId,
  onDomainSelect,
  hideLabels,
}: BattleworldSceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 8.6], fov: 40 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true }}
    >
      <color attach="background" args={["#020305"]} />

      <ambientLight intensity={0.35} />
      <directionalLight color="#FFE9C8" position={[-4, 3, 5]} intensity={3} />

      <Stars radius={80} depth={45} count={500} factor={1.5} fade speed={0.1} />
      <ResponsiveCamera />

      <BattleworldGlobe
        selectedDomainId={selectedDomainId}
        onDomainSelect={onDomainSelect}
        hideLabels={hideLabels}
      />

      <OrbitControls
        enableDamping
        dampingFactor={0.06}
        enablePan={false}
        minDistance={4}
        maxDistance={20}
        rotateSpeed={0.55}
        zoomSpeed={0.7}
        minPolarAngle={0.4}
        maxPolarAngle={Math.PI - 0.4}
      />
    </Canvas>
  );
}