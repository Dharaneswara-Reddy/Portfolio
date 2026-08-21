import * as THREE from "three";
import { nebulaCloudSprite } from "./textures";

const vertexShader = /* glsl */ `
  attribute vec3 aOffset;
  attribute float aScale;
  attribute float aRotation;
  attribute vec3 aColor;
  attribute float aPhase;
  attribute float aDepth;

  uniform float uTime;
  uniform float uDrift;

  varying vec3 vColor;
  varying vec2 vUv;
  varying float vDepthFade;

  void main() {
    vUv = uv;
    vColor = aColor;

    vec3 center = (modelMatrix * vec4(aOffset, 1.0)).xyz;

    // Each puff wanders on its own slow Lissajous path.
    center.x += sin(uTime * 0.055 + aPhase) * uDrift;
    center.y += cos(uTime * 0.041 + aPhase * 1.7) * uDrift * 0.6;
    center.z += sin(uTime * 0.033 + aPhase * 0.6) * uDrift * 0.5;

    // Camera-facing basis pulled straight out of the view matrix.
    vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
    vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);

    float angle = aRotation + uTime * 0.012 * (aDepth * 2.0 - 1.0);
    float s = sin(angle);
    float c = cos(angle);
    vec2 quad = position.xy * aScale;
    vec2 rotated = vec2(quad.x * c - quad.y * s, quad.x * s + quad.y * c);

    vec3 worldPosition = center + right * rotated.x + up * rotated.y;

    vec4 mvPosition = viewMatrix * vec4(worldPosition, 1.0);
    // Fade puffs as they get close so the camera never punches through one.
    vDepthFade = smoothstep(0.0, 260.0, -mvPosition.z);

    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uSprite;
  uniform float uOpacity;

  varying vec3 vColor;
  varying vec2 vUv;
  varying float vDepthFade;

  void main() {
    float mask = texture2D(uSprite, vUv).a;
    if (mask < 0.004) discard;
    gl_FragColor = vec4(vColor, mask * uOpacity * vDepthFade);
  }
`;

export interface NebulaOptions {
  sprites: number;
  /** Half-extent of the cloud volume on each axis. */
  size: THREE.Vector3;
  scaleRange?: [number, number];
  colors?: THREE.ColorRepresentation[];
  opacity?: number;
  drift?: number;
}

export class Nebula {
  readonly group = new THREE.Group();

  private readonly mesh: THREE.Mesh;
  private readonly material: THREE.ShaderMaterial;

  constructor(options: NebulaOptions) {
    const {
      sprites,
      size,
      scaleRange = [90, 260],
      colors = [0x6b3fd4, 0x2f5bd0, 0x8a4fe0, 0x1f7fb8],
      opacity = 0.34,
      drift = 14,
    } = options;

    const geometry = new THREE.InstancedBufferGeometry();
    const quad = new THREE.PlaneGeometry(1, 1);

    geometry.index = quad.index;
    geometry.attributes.position = quad.attributes.position;
    geometry.attributes.uv = quad.attributes.uv;
    geometry.instanceCount = sprites;

    const offsets = new Float32Array(sprites * 3);
    const scales = new Float32Array(sprites);
    const rotations = new Float32Array(sprites);
    const colorData = new Float32Array(sprites * 3);
    const phases = new Float32Array(sprites);
    const depths = new Float32Array(sprites);

    const palette = colors.map((color) => new THREE.Color(color));
    const scratch = new THREE.Color();

    for (let i = 0; i < sprites; i++) {
      // Gaussian-ish clustering keeps the cloud dense in the middle.
      const gaussian = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

      offsets[i * 3] = gaussian() * size.x;
      offsets[i * 3 + 1] = gaussian() * size.y;
      offsets[i * 3 + 2] = gaussian() * size.z;

      scales[i] = scaleRange[0] + Math.random() * (scaleRange[1] - scaleRange[0]);
      rotations[i] = Math.random() * Math.PI * 2;
      phases[i] = Math.random() * Math.PI * 2;
      depths[i] = Math.random();

      scratch.copy(palette[(Math.random() * palette.length) | 0]);
      scratch.offsetHSL((Math.random() - 0.5) * 0.06, 0, (Math.random() - 0.5) * 0.18);

      colorData[i * 3] = scratch.r;
      colorData[i * 3 + 1] = scratch.g;
      colorData[i * 3 + 2] = scratch.b;
    }

    geometry.setAttribute("aOffset", new THREE.InstancedBufferAttribute(offsets, 3));
    geometry.setAttribute("aScale", new THREE.InstancedBufferAttribute(scales, 1));
    geometry.setAttribute("aRotation", new THREE.InstancedBufferAttribute(rotations, 1));
    geometry.setAttribute("aColor", new THREE.InstancedBufferAttribute(colorData, 3));
    geometry.setAttribute("aPhase", new THREE.InstancedBufferAttribute(phases, 1));
    geometry.setAttribute("aDepth", new THREE.InstancedBufferAttribute(depths, 1));

    this.material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: opacity },
        uDrift: { value: drift },
        uSprite: { value: nebulaCloudSprite() },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.mesh = new THREE.Mesh(geometry, this.material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -5;
    this.group.add(this.mesh);

    quad.dispose();
  }

  update(elapsed: number, animate: boolean) {
    if (animate) {
      this.material.uniforms.uTime.value = elapsed;
    }
  }

  setOpacity(value: number) {
    this.material.uniforms.uOpacity.value = value;
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.material.dispose();
  }
}
