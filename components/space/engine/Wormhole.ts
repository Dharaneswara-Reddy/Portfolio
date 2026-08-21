import * as THREE from "three";
import { pointSprite } from "./textures";

const tunnelVertex = /* glsl */ `
  varying vec2 vUv;
  varying float vDepth;

  void main() {
    vUv = uv;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vDepth = -mvPosition.z;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const tunnelFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorCore;
  uniform float uOpacity;

  varying vec2 vUv;
  varying float vDepth;

  // Cheap hash-free banding: stacked sines at incommensurate frequencies read
  // as turbulent filaments without a noise texture lookup.
  float filaments(vec2 uv, float time) {
    float value = 0.0;
    value += sin(uv.x * 26.0 + uv.y * 9.0 - time * 1.6) * 0.5;
    value += sin(uv.x * 41.0 - uv.y * 14.0 - time * 2.3 + 1.3) * 0.3;
    value += sin(uv.x * 67.0 + uv.y * 22.0 - time * 3.1 + 2.7) * 0.2;
    return value;
  }

  void main() {
    // The cylinder's v runs 0 at the far narrow end to 1 at the near mouth,
    // so invert it to get "how deep into the throat are we".
    float throat = 1.0 - vUv.y;

    // Twisting increases with depth, so the walls appear to spiral inward.
    vec2 warped = vec2(vUv.x + throat * 0.6, throat);
    float pattern = filaments(warped, uTime);

    float bands = 0.5 + 0.5 * sin(throat * 34.0 - uTime * 3.4 + pattern * 2.2);
    bands = pow(bands, 2.0);

    vec3 color = mix(uColorA, uColorB, 0.5 + pattern * 0.5);
    // The far end glows hot where everything converges.
    color = mix(color, uColorCore, pow(throat, 2.4));

    float intensity = (0.22 + bands * 0.78) * (0.28 + pow(throat, 1.6) * 1.5);
    // Fade the near rim so the mouth blends into space instead of ending.
    float mouth = smoothstep(0.0, 0.22, throat);

    gl_FragColor = vec4(color * intensity, intensity * mouth * uOpacity);
  }
`;

const discFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorInner;
  uniform vec3 uColorOuter;
  uniform float uOpacity;

  varying vec2 vUv;

  void main() {
    vec2 centered = vUv - 0.5;
    float radius = length(centered) * 2.0;
    if (radius > 1.0 || radius < 0.16) discard;

    float angle = atan(centered.y, centered.x);
    // A logarithmic spiral that rotates rigidly. Making the angular speed a
    // function of radius instead would keep winding the arms tighter every
    // second until the disc aliases into moire rings.
    float swirl = angle * 2.0 + radius * 7.0 - uTime * 1.1;
    float arms = 0.5 + 0.5 * sin(swirl);

    float falloff = smoothstep(1.0, 0.35, radius) * smoothstep(0.16, 0.34, radius);
    vec3 color = mix(uColorInner, uColorOuter, radius);

    gl_FragColor = vec4(color, falloff * (0.32 + arms * 0.68) * uOpacity);
  }
`;

const discVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const infallVertex = /* glsl */ `
  attribute float aRadius;
  attribute float aAngle;
  attribute float aSpeed;
  attribute float aSize;
  attribute float aOffset;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uDepth;
  uniform float uScale;

  varying float vAlpha;

  void main() {
    // Each particle spirals from the mouth toward the throat, then restarts.
    float t = fract(aOffset + uTime * aSpeed);
    float radius = mix(aRadius, aRadius * 0.06, pow(t, 1.6));
    float angle = aAngle + t * 9.0;
    float z = mix(0.0, -uDepth, pow(t, 1.2));

    vec3 transformed = vec3(cos(angle) * radius, sin(angle) * radius, z);

    // Fade in on entry and out as it reaches the singularity.
    vAlpha = smoothstep(0.0, 0.12, t) * (1.0 - smoothstep(0.75, 1.0, t));

    vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = clamp(
      aSize * uScale * uPixelRatio / max(-mvPosition.z, 1.0),
      0.5,
      12.0
    );
  }
`;

const infallFragment = /* glsl */ `
  uniform sampler2D uSprite;
  uniform vec3 uColor;
  uniform float uOpacity;

  varying float vAlpha;

  void main() {
    float mask = texture2D(uSprite, gl_PointCoord).a;
    if (mask < 0.01) discard;
    gl_FragColor = vec4(uColor, mask * vAlpha * uOpacity);
  }
`;

export interface WormholeOptions {
  mouthRadius: number;
  depth: number;
  particles: number;
  pixelRatio: number;
}

/**
 * The final destination. A flared tunnel viewed from inside, ringed by an
 * accretion disc, with particles spiralling down the throat.
 */
export class Wormhole {
  readonly group = new THREE.Group();

  private readonly tunnelMaterial: THREE.ShaderMaterial;
  private readonly discMaterial: THREE.ShaderMaterial;
  private readonly infallMaterial: THREE.ShaderMaterial;
  private readonly meshes: THREE.Object3D[] = [];

  constructor(options: WormholeOptions) {
    const { mouthRadius, depth, particles, pixelRatio } = options;

    this.tunnelMaterial = new THREE.ShaderMaterial({
      vertexShader: tunnelVertex,
      fragmentShader: tunnelFragment,
      uniforms: {
        uTime: { value: 0 },
        uColorA: { value: new THREE.Color(0x2b1e6b) },
        uColorB: { value: new THREE.Color(0x2f6de0) },
        uColorCore: { value: new THREE.Color(0xd8ddff) },
        uOpacity: { value: 1 },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
    });

    // Wide at the mouth, narrow at the throat, open at both ends. The lathe's
    // +Y end becomes +Z after the rotation below, so the wide radius goes on
    // top to put the mouth nearest the approaching camera.
    const tunnelGeometry = new THREE.CylinderGeometry(
      mouthRadius,
      mouthRadius * 0.1,
      depth,
      64,
      24,
      true,
    );
    // Lay the cylinder along -Z with the mouth toward the approaching camera.
    tunnelGeometry.rotateX(Math.PI / 2);
    tunnelGeometry.translate(0, 0, -depth / 2);

    const tunnel = new THREE.Mesh(tunnelGeometry, this.tunnelMaterial);
    tunnel.frustumCulled = false;
    this.group.add(tunnel);
    this.meshes.push(tunnel);

    this.discMaterial = new THREE.ShaderMaterial({
      vertexShader: discVertex,
      fragmentShader: discFragment,
      uniforms: {
        uTime: { value: 0 },
        uColorInner: { value: new THREE.Color(0xe6ecff) },
        uColorOuter: { value: new THREE.Color(0x6a3fd0) },
        uOpacity: { value: 0.85 },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });

    const disc = new THREE.Mesh(
      new THREE.PlaneGeometry(mouthRadius * 3.4, mouthRadius * 3.4),
      this.discMaterial,
    );
    this.group.add(disc);
    this.meshes.push(disc);

    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particles * 3);
    const radii = new Float32Array(particles);
    const angles = new Float32Array(particles);
    const speeds = new Float32Array(particles);
    const sizes = new Float32Array(particles);
    const offsets = new Float32Array(particles);

    for (let i = 0; i < particles; i++) {
      radii[i] = mouthRadius * (0.55 + Math.random() * 0.95);
      angles[i] = Math.random() * Math.PI * 2;
      speeds[i] = 0.035 + Math.random() * 0.075;
      sizes[i] = 0.5 + Math.pow(Math.random(), 2) * 2.4;
      offsets[i] = Math.random();
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aRadius", new THREE.BufferAttribute(radii, 1));
    geometry.setAttribute("aAngle", new THREE.BufferAttribute(angles, 1));
    geometry.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
    geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute("aOffset", new THREE.BufferAttribute(offsets, 1));
    geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), mouthRadius * 3);

    this.infallMaterial = new THREE.ShaderMaterial({
      vertexShader: infallVertex,
      fragmentShader: infallFragment,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: pixelRatio },
        uDepth: { value: depth * 0.82 },
        uScale: { value: 900 },
        uColor: { value: new THREE.Color(0xbcd0ff) },
        uOpacity: { value: 0.9 },
        uSprite: { value: pointSprite() },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geometry, this.infallMaterial);
    points.frustumCulled = false;
    this.group.add(points);
    this.meshes.push(points);
  }

  update(elapsed: number, animate: boolean) {
    if (!animate) return;
    this.tunnelMaterial.uniforms.uTime.value = elapsed;
    this.discMaterial.uniforms.uTime.value = elapsed;
    this.infallMaterial.uniforms.uTime.value = elapsed;
  }

  setPixelRatio(ratio: number) {
    this.infallMaterial.uniforms.uPixelRatio.value = ratio;
  }

  setProjectionScale(scale: number) {
    this.infallMaterial.uniforms.uScale.value = scale;
  }

  dispose() {
    for (const mesh of this.meshes) {
      if (mesh instanceof THREE.Mesh || mesh instanceof THREE.Points) {
        mesh.geometry.dispose();
      }
    }
    this.tunnelMaterial.dispose();
    this.discMaterial.dispose();
    this.infallMaterial.dispose();
  }
}
