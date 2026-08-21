import * as THREE from "three";
import { Exhaust } from "./Exhaust";

/**
 * Builds the hull as a lathe so the silhouette stays smooth, then bolts on
 * swept wings and twin nacelles. Everything points along +Z ("forward").
 */
function buildHull(): THREE.BufferGeometry {
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -2.2),
    new THREE.Vector2(0.42, -2.15),
    new THREE.Vector2(0.52, -1.7),
    new THREE.Vector2(0.55, -0.6),
    new THREE.Vector2(0.5, 0.7),
    new THREE.Vector2(0.38, 1.7),
    new THREE.Vector2(0.24, 2.5),
    new THREE.Vector2(0.1, 3.1),
    new THREE.Vector2(0.0, 3.4),
  ];

  const geometry = new THREE.LatheGeometry(profile, 20);
  // Lathe spins around +Y; turn it so the nose faces +Z.
  geometry.rotateX(Math.PI / 2);
  // Flatten slightly into a blended-body shape rather than a plain tube.
  geometry.scale(1.15, 0.66, 1);
  return geometry;
}

function buildWing(mirror: boolean): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 1.5);
  shape.lineTo(2.9, -1.5);
  shape.lineTo(3.05, -2.05);
  shape.lineTo(1.5, -2.0);
  shape.lineTo(0.35, -1.1);
  shape.lineTo(0, -0.6);
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.06,
    bevelSegments: 1,
  });

  // The shape is drawn in XY; lay it flat into the XZ plane.
  geometry.rotateX(Math.PI / 2);
  geometry.translate(0.35, 0, 0);
  if (mirror) geometry.scale(-1, 1, 1);
  // Give the wings a touch of anhedral for a predatory stance.
  geometry.rotateZ(mirror ? -0.12 : 0.12);

  return geometry;
}

export interface SpacecraftOptions {
  exhaustParticles: number;
  pixelRatio: number;
  /** World-space points the ship threads through, as a closed loop. */
  path: THREE.Vector3[];
  /** Seconds for one full circuit. */
  loopDuration?: number;
  scale?: number;
  /**
   * Where along the loop the ship starts, 0-1. Set so the ship is already in
   * frame when the page loads rather than somewhere off behind the camera.
   */
  initialProgress?: number;
}

export class Spacecraft {
  readonly group = new THREE.Group();
  /** Particles must live in world space, so the engine adds this separately. */
  readonly exhaustParticles: THREE.Object3D;

  private readonly ship = new THREE.Group();
  private readonly curve: THREE.CatmullRomCurve3;
  private readonly exhaust: Exhaust;
  private readonly engineLight: THREE.PointLight;
  private readonly glowMaterials: THREE.ShaderMaterial[] = [];
  private readonly loopDuration: number;

  private progress = 0;
  private bank = 0;
  private throttle = 1;
  private speed = 0;

  private readonly currentPosition = new THREE.Vector3();
  private readonly targetPosition = new THREE.Vector3();
  private readonly previousPosition = new THREE.Vector3();
  private readonly tangent = new THREE.Vector3();
  private readonly previousTangent = new THREE.Vector3(0, 0, 1);
  private readonly lookTarget = new THREE.Vector3();
  private readonly up = new THREE.Vector3(0, 1, 0);
  private initialised = false;

  constructor(options: SpacecraftOptions) {
    const {
      exhaustParticles,
      pixelRatio,
      path,
      loopDuration = 150,
      scale = 1,
      initialProgress = 0,
    } = options;

    this.loopDuration = loopDuration;
    this.progress = initialProgress;
    this.curve = new THREE.CatmullRomCurve3(path, true, "catmullrom", 0.5);

    const hullMaterial = new THREE.MeshStandardMaterial({
      color: 0x2a3143,
      metalness: 0.86,
      roughness: 0.34,
    });

    const panelMaterial = new THREE.MeshStandardMaterial({
      color: 0x171c28,
      metalness: 0.7,
      roughness: 0.5,
    });

    const trimMaterial = new THREE.MeshStandardMaterial({
      color: 0x0d1018,
      metalness: 0.9,
      roughness: 0.22,
      // Self-lit trim: in open space there is no fill light, so without this
      // the hull reads as a flat silhouette rather than a vehicle.
      emissive: new THREE.Color(0x2f5fd8),
      emissiveIntensity: 1.1,
    });

    const hull = new THREE.Mesh(buildHull(), hullMaterial);
    this.ship.add(hull);

    // Dorsal spine gives the hull a readable top edge in silhouette.
    const spine = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.34, 3.6),
      panelMaterial,
    );
    spine.position.set(0, 0.34, -0.2);
    spine.rotation.x = 0.06;
    this.ship.add(spine);

    const canopy = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2),
      trimMaterial,
    );
    canopy.position.set(0, 0.3, 1.15);
    canopy.scale.set(1, 0.62, 2.1);
    this.ship.add(canopy);

    for (const mirror of [false, true]) {
      const wing = new THREE.Mesh(buildWing(mirror), panelMaterial);
      wing.position.set(0, -0.06, -0.35);
      this.ship.add(wing);

      // Wingtip pylons echo the reference silhouette.
      const pylon = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.16, 1.5),
        trimMaterial,
      );
      pylon.position.set(mirror ? -2.75 : 2.75, -0.05, -1.5);
      this.ship.add(pylon);
    }

    const nozzles: THREE.Object3D[] = [];

    for (const side of [-1, 1]) {
      const nacelle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.34, 2.1, 14, 1, true),
        hullMaterial,
      );
      nacelle.rotation.x = Math.PI / 2;
      nacelle.position.set(side * 0.92, -0.1, -1.5);
      this.ship.add(nacelle);

      // Glowing throat inside the nacelle, brightened by throttle.
      const glowMaterial = new THREE.ShaderMaterial({
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uThrottle;
          uniform float uTime;
          varying vec2 vUv;
          void main() {
            float d = length(vUv - 0.5) * 2.0;
            float core = pow(max(1.0 - d, 0.0), 1.6);
            float pulse = 0.88 + 0.12 * sin(uTime * 9.0);
            vec3 color = mix(vec3(0.42, 0.68, 1.0), vec3(1.4), core);
            gl_FragColor = vec4(color, core * uThrottle * pulse * 1.6);
          }
        `,
        uniforms: {
          uThrottle: { value: 1 },
          uTime: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });

      const glow = new THREE.Mesh(new THREE.CircleGeometry(0.52, 20), glowMaterial);
      glow.position.set(side * 0.92, -0.1, -2.5);
      glow.rotation.y = Math.PI;
      this.ship.add(glow);
      this.glowMaterials.push(glowMaterial);

      const nozzle = new THREE.Object3D();
      nozzle.position.set(side * 0.92, -0.1, -2.55);
      this.ship.add(nozzle);
      nozzles.push(nozzle);
    }

    this.engineLight = new THREE.PointLight(0x6fa8ff, 14, 40, 2);
    this.engineLight.position.set(0, 0, -3);
    this.ship.add(this.engineLight);

    this.ship.scale.setScalar(scale);
    this.group.add(this.ship);

    this.exhaust = new Exhaust(exhaustParticles, pixelRatio, nozzles);
    this.ship.add(this.exhaust.plumeGroup);
    this.exhaustParticles = this.exhaust.particleGroup;

    for (const nozzle of nozzles) {
      // Plumes were parented to the nozzles inside Exhaust; nothing more to do.
      void nozzle;
    }
  }

  update(delta: number, elapsed: number, animate: boolean) {
    if (animate) {
      this.progress = (this.progress + delta / this.loopDuration) % 1;
    }

    this.curve.getPointAt(this.progress, this.targetPosition);
    this.curve.getTangentAt(this.progress, this.tangent);

    if (!this.initialised) {
      this.currentPosition.copy(this.targetPosition);
      this.previousPosition.copy(this.targetPosition);
      this.initialised = true;
    }

    if (animate) {
      // Trailing the ideal path by a hair gives the ship visible inertia.
      const follow = 1 - Math.exp(-3.4 * delta);
      this.currentPosition.lerp(this.targetPosition, follow);
    } else {
      this.currentPosition.copy(this.targetPosition);
    }

    this.ship.position.copy(this.currentPosition);

    // Measured speed drives the throttle, which drives the exhaust.
    if (animate && delta > 0) {
      const travelled = this.currentPosition.distanceTo(this.previousPosition) / delta;
      const smoothing = 1 - Math.exp(-2.2 * delta);
      this.speed += (travelled - this.speed) * smoothing;
      this.previousPosition.copy(this.currentPosition);

      const cruise = this.curve.getLength() / this.loopDuration;
      this.throttle = THREE.MathUtils.clamp(this.speed / Math.max(cruise, 0.001), 0.35, 2.2);
    }

    this.lookTarget.copy(this.ship.position).add(this.tangent);
    this.ship.up.copy(this.up);
    this.ship.lookAt(this.lookTarget);

    if (animate) {
      // Bank into turns: the more the tangent swings, the harder the roll.
      const turn = this.tangent.x - this.previousTangent.x;
      const targetBank = THREE.MathUtils.clamp(-turn * 34, -0.85, 0.85);
      this.bank += (targetBank - this.bank) * (1 - Math.exp(-2.6 * delta));
      this.previousTangent.copy(this.tangent);
    }

    this.ship.rotateZ(this.bank);

    for (const material of this.glowMaterials) {
      material.uniforms.uThrottle.value = Math.min(1, this.throttle * 0.7);
      if (animate) material.uniforms.uTime.value = elapsed;
    }

    this.engineLight.intensity = 8 + this.throttle * 9;

    this.exhaust.setThrottle(this.throttle);
    this.exhaust.update(delta, elapsed, animate);
  }

  getPosition(target: THREE.Vector3) {
    return target.copy(this.ship.position);
  }

  setPixelRatio(ratio: number) {
    this.exhaust.setPixelRatio(ratio);
  }

  setProjectionScale(scale: number) {
    this.exhaust.setProjectionScale(scale);
  }

  dispose() {
    this.exhaust.dispose();
    this.ship.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        const material = child.material;
        if (Array.isArray(material)) material.forEach((entry) => entry.dispose());
        else material.dispose();
      }
    });
  }
}
