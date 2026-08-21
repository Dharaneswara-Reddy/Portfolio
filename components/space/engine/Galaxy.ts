import * as THREE from "three";
import { pointSprite } from "./textures";

const vertexShader = /* glsl */ `
  attribute float aRadius;
  attribute float aAngle;
  attribute float aHeight;
  attribute float aSize;
  attribute vec3 aColor;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uSpin;
  uniform float uScale;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    // Inner stars complete an orbit faster than outer ones, which is what
    // makes the arms wind up over time instead of turning like a solid disc.
    float angularSpeed = uSpin / (0.35 + sqrt(aRadius) * 0.42);
    float angle = aAngle + uTime * angularSpeed;

    vec3 transformed = vec3(
      cos(angle) * aRadius,
      aHeight,
      sin(angle) * aRadius
    );

    vColor = aColor;
    vAlpha = 1.0;

    vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = clamp(
      aSize * uScale * uPixelRatio / max(-mvPosition.z, 1.0),
      0.5,
      16.0
    );
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uSprite;
  uniform float uOpacity;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float mask = texture2D(uSprite, gl_PointCoord).a;
    if (mask < 0.01) discard;
    gl_FragColor = vec4(vColor, mask * vAlpha * uOpacity);
  }
`;

export interface GalaxyOptions {
  particles: number;
  radius: number;
  arms?: number;
  spin?: number;
  /** How tightly the arms wrap. */
  twist?: number;
  thickness?: number;
  coreColor?: THREE.ColorRepresentation;
  midColor?: THREE.ColorRepresentation;
  edgeColor?: THREE.ColorRepresentation;
  opacity?: number;
  pixelRatio: number;
}

/**
 * A barred spiral built from a single Points draw call. Positions are stored
 * in polar form and unrolled in the shader so rotation costs nothing.
 */
export class Galaxy {
  readonly group = new THREE.Group();

  private readonly material: THREE.ShaderMaterial;
  private readonly points: THREE.Points;
  private readonly core: THREE.Mesh;
  private readonly coreMaterial: THREE.ShaderMaterial;

  constructor(options: GalaxyOptions) {
    const {
      particles,
      radius,
      arms = 3,
      spin = 0.035,
      twist = 2.4,
      thickness = 0.09,
      coreColor = 0xffe6bd,
      midColor = 0x9d7cff,
      edgeColor = 0x3f6dff,
      opacity = 0.9,
      pixelRatio,
    } = options;

    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particles * 3);
    const radii = new Float32Array(particles);
    const angles = new Float32Array(particles);
    const heights = new Float32Array(particles);
    const sizes = new Float32Array(particles);
    const colors = new Float32Array(particles * 3);

    const core = new THREE.Color(coreColor);
    const mid = new THREE.Color(midColor);
    const edge = new THREE.Color(edgeColor);
    const scratch = new THREE.Color();

    for (let i = 0; i < particles; i++) {
      // Concentrate mass toward the core.
      const t = Math.pow(Math.random(), 1.9);
      const r = t * radius;
      const arm = (i % arms) / arms;

      // Scatter perpendicular to the arm, widening toward the rim.
      const scatterPower = 2.6;
      const scatter = () =>
        Math.pow(Math.random(), scatterPower) *
        (Math.random() < 0.5 ? 1 : -1) *
        (0.12 + t * 0.5);

      const angle = arm * Math.PI * 2 + t * twist + scatter() * 1.5;

      radii[i] = r + scatter() * radius * 0.16;
      angles[i] = angle;
      heights[i] = scatter() * radius * thickness * (1.4 - t);

      positions[i * 3] = Math.cos(angle) * radii[i];
      positions[i * 3 + 1] = heights[i];
      positions[i * 3 + 2] = Math.sin(angle) * radii[i];

      sizes[i] = (0.6 + Math.pow(Math.random(), 3) * 2.6) * (1.5 - t * 0.6);

      if (t < 0.4) {
        scratch.copy(core).lerp(mid, t / 0.4);
      } else {
        scratch.copy(mid).lerp(edge, (t - 0.4) / 0.6);
      }
      // A little variance stops the arms looking like a printed gradient.
      scratch.offsetHSL((Math.random() - 0.5) * 0.04, 0, (Math.random() - 0.5) * 0.16);

      colors[i * 3] = scratch.r;
      colors[i * 3 + 1] = scratch.g;
      colors[i * 3 + 2] = scratch.b;
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aRadius", new THREE.BufferAttribute(radii, 1));
    geometry.setAttribute("aAngle", new THREE.BufferAttribute(angles, 1));
    geometry.setAttribute("aHeight", new THREE.BufferAttribute(heights, 1));
    geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), radius * 1.3);

    this.material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: pixelRatio },
        uSpin: { value: spin },
        uScale: { value: 900 },
        uOpacity: { value: opacity },
        uSprite: { value: pointSprite() },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.points = new THREE.Points(geometry, this.material);
    this.points.frustumCulled = false;
    this.group.add(this.points);

    // A soft billboard bulge so the centre reads as luminous mass, not points.
    this.coreMaterial = new THREE.ShaderMaterial({
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          float d = length(vUv - 0.5) * 2.0;
          // Tight falloff: a broader glow saturates against the dense
          // particles at the centre and blooms into a cross artefact.
          float glow = pow(max(1.0 - d, 0.0), 4.5);
          gl_FragColor = vec4(uColor, glow * uOpacity);
        }
      `,
      uniforms: {
        uColor: { value: new THREE.Color(coreColor) },
        uOpacity: { value: opacity * 0.4 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.core = new THREE.Mesh(
      new THREE.PlaneGeometry(radius * 0.95, radius * 0.95),
      this.coreMaterial,
    );
    this.group.add(this.core);
  }

  update(elapsed: number, camera: THREE.Camera, animate: boolean) {
    if (animate) {
      this.material.uniforms.uTime.value = elapsed;
    }
    // Keep the bulge facing the viewer without a full Sprite material.
    this.core.quaternion.copy(camera.quaternion);
  }

  setOpacity(value: number) {
    this.material.uniforms.uOpacity.value = value;
    this.coreMaterial.uniforms.uOpacity.value = value * 0.4;
  }

  setPixelRatio(ratio: number) {
    this.material.uniforms.uPixelRatio.value = ratio;
  }

  setProjectionScale(scale: number) {
    this.material.uniforms.uScale.value = scale;
  }

  dispose() {
    this.points.geometry.dispose();
    this.material.dispose();
    this.core.geometry.dispose();
    this.coreMaterial.dispose();
  }
}
