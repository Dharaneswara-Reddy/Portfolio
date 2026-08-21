import * as THREE from "three";

/**
 * All imagery in the scene is generated at runtime — there are no image files
 * to ship, cache-bust or 404. Everything here is deterministic given a seed,
 * and cached so repeated requests share one GPU upload.
 */

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Periodic value noise. The lattice wraps on x every `period` cells so that
 * an equirectangular texture has no seam where u = 0 meets u = 1.
 */
function makeNoise(seed: number) {
  const rand = mulberry32(seed);
  const SIZE = 256;
  const table = new Float32Array(SIZE * SIZE);
  for (let i = 0; i < table.length; i++) table[i] = rand();

  const at = (ix: number, iy: number, period: number) => {
    const x = ((ix % period) + period) % period;
    const y = Math.min(Math.max(iy, 0), SIZE - 1);
    return table[(y % SIZE) * SIZE + (x % SIZE)];
  };

  const smooth = (t: number) => t * t * (3 - 2 * t);

  return (x: number, y: number, period: number) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = smooth(x - ix);
    const fy = smooth(y - iy);

    const a = at(ix, iy, period);
    const b = at(ix + 1, iy, period);
    const c = at(ix, iy + 1, period);
    const d = at(ix + 1, iy + 1, period);

    return a * (1 - fx) * (1 - fy) + b * fx * (1 - fy) + c * (1 - fx) * fy + d * fx * fy;
  };
}

function fbm(
  noise: ReturnType<typeof makeNoise>,
  x: number,
  y: number,
  basePeriod: number,
  octaves: number,
) {
  let value = 0;
  let amplitude = 0.5;
  let frequency = 1;
  let total = 0;

  for (let o = 0; o < octaves; o++) {
    value += noise(x * frequency, y * frequency, basePeriod * frequency) * amplitude;
    total += amplitude;
    amplitude *= 0.5;
    frequency *= 2;
  }

  return value / total;
}

/**
 * Averaging octaves pulls fBm into a narrow band around 0.5, which leaves a
 * planet looking like one flat tone. Stretching the result around its mean
 * restores the contrast needed for land to read against sea.
 */
function contrast(value: number, amount: number) {
  return Math.min(1, Math.max(0, (value - 0.5) * amount + 0.5));
}

const terrainCache = new Map<string, THREE.DataTexture>();

export type TerrainStyle = "rocky" | "gas" | "icy" | "molten";

/**
 * Packs four grayscale channels the planet shader reads:
 *   R = elevation, G = fine detail, B = band / crater mask, A = specular mask.
 * Colour is applied in the shader, so a handful of these serve every planet.
 */
export function terrainTexture(
  size: number,
  seed: number,
  style: TerrainStyle = "rocky",
): THREE.DataTexture {
  const key = `${size}:${seed}:${style}`;
  const cached = terrainCache.get(key);
  if (cached) return cached;

  const noise = makeNoise(seed);
  const width = size;
  const height = size / 2;
  const data = new Uint8Array(width * height * 4);
  const basePeriod = 8;

  for (let y = 0; y < height; y++) {
    // Compress noise toward the poles so the equirect projection does not
    // smear features into streaks at the top and bottom of the sphere.
    const v = y / height;
    const latitude = (v - 0.5) * Math.PI;
    const poleFalloff = Math.cos(latitude);

    for (let x = 0; x < width; x++) {
      const u = x / width;
      const nx = u * basePeriod;
      const ny = v * basePeriod;
      const i = (y * width + x) * 4;

      let elevation: number;
      let detail = contrast(fbm(noise, nx * 4 + 11, ny * 4 + 7, basePeriod * 4, 3), 2.2);
      let band = 0;
      let specular = 0;

      if (style === "gas") {
        // Latitude bands warped by low-frequency turbulence.
        const turbulence = fbm(noise, nx * 1.5, ny * 1.5, basePeriod, 4);
        const bands = Math.sin(latitude * 9 + turbulence * 4.5);
        elevation = 0.5 + bands * 0.28 + (turbulence - 0.5) * 0.25;
        band = 0.5 + bands * 0.5;
        detail = turbulence;
      } else if (style === "icy") {
        const base = contrast(fbm(noise, nx, ny, basePeriod, 5), 1.9);
        const cracks = Math.abs(fbm(noise, nx * 3, ny * 3, basePeriod * 3, 3) - 0.5) * 2;
        elevation = base * 0.55 + (1 - cracks) * 0.45;
        specular = Math.pow(1 - cracks, 3);
        band = cracks;
      } else if (style === "molten") {
        const base = fbm(noise, nx, ny, basePeriod, 5);
        const veins = 1 - Math.abs(fbm(noise, nx * 2.5, ny * 2.5, basePeriod * 2, 4) - 0.5) * 2;
        elevation = base;
        band = Math.pow(veins, 4);
        specular = band;
      } else {
        // Push the histogram apart so land and sea read as distinct regions
        // instead of one muddy mid-tone.
        const continents = contrast(fbm(noise, nx, ny, basePeriod, 6), 2.3);
        elevation = continents * (0.84 + poleFalloff * 0.16);
        // Only water takes a specular highlight.
        specular = elevation < 0.45 ? 1 : 0;
        band = contrast(fbm(noise, nx * 8 + 31, ny * 8 + 19, basePeriod * 8, 2), 1.8);
      }

      data[i] = Math.max(0, Math.min(255, elevation * 255));
      data[i + 1] = Math.max(0, Math.min(255, detail * 255));
      data[i + 2] = Math.max(0, Math.min(255, band * 255));
      data[i + 3] = Math.max(0, Math.min(255, specular * 255));
    }
  }

  const texture = new THREE.DataTexture(data, width, height, THREE.RGBAFormat);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.colorSpace = THREE.NoColorSpace;
  texture.needsUpdate = true;

  terrainCache.set(key, texture);
  return texture;
}

const cloudCache = new Map<string, THREE.DataTexture>();

/** Soft cloud cover written into the alpha channel. */
export function cloudTexture(size: number, seed: number): THREE.DataTexture {
  const key = `${size}:${seed}`;
  const cached = cloudCache.get(key);
  if (cached) return cached;

  const noise = makeNoise(seed);
  const width = size;
  const height = size / 2;
  const data = new Uint8Array(width * height * 4);
  const basePeriod = 6;

  for (let y = 0; y < height; y++) {
    const v = y / height;
    const latitude = (v - 0.5) * Math.PI;
    // Clouds thin out at the poles and gather in mid-latitude belts.
    const belt = 0.55 + 0.45 * Math.cos(latitude * 3.2);

    for (let x = 0; x < width; x++) {
      const u = x / width;
      const value = contrast(fbm(noise, u * basePeriod, v * basePeriod, basePeriod, 5), 2.1);
      // A high cut-off leaves open sky between the cloud systems; without it
      // the whole planet ends up under a flat grey sheet.
      const shaped = Math.max(0, value * belt - 0.46) / 0.54;
      const i = (y * width + x) * 4;

      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
      data[i + 3] = Math.min(255, Math.pow(shaped, 1.25) * 255);
    }
  }

  const texture = new THREE.DataTexture(data, width, height, THREE.RGBAFormat);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.colorSpace = THREE.NoColorSpace;
  texture.needsUpdate = true;

  cloudCache.set(key, texture);
  return texture;
}

let starSprite: THREE.CanvasTexture | null = null;

/** Tight radial falloff used for star and dust points. */
export function pointSprite(): THREE.CanvasTexture {
  if (starSprite) return starSprite;

  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  const gradient = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2,
  );
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.16, "rgba(255,255,255,0.92)");
  gradient.addColorStop(0.4, "rgba(255,255,255,0.28)");
  gradient.addColorStop(0.72, "rgba(255,255,255,0.05)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  starSprite = new THREE.CanvasTexture(canvas);
  starSprite.colorSpace = THREE.SRGBColorSpace;
  return starSprite;
}

let nebulaSprite: THREE.CanvasTexture | null = null;

/** Irregular soft blob — several of these overlap to fake volume. */
export function nebulaCloudSprite(): THREE.CanvasTexture {
  if (nebulaSprite) return nebulaSprite;

  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const rand = mulberry32(9271);

  ctx.clearRect(0, 0, size, size);
  ctx.globalCompositeOperation = "lighter";

  // Stack off-centre gradients so the silhouette is never a perfect circle.
  for (let i = 0; i < 22; i++) {
    const radius = size * (0.1 + rand() * 0.26);
    const angle = rand() * Math.PI * 2;
    const distance = rand() * size * 0.22;
    const cx = size / 2 + Math.cos(angle) * distance;
    const cy = size / 2 + Math.sin(angle) * distance;

    const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    const alpha = 0.05 + rand() * 0.07;
    gradient.addColorStop(0, `rgba(255,255,255,${alpha})`);
    gradient.addColorStop(0.5, `rgba(255,255,255,${alpha * 0.4})`);
    gradient.addColorStop(1, "rgba(255,255,255,0)");

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fade the border so tiles never show a hard square edge.
  ctx.globalCompositeOperation = "destination-in";
  const mask = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.1,
    size / 2,
    size / 2,
    size / 2,
  );
  mask.addColorStop(0, "rgba(255,255,255,1)");
  mask.addColorStop(0.7, "rgba(255,255,255,0.7)");
  mask.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, size, size);

  nebulaSprite = new THREE.CanvasTexture(canvas);
  nebulaSprite.colorSpace = THREE.SRGBColorSpace;
  return nebulaSprite;
}

export function disposeTextureCaches() {
  terrainCache.forEach((texture) => texture.dispose());
  terrainCache.clear();
  cloudCache.forEach((texture) => texture.dispose());
  cloudCache.clear();
  starSprite?.dispose();
  starSprite = null;
  nebulaSprite?.dispose();
  nebulaSprite = null;
}
