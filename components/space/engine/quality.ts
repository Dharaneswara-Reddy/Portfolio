export type QualityTier = "high" | "medium" | "low";

export interface QualitySettings {
  tier: QualityTier;
  pixelRatio: number;
  bloom: boolean;
  grain: boolean;
  /** Sphere widthSegments for major planets. */
  planetSegments: number;
  /** Texture width for procedural planet surfaces (height is half this). */
  textureSize: number;
  /** Larger budget for the two planets the camera actually gets close to. */
  heroTextureSize: number;
  starCounts: [number, number, number];
  galaxyParticles: number;
  nebulaSprites: number;
  asteroidCount: number;
  exhaustParticles: number;
  dustParticles: number;
  /** Skip the raycast on some frames when the GPU is weak. */
  pickInterval: number;
}

const PRESETS: Record<QualityTier, Omit<QualitySettings, "tier" | "pixelRatio">> = {
  high: {
    bloom: true,
    grain: true,
    planetSegments: 64,
    textureSize: 384,
    heroTextureSize: 1024,
    starCounts: [3200, 2000, 1100],
    galaxyParticles: 18000,
    nebulaSprites: 54,
    asteroidCount: 420,
    exhaustParticles: 320,
    dustParticles: 900,
    pickInterval: 1,
  },
  medium: {
    bloom: true,
    grain: true,
    planetSegments: 48,
    textureSize: 256,
    heroTextureSize: 512,
    starCounts: [1800, 1100, 600],
    galaxyParticles: 9000,
    nebulaSprites: 30,
    asteroidCount: 220,
    exhaustParticles: 180,
    dustParticles: 480,
    pickInterval: 2,
  },
  low: {
    bloom: false,
    grain: false,
    planetSegments: 32,
    textureSize: 192,
    heroTextureSize: 320,
    starCounts: [900, 550, 320],
    galaxyParticles: 4000,
    nebulaSprites: 16,
    asteroidCount: 90,
    exhaustParticles: 90,
    dustParticles: 220,
    pickInterval: 3,
  },
};

/**
 * Picks a quality tier from coarse device signals. We deliberately avoid
 * probing WEBGL_debug_renderer_info because browsers increasingly freeze it
 * for fingerprinting reasons; device memory, core count and screen size are
 * good enough to keep phones out of the "high" bucket.
 */
export function detectQuality(): QualitySettings {
  if (typeof window === "undefined") {
    return { tier: "low", pixelRatio: 1, ...PRESETS.low };
  }

  const nav = window.navigator as Navigator & {
    deviceMemory?: number;
    hardwareConcurrency?: number;
  };

  const memory = nav.deviceMemory ?? 4;
  const cores = nav.hardwareConcurrency ?? 4;
  const isCoarse = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
  const narrow = Math.min(window.innerWidth, window.innerHeight) < 768;

  let tier: QualityTier = "high";

  if (isCoarse || narrow) {
    tier = "medium";
  }
  if (memory <= 4 || cores <= 4) {
    tier = tier === "high" ? "medium" : "low";
  }
  if (memory <= 2 || cores <= 2) {
    tier = "low";
  }

  const maxRatio = tier === "high" ? 2 : tier === "medium" ? 1.6 : 1.25;

  return {
    tier,
    pixelRatio: Math.min(window.devicePixelRatio || 1, maxRatio),
    ...PRESETS[tier],
  };
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
