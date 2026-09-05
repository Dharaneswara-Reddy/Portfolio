import * as THREE from "three";

export interface StationPod {
  id: string;
  /** Pickable mesh for hover/click. */
  mesh: THREE.Mesh;
  /** Anchor used to project a world position into screen space for labels. */
  anchor: THREE.Object3D;
  highlight: THREE.Mesh;
}

export interface SpaceStationOptions {
  /** One docking pod per entry, in order around the ring. */
  moduleIds: string[];
  scale?: number;
  detail?: "high" | "low";
}

/**
 * A procedural orbital station: central spine, counter-rotating habitat ring,
 * solar arrays, and one docking pod per career milestone.
 */
export class SpaceStation {
  readonly group = new THREE.Group();
  readonly pods: StationPod[] = [];

  private readonly ring = new THREE.Group();
  private readonly disposables: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];
  private readonly podPulse: THREE.ShaderMaterial[] = [];

  constructor(options: SpaceStationOptions) {
    const { moduleIds, scale = 1, detail = "high" } = options;
    const segments = detail === "high" ? 24 : 12;

    const hullMaterial = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x6b7488,
        metalness: 0.45,
        roughness: 0.5,
        // Emissive does the heavy lifting: a lone point light this far from
        // any star leaves the hull reading as a silhouette.
        emissive: new THREE.Color(0x4a6496),
        emissiveIntensity: 1.5,
      }),
    );

    const darkMaterial = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x333c4d,
        metalness: 0.4,
        roughness: 0.7,
        emissive: new THREE.Color(0x2b3a5c),
        emissiveIntensity: 1.2,
      }),
    );

    const panelMaterial = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x14224d,
        metalness: 0.42,
        roughness: 0.3,
        emissive: new THREE.Color(0x1d4aa8),
        emissiveIntensity: 0.9,
        side: THREE.DoubleSide,
      }),
    );

    const windowMaterial = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x0b1020,
        emissive: new THREE.Color(0x86b8ff),
        emissiveIntensity: 2.4,
        roughness: 0.4,
      }),
    );

    // Central spine.
    const spine = new THREE.Mesh(
      this.track(new THREE.CylinderGeometry(1.5, 1.5, 20, segments)),
      hullMaterial,
    );
    this.group.add(spine);

    for (const end of [-1, 1]) {
      const cap = new THREE.Mesh(
        this.track(new THREE.SphereGeometry(1.7, segments, segments / 2)),
        darkMaterial,
      );
      cap.position.y = end * 10;
      this.group.add(cap);
    }

    // Habitat ring, spun for artificial gravity.
    const torus = new THREE.Mesh(
      this.track(new THREE.TorusGeometry(11, 1.15, detail === "high" ? 14 : 8, segments * 2)),
      hullMaterial,
    );
    torus.rotation.x = Math.PI / 2;
    this.ring.add(torus);

    // Lit windows around the habitat.
    const windowCount = detail === "high" ? 32 : 16;
    const windowGeometry = this.track(new THREE.BoxGeometry(0.9, 0.34, 0.34));
    const windows = new THREE.InstancedMesh(windowGeometry, windowMaterial, windowCount);
    const matrix = new THREE.Matrix4();
    const position = new THREE.Vector3();
    const quaternion = new THREE.Quaternion();
    const euler = new THREE.Euler();
    const one = new THREE.Vector3(1, 1, 1);

    for (let i = 0; i < windowCount; i++) {
      const angle = (i / windowCount) * Math.PI * 2;
      position.set(Math.cos(angle) * 11, 0, Math.sin(angle) * 11);
      euler.set(0, -angle, 0);
      quaternion.setFromEuler(euler);
      matrix.compose(position, quaternion, one);
      windows.setMatrixAt(i, matrix);
    }
    windows.instanceMatrix.needsUpdate = true;
    this.ring.add(windows);

    // Spokes.
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2;
      const spoke = new THREE.Mesh(
        this.track(new THREE.BoxGeometry(0.55, 0.55, 10)),
        darkMaterial,
      );
      spoke.position.set(Math.cos(angle) * 5.5, 0, Math.sin(angle) * 5.5);
      spoke.rotation.y = -angle;
      spoke.rotation.z = Math.PI / 2;
      this.ring.add(spoke);
    }

    this.group.add(this.ring);

    // Solar arrays on booms.
    for (const side of [-1, 1]) {
      const boom = new THREE.Mesh(
        this.track(new THREE.CylinderGeometry(0.3, 0.3, 9, 8)),
        darkMaterial,
      );
      boom.rotation.z = Math.PI / 2;
      boom.position.set(side * 6.5, 8, 0);
      this.group.add(boom);

      const panel = new THREE.Mesh(
        this.track(new THREE.BoxGeometry(9, 0.12, 5.5)),
        panelMaterial,
      );
      panel.position.set(side * 12, 8, 0);
      panel.rotation.x = 0.24;
      this.group.add(panel);
    }

    // Communications dish.
    const dish = new THREE.Mesh(
      this.track(
        new THREE.SphereGeometry(2.6, segments, segments / 2, 0, Math.PI * 2, 0, Math.PI / 3),
      ),
      hullMaterial,
    );
    dish.position.set(0, -8.5, 4.5);
    dish.rotation.x = Math.PI * 0.72;
    this.group.add(dish);

    // Docking pods — one per milestone, stacked down the spine.
    const podGeometry = this.track(new THREE.CylinderGeometry(1.9, 1.9, 3.4, segments));
    const collarGeometry = this.track(new THREE.TorusGeometry(2.1, 0.22, 8, segments));
    const armGeometry = this.track(new THREE.BoxGeometry(0.4, 0.4, 4));

    moduleIds.forEach((id, index) => {
      const angle = (index / moduleIds.length) * Math.PI * 2 + 0.4;
      // Spread the pods evenly along the spine (which runs y -10..10) rather
      // than at a fixed step, so any number of milestones stays docked.
      const span = 14;
      const height =
        moduleIds.length > 1
          ? span / 2 - (index / (moduleIds.length - 1)) * span
          : 0;
      const distance = 7.5;

      const pod = new THREE.Mesh(podGeometry, hullMaterial);
      pod.position.set(
        Math.cos(angle) * distance,
        height,
        Math.sin(angle) * distance,
      );
      pod.rotation.z = Math.PI / 2;
      pod.rotation.y = -angle;
      this.group.add(pod);

      const arm = new THREE.Mesh(armGeometry, darkMaterial);
      arm.position.set(
        Math.cos(angle) * (distance / 2),
        height,
        Math.sin(angle) * (distance / 2),
      );
      arm.rotation.y = -angle + Math.PI / 2;
      this.group.add(arm);

      // Pulsing collar marks the pod as interactive.
      const highlightMaterial = new THREE.ShaderMaterial({
        vertexShader: /* glsl */ `
          void main() {
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor;
          uniform float uTime;
          uniform float uHover;
          void main() {
            float pulse = 0.55 + 0.45 * sin(uTime * 1.6);
            gl_FragColor = vec4(uColor, (0.3 + pulse * 0.35) * (1.0 + uHover * 1.6));
          }
        `,
        uniforms: {
          uColor: { value: new THREE.Color(0x7fb0ff) },
          uTime: { value: 0 },
          uHover: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      this.materials.push(highlightMaterial);
      this.podPulse.push(highlightMaterial);

      const collar = new THREE.Mesh(collarGeometry, highlightMaterial);
      collar.position.copy(pod.position);
      collar.rotation.copy(pod.rotation);
      collar.rotateX(Math.PI / 2);
      this.group.add(collar);

      const anchor = new THREE.Object3D();
      anchor.position.copy(pod.position).multiplyScalar(1.25);
      anchor.position.y = height;
      this.group.add(anchor);

      this.pods.push({ id, mesh: pod, anchor, highlight: collar });
    });

    this.group.scale.setScalar(scale);
  }

  private track<T extends THREE.Material | THREE.BufferGeometry>(value: T): T {
    if (value instanceof THREE.BufferGeometry) this.disposables.push(value);
    else this.materials.push(value);
    return value;
  }

  setPodHovered(id: string, hovered: boolean) {
    const index = this.pods.findIndex((pod) => pod.id === id);
    if (index === -1) return;
    this.podPulse[index].uniforms.uHover.value = hovered ? 1 : 0;
  }

  update(delta: number, elapsed: number, animate: boolean) {
    if (animate) {
      this.ring.rotation.y += delta * 0.14;
      this.group.rotation.y += delta * 0.016;
    }

    for (const material of this.podPulse) {
      if (animate) material.uniforms.uTime.value = elapsed;
    }
  }

  dispose() {
    for (const geometry of this.disposables) geometry.dispose();
    for (const material of this.materials) material.dispose();
  }
}
