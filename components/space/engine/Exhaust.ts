import * as THREE from "three";
import { pointSprite } from "./textures";

const particleVertex = /* glsl */ `
  attribute float aLife;
  attribute float aSize;

  uniform float uPixelRatio;
  uniform float uScale;

  varying float vLife;

  void main() {
    vLife = aLife;

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // Particles swell as they cool and disperse.
    float growth = 1.0 + (1.0 - aLife) * 2.2;
    gl_PointSize = clamp(
      aSize * growth * uScale * uPixelRatio / max(-mvPosition.z, 1.0),
      0.0,
      22.0
    );
  }
`;

const particleFragment = /* glsl */ `
  uniform sampler2D uSprite;
  uniform float uOpacity;

  varying float vLife;

  void main() {
    if (vLife <= 0.0) discard;

    float mask = texture2D(uSprite, gl_PointCoord).a;
    if (mask < 0.01) discard;

    // White-hot at the nozzle, cooling through cyan to violet as it dissipates.
    vec3 hot = vec3(1.0, 0.98, 0.95);
    vec3 mid = vec3(0.42, 0.72, 1.0);
    vec3 cold = vec3(0.36, 0.24, 0.72);

    vec3 color = mix(cold, mid, smoothstep(0.0, 0.55, vLife));
    color = mix(color, hot, smoothstep(0.72, 1.0, vLife));

    float alpha = mask * pow(vLife, 1.5) * uOpacity;
    gl_FragColor = vec4(color, alpha);
  }
`;

const plumeVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const plumeFragment = /* glsl */ `
  uniform float uTime;
  uniform float uThrottle;
  uniform vec3 uCoreColor;
  uniform vec3 uEdgeColor;

  varying vec2 vUv;

  void main() {
    // vUv.y runs 0 at the nozzle to 1 at the tail of the cone.
    float along = vUv.y;
    float across = abs(vUv.x - 0.5) * 2.0;

    // Layered sines stand in for turbulence: cheap and reads as flicker.
    float turbulence =
      sin(along * 22.0 - uTime * 14.0) * 0.5 +
      sin(along * 37.0 - uTime * 21.0 + 1.7) * 0.3 +
      sin(along * 61.0 - uTime * 33.0 + 3.1) * 0.2;

    float wobble = turbulence * 0.16 * along;
    float radius = across + wobble;

    float body = pow(max(1.0 - radius, 0.0), 2.2);
    float taper = pow(max(1.0 - along, 0.0), 1.5);
    float intensity = body * taper * uThrottle;

    vec3 color = mix(uEdgeColor, uCoreColor, pow(body, 1.6));

    gl_FragColor = vec4(color * 1.35, intensity * 1.15);
  }
`;

interface Particle {
  life: number;
  maxLife: number;
  velocity: THREE.Vector3;
}

/**
 * Engine exhaust in two parts: a shader-driven plume cone welded to each
 * nozzle, and a pool of world-space particles that detach and drift. Both
 * scale with throttle, so acceleration visibly lengthens and brightens the burn.
 */
export class Exhaust {
  /** Particles live in world space and must not inherit the ship transform. */
  readonly particleGroup = new THREE.Group();
  /** Plumes are parented to the ship. */
  readonly plumeGroup = new THREE.Group();

  private readonly capacity: number;
  private readonly particles: Particle[] = [];
  private readonly positions: Float32Array;
  private readonly lives: Float32Array;
  private readonly sizes: Float32Array;
  private readonly geometry: THREE.BufferGeometry;
  private readonly particleMaterial: THREE.ShaderMaterial;
  private readonly plumeMaterials: THREE.ShaderMaterial[] = [];
  private readonly plumes: THREE.Mesh[] = [];
  private readonly nozzles: THREE.Object3D[] = [];

  private cursor = 0;
  private spawnAccumulator = 0;
  private throttle = 1;

  private readonly tmpPosition = new THREE.Vector3();
  private readonly tmpDirection = new THREE.Vector3();

  constructor(capacity: number, pixelRatio: number, nozzles: THREE.Object3D[]) {
    this.capacity = capacity;
    this.nozzles = nozzles;

    this.positions = new Float32Array(capacity * 3);
    this.lives = new Float32Array(capacity);
    this.sizes = new Float32Array(capacity);

    for (let i = 0; i < capacity; i++) {
      this.particles.push({ life: 0, maxLife: 1, velocity: new THREE.Vector3() });
      this.sizes[i] = 1;
      // Park unused particles far away rather than at the origin, where they
      // would otherwise smear a bright dot across the middle of the scene.
      this.positions[i * 3 + 1] = 1e6;
    }

    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute("position", new THREE.BufferAttribute(this.positions, 3));
    this.geometry.setAttribute("aLife", new THREE.BufferAttribute(this.lives, 1));
    this.geometry.setAttribute("aSize", new THREE.BufferAttribute(this.sizes, 1));
    this.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e7);

    this.particleMaterial = new THREE.ShaderMaterial({
      vertexShader: particleVertex,
      fragmentShader: particleFragment,
      uniforms: {
        uPixelRatio: { value: pixelRatio },
        uScale: { value: 900 },
        uOpacity: { value: 1.0 },
        uSprite: { value: pointSprite() },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(this.geometry, this.particleMaterial);
    points.frustumCulled = false;
    this.particleGroup.add(points);

    for (const nozzle of nozzles) {
      const material = new THREE.ShaderMaterial({
        vertexShader: plumeVertex,
        fragmentShader: plumeFragment,
        uniforms: {
          uTime: { value: 0 },
          uThrottle: { value: 1 },
          uCoreColor: { value: new THREE.Color(0xdcefff) },
          uEdgeColor: { value: new THREE.Color(0x2f6bff) },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });

      // Cone opened along -Z, trailing behind a ship whose nose faces +Z.
      // The lathe's base sits at -Y, and rotating +90 degrees about X maps
      // -Y onto -Z; the opposite sign would bury the plume inside the hull.
      const geometry = new THREE.ConeGeometry(0.34, 4.2, 14, 1, true);
      geometry.translate(0, -2.1, 0);
      geometry.rotateX(Math.PI / 2);

      const plume = new THREE.Mesh(geometry, material);
      nozzle.add(plume);

      this.plumes.push(plume);
      this.plumeMaterials.push(material);
    }
  }

  /** 0 = idle, 1 = cruise, above 1 = burn. */
  setThrottle(value: number) {
    this.throttle = Math.max(0, value);
  }

  update(delta: number, elapsed: number, animate: boolean) {
    const throttle = this.throttle;

    for (const material of this.plumeMaterials) {
      material.uniforms.uThrottle.value = throttle;
      if (animate) material.uniforms.uTime.value = elapsed;
    }

    for (const plume of this.plumes) {
      // Longer, fatter burn under acceleration.
      plume.scale.set(0.8 + throttle * 0.35, 0.8 + throttle * 0.35, 0.35 + throttle * 1.15);
    }

    if (!animate) {
      // Reduced motion: hold a steady plume, retire the loose particles.
      for (let i = 0; i < this.capacity; i++) {
        if (this.lives[i] !== 0) this.lives[i] = 0;
      }
      this.geometry.attributes.aLife.needsUpdate = true;
      return;
    }

    this.spawnParticles(delta, throttle);
    this.integrate(delta);

    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.aLife.needsUpdate = true;
    this.geometry.attributes.aSize.needsUpdate = true;
  }

  private spawnParticles(delta: number, throttle: number) {
    if (this.nozzles.length === 0) return;

    const rate = 40 + throttle * 130;
    this.spawnAccumulator += rate * delta;

    let toSpawn = Math.floor(this.spawnAccumulator);
    this.spawnAccumulator -= toSpawn;
    // Guard against a huge dt after a background tab regains focus.
    toSpawn = Math.min(toSpawn, 40);

    for (let n = 0; n < toSpawn; n++) {
      const nozzle = this.nozzles[n % this.nozzles.length];
      nozzle.getWorldPosition(this.tmpPosition);
      // Local -Z is "behind" the nozzle.
      this.tmpDirection.set(0, 0, -1).transformDirection(nozzle.matrixWorld);

      const index = this.cursor;
      this.cursor = (this.cursor + 1) % this.capacity;

      const particle = this.particles[index];
      particle.maxLife = 0.5 + Math.random() * 0.7 + throttle * 0.35;
      particle.life = particle.maxLife;

      const spread = 0.9 + throttle * 0.5;
      particle.velocity
        .copy(this.tmpDirection)
        .multiplyScalar(9 + throttle * 22 + Math.random() * 5)
        .add(
          new THREE.Vector3(
            (Math.random() - 0.5) * spread,
            (Math.random() - 0.5) * spread,
            (Math.random() - 0.5) * spread,
          ),
        );

      this.positions[index * 3] = this.tmpPosition.x;
      this.positions[index * 3 + 1] = this.tmpPosition.y;
      this.positions[index * 3 + 2] = this.tmpPosition.z;
      this.sizes[index] = 0.5 + Math.random() * 1.3;
      this.lives[index] = 1;
    }
  }

  private integrate(delta: number) {
    for (let i = 0; i < this.capacity; i++) {
      const particle = this.particles[i];
      if (particle.life <= 0) {
        if (this.lives[i] !== 0) this.lives[i] = 0;
        continue;
      }

      particle.life -= delta;
      if (particle.life <= 0) {
        particle.life = 0;
        this.lives[i] = 0;
        this.positions[i * 3 + 1] = 1e6;
        continue;
      }

      // Exhaust loses momentum quickly as it expands into vacuum.
      const drag = Math.exp(-2.1 * delta);
      particle.velocity.multiplyScalar(drag);

      this.positions[i * 3] += particle.velocity.x * delta;
      this.positions[i * 3 + 1] += particle.velocity.y * delta;
      this.positions[i * 3 + 2] += particle.velocity.z * delta;

      this.lives[i] = particle.life / particle.maxLife;
    }
  }

  setPixelRatio(ratio: number) {
    this.particleMaterial.uniforms.uPixelRatio.value = ratio;
  }

  setProjectionScale(scale: number) {
    this.particleMaterial.uniforms.uScale.value = scale;
  }

  dispose() {
    this.geometry.dispose();
    this.particleMaterial.dispose();
    for (const plume of this.plumes) plume.geometry.dispose();
    for (const material of this.plumeMaterials) material.dispose();
  }
}
