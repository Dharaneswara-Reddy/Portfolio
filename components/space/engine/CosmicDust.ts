import * as THREE from "three";
import { pointSprite } from "./textures";

const vertexShader = /* glsl */ `
  attribute float aSize;
  attribute vec3 aColor;
  attribute float aPhase;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uScale;
  uniform vec3 uCamera;
  uniform float uBox;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;

    vec3 drifted = position + vec3(
      sin(uTime * 0.12 + aPhase) * 2.4,
      cos(uTime * 0.09 + aPhase * 1.4) * 2.0,
      sin(uTime * 0.07 + aPhase * 0.7) * 2.4
    );

    // Tile the volume around the camera so dust is always present without
    // ever having to respawn particles on the CPU. ("half" is a reserved
    // word in GLSL, hence the longer name.)
    float halfBox = uBox * 0.5;
    vec3 offset = mod(drifted - uCamera + halfBox, uBox) - halfBox;
    vec3 worldPosition = uCamera + offset;

    vec4 mvPosition = viewMatrix * vec4(worldPosition, 1.0);
    float depth = -mvPosition.z;

    // Fade in at the far edge of the tile and out as it passes the lens.
    vAlpha = smoothstep(halfBox, halfBox * 0.45, depth) * smoothstep(1.5, 14.0, depth);

    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = clamp(aSize * uScale * uPixelRatio / max(depth, 1.0), 0.5, 9.0);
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

/**
 * The fastest-moving depth layer. Because it wraps around the camera it also
 * doubles as the main cue for how quickly the camera is travelling.
 */
export class CosmicDust {
  readonly group = new THREE.Group();

  private readonly points: THREE.Points;
  private readonly material: THREE.ShaderMaterial;

  constructor(count: number, pixelRatio: number, box = 420) {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const phases = new Float32Array(count);

    const palette = [
      new THREE.Color(0x9fb6ff),
      new THREE.Color(0xc7b4ff),
      new THREE.Color(0xffffff),
      new THREE.Color(0x7fd4ff),
    ];
    const scratch = new THREE.Color();

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * box;
      positions[i * 3 + 1] = (Math.random() - 0.5) * box;
      positions[i * 3 + 2] = (Math.random() - 0.5) * box;

      sizes[i] = 0.5 + Math.pow(Math.random(), 2.2) * 2.2;
      phases[i] = Math.random() * Math.PI * 2;

      scratch.copy(palette[(Math.random() * palette.length) | 0]);
      colors[i * 3] = scratch.r;
      colors[i * 3 + 1] = scratch.g;
      colors[i * 3 + 2] = scratch.b;
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

    this.material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: pixelRatio },
        uScale: { value: 900 },
        uOpacity: { value: 0.4 },
        uCamera: { value: new THREE.Vector3() },
        uBox: { value: box },
        uSprite: { value: pointSprite() },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.points = new THREE.Points(geometry, this.material);
    this.points.frustumCulled = false;
    this.group.add(this.points);
  }

  update(elapsed: number, camera: THREE.Camera, animate: boolean) {
    if (animate) {
      this.material.uniforms.uTime.value = elapsed;
    }
    (this.material.uniforms.uCamera.value as THREE.Vector3).copy(camera.position);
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
  }
}
