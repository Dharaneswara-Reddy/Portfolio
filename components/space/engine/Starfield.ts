import * as THREE from "three";
import { pointSprite } from "./textures";

const vertexShader = /* glsl */ `
  attribute float aSize;
  attribute vec3 aColor;
  attribute vec2 aTwinkle;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uScale;
  uniform float uOpacity;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;

    // aTwinkle = (phase, speed). Stars never fully extinguish, they breathe.
    float twinkle = 0.72 + 0.28 * sin(uTime * aTwinkle.y + aTwinkle.x);
    vAlpha = twinkle * uOpacity;

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = clamp(
      aSize * uScale * uPixelRatio / max(-mvPosition.z, 1.0),
      0.5,
      6.0
    );
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uSprite;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float mask = texture2D(uSprite, gl_PointCoord).a;
    if (mask < 0.01) discard;
    gl_FragColor = vec4(vColor, mask * vAlpha);
  }
`;

interface LayerSpec {
  count: number;
  /** 0 = moves fully with the world, 1 = infinitely distant. */
  parallax: number;
  spread: number;
  sizeRange: [number, number];
  opacity: number;
}

const STAR_COLORS = [
  new THREE.Color(0xffffff),
  new THREE.Color(0xdfe8ff),
  new THREE.Color(0xbfd2ff),
  new THREE.Color(0x9fb6ff),
  new THREE.Color(0xffe9cf),
  new THREE.Color(0xd8c4ff),
];

/**
 * Three nested shells of stars. Each shell is repositioned every frame to a
 * fraction of the camera position, so the far shell barely slides while the
 * near shell sweeps past — parallax without any per-star work on the CPU.
 */
export class Starfield {
  readonly group = new THREE.Group();

  private readonly layers: { points: THREE.Points; parallax: number }[] = [];
  private readonly materials: THREE.ShaderMaterial[] = [];

  constructor(counts: [number, number, number], pixelRatio: number, center: THREE.Vector3) {
    const specs: LayerSpec[] = [
      // Sizes are world radii; the shader turns them into pixels via the
      // projection scale. Kept small so stars stay points of light and never
      // compete with the type in front of them.
      { count: counts[0], parallax: 0.985, spread: 9000, sizeRange: [3, 11], opacity: 0.7 },
      { count: counts[1], parallax: 0.94, spread: 5200, sizeRange: [4, 16], opacity: 0.8 },
      { count: counts[2], parallax: 0.86, spread: 3000, sizeRange: [5, 22], opacity: 0.85 },
    ];

    const sprite = pointSprite();

    specs.forEach((spec, index) => {
      const geometry = new THREE.BufferGeometry();
      const positions = new Float32Array(spec.count * 3);
      const sizes = new Float32Array(spec.count);
      const colors = new Float32Array(spec.count * 3);
      const twinkle = new Float32Array(spec.count * 2);

      for (let i = 0; i < spec.count; i++) {
        // Distribute on a shell rather than a cube so density stays even.
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const radius = spec.spread * (0.45 + Math.random() * 0.55);

        positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.65;
        positions[i * 3 + 2] = radius * Math.cos(phi);

        // Bias toward small stars; a few bright ones carry the composition.
        const t = Math.pow(Math.random(), 2.4);
        sizes[i] = spec.sizeRange[0] + t * (spec.sizeRange[1] - spec.sizeRange[0]);

        const color = STAR_COLORS[(Math.random() * STAR_COLORS.length) | 0];
        colors[i * 3] = color.r;
        colors[i * 3 + 1] = color.g;
        colors[i * 3 + 2] = color.b;

        twinkle[i * 2] = Math.random() * Math.PI * 2;
        twinkle[i * 2 + 1] = 0.25 + Math.random() * 1.1;
      }

      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
      geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
      geometry.setAttribute("aTwinkle", new THREE.BufferAttribute(twinkle, 2));
      geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), spec.spread);

      const material = new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: pixelRatio },
          // Set from the camera's projection; see setProjectionScale.
        uScale: { value: 900 },
          uOpacity: { value: spec.opacity },
          uSprite: { value: sprite },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      const points = new THREE.Points(geometry, material);
      points.frustumCulled = false;
      points.renderOrder = -10 + index;
      points.position.copy(center);

      this.layers.push({ points, parallax: spec.parallax });
      this.materials.push(material);
      this.group.add(points);
    });

    this.center.copy(center);
  }

  private readonly center = new THREE.Vector3();

  update(elapsed: number, camera: THREE.Camera, animate: boolean) {
    if (animate) {
      for (const material of this.materials) {
        material.uniforms.uTime.value = elapsed;
      }
    }

    for (const layer of this.layers) {
      // Offset toward the camera by `parallax`, leaving (1 - parallax) of the
      // camera's travel as visible relative motion.
      layer.points.position.set(
        this.center.x + (camera.position.x - this.center.x) * layer.parallax,
        this.center.y + (camera.position.y - this.center.y) * layer.parallax,
        this.center.z + (camera.position.z - this.center.z) * layer.parallax,
      );
    }
  }

  setPixelRatio(ratio: number) {
    for (const material of this.materials) {
      material.uniforms.uPixelRatio.value = ratio;
    }
  }

  /**
   * Point size must scale with the projection, or stars shrink to sub-pixel
   * specks on tall viewports and balloon on short ones.
   */
  setProjectionScale(scale: number) {
    for (const material of this.materials) {
      material.uniforms.uScale.value = scale;
    }
  }

  dispose() {
    for (const layer of this.layers) {
      layer.points.geometry.dispose();
      (layer.points.material as THREE.Material).dispose();
    }
  }
}
