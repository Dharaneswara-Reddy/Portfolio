import * as THREE from "three";

/**
 * Deforms an icosahedron into a believable rock. One geometry is shared by
 * every instance; variation comes from per-instance scale and rotation.
 */
function buildRockGeometry(detail: number): THREE.BufferGeometry {
  const geometry = new THREE.IcosahedronGeometry(1, detail);
  const position = geometry.attributes.position as THREE.BufferAttribute;
  const vertex = new THREE.Vector3();

  for (let i = 0; i < position.count; i++) {
    vertex.fromBufferAttribute(position, i);
    const noise =
      Math.sin(vertex.x * 3.1 + vertex.y * 1.7) * 0.18 +
      Math.sin(vertex.y * 4.3 + vertex.z * 2.9) * 0.12 +
      Math.sin(vertex.z * 5.7 + vertex.x * 3.3) * 0.08;
    vertex.multiplyScalar(1 + noise);
    position.setXYZ(i, vertex.x, vertex.y, vertex.z);
  }

  position.needsUpdate = true;
  geometry.computeVertexNormals();
  return geometry;
}

export interface AsteroidFieldOptions {
  count: number;
  /** Distance from the field centre to the middle of the band. */
  innerRadius: number;
  outerRadius: number;
  height: number;
  sizeRange?: [number, number];
  /** Radians per second for the band as a whole. */
  orbitSpeed?: number;
  detail?: number;
}

export class AsteroidField {
  readonly group = new THREE.Group();

  private readonly mesh: THREE.InstancedMesh;
  private readonly geometry: THREE.BufferGeometry;
  private readonly material: THREE.MeshStandardMaterial;
  private readonly spins: Float32Array;
  private readonly basis: {
    radius: number;
    angle: number;
    y: number;
    scale: THREE.Vector3;
    tilt: THREE.Euler;
    speed: number;
  }[] = [];

  private readonly matrix = new THREE.Matrix4();
  private readonly quaternion = new THREE.Quaternion();
  private readonly position = new THREE.Vector3();
  private readonly euler = new THREE.Euler();

  constructor(options: AsteroidFieldOptions) {
    const {
      count,
      innerRadius,
      outerRadius,
      height,
      sizeRange = [0.35, 1.9],
      orbitSpeed = 0.02,
      detail = 0,
    } = options;

    this.geometry = buildRockGeometry(detail);
    this.material = new THREE.MeshStandardMaterial({
      color: 0x5a5f6e,
      roughness: 0.94,
      metalness: 0.06,
      flatShading: true,
    });

    this.mesh = new THREE.InstancedMesh(this.geometry, this.material, count);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;

    this.spins = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const radius = innerRadius + Math.random() * (outerRadius - innerRadius);
      const size = sizeRange[0] + Math.pow(Math.random(), 2) * (sizeRange[1] - sizeRange[0]);

      this.basis.push({
        radius,
        angle: Math.random() * Math.PI * 2,
        // Rocks cluster toward the plane of the band.
        y: (Math.random() + Math.random() - 1) * height,
        scale: new THREE.Vector3(
          size * (0.7 + Math.random() * 0.6),
          size * (0.7 + Math.random() * 0.6),
          size * (0.7 + Math.random() * 0.6),
        ),
        tilt: new THREE.Euler(
          Math.random() * Math.PI,
          Math.random() * Math.PI,
          Math.random() * Math.PI,
        ),
        // Inner rocks orbit faster, as they would under gravity.
        speed: orbitSpeed * (innerRadius / radius) * (0.8 + Math.random() * 0.4),
      });

      this.spins[i] = (Math.random() - 0.5) * 0.5;
    }

    this.group.add(this.mesh);
    this.writeMatrices(0);
  }

  private writeMatrices(elapsed: number) {
    for (let i = 0; i < this.basis.length; i++) {
      const rock = this.basis[i];
      const angle = rock.angle + elapsed * rock.speed;

      this.position.set(
        Math.cos(angle) * rock.radius,
        rock.y,
        Math.sin(angle) * rock.radius,
      );

      this.euler.set(
        rock.tilt.x + elapsed * this.spins[i],
        rock.tilt.y + elapsed * this.spins[i] * 0.7,
        rock.tilt.z,
      );
      this.quaternion.setFromEuler(this.euler);

      this.matrix.compose(this.position, this.quaternion, rock.scale);
      this.mesh.setMatrixAt(i, this.matrix);
    }

    this.mesh.instanceMatrix.needsUpdate = true;
  }

  update(elapsed: number, animate: boolean) {
    if (!animate) return;
    this.writeMatrices(elapsed);
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
    this.mesh.dispose();
  }
}
