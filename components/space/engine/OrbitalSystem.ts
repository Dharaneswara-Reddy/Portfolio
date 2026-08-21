import * as THREE from "three";
import { Planet } from "./Planet";
import { createOrbitRing } from "./OrbitRing";

export interface OrbitalBodySpec {
  id: string;
  planet: Planet;
  /** Distance from the system centre. */
  orbit: number;
  /** Radians per second. */
  speed: number;
  /** Tilt of the orbital plane, in radians. */
  inclination?: number;
  /** Starting angle, in radians. */
  phase?: number;
  ring?: boolean;
  ringColor?: THREE.ColorRepresentation;
}

export interface OrbitalBody {
  id: string;
  planet: Planet;
  /** Rotates once per orbit. */
  arm: THREE.Object3D;
  speed: number;
  angle: number;
}

/**
 * A centre plus any number of bodies circling it. Used for the skills star
 * system, the projects galaxy cluster, and for moons around single planets.
 */
export class OrbitalSystem {
  readonly group = new THREE.Group();
  readonly bodies: OrbitalBody[] = [];

  private readonly rings: THREE.Line[] = [];
  private readonly lightPosition = new THREE.Vector3();
  private readonly worldPosition = new THREE.Vector3();
  private readonly lightDirection = new THREE.Vector3();

  constructor(center: THREE.Vector3) {
    this.group.position.copy(center);
    this.lightPosition.copy(center);
  }

  /** Where the light for these bodies sits; defaults to the system centre. */
  setLightPosition(position: THREE.Vector3) {
    this.lightPosition.copy(position);
  }

  add(spec: OrbitalBodySpec): OrbitalBody {
    const {
      id,
      planet,
      orbit,
      speed,
      inclination = 0,
      phase = 0,
      ring = true,
      ringColor = 0x6f8fff,
    } = spec;

    const pivot = new THREE.Object3D();
    pivot.rotation.x = inclination;
    this.group.add(pivot);

    const arm = new THREE.Object3D();
    arm.rotation.y = phase;
    pivot.add(arm);

    planet.group.position.set(orbit, 0, 0);
    arm.add(planet.group);

    if (ring) {
      const line = createOrbitRing(orbit, ringColor, 0.16);
      pivot.add(line);
      this.rings.push(line);
    }

    const body: OrbitalBody = { id, planet, arm, speed, angle: phase };
    this.bodies.push(body);
    return body;
  }

  getWorldPosition(id: string, target: THREE.Vector3): THREE.Vector3 | null {
    const body = this.bodies.find((entry) => entry.id === id);
    if (!body) return null;
    return body.planet.group.getWorldPosition(target);
  }

  update(delta: number, animate: boolean) {
    for (const body of this.bodies) {
      if (animate) {
        body.angle += body.speed * delta;
        body.arm.rotation.y = body.angle;
      }

      // Relight every frame: the body has moved relative to its star.
      body.planet.group.getWorldPosition(this.worldPosition);
      this.lightDirection.copy(this.lightPosition).sub(this.worldPosition);
      body.planet.setLightDirection(this.lightDirection);
      body.planet.update(delta, animate);
    }
  }

  dispose() {
    for (const body of this.bodies) body.planet.dispose();
    for (const ring of this.rings) {
      ring.geometry.dispose();
      (ring.material as THREE.Material).dispose();
    }
  }
}
