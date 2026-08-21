import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";

import { AsteroidField } from "./Asteroids";
import { CameraRig, type Waypoint } from "./CameraRig";
import { CosmicDust } from "./CosmicDust";
import { Galaxy } from "./Galaxy";
import { GradeShader } from "./GradeShader";
import { Nebula } from "./Nebula";
import { OrbitalSystem } from "./OrbitalSystem";
import { Planet } from "./Planet";
import { SpaceStation } from "./SpaceStation";
import { Spacecraft } from "./Spacecraft";
import { Starfield } from "./Starfield";
import { Wormhole } from "./Wormhole";
import { createOrbitRing } from "./OrbitRing";
import type { QualitySettings } from "./quality";
import { disposeTextureCaches } from "./textures";

export type HotspotKind = "planet" | "skill" | "project" | "station";

export interface Hotspot {
  id: string;
  kind: HotspotKind;
  chapter: number;
  /** CSS pixels relative to the canvas. Updated in place every frame. */
  x: number;
  y: number;
  visible: boolean;
  /** 0-1 proximity, for scaling and fading labels. */
  proximity: number;
}

export interface SpaceEngineOptions {
  canvas: HTMLCanvasElement;
  quality: QualitySettings;
  reducedMotion: boolean;
  onHoverChange?: (hotspot: Hotspot | null) => void;
  onSelect?: (hotspot: Hotspot) => void;
  /** Fires once the first frame has actually been painted. */
  onReady?: () => void;
  /** Build progress, 0-1, with a short label for the loading readout. */
  onProgress?: (value: number, label: string) => void;
}

/* ------------------------------------------------------------------ */
/* World layout                                                        */
/*                                                                     */
/* One continuous space. Chapters sit progressively further down -Z,   */
/* and the camera threads a single spline through all of them, so no   */
/* scene is ever swapped or unloaded.                                  */
/* ------------------------------------------------------------------ */

const HOME_PLANET = new THREE.Vector3(34, -16, -95);
const ABOUT_PLANET = new THREE.Vector3(0, 0, -520);
const SKILL_STAR = new THREE.Vector3(0, 0, -1150);
const PROJECT_GALAXY = new THREE.Vector3(0, 0, -1900);
const STATION = new THREE.Vector3(0, 0, -2500);
const WORMHOLE = new THREE.Vector3(0, 0, -3100);
const SUN = new THREE.Vector3(-420, 180, 260);

/** Three waypoints per chapter: approach, arrival, departure. */
const WAYPOINTS: Waypoint[] = [
  // 01 Launch pad
  { position: [0, 8, 62], target: [34, -14, -92] },
  { position: [-8, 4, 6], target: [30, -16, -120] },
  { position: [-18, 0, -74], target: [22, -18, -200] },
  // 02 Home world — approach, then swing around the planet
  { position: [64, 28, -258], target: [8, 4, -498] },
  { position: [132, 8, -418], target: [0, 0, -520] },
  { position: [88, -24, -624], target: [0, 0, -520] },
  // 03 Star system — drop in from well above the ecliptic, so the orbits
  // read as ellipses rather than a single edge-on line
  { position: [46, 92, -892], target: [0, 2, -1118] },
  { position: [10, 80, -1006], target: [0, 0, -1150] },
  { position: [-54, 54, -1084], target: [0, 0, -1158] },
  // 04 Galaxy cluster
  { position: [-92, 26, -1498], target: [0, 6, -1858] },
  { position: [-32, 48, -1702], target: [0, 0, -1900] },
  { position: [62, 20, -1812], target: [0, -4, -1930] },
  // 05 Orbital station
  { position: [72, 30, -2282], target: [0, 0, -2472] },
  { position: [30, 8, -2432], target: [0, 0, -2500] },
  { position: [-36, -8, -2562], target: [0, 0, -2502] },
  // 06 Wormhole
  { position: [32, 14, -2828], target: [0, 0, -3060] },
  { position: [10, 4, -2958], target: [0, 0, -3100] },
  { position: [0, 0, -3038], target: [0, 0, -3220] },
];

/**
 * Curve parameter for each chapter's arrival, plus a trailing entry so the
 * final chapter still has somewhere to travel toward.
 */
const CHAPTER_ANCHORS = [0, 3 / 17, 6 / 17, 9 / 17, 12 / 17, 15 / 17, 1];

const SHIP_PATH = [
  new THREE.Vector3(120, 22, 30),
  new THREE.Vector3(55, 6, -60),
  new THREE.Vector3(-20, -14, -150),
  new THREE.Vector3(-120, 10, -330),
  new THREE.Vector3(-60, 44, -560),
  new THREE.Vector3(90, 30, -640),
  new THREE.Vector3(190, 0, -420),
  new THREE.Vector3(215, 18, -140),
];

interface SkillSpec {
  id: string;
  orbit: number;
  radius: number;
  hue: number;
  speed: number;
  inclination: number;
}

interface ProjectSpec extends SkillSpec {
  phase: number;
}

export interface WorldContent {
  skills: SkillSpec[];
  projects: ProjectSpec[];
  stationModules: string[];
}

/** Turns a 0-1 hue into a matched pair of surface colours. */
function hueColors(hue: number): { low: THREE.Color; high: THREE.Color; rim: THREE.Color } {
  const low = new THREE.Color().setHSL(hue, 0.62, 0.16);
  const high = new THREE.Color().setHSL((hue + 0.06) % 1, 0.5, 0.52);
  const rim = new THREE.Color().setHSL(hue, 0.85, 0.62);
  return { low, high, rim };
}

/**
 * A tiny procedural sky for the metallic surfaces to reflect.
 *
 * Physically-based metals get almost all of their appearance from reflections,
 * so with lights alone the hull and station render as near-black silhouettes.
 * This equirectangular gradient — dark space, a bright sun lobe, a faint
 * nebula wash — costs one 64x32 texture and makes them read as metal.
 */
function createEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const width = 64;
  const height = 32;
  const data = new Uint8Array(width * height * 4);

  const sun = SUN.clone().normalize();
  const direction = new THREE.Vector3();

  for (let y = 0; y < height; y++) {
    const phi = (y / (height - 1)) * Math.PI;

    for (let x = 0; x < width; x++) {
      const theta = (x / width) * Math.PI * 2;

      direction.set(
        Math.sin(phi) * Math.cos(theta),
        Math.cos(phi),
        Math.sin(phi) * Math.sin(theta),
      );

      const toSun = Math.max(direction.dot(sun), 0);
      const sunLobe = Math.pow(toSun, 48) * 5.2 + Math.pow(toSun, 6) * 0.34;
      // A cool wash from "below" keeps the unlit side from going pure black.
      const fill = 0.05 + Math.max(-direction.y, 0) * 0.06;

      const i = (y * width + x) * 4;
      data[i] = Math.min(255, (fill * 0.7 + sunLobe) * 255);
      data[i + 1] = Math.min(255, (fill * 0.85 + sunLobe * 0.97) * 255);
      data[i + 2] = Math.min(255, (fill * 1.4 + sunLobe * 0.92) * 255);
      data[i + 3] = 255;
    }
  }

  const equirect = new THREE.DataTexture(data, width, height, THREE.RGBAFormat);
  equirect.mapping = THREE.EquirectangularReflectionMapping;
  equirect.colorSpace = THREE.SRGBColorSpace;
  equirect.needsUpdate = true;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromEquirectangular(equirect).texture;

  pmrem.dispose();
  equirect.dispose();

  return environment;
}

function createStar(radius: number, color: THREE.ColorRepresentation) {
  const group = new THREE.Group();

  // A flat unlit sphere reads as a paper disc. Brightening toward the centre
  // of the visible disc gives the photosphere depth and a soft limb.
  const coreMaterial = new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vNormal = normalize(mat3(modelMatrix) * normal);
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vViewDir = normalize(cameraPosition - worldPosition.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uTime;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float facing = max(dot(normalize(vNormal), normalize(vViewDir)), 0.0);
        // White-hot at the centre, cooling toward the limb.
        vec3 color = mix(uColor * 0.55, vec3(1.0), pow(facing, 0.75));
        float shimmer = 0.97 + 0.03 * sin(uTime * 1.7);
        gl_FragColor = vec4(color * shimmer, 1.0);
      }
    `,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uTime: { value: 0 },
    },
  });

  const core = new THREE.Mesh(new THREE.SphereGeometry(radius, 32, 20), coreMaterial);
  group.add(core);

  const coronaMaterial = new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        // Two falloffs stacked: a tight corona and a wide halo. Kept below
        // full opacity so the additive blend does not clip to a hard disc.
        float corona = pow(max(1.0 - d, 0.0), 4.0) * 0.55;
        float halo = pow(max(1.0 - d, 0.0), 1.7) * 0.22;
        float flicker = 0.94 + 0.06 * sin(uTime * 0.9);
        gl_FragColor = vec4(uColor, (corona + halo) * flicker);
      }
    `,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uTime: { value: 0 },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const corona = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 9, radius * 9),
    coronaMaterial,
  );
  group.add(corona);

  return { group, core, corona, coronaMaterial, coreMaterial };
}

export class SpaceEngine {
  readonly hotspots: Hotspot[] = [];

  private readonly canvas: HTMLCanvasElement;
  private readonly quality: QualitySettings;
  private reducedMotion: boolean;
  private readonly options: SpaceEngineOptions;

  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera: THREE.PerspectiveCamera;
  private readonly rig: CameraRig;
  private readonly composer: EffectComposer;
  private readonly gradePass: ShaderPass;
  private readonly bloomPass?: UnrealBloomPass;
  private readonly clock = new THREE.Clock();

  private readonly starfield: Starfield;
  private readonly dust: CosmicDust;
  private readonly nebulae: Nebula[] = [];
  private readonly galaxies: Galaxy[] = [];
  private readonly planets: Planet[] = [];
  private readonly systems: OrbitalSystem[] = [];
  private readonly asteroids: AsteroidField[] = [];
  private readonly spacecraft: Spacecraft;
  private readonly station: SpaceStation;
  private readonly wormhole: Wormhole;
  private readonly stars: ReturnType<typeof createStar>[] = [];
  private readonly environment: THREE.Texture;

  private readonly pickables: THREE.Object3D[] = [];
  private readonly pickLookup = new Map<string, Hotspot>();
  private readonly anchors = new Map<string, THREE.Object3D>();
  private readonly hoverPlanets = new Map<string, Planet>();

  private readonly raycaster = new THREE.Raycaster();
  private readonly pointerNdc = new THREE.Vector2(-2, -2);
  private readonly projected = new THREE.Vector3();
  private readonly cameraForward = new THREE.Vector3();
  private readonly toHotspot = new THREE.Vector3();

  private hovered: Hotspot | null = null;
  private externalHighlight: string | null = null;
  private pointerInside = false;
  private pickingBlocked = false;
  private frame = 0;
  private rafId = 0;
  private running = false;
  private firstFramePainted = false;
  private activeChapter = 0;
  private disposed = false;

  private width = 1;
  private height = 1;

  constructor(options: SpaceEngineOptions, content: WorldContent) {
    this.options = options;
    this.canvas = options.canvas;
    this.quality = options.quality;
    this.reducedMotion = options.reducedMotion;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: this.quality.tier === "high",
      alpha: false,
      powerPreference: "high-performance",
      stencil: false,
    });
    this.renderer.setPixelRatio(this.quality.pixelRatio);
    this.renderer.setClearColor(0x02030a, 1);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    this.camera = new THREE.PerspectiveCamera(52, 1, 0.5, 12000);
    this.scene.add(this.camera);

    this.rig = new CameraRig({
      camera: this.camera,
      waypoints: WAYPOINTS,
      chapterAnchors: CHAPTER_ANCHORS,
      baseFov: 52,
    });

    // A distant sun lights the hard-surface objects; planets use their own
    // shaders and are lit by whichever star they belong to.
    const sunLight = new THREE.DirectionalLight(0xdce6ff, 2.6);
    sunLight.position.copy(SUN);
    this.scene.add(sunLight);
    this.scene.add(new THREE.AmbientLight(0x2b3560, 0.7));

    this.environment = createEnvironment(this.renderer);
    this.scene.environment = this.environment;
    this.scene.environmentIntensity = 1.6;

    const journeyCenter = new THREE.Vector3(0, 0, -1500);

    this.starfield = new Starfield(
      this.quality.starCounts,
      this.quality.pixelRatio,
      journeyCenter,
    );
    this.scene.add(this.starfield.group);

    this.dust = new CosmicDust(this.quality.dustParticles, this.quality.pixelRatio);
    this.scene.add(this.dust.group);

    this.report(0.08, "Star charts");
    this.buildChapterOne();
    this.report(0.26, "Home world");
    this.buildChapterTwo();
    this.report(0.44, "Star system");
    this.buildChapterThree(content.skills);
    this.report(0.6, "Galaxy cluster");
    this.buildChapterFour(content.projects);
    this.report(0.74, "Orbital station");
    this.station = this.buildChapterFive(content.stationModules);
    this.report(0.84, "Event horizon");
    this.wormhole = this.buildChapterSix();
    this.report(0.9, "Spacecraft");

    this.spacecraft = new Spacecraft({
      exhaustParticles: this.quality.exhaustParticles,
      pixelRatio: this.quality.pixelRatio,
      path: SHIP_PATH,
      loopDuration: 120,
      scale: 2.2,
      // Places the ship just entering the launch-pad framing at load, so the
      // opening shot always includes it and it flies across frame from there.
      // Solved against the chapter-01 camera pose rather than guessed.
      initialProgress: 0.066,
    });
    this.scene.add(this.spacecraft.group);
    // Exhaust particles are world-space and must not inherit the ship's transform.
    this.scene.add(this.spacecraft.exhaustParticles);

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));

    if (this.quality.bloom) {
      // A high threshold keeps bloom on genuine light sources — stars, engine
      // cores, the galaxy centre — instead of smearing every lit surface.
      this.bloomPass = new UnrealBloomPass(
        new THREE.Vector2(256, 256),
        this.quality.tier === "high" ? 0.42 : 0.34,
        0.7,
        0.86,
      );
      this.composer.addPass(this.bloomPass);
    }

    this.gradePass = new ShaderPass(GradeShader);
    this.gradePass.uniforms.uGrain.value = this.quality.grain ? 0.04 : 0;
    this.gradePass.renderToScreen = true;
    this.composer.addPass(this.gradePass);

    this.resize();
    this.applyFraming();

    this.rig.snapTo(0, 0);
    this.rig.update(0, false);
    this.report(0.96, "Compiling shaders");
  }

  private report(value: number, label: string) {
    this.options.onProgress?.(value, label);
  }

  /* ---------------------------------------------------------------- */
  /* World construction                                                */
  /* ---------------------------------------------------------------- */

  private buildChapterOne() {
    // The launch-pad world: a lived-in planet with clouds and night lights.
    const home = new Planet({
      radius: 30,
      segments: this.quality.planetSegments,
      seed: 1337,
      style: "rocky",
      colorLow: 0x0a2a52,
      colorHigh: 0x3e6a52,
      colorAccent: 0x6d7f5a,
      seaLevel: 0.47,
      bandStrength: 0.12,
      specular: 0.45,
      rimColor: 0x66a5ff,
      rimStrength: 0.75,
      atmosphere: 0x4d8cff,
      atmosphereStrength: 0.8,
      clouds: true,
      cloudOpacity: 0.42,
      nightStrength: 1.6,
      rotationSpeed: 0.014,
      axialTilt: 0.36,
      textureSize: this.quality.heroTextureSize,
    });
    home.group.position.copy(HOME_PLANET);
    home.setLightPosition(SUN);
    this.scene.add(home.group);
    this.planets.push(home);
    this.registerHotspot("home-planet", "planet", 0, home.group, home, home.surface);

    // A moon on a wide, slow orbit.
    const moonSystem = new OrbitalSystem(HOME_PLANET);
    moonSystem.setLightPosition(SUN);
    const moon = new Planet({
      radius: 5.4,
      segments: Math.max(24, this.quality.planetSegments / 2),
      seed: 502,
      style: "rocky",
      colorLow: 0x24262c,
      colorHigh: 0x6e707a,
      seaLevel: 0.5,
      bandStrength: 0.3,
      specular: 0.05,
      rimColor: 0x8fa6d8,
      rimStrength: 0.3,
      rotationSpeed: 0.02,
      textureSize: Math.max(128, this.quality.textureSize / 2),
    });
    moonSystem.add({
      id: "home-moon",
      planet: moon,
      orbit: 74,
      speed: 0.052,
      inclination: 0.22,
      phase: 1.1,
      ring: true,
      ringColor: 0x5f7fd0,
    });
    this.scene.add(moonSystem.group);
    this.systems.push(moonSystem);

    // Background galaxy, high and to the right, as in the reference frame.
    const galaxy = new Galaxy({
      particles: Math.round(this.quality.galaxyParticles * 0.55),
      radius: 150,
      arms: 2,
      spin: 0.02,
      twist: 3.1,
      coreColor: 0xffd9a8,
      midColor: 0xb98cff,
      edgeColor: 0x4a72ff,
      opacity: 0.75,
      pixelRatio: this.quality.pixelRatio,
    });
    galaxy.group.position.set(250, 95, -640);
    // Disc normal turned toward the launch-pad camera so the spiral reads as
    // a spiral rather than a thin edge-on streak.
    galaxy.group.rotation.set(1.42, 0.22, 0.38);
    this.scene.add(galaxy.group);
    this.galaxies.push(galaxy);

    const nebula = new Nebula({
      sprites: Math.round(this.quality.nebulaSprites * 0.5),
      size: new THREE.Vector3(320, 150, 300),
      scaleRange: [140, 380],
      colors: [0x3a2c8a, 0x1f4fa8, 0x6a3fbf],
      opacity: 0.2,
      drift: 12,
    });
    nebula.group.position.set(-180, 40, -420);
    this.scene.add(nebula.group);
    this.nebulae.push(nebula);
  }

  private buildChapterTwo() {
    const about = new Planet({
      radius: 62,
      segments: this.quality.planetSegments,
      seed: 8821,
      style: "rocky",
      colorLow: 0x1a1140,
      colorHigh: 0x8a6bc4,
      colorAccent: 0x4a3a86,
      seaLevel: 0.44,
      bandStrength: 0.22,
      specular: 0.9,
      rimColor: 0x9d7cff,
      rimStrength: 0.9,
      atmosphere: 0x8c6bff,
      atmosphereStrength: 1.05,
      clouds: true,
      cloudOpacity: 0.34,
      rotationSpeed: 0.009,
      axialTilt: -0.24,
      textureSize: this.quality.heroTextureSize,
    });
    about.group.position.copy(ABOUT_PLANET);
    about.setLightPosition(SUN);
    this.scene.add(about.group);
    this.planets.push(about);
    this.registerHotspot("about-planet", "planet", 1, about.group, about, about.surface);

    const system = new OrbitalSystem(ABOUT_PLANET);
    system.setLightPosition(SUN);
    const moon = new Planet({
      radius: 10,
      segments: Math.max(24, this.quality.planetSegments / 2),
      seed: 3311,
      style: "icy",
      colorLow: 0x33405e,
      colorHigh: 0xcfe0ff,
      seaLevel: 0.42,
      bandStrength: 0.34,
      specular: 1.4,
      rimColor: 0x9ec4ff,
      rimStrength: 0.5,
      rotationSpeed: 0.016,
      textureSize: Math.max(128, this.quality.textureSize / 2),
    });
    system.add({
      id: "about-moon",
      planet: moon,
      orbit: 128,
      speed: 0.036,
      inclination: -0.3,
      phase: 2.4,
      ringColor: 0x8a6bff,
    });
    this.scene.add(system.group);
    this.systems.push(system);

    // A wide equatorial ring of debris to give the planet scale.
    const belt = new AsteroidField({
      count: Math.round(this.quality.asteroidCount * 0.28),
      innerRadius: 92,
      outerRadius: 118,
      height: 3,
      sizeRange: [0.3, 1.5],
      orbitSpeed: 0.045,
    });
    belt.group.position.copy(ABOUT_PLANET);
    belt.group.rotation.set(0.34, 0, 0.12);
    this.scene.add(belt.group);
    this.asteroids.push(belt);

    const nebula = new Nebula({
      sprites: Math.round(this.quality.nebulaSprites * 0.6),
      size: new THREE.Vector3(420, 200, 380),
      scaleRange: [180, 460],
      colors: [0x4b2a9c, 0x2350b8, 0x7a3fd0],
      opacity: 0.22,
      drift: 16,
    });
    nebula.group.position.set(120, -30, -760);
    this.scene.add(nebula.group);
    this.nebulae.push(nebula);
  }

  private buildChapterThree(skills: SkillSpec[]) {
    const star = createStar(15, 0xffe2b0);
    star.group.position.copy(SKILL_STAR);
    this.scene.add(star.group);
    this.stars.push(star);

    // The star itself is the light source for everything in this system.
    const starLight = new THREE.PointLight(0xffd9a0, 900, 700, 2);
    starLight.position.copy(SKILL_STAR);
    this.scene.add(starLight);

    const system = new OrbitalSystem(SKILL_STAR);
    system.setLightPosition(SKILL_STAR);

    skills.forEach((skill, index) => {
      const colors = hueColors(skill.hue);
      const planet = new Planet({
        radius: skill.radius,
        segments: Math.max(24, Math.round(this.quality.planetSegments * 0.6)),
        seed: 4000 + index * 137,
        style: index % 3 === 0 ? "gas" : index % 3 === 1 ? "rocky" : "icy",
        colorLow: colors.low,
        colorHigh: colors.high,
        colorAccent: colors.rim,
        seaLevel: 0.45,
        bandStrength: index % 3 === 0 ? 0.55 : 0.2,
        specular: 0.6,
        rimColor: colors.rim,
        rimStrength: 1.1,
        atmosphere: colors.rim,
        atmosphereStrength: 0.9,
        rotationSpeed: 0.05 + index * 0.008,
        axialTilt: 0.2 + index * 0.05,
        textureSize: Math.max(128, this.quality.textureSize / 2),
      });

      system.add({
        id: skill.id,
        planet,
        orbit: skill.orbit,
        speed: skill.speed,
        inclination: skill.inclination,
        phase: (index / skills.length) * Math.PI * 2,
        ringColor: colors.rim,
      });

      this.registerHotspot(skill.id, "skill", 2, planet.group, planet, planet.surface);
    });

    this.scene.add(system.group);
    this.systems.push(system);

    const belt = new AsteroidField({
      count: Math.round(this.quality.asteroidCount * 0.55),
      innerRadius: 92,
      outerRadius: 108,
      height: 4,
      sizeRange: [0.3, 1.4],
      orbitSpeed: 0.025,
    });
    belt.group.position.copy(SKILL_STAR);
    this.scene.add(belt.group);
    this.asteroids.push(belt);
  }

  private buildChapterFour(projects: ProjectSpec[]) {
    const galaxy = new Galaxy({
      particles: this.quality.galaxyParticles,
      radius: 175,
      arms: 4,
      spin: 0.03,
      twist: 2.7,
      coreColor: 0xffe8c4,
      midColor: 0xa07dff,
      edgeColor: 0x3c74ff,
      opacity: 0.72,
      pixelRatio: this.quality.pixelRatio,
    });
    galaxy.group.position.copy(PROJECT_GALAXY);
    // Tilt the disc toward the incoming camera for a three-quarter view.
    galaxy.group.rotation.set(1.08, 0.2, 0.36);
    this.scene.add(galaxy.group);
    this.galaxies.push(galaxy);

    const coreLight = new THREE.PointLight(0xffd9b0, 1400, 900, 2);
    coreLight.position.copy(PROJECT_GALAXY);
    this.scene.add(coreLight);

    const system = new OrbitalSystem(PROJECT_GALAXY);
    system.setLightPosition(PROJECT_GALAXY);
    // Share the galaxy's tilt so the project worlds orbit within its disc
    // rather than cutting across it on an unrelated plane.
    system.group.rotation.copy(galaxy.group.rotation);

    projects.forEach((project, index) => {
      const colors = hueColors(project.hue);
      const planet = new Planet({
        radius: project.radius,
        segments: Math.max(28, Math.round(this.quality.planetSegments * 0.7)),
        seed: 7000 + index * 313,
        style: index % 2 === 0 ? "rocky" : "gas",
        colorLow: colors.low,
        colorHigh: colors.high,
        colorAccent: colors.rim,
        seaLevel: 0.46,
        bandStrength: index % 2 === 0 ? 0.2 : 0.5,
        specular: 0.8,
        rimColor: colors.rim,
        rimStrength: 1.2,
        atmosphere: colors.rim,
        atmosphereStrength: 1.1,
        clouds: index % 2 === 0,
        cloudOpacity: 0.34,
        rotationSpeed: 0.03 + index * 0.006,
        axialTilt: -0.18 + index * 0.09,
        textureSize: Math.max(128, this.quality.textureSize / 2),
      });

      system.add({
        id: project.id,
        planet,
        orbit: project.orbit,
        speed: project.speed,
        inclination: project.inclination,
        phase: project.phase,
        ringColor: colors.rim,
      });

      this.registerHotspot(project.id, "project", 3, planet.group, planet, planet.surface);
    });

    this.scene.add(system.group);
    this.systems.push(system);

    const nebula = new Nebula({
      sprites: this.quality.nebulaSprites,
      size: new THREE.Vector3(520, 240, 480),
      scaleRange: [200, 520],
      colors: [0x51269e, 0x1f57c4, 0x8b3fd6, 0x2a7fb8],
      opacity: 0.26,
      drift: 18,
    });
    nebula.group.position.copy(PROJECT_GALAXY).add(new THREE.Vector3(0, 20, 160));
    this.scene.add(nebula.group);
    this.nebulae.push(nebula);

    const belt = new AsteroidField({
      count: this.quality.asteroidCount,
      innerRadius: 118,
      outerRadius: 152,
      height: 10,
      sizeRange: [0.4, 2.6],
      orbitSpeed: 0.014,
    });
    belt.group.position.copy(PROJECT_GALAXY);
    belt.group.rotation.set(1.08, 0.2, 0.36);
    this.scene.add(belt.group);
    this.asteroids.push(belt);
  }

  private buildChapterFive(moduleIds: string[]) {
    const station = new SpaceStation({
      moduleIds,
      scale: 2.1,
      detail: this.quality.tier === "low" ? "low" : "high",
    });
    station.group.position.copy(STATION);
    this.scene.add(station.group);

    // Local key light: the distant sun alone leaves the station in silhouette
    // against the void at this range.
    const stationLight = new THREE.PointLight(0xbcd2ff, 9000, 520, 2);
    stationLight.position.copy(STATION).add(new THREE.Vector3(70, 46, 90));
    this.scene.add(stationLight);

    for (const pod of station.pods) {
      this.registerHotspot(pod.id, "station", 4, pod.anchor, null, pod.mesh);
    }

    // The planet the station orbits, kept off to one side as a backdrop.
    const host = new Planet({
      radius: 78,
      segments: this.quality.planetSegments,
      seed: 9152,
      style: "gas",
      colorLow: 0x14213f,
      colorHigh: 0x4f74b8,
      colorAccent: 0x8fb4e8,
      seaLevel: 0.4,
      bandStrength: 0.62,
      specular: 0.3,
      rimColor: 0x7fb0ff,
      rimStrength: 0.85,
      atmosphere: 0x5f93ff,
      atmosphereStrength: 0.95,
      rotationSpeed: 0.011,
      axialTilt: 0.16,
      textureSize: this.quality.textureSize,
    });
    host.group.position.set(96, -128, -2820);
    host.setLightPosition(SUN);
    this.scene.add(host.group);
    this.planets.push(host);

    // Orbital trajectory line, echoing the timeline in the HTML.
    const trajectory = createOrbitRing(150, 0x7fb0ff, 0.14, 200);
    trajectory.position.copy(STATION);
    trajectory.rotation.set(0.42, 0, 0.2);
    this.scene.add(trajectory);

    return station;
  }

  private buildChapterSix() {
    const wormhole = new Wormhole({
      mouthRadius: 58,
      depth: 300,
      particles: this.quality.tier === "low" ? 240 : 900,
      pixelRatio: this.quality.pixelRatio,
    });
    wormhole.group.position.copy(WORMHOLE);
    this.scene.add(wormhole.group);

    const nebula = new Nebula({
      sprites: Math.round(this.quality.nebulaSprites * 0.7),
      size: new THREE.Vector3(360, 220, 200),
      scaleRange: [160, 400],
      colors: [0x3b1f8f, 0x2246b8, 0x7b35c9],
      opacity: 0.3,
      drift: 20,
    });
    nebula.group.position.copy(WORMHOLE).add(new THREE.Vector3(0, 0, 140));
    this.scene.add(nebula.group);
    this.nebulae.push(nebula);

    return wormhole;
  }

  private registerHotspot(
    id: string,
    kind: HotspotKind,
    chapter: number,
    anchor: THREE.Object3D,
    planet: Planet | null,
    pickMesh: THREE.Object3D,
  ) {
    const hotspot: Hotspot = { id, kind, chapter, x: 0, y: 0, visible: false, proximity: 0 };
    this.hotspots.push(hotspot);
    this.anchors.set(id, anchor);
    this.pickables.push(pickMesh);
    this.pickLookup.set(pickMesh.uuid, hotspot);
    if (planet) this.hoverPlanets.set(id, planet);
  }

  /* ---------------------------------------------------------------- */
  /* Public API                                                        */
  /* ---------------------------------------------------------------- */

  start() {
    if (this.running || this.disposed) return;
    this.running = true;
    this.clock.start();
    this.loop();
  }

  stop() {
    this.running = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = 0;
    this.clock.stop();
  }

  setJourney(chapter: number, local: number) {
    this.rig.setJourney(chapter, local);
  }

  snapJourney(chapter: number, local: number) {
    this.rig.snapTo(chapter, local);
  }

  /**
   * Which chapter's markers to show. Tracked separately from the camera
   * because the camera arrives at a destination as its section reaches the
   * top of the viewport, while the labels should follow whatever the reader
   * is actually looking at.
   */
  setActiveChapter(chapter: number) {
    this.activeChapter = chapter;
  }

  setPointer(x: number, y: number, inside: boolean) {
    this.pointerNdc.set(x, y);
    this.pointerInside = inside;
    this.rig.setPointer(x, y);
  }

  /** Suppresses planet hover while the pointer is over readable content. */
  setPickingBlocked(blocked: boolean) {
    this.pickingBlocked = blocked;
    if (blocked && this.hovered) this.setHovered(null);
  }

  /**
   * Immediate hit test, for taps. Touch devices get no hover pass beforehand,
   * so the raycast has to happen inside the same gesture that selects.
   */
  pickAt(x: number, y: number): Hotspot | null {
    this.pointerNdc.set(x, y);
    this.pointerInside = true;
    this.updatePicking();
    return this.hovered;
  }

  setReducedMotion(value: boolean) {
    this.reducedMotion = value;
  }

  /**
   * Two colour grades for the same scene. "nebula" lifts the blacks and warms
   * the mid-tones for viewers who find the deep-space grade too dark; it is
   * the 3D half of the site's brightness control.
   */
  setGrade(mode: "deep-space" | "nebula") {
    const nebula = mode === "nebula";

    this.gradePass.uniforms.uExposure.value = nebula ? 1.34 : 1.0;
    this.gradePass.uniforms.uSaturation.value = nebula ? 1.0 : 1.06;
    this.gradePass.uniforms.uVignette.value = nebula ? 0.52 : 0.9;
    (this.gradePass.uniforms.uHazeColor.value as THREE.Color).set(
      nebula ? 0x4a5a9e : 0x2a3a7a,
    );
    (this.gradePass.uniforms.uShadowTint.value as THREE.Color).set(
      nebula ? 0x1e2a55 : 0x0a0f24,
    );

    this.renderer.setClearColor(nebula ? 0x080c1c : 0x02030a, 1);
    if (this.bloomPass) this.bloomPass.strength = nebula ? 0.5 : 0.62;
  }

  /** Fires a select for whatever is currently hovered, if anything. */
  activateHovered() {
    if (this.hovered) this.options.onSelect?.(this.hovered);
  }

  /**
   * Lights a body from the HTML side, so hovering a skill or project in the
   * text also highlights its planet. Kept separate from pointer hover so the
   * two cannot fight over the same state.
   */
  setExternalHighlight(id: string | null) {
    if (this.externalHighlight === id) return;

    if (this.externalHighlight && this.externalHighlight !== this.hovered?.id) {
      this.hoverPlanets.get(this.externalHighlight)?.setHovered(false);
      this.station.setPodHovered(this.externalHighlight, false);
    }

    this.externalHighlight = id;

    if (id) {
      this.hoverPlanets.get(id)?.setHovered(true);
      this.station.setPodHovered(id, true);
    }
  }

  /** Screen position of a body, for pinning HTML to it on demand. */
  getHotspot(id: string): Hotspot | undefined {
    return this.hotspots.find((hotspot) => hotspot.id === id);
  }

  resize() {
    const width = this.canvas.clientWidth || window.innerWidth;
    const height = this.canvas.clientHeight || window.innerHeight;

    this.width = width;
    this.height = height;

    this.camera.aspect = width / height;
    // Widen the lens on tall, narrow viewports so subjects still fit.
    this.rig.setBaseFov(width / height < 0.8 ? 68 : 52);
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(width, height, false);
    this.composer.setSize(width, height);
    this.bloomPass?.setSize(Math.round(width / 2), Math.round(height / 2));

    this.updateProjectionScale();
    this.applyFraming();
  }

  /**
   * Converts a world-space radius into screen pixels at one unit of depth:
   * `pixels = radius * scale / distance`. Every point sprite sizes itself with
   * this, so particles keep a consistent physical size across viewports
   * instead of being tuned to one window shape.
   */
  private updateProjectionScale() {
    const scale = this.height / (2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov) / 2));

    this.starfield.setProjectionScale(scale);
    this.dust.setProjectionScale(scale);
    for (const galaxy of this.galaxies) galaxy.setProjectionScale(scale);
    this.spacecraft.setProjectionScale(scale);
    this.wormhole.setProjectionScale(scale);
  }

  private applyFraming() {
    // Desktop keeps the text column clear on the left by pushing the subject
    // right. Narrow viewports have no room beside the text, so the subject is
    // lifted well above it into the top third of the frame instead — the
    // scene is recomposed for the shape of the screen, not just scaled down.
    const wide = this.width / this.height >= 1.05;
    this.rig.setFraming(wide ? 0.26 : 0.04, wide ? 0.02 : 0.34);
  }

  dispose() {
    this.disposed = true;
    this.stop();

    this.starfield.dispose();
    this.dust.dispose();
    for (const nebula of this.nebulae) nebula.dispose();
    for (const galaxy of this.galaxies) galaxy.dispose();
    for (const planet of this.planets) planet.dispose();
    for (const system of this.systems) system.dispose();
    for (const field of this.asteroids) field.dispose();
    for (const star of this.stars) {
      star.core.geometry.dispose();
      star.coreMaterial.dispose();
      star.corona.geometry.dispose();
      star.coronaMaterial.dispose();
    }
    this.spacecraft.dispose();
    this.station.dispose();
    this.wormhole.dispose();

    this.environment.dispose();
    this.scene.environment = null;
    this.composer.dispose();
    this.gradePass.dispose();
    this.bloomPass?.dispose();
    disposeTextureCaches();
    this.renderer.dispose();

    this.scene.clear();
    this.hotspots.length = 0;
    this.pickables.length = 0;
    this.pickLookup.clear();
    this.anchors.clear();
    this.hoverPlanets.clear();
  }

  /* ---------------------------------------------------------------- */
  /* Frame loop                                                        */
  /* ---------------------------------------------------------------- */

  private loop = () => {
    if (!this.running) return;
    this.rafId = requestAnimationFrame(this.loop);

    const rawDelta = this.clock.getDelta();
    // Simulation dt is clamped hard so a backgrounded tab cannot fast-forward
    // particles into a burst when it returns.
    const delta = Math.min(rawDelta, 0.05);
    // Camera and pointer smoothing use a much looser clamp: with the tight
    // one, anything rendering below 20fps would ease at less than real time
    // and visibly trail the scroll position.
    const responseDelta = Math.min(rawDelta, 0.25);
    const elapsed = this.clock.getElapsedTime();
    const animate = !this.reducedMotion;

    this.frame++;

    this.rig.update(responseDelta, animate);

    this.starfield.update(elapsed, this.camera, animate);
    this.dust.update(elapsed, this.camera, animate);

    for (const nebula of this.nebulae) nebula.update(elapsed, animate);
    for (const galaxy of this.galaxies) galaxy.update(elapsed, this.camera, animate);
    for (const system of this.systems) system.update(delta, animate);
    for (const field of this.asteroids) field.update(elapsed, animate);
    for (const planet of this.planets) planet.update(delta, animate);

    for (const star of this.stars) {
      star.corona.quaternion.copy(this.camera.quaternion);
      if (animate) {
        star.coronaMaterial.uniforms.uTime.value = elapsed;
        star.coreMaterial.uniforms.uTime.value = elapsed;
      }
    }

    this.spacecraft.update(delta, elapsed, animate);
    this.station.update(delta, elapsed, animate);
    this.wormhole.update(elapsed, animate);

    if (animate && this.quality.grain) {
      this.gradePass.uniforms.uTime.value = elapsed;
    }

    // Speed-reactive haze: the frame gets a touch dirtier at high velocity.
    const speed = this.rig.getSpeed();
    this.gradePass.uniforms.uHaze.value = speed * 0.16;
    this.gradePass.uniforms.uAberration.value = 0.0014 + speed * 0.004;

    if (!this.pickingBlocked && this.frame % this.quality.pickInterval === 0) {
      this.updatePicking();
    }

    this.updateHotspots();

    this.composer.render(delta);

    if (!this.firstFramePainted) {
      // Shader compilation happens on the first draw, so this is the earliest
      // moment the scene is genuinely visible.
      this.firstFramePainted = true;
      this.options.onReady?.();
    }
  };

  private updatePicking() {
    if (!this.pointerInside) {
      if (this.hovered) this.setHovered(null);
      return;
    }

    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.pickables, false);

    if (hits.length === 0) {
      if (this.hovered) this.setHovered(null);
      return;
    }

    const hotspot = this.pickLookup.get(hits[0].object.uuid) ?? null;
    if (hotspot !== this.hovered) this.setHovered(hotspot);
  }

  private setHovered(hotspot: Hotspot | null) {
    // Leave the body lit if the HTML side is also highlighting it.
    if (this.hovered && this.hovered.id !== this.externalHighlight) {
      this.hoverPlanets.get(this.hovered.id)?.setHovered(false);
      if (this.hovered.kind === "station") {
        this.station.setPodHovered(this.hovered.id, false);
      }
    }

    this.hovered = hotspot;

    if (hotspot) {
      this.hoverPlanets.get(hotspot.id)?.setHovered(true);
      if (hotspot.kind === "station") this.station.setPodHovered(hotspot.id, true);
    }

    this.options.onHoverChange?.(hotspot);
  }

  /**
   * Projects every interactive body to screen space so the HTML overlay can
   * pin labels to them. Values are written in place; nothing is allocated and
   * no React state is touched, so this is safe to run every frame.
   */
  private updateHotspots() {
    this.camera.getWorldDirection(this.cameraForward);

    for (const hotspot of this.hotspots) {
      const anchor = this.anchors.get(hotspot.id);
      if (!anchor) continue;

      // Only the current chapter's markers are shown, to keep the frame calm.
      if (Math.abs(hotspot.chapter - this.activeChapter) > 0) {
        hotspot.visible = false;
        continue;
      }

      anchor.getWorldPosition(this.projected);
      this.toHotspot.copy(this.projected).sub(this.camera.position);

      const distance = this.toHotspot.length();
      if (this.toHotspot.dot(this.cameraForward) <= 0) {
        hotspot.visible = false;
        continue;
      }

      this.projected.project(this.camera);

      const x = (this.projected.x * 0.5 + 0.5) * this.width;
      const y = (-this.projected.y * 0.5 + 0.5) * this.height;

      const onScreen =
        this.projected.z < 1 &&
        x > -80 &&
        x < this.width + 80 &&
        y > -80 &&
        y < this.height + 80;

      hotspot.x = x;
      hotspot.y = y;
      hotspot.visible = onScreen;
      hotspot.proximity = THREE.MathUtils.clamp(1 - distance / 420, 0, 1);
    }
  }
}
